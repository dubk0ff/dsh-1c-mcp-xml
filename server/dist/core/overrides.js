/**
 * Сканер переопределений и разрешение базового метода.
 *
 * ЯДРО СИСТЕМЫ. Подтверждено прототипом: разрешение по относительному пути
 * даёт 52/52 на реальных данных (bench-report.txt).
 *
 * Правило (TZ v3.1 §4):
 *   относительный путь расширения от его корня == относительный путь базы
 * Никогда не выбирать кандидата произвольно.
 */
import * as path from 'node:path';
import { BEHAVIOR_NOTES, OVERRIDE_ANNOTATIONS, } from '../shared/types.js';
import { isFile, scanLines } from './fsUtils.js';
import { bslFilesOf } from './cache.js';
/**
 * Аннотация переопределения с именем метода:
 *   &Вместо("Имя")   &После( "Имя" )   &ИзменениеИКонтроль("Имя")
 *
 * Директивы компиляции (&НаКлиенте, &НаСервере, &НаСервереБезКонтекста)
 * в этот шаблон НЕ попадают — они не являются переопределениями.
 */
const ANNOTATION_RE = new RegExp(`^\\s*&(${OVERRIDE_ANNOTATIONS.join('|')})\\s*\\(\\s*"([^"]*)"\\s*\\)`);
/**
 * Объявление метода: Процедура|Функция Имя( — регистронезависимо.
 * Вызов `Имя(...)` объявлением не считается.
 */
const DECLARATION_RE = /^\s*(?:Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*\(/i;
/** Находит все точки переопределения в модуле расширения. */
export async function scanModuleForOverrides(absPath) {
    const points = [];
    await scanLines(absPath, (line, lineNumber) => {
        const m = ANNOTATION_RE.exec(line);
        if (m && m[1] && m[2] !== undefined) {
            points.push({
                annotation: m[1],
                method_name: m[2].trim(),
                ext_line: lineNumber,
            });
        }
    });
    return points;
}
/** Ищет объявление метода в файле. Поиск регистронезависимый. */
export async function findDeclaration(absPath, methodName) {
    const wanted = methodName.toLowerCase();
    const found = [];
    const { totalLines } = await scanLines(absPath, (line, lineNumber) => {
        const m = DECLARATION_RE.exec(line);
        if (m && m[1] && m[1].toLowerCase() === wanted) {
            found.push({ line: lineNumber, declaration: line.trim() });
            return false;
        }
        return true;
    });
    const first = found[0];
    return first ? { line: first.line, declaration: first.declaration, totalLines } : null;
}
/** Разбирает относительный путь модуля на составляющие. */
export function parseModulePath(relPath) {
    const parts = relPath.split('/');
    // Ожидаемый вид: <Kind>/<Name>/... или <Kind>/<Name>/Forms/<Form>/Ext/Form/Module.bsl
    const object_kind = parts[0] ?? null;
    const object_name = parts.length > 1 ? (parts[1] ?? null) : null;
    let form_name = null;
    const formsIdx = parts.indexOf('Forms');
    if (formsIdx >= 0 && parts.length > formsIdx + 1) {
        form_name = parts[formsIdx + 1] ?? null;
    }
    return { object_kind, object_name, form_name };
}
/**
 * Разрешает одну точку переопределения.
 *
 * @param extRelPath  путь модуля расширения ОТНОСИТЕЛЬНО корня расширения
 *                    (без первого сегмента-имени корня)
 */
export async function resolvePoint(point, extRelPath, extTotalLines, baseRoot, cache) {
    const parsed = parseModulePath(extRelPath);
    const record = {
        annotation: point.annotation,
        method_name: point.method_name,
        ext_path: extRelPath,
        ext_line: point.ext_line,
        ext_total_lines: extTotalLines,
        base_path: extRelPath, // путь совпадает — это и есть правило разрешения
        base_line: null,
        base_total_lines: null,
        base_declaration: null,
        resolved: false,
        reason: null,
        behavior_note: BEHAVIOR_NOTES[point.annotation],
        object_kind: parsed.object_kind,
        object_name: parsed.object_name,
        form_name: parsed.form_name,
    };
    if (!baseRoot) {
        record.reason = 'base_root_missing';
        return record;
    }
    const absBase = path.join(baseRoot.path, extRelPath.split('/').join(path.sep));
    if (!(await isFile(absBase))) {
        record.reason = 'base_not_found';
        return record;
    }
    // Кэш по абсолютному пути + имени метода: один файл может содержать
    // несколько переопределений, а модуль базы бывает на 17 728 строк.
    const key = `${absBase}\u0000${point.method_name.toLowerCase()}`;
    if (!cache.has(key)) {
        cache.set(key, await findDeclaration(absBase, point.method_name));
    }
    const hit = cache.get(key) ?? null;
    if (hit) {
        record.resolved = true;
        record.base_line = hit.line;
        record.base_total_lines = hit.totalLines;
        record.base_declaration = hit.declaration;
    }
    else {
        // Файл есть, объявления нет. Не подставляем ничего наугад.
        record.reason = 'method_not_found';
    }
    return record;
}
/** Сканирует расширение целиком и разрешает все точки. */
export async function scanExtension(extRoot, baseRoot, options = {}) {
    const resolveBase = options.resolveBase !== false;
    const cache = options.cache ?? new Map();
    const records = [];
    const bslFiles = await bslFilesOf(extRoot);
    for (const rel of bslFiles) {
        const abs = path.join(extRoot.path, rel.split('/').join(path.sep));
        const points = await scanModuleForOverrides(abs);
        if (points.length === 0)
            continue;
        // Число строк модуля расширения нужно один раз на файл.
        const extScan = await scanLines(abs, () => true);
        const extTotalLines = extScan.totalLines;
        for (const point of points) {
            records.push(await resolvePoint(point, rel, extTotalLines, resolveBase ? baseRoot : null, cache));
        }
    }
    const byAnnotation = {};
    for (const a of OVERRIDE_ANNOTATIONS)
        byAnnotation[a] = 0;
    let resolved = 0;
    for (const r of records) {
        byAnnotation[r.annotation] = (byAnnotation[r.annotation] ?? 0) + 1;
        if (r.resolved)
            resolved++;
    }
    return { records, byAnnotation, resolved };
}
//# sourceMappingURL=overrides.js.map