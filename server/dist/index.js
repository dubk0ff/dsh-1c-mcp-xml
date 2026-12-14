#!/usr/bin/env node
/**
 * MCP-сервер для анализа конфигурации 1С, выгруженной в XML.
 *
 * Инструменты (MCP-server-functions.md §3 + ТЗ-справка-и-БСП):
 *   Навигация:
 *     1. workspace_info         — состав рабочего пространства
 *     2. list_metadata_objects  — навигация по объектам
 *     8. find_object            — поиск объекта по имени
 *     9. read_metadata_object   — описание объекта из XML
 *   Код:
 *     4. read_module            — чтение кода с диапазоном
 *     5. search_code            — поиск по коду
 *     6. list_procedures        — оглавление модуля
 *   Расширения:
 *     3. list_overrides         — что расширение меняет в базе  [ядро]
 *     7. get_override_context   — контекст точки переопределения
 *   Справка и БСП (v1.2.0):
 *    10. read_help              — встроенная справка из Ext/Help/*.html
 *    11. classify_bsp           — классификация кода и состав БСП
 *
 * Транспорт: stdio. Вся диагностика — в stderr (stdout занят протоколом).
 * Режим: строго read-only.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { Workspace, ensureCounts } from './core/workspace.js';
import { scanExtension } from './core/overrides.js';
import { loadObject } from './core/metadata.js';
import { resolveObject, findObjects } from './core/findObject.js';
import { objectsOf, objectsOfKind, helpIndexOf } from './core/cache.js';
import { configureCache, cacheOptions, ensureCacheDir, registerRoot, cacheDiagnostics, humanSize, } from './core/persist.js';
import { isCacheValid } from './core/fingerprint.js';
import { listProceduresDetailed, readModule } from './core/modules.js';
import { searchCode } from './core/search.js';
import { isFile, safeJoin } from './core/fsUtils.js';
import { readHelp } from './core/help.js';
import { classifyBsp, listBspSubsystems } from './core/bsp.js';
import { McpError } from './shared/types.js';
function parseArgs(argv) {
    const opts = {
        base: null,
        extensions: [],
        help: false,
        version: false,
        noCache: false,
        rebuildCache: false,
        cacheDir: null,
    };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--root' || arg === '--extension') {
            const value = argv[++i];
            if (value === undefined)
                throw new Error(`Не указано значение для ${arg}`);
            if (arg === '--root')
                opts.base = value;
            else
                opts.extensions.push(value);
        }
        else if (arg === '--roots') {
            const value = argv[++i];
            if (value === undefined)
                throw new Error('Не указано значение для --roots');
            for (const p of value.split(',').map((s) => s.trim()).filter(Boolean)) {
                if (opts.base === null)
                    opts.base = p;
                else
                    opts.extensions.push(p);
            }
        }
        else if (arg === '--no-cache') {
            opts.noCache = true;
        }
        else if (arg === '--rebuild-cache') {
            opts.rebuildCache = true;
        }
        else if (arg === '--cache-dir') {
            const value = argv[++i];
            if (value === undefined)
                throw new Error('Не указано значение для --cache-dir');
            opts.cacheDir = value;
        }
        else if (arg === '--help' || arg === '-h') {
            opts.help = true;
        }
        else if (arg === '--version' || arg === '-v') {
            opts.version = true;
        }
        else {
            throw new Error(`Неизвестный аргумент: ${arg}`);
        }
    }
    if (!opts.base && process.env['MCP_1C_CONFIG_ROOT']) {
        opts.base = process.env['MCP_1C_CONFIG_ROOT'];
    }
    return opts;
}
const USAGE = `mcp-1c-xml — MCP-сервер для анализа конфигурации 1С (XML)

Использование:
  mcp-1c-xml --root <база> [--extension <расширение> ...]

Опции:
  --root <path>        Корень основной конфигурации
  --extension <path>   Корень расширения (можно повторять)
  --roots <p1,p2,...>  Список путей; роли определяются автоматически
  --no-cache           Не читать и не писать дисковый кэш
  --rebuild-cache      Игнорировать существующий кэш, собрать заново
  --cache-dir <path>   Переопределить каталог кэша
  --help, -h           Показать справку
  --version, -v        Показать версию

Переменные окружения:
  MCP_1C_CONFIG_ROOT   Альтернатива --root`;
// ------------------------------------------------- Метаданные инструментов
/** Единый источник версии — синхронизирован с package.json. */
const VERSION = '1.2.0';
const server = new McpServer({
    name: 'mcp-1c-xml',
    version: VERSION,
});
let workspace = null;
const objectCache = new Map();
const declCache = new Map();
function ws() {
    if (!workspace) {
        throw new McpError('CONFIG_INVALID', 'Рабочее пространство не инициализировано', 'Укажите --root и/или --extension.');
    }
    return workspace;
}
/** Оборачивает ошибку в MCP-ответ с кодом. */
function fail(e) {
    const err = e instanceof McpError ? e : null;
    const message = err ? err.message : e instanceof Error ? e.message : String(e);
    const code = err?.code ?? 'INTERNAL_ERROR';
    const hint = err?.hint ? `\nПодсказка: ${err.hint}` : '';
    return {
        content: [{ type: 'text', text: `Ошибка [${code}]: ${message}${hint}` }],
        isError: true,
    };
}
function json(data) {
    return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
}
/**
 * Находит корень по идентификатору.
 * Дополнительно принимает роль: 'base' — основная конфигурация,
 * 'extension' — единственное расширение (если оно одно).
 */
