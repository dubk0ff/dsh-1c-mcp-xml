/**
 * Кэш уровня рабочего пространства: память + диск.
 *
 * Данные выгрузки НЕ меняются во время работы сервера (режим read-only),
 * поэтому дорогие операции выполняются один раз и переиспользуются:
 *   - обход дерева файлов (19 303 XML / 19 025 .bsl);
 *   - список модулей, содержащих переопределения (29 из 19 025);
 *   - разобранные объекты метаданных.
 *
 * Порядок поиска: память → диск → вычисление (с записью на диск).
 *
 * Сохранены существующие оптимизации:
 *   - ленивое заполнение (кэш не собирается при старте — SDK запускает
 *     пробный процесс, дорогой старт недопустим);
 *   - objectsOfKind обходит только каталог вида;
 *   - only_overrides не сканирует базу (см. search.ts).
 */
import * as path from 'node:path';
import { collectFiles, collectInKind } from './fsUtils.js';
import { scanModuleForOverrides } from './overrides.js';
import { listObjectFiles } from './metadata.js';
import { readPart, writePart, readKindObjects, writeKindObjects, readCachedObject, writeCachedObject, cacheOptions, } from './persist.js';
import { isCacheValid, writeMeta } from './fingerprint.js';
/** Ленивый кэш по идентификатору корня. */
const cache = new Map();
function slot(root) {
    let entry = cache.get(root.root_id);
    if (!entry) {
        entry = {
            bslFiles: null,
            xmlFiles: null,
            htmlFiles: null,
            objects: null,
            overrideModules: null,
            kindObjects: null,
            helpIndex: null,
            hash: null,
            diskValid: null,
            fromDisk: 0,
            computed: 0,
        };
        cache.set(root.root_id, entry);
    }
    return entry;
}
/**
 * Готовит дисковый слой для корня.
 *
 * Возвращает два независимых признака:
 *   - `canRead` — существующий кэш валиден, можно читать;
 *   - `hash`    — хеш каталога, если запись разрешена (иначе null).
 *
 * ВАЖНО: запись разрешена даже когда кэш невалиден — иначе первый запуск
 * никогда бы не создал кэш.
 */
async function diskFor(root) {
    const s = slot(root);
    const opts = cacheOptions();
    if (opts.disabled)
        return { canRead: false, hash: null };
    if (s.hash === null) {
        const { rootHash } = await import('./persist.js');
        s.hash = rootHash(root.path);
    }
    if (s.diskValid === null) {
        s.diskValid = opts.rebuild ? false : await isCacheValid(root, opts.dir);
    }
    return { canRead: s.diskValid, hash: s.hash };
}
/**
 * Гарантирует наличие meta.json с актуальным отпечатком.
 *
 * ВАЖНО: meta.json — основа проверки валидности. Он должен появляться при
 * ЛЮБОЙ записи части кэша, а не только при обходе .bsl. Иначе кэш,
 * собранный в другом порядке, навсегда останется «невалидным».
 */
async function ensureMeta(root, hash, buildMs) {
    try {
        const { cacheOptions: opts } = await import('./persist.js');
        await writeMeta(root, opts().dir, buildMs, { built: true });
        void hash;
    }
    catch {
        /* не фатально */
    }
}
/** Все .bsl корня: память → диск → обход. */
export async function bslFilesOf(root) {
    const s = slot(root);
    if (s.bslFiles)
        return s.bslFiles;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readPart(disk.hash, 'bsl-files');
        if (fromDisk && fromDisk.length > 0) {
            s.bslFiles = fromDisk;
            s.fromDisk++;
            return fromDisk;
        }
    }
    const t0 = Date.now();
    s.bslFiles = await collectFiles(root.path, '.bsl');
    s.computed++;
    if (disk.hash) {
        await writePart(disk.hash, 'bsl-files', s.bslFiles);
        await ensureMeta(root, disk.hash, Date.now() - t0);
    }
    return s.bslFiles;
}
/** Все .xml корня: память → диск → обход. */
export async function xmlFilesOf(root) {
    const s = slot(root);
    if (s.xmlFiles)
        return s.xmlFiles;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readPart(disk.hash, 'xml-files');
        if (fromDisk && fromDisk.length > 0) {
            s.xmlFiles = fromDisk;
            s.fromDisk++;
            return fromDisk;
        }
    }
    s.xmlFiles = await collectFiles(root.path, '.xml');
    s.computed++;
    if (disk.hash) {
        await writePart(disk.hash, 'xml-files', s.xmlFiles);
        await ensureMeta(root, disk.hash, 0);
    }
    return s.xmlFiles;
}
/** Объекты метаданных корня: память → диск → обход. */
export async function objectsOf(root) {
    const s = slot(root);
    if (s.objects)
        return s.objects;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readPart(disk.hash, 'objects');
        if (fromDisk && fromDisk.length > 0) {
            s.objects = fromDisk;
            s.fromDisk++;
            return fromDisk;
        }
    }
    s.objects = await listObjectFiles(root);
    s.computed++;
    if (disk.hash) {
        await writePart(disk.hash, 'objects', s.objects);
        await ensureMeta(root, disk.hash, 0);
    }
    return s.objects;
}
/**
 * Модули корня, содержащие точки переопределения.
 *
 * Сканирование выполняется один раз: без кэша это чтение всех 798 МБ
 * на каждый вызов search_code(only_overrides).
 */
