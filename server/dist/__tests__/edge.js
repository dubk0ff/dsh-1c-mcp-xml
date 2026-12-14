/**
 * Тест краевых случаев: режимы работы, ошибочные входы, границы.
 *
 * Проверяет требования MCP-server-functions.md §5 и §11 п.14-15:
 *   - режим B (самописная конфигурация, без расширений);
 *   - работа без базового корня;
 *   - защита от path traversal;
 *   - корректные коды ошибок.
 *
 * Запуск: node dist/__tests__/edge.js <путь к рабочей папке>
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import * as path from 'node:path';
import { existsSync } from 'node:fs';
const ROOT = process.argv[2] ?? 'D:\\DeepSeek\\MCP';
/**
 * Путь к серверу. В поставке это single-file бандл dist/mcp-1c-xml.mjs.
 * Переопределение: переменная MCP_1C_SERVER.
 */
function resolveServer() {
    const fromEnv = process.env['MCP_1C_SERVER'];
    if (fromEnv)
        return fromEnv;
    const candidates = [
        path.resolve(process.cwd(), 'dist', 'mcp-1c-xml.mjs'),
        path.resolve(path.dirname(process.argv[1] ?? ''), '..', 'mcp-1c-xml.mjs'),
        path.resolve(process.cwd(), 'mcp-1c-xml', 'dist', 'mcp-1c-xml.mjs'),
    ];
    for (const c of candidates) {
        if (existsSync(c))
            return c;
    }
    return candidates[0];
}
const SERVER = resolveServer();
let failures = 0;
function check(label, actual, expected) {
    const pass = actual === expected;
    if (!pass)
        failures++;
    console.log(`  [${pass ? ' OK ' : 'FAIL'}] ${label}: ${String(actual)}` +
        (pass ? '' : ` (ожидалось ${String(expected)})`));
}
const checkTrue = (l, v) => check(l, v, true);
async function call(client, name, args) {
    const res = (await client.callTool({ name, arguments: args }));
    const text = res.content[0]?.text ?? '';
    if (res.isError || text.startsWith('Ошибка ['))
        return { __error: text };
    try {
        return JSON.parse(text);
    }
    catch {
        return { __raw: text };
    }
}
/** Запускает сервер с заданными аргументами и возвращает клиента. */
async function connect(args) {
    const transport = new StdioClientTransport({
        command: process.execPath,
        args: [SERVER, ...args],
        stderr: 'pipe',
    });
    const client = new Client({ name: 'edge-test', version: '1.0.0' });
    await client.connect(transport);
    return client;
}
async function main() {
    // ---------------------------------------------------- Режим B: без расширений
    console.log('=== Режим B: только база, без расширений ===');
    {
        const c = await connect(['--root', path.join(ROOT, 'Конфигурация')]);
        const info = await call(c, 'workspace_info', {});
        const roots = info['roots'];
        check('корней', roots?.length, 1);
        // list_overrides должен вернуть пустой список БЕЗ ошибки.
        const ov = await call(c, 'list_overrides', {});
        check('точек переопределения', ov['total'], 0);
        check('причина', ov['reason'], 'no_extension_roots');
        checkTrue('нет ошибки', ov['__error'] === undefined);
        // Остальные инструменты работают.
        const docs = await call(c, 'list_metadata_objects', { kind: 'Documents' });
        check('документы доступны', docs['total'], 613);
        // Псевдоним 'base' работает и когда корень один.
        const mod = await call(c, 'read_module', {
            root: 'base',
            path: 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl',
            from_line: 1,
            to_line: 2,
        });
        check('read_module по псевдониму base', mod['from_line'], 1);
        await c.close();
    }
    // ------------------------------------- Только расширение, без базового корня
    console.log('');
    console.log('=== Только расширение (базовый корень не подключён) ===');
    {
        const c = await connect(['--extension', path.join(ROOT, 'ВКП_МаркировкаАстрон')]);
        const info = await call(c, 'workspace_info', {});
        const roots = info['roots'];
        check('корней', roots?.length, 1);
        check('роль', roots?.[0]?.['role'], 'extension');
        // Точки находятся, но не разрешаются — и это НЕ ошибка.
        const ov = await call(c, 'list_overrides', {});
        check('точек найдено', ov['total'], 15);
        const overrides = ov['overrides'];
        check('разрешено', overrides?.filter((o) => o['resolved'] === true).length, 0);
        check('причина у первой', overrides?.[0]?.['reason'], 'base_root_missing');
        checkTrue('base_root = null', ov['base_root'] === null);
        // Обращение к 'base' даёт понятную ошибку.
        const noBase = await call(c, 'read_module', { root: 'base', path: 'x.bsl' });
        checkTrue('base не подключён → OBJECT_NOT_FOUND', String(noBase['__error']).includes('OBJECT_NOT_FOUND'));
        await c.close();
    }
    // -------------------------------------------------- Ошибочные входы
    console.log('');
    console.log('=== Ошибочные входы и защита ===');
    {
        const c = await connect([
            '--root',
            path.join(ROOT, 'Конфигурация'),
            '--extension',
            path.join(ROOT, 'ВКП_МаркировкаАстрон'),
            '--extension',
            path.join(ROOT, 'ЭС_ВКП'),
        ]);
        // path traversal — несколько вариантов.
        for (const badPath of [
            '../../../etc/passwd',
            '..\\..\\windows\\system32\\config\\sam',
            'CommonModules/../../../secret.txt',
        ]) {
            const r = await call(c, 'read_module', { root: 'base', path: badPath });
            checkTrue(`traversal заблокирован: ${badPath.slice(0, 24)}`, String(r['__error']).includes('PATH_FORBIDDEN'));
        }
        // Несуществующий модуль.
        const missing = await call(c, 'read_module', {
            root: 'base',
            path: 'CommonModules/НетТакогоМодуля/Ext/Module.bsl',
        });
        checkTrue('нет модуля → OBJECT_NOT_FOUND', String(missing['__error']).includes('OBJECT_NOT_FOUND'));
        // Несуществующий корень.
        const badRoot = await call(c, 'read_module', { root: 'НетТакогоКорня', path: 'x.bsl' });
        checkTrue('нет корня → OBJECT_NOT_FOUND', String(badRoot['__error']).includes('OBJECT_NOT_FOUND'));
        // Неоднозначность: 'extension' при двух расширениях.
        const amb = await call(c, 'read_module', { root: 'extension', path: 'x.bsl' });
        checkTrue('AMBIGUOUS_ROOT', String(amb['__error']).includes('AMBIGUOUS_ROOT'));
        // list_overrides на не-расширении.
        const notExt = await call(c, 'list_overrides', { extension: 'base' });
        checkTrue('NOT_AN_EXTENSION', String(notExt['__error']).includes('NOT_AN_EXTENSION'));
        // Некорректное регулярное выражение в поиске.
        const badRe = await call(c, 'search_code', {
            query: '([unclosed',
            mode: 'regex',
            root: 'base',
            limit: 1,
        });
        checkTrue('битый regex даёт ошибку, не падение', badRe['__error'] !== undefined || badRe['hits'] !== undefined);
        // Запрос к .cf-файлу поставщика не должен читаться как модуль.
        const cfRead = await call(c, 'read_module', {
            root: 'base',
            path: 'Ext/ParentConfigurations.bin',
        });
        checkTrue('бинарник не читается как модуль (ошибка или пусто)', cfRead['__error'] !== undefined || cfRead['total_lines'] === 0);
        await c.close();
    }
    // --------------------------------------------- Границы поиска и лимиты
    console.log('');
    console.log('=== Границы поиска и пагинации ===');
    {
        const c = await connect(['--root', path.join(ROOT, 'Конфигурация')]);
        // limit соблюдается.
        const lim = await call(c, 'search_code', {
            query: 'Процедура',
            root: 'base',
            limit: 3,
        });
        check('limit=3 соблюдён', lim['hits']?.length, 3);
        checkTrue('total больше выдачи', lim['total'] >= 3);
        // offset работает.
        const off = await call(c, 'search_code', {
            query: 'Процедура',
            root: 'base',
            limit: 3,
            offset: 3,
        });
        check('offset=3 → 3 записи', off['hits']?.length, 3);
        const firstA = lim['hits']?.[0];
        const firstB = off['hits']?.[0];
        checkTrue('offset сдвигает выдачу', firstA?.['line'] !== firstB?.['line'] || firstA?.['file_path'] !== firstB?.['file_path']);
        // Регистронезависимость по умолчанию.
        const lower = await call(c, 'search_code', {
            query: 'справочники.контрагенты',
            root: 'base',
            limit: 5,
        });
        const upper = await call(c, 'search_code', {
            query: 'Справочники.Контрагенты',
            root: 'base',
            limit: 5,
        });
        check('регистр не влияет на total', lower['total'], upper['total']);
        // case_sensitive различает.
        const cs = await call(c, 'search_code', {
            query: 'справочники.контрагенты',
            root: 'base',
            case_sensitive: true,
            limit: 5,
        });
        checkTrue('case_sensitive сужает выдачу', cs['total'] < upper['total']);
        await c.close();
    }
    console.log('');
    console.log(failures === 0 ? '*** ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ ***' : `*** ОШИБОК: ${failures} ***`);
    return failures === 0 ? 0 : 1;
}
main()
    .then((c) => process.exit(c))
    .catch((e) => {
    console.error('Непредвиденная ошибка:', e);
    process.exit(1);
});
//# sourceMappingURL=edge.js.map