function requireRoot(id) {
    const w = ws();
    if (!id) {
        if (w.roots.length === 1)
            return w.roots[0];
        throw new McpError('AMBIGUOUS_ROOT', `Корень не указан, доступно ${w.roots.length}: ${w.roots.map((r) => r.root_id).join(', ')}`, "Укажите параметр root (можно роль: 'base' или имя корня).");
    }
    // Псевдонимы по роли — удобны агенту и не конфликтуют с именами.
    const lower = id.toLowerCase();
    if (lower === 'base' || lower === 'база') {
        const base = w.baseRoot;
        if (base)
            return base;
        throw new McpError('OBJECT_NOT_FOUND', 'Основная конфигурация не подключена', 'Запустите сервер с --root <путь к базе>.');
    }
    if (lower === 'extension' || lower === 'расширение') {
        const exts = w.extensionRoots;
        if (exts.length === 1)
            return exts[0];
        if (exts.length > 1) {
            throw new McpError('AMBIGUOUS_ROOT', `Подключено расширений: ${exts.length}: ${exts.map((r) => r.root_id).join(', ')}`, 'Укажите имя конкретного расширения.');
        }
        throw new McpError('OBJECT_NOT_FOUND', 'Расширения не подключены');
    }
    const found = w.findRoot(id);
    if (!found) {
        throw new McpError('OBJECT_NOT_FOUND', `Корень не найден: ${id}`, `Доступные корни: ${w.roots.map((r) => r.root_id).join(', ')}; также можно 'base'.`);
    }
    return found;
}
// --------------------------------------------------------- 1. workspace_info
server.registerTool('workspace_info', {
    title: 'Состав рабочего пространства',
    description: 'Возвращает список загруженных корней (основная конфигурация и расширения): ' +
        'имя, версию, назначение расширения, префикс имён, режим совместимости, ' +
        'признак нахождения на поддержке и список поставщиков (.cf).',
    inputSchema: {},
}, async () => {
    try {
        const w = ws();
        // Счётчики объектов и модулей заполняются лениво: полный обход
        // дерева дорогой и нужен только здесь.
        for (const r of w.roots)
            await ensureCounts(r);
        return json({
            roots: w.roots.map((r) => ({
                root_id: r.root_id,
                role: r.role,
                path: r.path,
                name: r.name,
                synonym: r.synonym,
                version: r.version,
                vendor: r.vendor,
                purpose: r.purpose,
                name_prefix: r.name_prefix,
                compatibility_mode: r.compatibility_mode,
                export_format: r.export_format,
                script_variant: r.script_variant,
                default_run_mode: r.default_run_mode,
                on_support: r.on_support,
                parent_configurations: r.parent_configurations,
                support_note: r.support_note,
                compatibility_note: r.compatibility_note,
                objects_total: r.objects_total,
                modules_total: r.modules_total,
            })),
        });
    }
    catch (e) {
        return fail(e);
    }
});
// ------------------------------------------------- 2. list_metadata_objects
server.registerTool('list_metadata_objects', {
    title: 'Список объектов метаданных',
    description: 'Перечисляет объекты метаданных (Справочники, Документы, Общие модули и др.) ' +
        'с фильтрацией по виду, имени, признаку заимствования и наличию переопределений.',
    inputSchema: {
        root: z.string().optional().describe('Имя корня; без него — все корни'),
        kind: z.string().optional().describe('Вид объекта, например Catalogs, Documents'),
        name_contains: z.string().optional().describe('Подстрока имени (регистронезависимо)'),
        origin: z.enum(['borrowed', 'own']).optional().describe('Признак для расширений'),
        with_help_only: z
            .boolean()
            .optional()
            .describe('Только объекты, у которых есть встроенная справка (Ext/Help)'),
        limit: z.number().int().min(1).max(500).optional(),
        offset: z.number().int().min(0).optional(),
    },
}, async (args) => {
    try {
        const w = ws();
        const roots = args.root ? [requireRoot(args.root)] : w.roots;
        const limit = args.limit ?? 50;
        const offset = args.offset ?? 0;
        const needle = args.name_contains?.toLowerCase();
        // Индекс справки строится один раз на корень (ТЗ-справка-и-БСП §12).
        const helpIndexes = new Map();
        if (args.with_help_only) {
            for (const root of roots) {
                const idx = await helpIndexOf(root);
                helpIndexes.set(root.root_id, new Set(idx.items.map((i) => i.path)));
            }
        }
        const items = [];
        let total = 0;
        for (const root of roots) {
            // Если вид указан — обходим только его каталог (613 файлов вместо 74 534).
            const files = args.kind
                ? await objectsOfKind(root, args.kind)
                : await objectsOf(root);
            const withHelp = helpIndexes.get(root.root_id);
            for (const f of files) {
                if (args.kind && f.kind !== args.kind)
                    continue;
                if (needle && !f.name.toLowerCase().includes(needle))
                    continue;
                if (withHelp && !withHelp.has(f.relPath.replace(/\.xml$/i, '')))
                    continue;
                if (args.origin && root.role === 'extension') {
                    const obj = await loadObject(root, f.kind, f.relPath, objectCache);
                    if (obj?.origin !== args.origin)
                        continue;
                }
                total++;
                if (total > offset && items.length < limit) {
                    items.push({
                        root: root.root_id,
                        kind: f.kind,
                        name: f.name,
                        file_path: f.relPath,
                    });
                }
            }
        }
        return json({ total, returned: items.length, items });
    }
    catch (e) {
        return fail(e);
    }
});
// -------------------------------------------------------- 3. list_overrides
server.registerTool('list_overrides', {
    title: 'Переопределения расширения (ядро)',
    description: 'Показывает, что расширение меняет в базовой конфигурации: все аннотации ' +
        '&Вместо/&После/&Перед/&ИзменениеИКонтроль с точным адресом ' +
        'переопределяемого метода в базе (файл и строка). ' +
        'Разрешение выполняется по совпадению относительного пути.',
    inputSchema: {
        extension: z.string().optional().describe('Имя/путь расширения; без него — все'),
        method_name: z.string().optional().describe('Фильтр по имени метода'),
        annotation: z
            .enum(['Вместо', 'После', 'Перед', 'ИзменениеИКонтроль'])
            .optional()
            .describe('Фильтр по типу аннотации'),
        resolve_base: z.boolean().optional().describe('Искать базовый метод (по умолчанию да)'),
        limit: z.number().int().min(1).max(500).optional(),
        offset: z.number().int().min(0).optional(),
    },
}, async (args) => {
    try {
        const w = ws();
        const base = w.baseRoot;
        let extensions;
        if (args.extension) {
            const r = requireRoot(args.extension);
            if (r.role !== 'extension') {
                throw new McpError('NOT_AN_EXTENSION', `${r.root_id} не является расширением`, 'Переопределения есть только у расширений.');
            }
            extensions = [r];
        }
        else {
            extensions = w.extensionRoots;
        }
        if (extensions.length === 0) {
            return json({
                overrides: [],
                total: 0,
                reason: 'no_extension_roots',
                note: 'Расширения не подключены — переопределений нет.',
            });
        }
        const limit = args.limit ?? 500;
        const offset = args.offset ?? 0;
        const all = [];
        let total = 0;
        const perExt = {};
        for (const ext of extensions) {
            const res = await scanExtension(ext, base, {
                resolveBase: args.resolve_base !== false,
                cache: declCache,
            });
            perExt[ext.root_id] = res.records.length;
            for (const r of res.records) {
                if (args.method_name && r.method_name !== args.method_name)
                    continue;
                if (args.annotation && r.annotation !== args.annotation)
                    continue;
                total++;
                if (total > offset && all.length < limit) {
                    all.push({
                        extension: ext.root_id,
                        annotation: r.annotation,
                        method_name: r.method_name,
                        ext_path: r.ext_path,
                        ext_line: r.ext_line,
                        ext_total_lines: r.ext_total_lines,
                        base_path: r.base_path,
                        base_line: r.base_line,
                        base_total_lines: r.base_total_lines,
                        base_declaration: r.base_declaration,
                        resolved: r.resolved,
                        reason: r.reason,
                        behavior_note: r.behavior_note,
                        object_kind: r.object_kind,
                        object_name: r.object_name,
                        form_name: r.form_name,
                    });
                }
            }
        }
        return json({
            base_root: base?.root_id ?? null,
            per_extension: perExt,
            total,
            returned: all.length,
            overrides: all,
        });
    }
    catch (e) {
        return fail(e);
    }
});
// ----------------------------------------------------------- 4. read_module
server.registerTool('read_module', {
    title: 'Чтение модуля',
    description: 'Возвращает текст модуля (.bsl) с нумерацией строк. Поддерживает диапазон ' +
        'строк (from_line/to_line) и центрирование на строке (around_line). ' +
        'Для крупных модулей без диапазона отдаёт начало и подсказку продолжения.',
    inputSchema: {
        root: z.string().describe('Имя корня'),
        path: z.string().describe('Путь к .bsl относительно корня'),
        from_line: z.number().int().min(1).optional(),
        to_line: z.number().int().min(1).optional(),
        around_line: z.number().int().min(1).optional(),
        context_lines: z.number().int().min(1).max(500).optional(),
        max_bytes: z.number().int().min(1000).optional(),
    },
}, async (args) => {
    try {
        const root = requireRoot(args.root);
        const abs = safeJoin(root.path, args.path);
        if (!(await isFile(abs))) {
            throw new McpError('OBJECT_NOT_FOUND', `Модуль не найден: ${args.path}`, 'Проверьте путь относительно корня; используйте list_procedures или list_metadata_objects.');
        }
        // Читать как модуль можно только .bsl. Бинарные файлы 1С
        // (.cf, .bin, картинки) в выгрузке тоже присутствуют — их
        // содержимое не является текстом BSL.
        if (!/\.bsl$/i.test(args.path)) {
            throw new McpError('INVALID_ARGUMENT', `Файл не является модулем BSL: ${args.path}`, 'read_module работает только с файлами .bsl.');
        }
        const result = await readModule(abs, args.path, {
            fromLine: args.from_line,
            toLine: args.to_line,
            aroundLine: args.around_line,
            contextLines: args.context_lines,
            maxBytes: args.max_bytes,
        });
        return json({ root: root.root_id, ...result });
    }
    catch (e) {
        return fail(e);
    }
});
// ----------------------------------------------------------- 5. search_code
server.registerTool('search_code', {
    title: 'Поиск по коду',
    description: 'Ищет текст в модулях .bsl. Режимы: substring, word, regex. ' +
        'Флаг only_overrides сужает поиск до модулей, содержащих переопределения ' +
        'расширений — полезно при доработках.',
    inputSchema: {
        query: z.string().describe('Поисковый запрос'),
        mode: z.enum(['substring', 'word', 'regex']).optional(),
        root: z.string().optional().describe('Ограничить корнем'),
        path_prefix: z.string().optional().describe('Ограничить префиксом пути'),
        only_overrides: z.boolean().optional().describe('Только модули с переопределениями'),
        case_sensitive: z.boolean().optional(),
        context_lines: z.number().int().min(0).max(20).optional(),
        limit: z.number().int().min(1).max(500).optional(),
        offset: z.number().int().min(0).optional(),
    },
}, async (args) => {
    try {
        const w = ws();
        const roots = args.root ? [requireRoot(args.root)] : w.roots;
        const res = await searchCode({
            query: args.query,
            mode: args.mode ?? 'substring',
            roots,
            pathPrefix: args.path_prefix,
            onlyOverrides: args.only_overrides ?? false,
            contextLines: args.context_lines,
            caseSensitive: args.case_sensitive ?? false,
            limit: args.limit,
            offset: args.offset,
        });
        return json(res);
    }
    catch (e) {
        return fail(e);
    }
});
// ------------------------------------------------------- 6. list_procedures
server.registerTool('list_procedures', {
    title: 'Оглавление модуля',
    description: 'Возвращает список процедур и функций модуля с номерами строк, признаками ' +
        'Экспорт и директивами компиляции, а также аннотациями переопределения ' +
        '(&Вместо и др.) и именем переопределяемого метода.',
    inputSchema: {
        root: z.string().describe('Имя корня'),
        path: z.string().describe('Путь к .bsl относительно корня'),
        include_annotations: z.boolean().optional().describe('По умолчанию да'),
    },
}, async (args) => {
    try {
        const root = requireRoot(args.root);
        const abs = safeJoin(root.path, args.path);
        if (!(await isFile(abs))) {
            throw new McpError('OBJECT_NOT_FOUND', `Модуль не найден: ${args.path}`, 'Проверьте путь относительно корня.');
        }
        const parsed = await listProceduresDetailed(abs, {
            includeAnnotations: args.include_annotations !== false,
        });
        const procs = parsed.procedures;
        return json({
            root: root.root_id,
            file_path: args.path,
            total: procs.length,
            // Признак неполноты: агент обязан видеть, что список может быть
            // неполным, а не принимать его за полный (требование P0-1).
            incomplete: parsed.incomplete,
            parse_note: parsed.parse_note,
            procedures: procs.map((p) => ({
                name: p.name,
                line: p.line,
                end_line: p.end_line,
                is_function: p.is_function,
                is_export: p.is_export,
                compilation_directive: p.compilation_directive,
                annotation: p.annotation,
                annotation_target: p.annotation_target,
                parameters: p.parameters,
            })),
        });
    }
    catch (e) {
        return fail(e);
    }
});
// ------------------------------------------- 7. read_metadata_object (P1-1)
server.registerTool('read_metadata_object', {
    title: 'Описание объекта метаданных',
    description: 'Возвращает разобранное описание объекта метаданных из XML: свойства, ' +
        'реквизиты с читаемыми типами, табличные части с вложенными реквизитами, ' +
        'формы, команды, движения документа, признак заимствования. ' +
        'Принимает путь <Kind>/<Имя>.xml либо просто имя объекта.',
    inputSchema: {
        root: z.string().describe('Имя корня'),
        path: z.string().describe('<Kind>/<Имя>.xml либо просто <Имя>'),
        include: z
            .array(z.string())
            .optional()
            .describe('Ограничить секции: attributes, tabular_sections, forms, commands, register_records'),
    },
}, async (args) => {
    try {
        const root = requireRoot(args.root);
        const resolved = await resolveObject(root, args.path);
        if (resolved.candidates.length === 0) {
            throw new McpError('OBJECT_NOT_FOUND', `Объект не найден: ${args.path}`, 'Укажите путь <Kind>/<Имя>.xml или проверьте имя.');
        }
        if (resolved.candidates.length > 1) {
            // Принцип ядра: не выбирать произвольно.
            throw new McpError('AMBIGUOUS_OBJECT', `Имя ${args.path} подходит нескольким видам (${resolved.candidates.length})`, 'Уточните вид: ' +
                resolved.candidates.map((c) => `${c.kind}/${c.name}`).join(', '));
        }
        const found = resolved.candidates[0];
        const abs = safeJoin(root.path, found.file_path);
        const obj = await loadObject(root, found.kind, found.file_path, objectCache);
        if (!obj) {
            throw new McpError('PARSE_ERROR', `Не удалось разобрать ${found.file_path}`, 'Проверьте целостность XML.');
        }
        const include = args.include;
        const want = (section) => !include || include.length === 0 || include.includes(section);
        return json({
            root: root.root_id,
            kind: obj.kind,
            name: obj.name,
            synonym: obj.synonym,
            file_path: obj.file_path,
            origin: obj.origin,
            extended_object_uuid: obj.extended_object_uuid,
            vendor_guess: obj.vendor_guess,
            attributes: want('attributes') ? obj.attributes : undefined,
            tabular_sections: want('tabular_sections') ? obj.tabular_sections : undefined,
            forms: want('forms') ? obj.forms : undefined,
            commands: want('commands') ? obj.commands : undefined,
            register_records: want('register_records') ? obj.register_records : undefined,
            counts: {
                attributes: obj.attributes.length,
                tabular_sections: obj.tabular_sections.length,
                forms: obj.forms.length,
                commands: obj.commands.length,
                register_records: obj.register_records.length,
            },
        });
    }
    catch (e) {
        return fail(e);
    }
});
// --------------------------------------------------- 8. find_object (P1-2)
server.registerTool('find_object', {
    title: 'Найти объект по имени',
    description: 'Ищет объекты метаданных по имени во всех корнях и видах, когда вид ' +
        'заранее неизвестен. Возвращает ВСЕ вхождения (объект может быть ' +
        'и в базе, и в расширениях). Быстрее, чем list_metadata_objects без kind.',
    inputSchema: {
        name: z.string().describe('Имя или подстрока имени'),
        exact: z.boolean().optional().describe('Точное совпадение (по умолчанию подстрока)'),
        roots: z.array(z.string()).optional().describe('Ограничить корни'),
        kinds: z.array(z.string()).optional().describe('Ограничить виды'),
        with_overrides: z.boolean().optional().describe('Добавить признак переопределений'),
        limit: z.number().int().min(1).max(500).optional(),
    },
}, async (args) => {
    try {
        const w = ws();
        let roots;
        if (args.roots && args.roots.length > 0) {
            roots = args.roots.map((r) => requireRoot(r));
        }
        else {
            roots = w.roots;
        }
        const res = await findObjects({
            name: args.name,
            exact: args.exact ?? false,
            roots,
            kinds: args.kinds,
            withOverrides: args.with_overrides ?? false,
            limit: args.limit,
        });
        return json({
            query: args.name,
            exact: args.exact ?? false,
            total: res.total,
            returned: res.items.length,
            scanned_kinds: res.scanned_kinds,
            truncated: res.truncated,
            items: res.items,
        });
    }
    catch (e) {
        return fail(e);
    }
});
// -------------------------------------------- 9. get_override_context (P1-3)
server.registerTool('get_override_context', {
    title: 'Контекст переопределения метода',
    description: 'Одним вызовом возвращает всё о переопределении метода: аннотацию, код ' +
        'расширения вокруг объявления и код базы вокруг базового метода ' +
        '(если разрешён). Заменяет связку list_overrides + два read_module. ' +
        'При нескольких точках возвращает ВСЕ, не выбирая произвольно.',
    inputSchema: {
        method_name: z.string().describe('Имя переопределяемого метода'),
        extension: z.string().optional().describe('Уточнить расширение при коллизии'),
        context_lines: z.number().int().min(1).max(200).optional().describe('По умолчанию 40'),
    },
}, async (args) => {
    try {
        const w = ws();
        const base = w.baseRoot;
        const ctx = Math.min(args.context_lines ?? 40, 200);
        let extensions;
        if (args.extension) {
            const r = requireRoot(args.extension);
            if (r.role !== 'extension') {
                throw new McpError('NOT_AN_EXTENSION', `${r.root_id} не является расширением`);
            }
            extensions = [r];
        }
        else {
            extensions = w.extensionRoots;
        }
        // Собираем все точки переопределения этого метода.
        const points = [];
        for (const ext of extensions) {
            const res = await scanExtension(ext, base, { cache: declCache });
            for (const r of res.records) {
                if (r.method_name === args.method_name)
                    points.push(r);
            }
        }
        if (points.length === 0) {
            throw new McpError('OBJECT_NOT_FOUND', `Метод ${args.method_name} не переопределяется ни в одном расширении`, 'Проверьте имя через list_overrides.');
        }
        const out = [];
        for (const p of points) {
            // Какому корню принадлежит путь — определяем по совпадению.
            const extRoot = extensions.find((e) => p.ext_path !== null) ?? null;
            const ownerName = extRoot?.root_id ?? null;
            // Код расширения вокруг объявления.
            let extCode = null;
            if (ownerName) {
                const extR = w.findRoot(ownerName);
                if (extR) {
                    const abs = safeJoin(extR.path, p.ext_path);
                    if (await isFile(abs)) {
                        extCode = await readModule(abs, p.ext_path, {
                            aroundLine: p.ext_line + 1,
                            contextLines: ctx,
                        });
                    }
                }
            }
            // Код базы вокруг базового метода.
            let baseCode = null;
            if (base && p.resolved && p.base_path && p.base_line) {
                const absBase = safeJoin(base.path, p.base_path);
                if (await isFile(absBase)) {
                    baseCode = await readModule(absBase, p.base_path, {
                        aroundLine: p.base_line,
                        contextLines: ctx,
                    });
                }
            }
            out.push({
                extension: ownerName,
                annotation: p.annotation,
                method_name: p.method_name,
                behavior_note: p.behavior_note,
                object_kind: p.object_kind,
                object_name: p.object_name,
                form_name: p.form_name,
                ext: { path: p.ext_path, line: p.ext_line, total_lines: p.ext_total_lines },
                base: {
                    resolved: p.resolved,
                    reason: p.reason,
                    path: p.base_path,
                    line: p.base_line,
                    total_lines: p.base_total_lines,
                    declaration: p.base_declaration,
                },
                ext_code: extCode,
                base_code: baseCode,
            });
        }
        return json({
            method_name: args.method_name,
            found: out.length,
            note: out.length > 1
                ? `Метод переопределяется в ${out.length} точках — возвращены все.`
                : null,
            points: out,
        });
    }
    catch (e) {
        return fail(e);
    }
});
// ---------------------------------------------------------- 10. read_help
server.registerTool('read_help', {
    title: 'Встроенная справка 1С',
    description: 'Читает встроенную справку объекта, формы или подсистемы из ' +
        'Ext/Help/<lang>.html. Справка лежит не в Help.xml (там только ' +
        'указатель на язык), а рядом в .html. Поддерживает оглавление, чтение ' +
        'раздела, обрезку по max_chars и разбор ссылок. ' +
        'Отсутствие справки — нормальный ответ с кодом HAS_NO_HELP, а не ошибка.',
    inputSchema: {
        root: z.string().optional().describe('Имя корня; по умолчанию — база'),
        path: z
            .string()
            .describe('Адрес: <Kind>/<Имя>, <Kind>/<Имя>/Forms/<Форма>, ' +
            'Subsystems/A/Subsystems/B или просто <Имя>'),
        lang: z.string().optional().describe('Язык справки; по умолчанию — из Help.xml'),
        format: z
            .enum(['text', 'html', 'sections'])
            .optional()
            .describe('text (по умолчанию), html (как есть) или sections (оглавление)'),
        section: z.string().optional().describe('Заголовок раздела для частичного чтения'),
        max_chars: z
            .number()
            .int()
            .min(200)
            .max(200000)
            .optional()
            .describe('Максимум символов в content, по умолчанию 20000'),
    },
}, async (args) => {
    try {
        const w = ws();
        // По умолчанию — база: справки в расширениях нет (проверено: 0 файлов).
        const root = args.root ? requireRoot(args.root) : (w.baseRoot ?? requireRoot(undefined));
        const res = await readHelp({
            root,
            path: args.path,
            lang: args.lang,
            format: args.format,
            section: args.section,
            maxChars: args.max_chars,
        });
        // HAS_NO_HELP / SECTION_NOT_FOUND — не ошибка протокола: возвращаем
        // нормальный ответ с кодом, чтобы агент мог отличить «нет справки»
        // от «сервер упал».
        return json(res);
    }
    catch (e) {
        return fail(e);
    }
});
// ------------------------------------------------------- 11. classify_bsp
server.registerTool('classify_bsp', {
    title: 'Классификация кода и состав БСП',
    description: 'Два режима. mode=module: классифицирует модуль или объект по правилам БСП — ' +
        'заимствованный объект расширения, собственный объект расширения, точка ' +
        'интеграции БСП, подсистема БСП, модуль БСП по префиксу, вероятно БСП, ' +
        'или typical_or_unknown. Возвращает найденные маркеры и уверенность. ' +
        'mode=subsystems: состав «Стандартные подсистемы» из ChildObjects с признаками ' +
        'наличия и справки. Версия БСП статически недоступна и всегда null.',
    inputSchema: {
        mode: z
            .enum(['module', 'subsystems'])
            .optional()
            .describe('module (по умолчанию) или subsystems'),
        root: z.string().optional().describe('Имя корня; по умолчанию — база'),
        path: z
            .string()
            .optional()
            .describe('mode=module: путь к .bsl или к объекту метаданных — обязательно'),
        search: z
            .string()
            .optional()
            .describe('mode=subsystems: фильтр по имени или синониму подсистемы'),
        with_help_only: z
            .boolean()
            .optional()
            .describe('mode=subsystems: только подсистемы со справкой'),
    },
}, async (args) => {
    try {
        const w = ws();
        const mode = args.mode ?? 'module';
        const root = args.root ? requireRoot(args.root) : (w.baseRoot ?? requireRoot(undefined));
        if (mode === 'subsystems') {
            return json(await listBspSubsystems(root, {
                search: args.search,
                withHelpOnly: args.with_help_only,
            }));
        }
        if (!args.path) {
            throw new McpError('INVALID_ARGUMENT', 'Не указан path', 'Для mode=module укажите путь к .bsl или к объекту метаданных.');
        }
        const res = await classifyBsp({ root, path: args.path, objectCache });
        return json({
            ...res,
            // Подсказка агенту: что делать с результатом.
            next_step: nextStepHint(res.verdict),
        });
    }
    catch (e) {
        return fail(e);
    }
});
/** Что делать агенту при данном вердикте. */
function nextStepHint(verdict) {
    switch (verdict) {
        case 'extension_override':
            return 'Доработка уже в расширении — правьте здесь. Базовый метод: get_override_context.';
        case 'extension_own':
            return 'Собственный код расширения — правьте свободно, типовой код не затрагивается.';
        case 'bsp_integration':
            return 'Точка интеграции БСП. Правку внедряйте через расширение, а не прямой правкой модуля.';
        case 'bsp_subsystem':
            return 'Объект подсистемы БСП. Прямая правка ломает обновляемость — используйте расширение.';
        case 'bsp_module':
            return 'Модуль БСП по имени. Проверьте bsp.markers_found и правьте через расширение.';
        case 'bsp_likely':
            return 'Код активно использует БСП. Уточните происхождение: list_overrides по этому объекту.';
        default:
            return ('Признаков БСП нет, но типовое происхождение НЕ доказано. ' +
                'Проверьте list_overrides, поищите имя в расширениях (find_object).');
    }
}
// ------------------------------------------------------------------- main
async function main() {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
        process.stderr.write(USAGE + '\n');
        process.exit(0);
    }
    if (opts.version) {
        process.stderr.write(`mcp-1c-xml ${VERSION}\n`);
        process.exit(0);
    }
    if (!opts.base && opts.extensions.length === 0) {
        process.stderr.write('Ошибка: укажите --root и/или --extension\n\n' + USAGE + '\n');
        process.exit(2);
    }
    // Настройка дискового кэша до создания workspace: регистрация корней
    // и проверка валидности выполняются лениво, при первом обращении.
    configureCache({
        disabled: opts.noCache,
        rebuild: opts.rebuildCache,
        dir: opts.cacheDir ?? undefined,
    });
    workspace = await Workspace.create(opts.base, opts.extensions);
    process.stderr.write(`mcp-1c-xml: загружено корней ${workspace.roots.length}` +
        ` (база: ${workspace.baseRoot?.name ?? '—'},` +
        ` расширений: ${workspace.extensionRoots.length})\n`);
    // Диагностика кэша: попадания, размер, каталог.
    if (!opts.noCache) {
        const ready = await ensureCacheDir();
        if (!ready) {
            process.stderr.write('mcp-1c-xml: кэш — каталог недоступен для записи, работаю только в памяти\n');
        }
        else {
            // Проверка валидности дёшева: читается только Configuration.xml
            // и meta.json, обход дерева не выполняется.
            const t0 = Date.now();
            let hits = 0;
            for (const r of workspace.roots) {
                await registerRoot(r.path, r.root_id);
                if (!opts.rebuildCache && (await isCacheValid(r, cacheOptions().dir)))
                    hits++;
            }
            const checkMs = Date.now() - t0;
            const diag = await cacheDiagnostics();
            if (hits === workspace.roots.length) {
                process.stderr.write(`mcp-1c-xml: кэш — попаданий ${hits}/${workspace.roots.length}` +
                    ` (проверка ${checkMs} мс, ${humanSize(diag.size_bytes)}, ${diag.dir})\n`);
            }
            else if (hits === 0) {
                process.stderr.write(`mcp-1c-xml: кэш пуст или невалиден — будет собран лениво` +
                    ` (${diag.dir})\n`);
            }
            else {
                process.stderr.write(`mcp-1c-xml: кэш — попаданий ${hits}/${workspace.roots.length}` +
                    ` (проверка ${checkMs} мс)\n`);
            }
            if (opts.rebuildCache) {
                process.stderr.write('mcp-1c-xml: --rebuild-cache — кэш пересобирается\n');
            }
        }
    }
    else {
        process.stderr.write('mcp-1c-xml: --no-cache — дисковый кэш отключён\n');
    }
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch((e) => {
    process.stderr.write(`Критическая ошибка: ${e instanceof Error ? e.message : String(e)}\n`);
    process.exit(1);
});
//# sourceMappingURL=index.js.map