export async function overrideModulesOf(root) {
    const s = slot(root);
    if (s.overrideModules)
        return s.overrideModules;
    // Аннотации &Вместо/&После — механизм РАСШИРЕНИЙ. В основной конфигурации
    // их не бывает, поэтому сканировать её 19 025 модулей (≈33 с) бессмысленно.
    if (root.role !== 'extension') {
        s.overrideModules = new Map();
        s.computed++;
        return s.overrideModules;
    }
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readPart(disk.hash, 'overrides');
        if (fromDisk) {
            s.overrideModules = new Map(fromDisk);
            s.fromDisk++;
            return s.overrideModules;
        }
    }
    const files = await bslFilesOf(root);
    const found = new Map();
    for (const rel of files) {
        const abs = path.join(root.path, rel.split('/').join(path.sep));
        const points = await scanModuleForOverrides(abs);
        if (points.length > 0)
            found.set(rel, points.length);
    }
    s.overrideModules = found;
    s.computed++;
    if (disk.hash) {
        await writePart(disk.hash, 'overrides', [...found.entries()]);
        await ensureMeta(root, disk.hash, 0);
    }
    return found;
}
/** Все .html корня: память → диск → обход. Нужен для индекса справки. */
export async function htmlFilesOf(root) {
    const s = slot(root);
    if (s.htmlFiles)
        return s.htmlFiles;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readPart(disk.hash, 'html-files');
        if (fromDisk && fromDisk.length > 0) {
            s.htmlFiles = fromDisk;
            s.fromDisk++;
            return fromDisk;
        }
    }
    const t0 = Date.now();
    s.htmlFiles = await collectFiles(root.path, '.html');
    s.computed++;
    if (disk.hash) {
        await writePart(disk.hash, 'html-files', s.htmlFiles);
        await ensureMeta(root, disk.hash, Date.now() - t0);
    }
    return s.htmlFiles;
}
/**
 * Объекты ОДНОГО вида: обходит только <root>/<Kind>, а не всё дерево.
 * Это ключевая оптимизация: 613 файлов вместо 74 534.
 */ export async function objectsOfKind(root, kind) {
    const s = slot(root);
    s.kindObjects ??= new Map();
    const cached = s.kindObjects.get(kind);
    if (cached)
        return cached;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readKindObjects(disk.hash, kind);
        if (fromDisk && fromDisk.length > 0) {
            s.kindObjects.set(kind, fromDisk);
            s.fromDisk++;
            return fromDisk;
        }
    }
    const files = await collectInKind(root.path, [kind], '.xml');
    const out = [];
    for (const rel of files) {
        // Нужен ровно один слэш после вида: <Kind>/<Имя>.xml
        const rest = rel.slice(kind.length + 1);
        if (rest.includes('/'))
            continue;
        const name = rest.replace(/\.xml$/i, '');
        if (name === 'Configuration' || name === 'ConfigDumpInfo')
            continue;
        out.push({ kind, name, relPath: rel });
    }
    s.kindObjects.set(kind, out);
    s.computed++;
    if (disk.hash) {
        await writeKindObjects(disk.hash, kind, out);
        await ensureMeta(root, disk.hash, 0);
    }
    return out;
}
/**
 * Путь объекта по адресу справки.
 *
 * Help.xml лежит в <Объект>/Ext/Help.xml (проверено: 3 653 из 3 653),
 * а не в корне каталога объекта. HTML — в <Объект>/Ext/Help/<lang>.html.
 * Поэтому из пути указателя отрезаем служебный `/Ext`:
 *   Documents/Док/Ext/Help.xml                    → Documents/Док
 *   Documents/Док/Forms/Форма/Ext/Help.xml        → Documents/Док/Forms/Форма
 *   Subsystems/Подс/Subsystems/Печать/Ext/Help.xml → Subsystems/Подс/Subsystems/Печать
 */
const HELP_XML_RE = /^(.*?)\/Ext\/Help\.xml$/i;
const HELP_HTML_RE = /^(.*?)\/Ext\/Help\/([^/]+)\.html$/i;
/** Индекс справки корня: память → диск → обход .xml. */
export async function helpIndexOf(root) {
    const s = slot(root);
    if (s.helpIndex)
        return s.helpIndex;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readPart(disk.hash, 'help-index');
        if (fromDisk && Array.isArray(fromDisk.items)) {
            s.helpIndex = fromDisk;
            s.fromDisk++;
            return fromDisk;
        }
    }
    const xmlFiles = await xmlFilesOf(root);
    const byPath = new Map();
    // Проход 1: Ext/Help.xml → объект вообще имеет справку.
    for (const rel of xmlFiles) {
        const m = HELP_XML_RE.exec(rel);
        if (m && m[1]) {
            const key = m[1];
            if (!byPath.has(key))
                byPath.set(key, new Set());
        }
    }
    // Проход 2: Ext/Help/<lang>.html → конкретные языки.
    // ВАЖНО: html-файлы НЕ входят в xmlFilesOf (там только .xml),
    // поэтому их нужно перечислить отдельным дешёвым обходом.
    const htmlFiles = await htmlFilesOf(root);
    for (const rel of htmlFiles) {
        const m = HELP_HTML_RE.exec(rel);
        if (m && m[1] && m[2]) {
            const key = m[1];
            const set = byPath.get(key) ?? new Set();
            set.add(m[2]);
            byPath.set(key, set);
        }
    }
    const items = [...byPath.entries()]
        .map(([p, set]) => ({ path: p, langs: [...set].sort() }))
        .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    // with_help считаем по наличию Help.xml (set может быть пустым,
    // если Help.xml есть, а html нет — это HELP_LANG_NOT_FOUND, не отсутствие).
    const withHelp = items.filter((i) => i.langs.length > 0).length;
    s.helpIndex = { total: items.length, with_help: withHelp, items };
    s.computed++;
    if (disk.hash) {
        await writePart(disk.hash, 'help-index', s.helpIndex);
        await ensureMeta(root, disk.hash, 0);
    }
    return s.helpIndex;
}
/**
 * Кэш разобранных объектов метаданных (диск + память).
 * Используется инструментами чтения описаний объектов.
 */
const objectMemo = new Map();
export async function cachedObjectOf(root, relPath, compute) {
    const key = `${root.root_id}\u0000${relPath}`;
    const memo = objectMemo.get(key);
    if (memo !== undefined)
        return memo;
    const disk = await diskFor(root);
    if (disk.canRead && disk.hash) {
        const fromDisk = await readCachedObject(disk.hash, relPath);
        if (fromDisk) {
            objectMemo.set(key, fromDisk);
            slot(root).fromDisk++;
            return fromDisk;
        }
    }
    const value = await compute();
    if (value !== null) {
        objectMemo.set(key, value);
        slot(root).computed++;
        if (disk.hash) {
            await writeCachedObject(disk.hash, relPath, value);
            await ensureMeta(root, disk.hash, 0);
        }
    }
    return value;
}
/** Сбрасывает кэш (для тестов). */
export function resetCache() {
    cache.clear();
    objectMemo.clear();
}
/** Диагностика: что уже закэшировано. */
export function cacheStats() {
    return [...cache.entries()].map(([root, s]) => ({
        root,
        bsl: s.bslFiles !== null,
        objects: s.objects !== null,
        overrides: s.overrideModules !== null,
        help_index: s.helpIndex !== null,
        from_disk: s.fromDisk,
        computed: s.computed,
    }));
}
//# sourceMappingURL=cache.js.map