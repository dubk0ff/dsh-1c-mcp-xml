/**
 * Чтение модулей и оглавление процедур.
 *
 * Требования: MCP-server-functions.md §3.4, §3.6.
 * Ключевое: модуль на 103 211 строк не читается целиком, если нужен диапазон.
 */
import { isFile, readLineRange, scanLines, withLineNumbers, countLines } from './fsUtils.js';
import { OVERRIDE_ANNOTATIONS } from '../shared/types.js';
/**
 * Объявление процедуры/функции. Вызов Имя(...) объявлением не считается.
 * Скобка может быть и в следующей строке (многострочный заголовок).
 */
const DECLARATION_RE = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i;
/**
 * Заголовок, у которого объявление есть, а скобка ещё не встречена.
 * Служит для распознавания многострочных заголовков вида:
 *   Процедура Имя(
 *       Параметр1,
 *       Параметр2)
 */
const HEADER_ONLY_RE = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*$/i;
/** Директивы компиляции — НЕ переопределения. */
const DIRECTIVE_RE = /^\s*&(НаКлиенте|НаСервере|НаСервереБезКонтекста|НаКлиентеНаСервереБезКонтекста|НаКлиентеНаСервере)\s*$/i;
/** Аннотация переопределения с именем целевого метода. */
const ANNOTATION_RE = new RegExp(`^\\s*&(${OVERRIDE_ANNOTATIONS.join('|')})\\s*\\(\\s*"([^"]*)"\\s*\\)`);
/**
 * Конец процедуры/функции.
 *
 * ВАЖНО: НЕ использовать `\b` — в JavaScript граница слова понимает только
 * ASCII-символы ([A-Za-z0-9_]), а кириллица в \w не входит. Поэтому
 * /КонецПроцедуры\b/ НИКОГДА не совпадает и сканер навсегда остаётся
 * «внутри» первой процедуры. Вместо \b — явный lookahead по символам,
 * которых не может быть в продолжении идентификатора.
 */
const END_RE = /^\s*(КонецПроцедуры|КонецФункции)(?![A-Za-zА-Яа-яЁё0-9_])/i;
/** Директивы препроцессора, не влияющие на структуру процедур. */
const PREPROC_RE = /^\s*#(Область|КонецОбласти|Если|КонецЕсли|Иначе|Вставка|КонецВставки|Удаление|КонецУдаления)/i;
/** Разбирает список параметров из заголовка объявления. */
export function parseParams(header) {
    const open = header.indexOf('(');
    if (open < 0)
        return [];
    const close = header.lastIndexOf(')');
    // Незакрытая скобка — многострочный заголовок; берём всё до конца строки.
    const inner = (close > open ? header.slice(open + 1, close) : header.slice(open + 1)).trim();
    if (inner === '')
        return [];
    return inner
        .split(',')
        .map((p) => p.trim())
        .filter((p) => p !== '');
}
/**
 * Сканирует модуль и возвращает оглавление процедур.
 *
 * Однопроходный алгоритм: накапливаем «преамбулу» (директивы, аннотации,
 * doc-комментарий) и при встрече объявления создаём запись.
 *
 * Устойчивость (требование P0-1 ТЗ):
 *   - отсутствие КонецПроцедуры НЕ блокирует поиск следующих объявлений:
 *     при встрече нового объявления предыдущая открытая процедура
 *     считается закрытой (end_line = lineNo - 1);
 *   - многострочные заголовки (`Процедура Имя(` с переносом параметров)
 *     распознаются, параметры собираются до закрывающей скобки;
 *   - результат помечается `incomplete`, если структура неполна.
 */
export async function listProceduresDetailed(absPath, options = {}) {
    const includeAnnotations = options.includeAnnotations !== false;
    const result = [];
    let pendingDirective = null;
    let pendingAnnotation = null;
    let pendingTarget = null;
    let pendingDoc = [];
    /** Индекс последней незакрытой процедуры. */
    let openIdx = -1;
    /** true, если предыдущая процедура была закрыта неявно новым объявлением. */
    let sawUnclosed = false;
    /** Незакрытый многострочный заголовок: собираем параметры. */
    let headerBuf = null;
    let headerStartLine = 0;
    let headerDirective = null;
    let headerAnnotation = null;
    let headerTarget = null;
    let headerDoc = [];
    /** Регистрирует новое объявление, закрывая предыдущее при необходимости. */
    const pushDecl = (name, isFunction, headerText, lineNo) => {
        if (openIdx >= 0) {
            // Предыдущая процедура не была закрыта — закрываем её неявно.
            const prev = result[openIdx];
            if (prev && prev.end_line === null) {
                prev.end_line = lineNo - 1;
                sawUnclosed = true;
            }
        }
        result.push({
            name,
            line: lineNo,
            end_line: null,
            is_function: isFunction,
            is_export: /Экспорт/i.test(headerText),
            compilation_directive: headerDirective ?? pendingDirective,
            annotation: headerAnnotation ?? pendingAnnotation,
            annotation_target: headerTarget ?? pendingTarget,
            parameters: parseParams(headerText),
            doc_comment: headerDoc.length > 0
                ? headerDoc.join('\n')
                : pendingDoc.length > 0
                    ? pendingDoc.join('\n')
                    : null,
        });
        openIdx = result.length - 1;
        pendingDirective = null;
        pendingAnnotation = null;
        pendingTarget = null;
        pendingDoc = [];
    };
    await scanLines(absPath, (line, lineNo) => {
        const trimmed = line.trim();
        // --- Продолжение многострочного заголовка: ищем закрывающую скобку ---
        if (headerBuf !== null) {
            headerBuf += ' ' + trimmed;
            if (trimmed.includes(')')) {
                const closeIdx = headerBuf.indexOf(')');
                const head = headerBuf.slice(0, closeIdx + 1);
                // Имя уже извлечено ранее
                const nameMatch = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i.exec(head);
                if (nameMatch && nameMatch[1] && nameMatch[2]) {
                    pushDecl(nameMatch[2], nameMatch[1].toLowerCase() === 'функция', head, headerStartLine);
                }
                headerBuf = null;
            }
            else if (lineNo - headerStartLine > 20) {
                // Слишком длинный заголовок — прекращаем сбор, регистрируем как есть.
                const nameMatch = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i.exec(headerBuf);
                if (nameMatch && nameMatch[1] && nameMatch[2]) {
                    pushDecl(nameMatch[2], nameMatch[1].toLowerCase() === 'функция', headerBuf, headerStartLine);
                }
                headerBuf = null;
            }
            return;
        }
        // --- Внутри тела процедуры ---
        if (openIdx >= 0) {
            if (END_RE.test(line)) {
                const rec = result[openIdx];
                if (rec)
                    rec.end_line = lineNo;
                openIdx = -1;
            }
            // Прочие строки (включая вложенные объявления) игнорируются только
            // до закрытия. Ниже, при новом объявлении, процедура закроется неявно.
            return;
        }
        // --- Преамбула ---
        if (trimmed === '') {
            pendingDoc = [];
            return;
        }
        if (trimmed.startsWith('//')) {
            pendingDoc.push(trimmed.replace(/^\/\/\s?/, ''));
            return;
        }
        // Директивы препроцессора не сбрасывают преамбулу.
        if (PREPROC_RE.test(line))
            return;
        const dir = DIRECTIVE_RE.exec(line);
        if (dir) {
            pendingDirective = dir[1] ?? null;
            return;
        }
        if (includeAnnotations) {
            const ann = ANNOTATION_RE.exec(line);
            if (ann && ann[1]) {
                pendingAnnotation = ann[1];
                pendingTarget = (ann[2] ?? '').trim() || null;
                return;
            }
        }
        // Многострочный заголовок: есть имя, нет скобки.
        const headerOnly = HEADER_ONLY_RE.exec(line);
        if (headerOnly && headerOnly[1] && headerOnly[2]) {
            headerBuf = trimmed;
            headerStartLine = lineNo;
            headerDirective = pendingDirective;
            headerAnnotation = pendingAnnotation;
            headerTarget = pendingTarget;
            headerDoc = pendingDoc;
            return;
        }
        const decl = DECLARATION_RE.exec(line);
        if (decl && decl[1] && decl[2]) {
            pushDecl(decl[2], decl[1].toLowerCase() === 'функция', line, lineNo);
            return;
        }
        // Прочий значимый текст сбрасывает накопленную преамбулу.
        pendingDoc = [];
    });
    // --- Оценка полноты результата ---
    let incomplete = false;
    const notes = [];
    if (openIdx >= 0) {
        incomplete = true;
        notes.push('модуль оборван на середине процедуры (нет КонецПроцедуры/КонецФункции)');
    }
    if (sawUnclosed) {
        incomplete = true;
        notes.push('обнаружены объявления без парной КонецПроцедуры/КонецФункции');
    }
    if (headerBuf !== null) {
        incomplete = true;
        notes.push('незакрытый многострочный заголовок процедуры');
    }
    return {
        procedures: result,
        incomplete,
        parse_note: notes.length > 0 ? notes.join('; ') : null,
    };
}
/**
 * Совместимая обёртка: возвращает только список процедур.
 * Сохранена для существующих вызовов и тестов.
 */
export async function listProcedures(absPath, options = {}) {
    const detailed = await listProceduresDetailed(absPath, options);
    return detailed.procedures;
}
/**
 * Читает модуль: диапазон строк либо оглавление + начало для крупных файлов.
 *
 * @param maxLinesWithoutRange  сколько строк отдать, если диапазон не указан
 *                              и модуль слишком велик
 */
export async function readModule(absPath, relPath, options = {}) {
    const maxBytes = options.maxBytes ?? 1_000_000;
    const maxLinesWithoutRange = options.maxLinesWithoutRange ?? 1000;
    let from;
    let to;
    if (options.aroundLine !== undefined) {
        const ctx = options.contextLines ?? 40;
        from = Math.max(1, options.aroundLine - ctx);
        to = options.aroundLine + ctx;
    }
    else if (options.fromLine !== undefined || options.toLine !== undefined) {
        from = Math.max(1, options.fromLine ?? 1);
        to = options.toLine ?? from + maxLinesWithoutRange - 1;
    }
    else {
        // Диапазон не задан — читаем начало.
        from = 1;
        to = maxLinesWithoutRange;
    }
    const slice = await readLineRange(absPath, from, to);
    // Ограничение по объёму: обрезаем построчно, не разрывая строку.
    let lines = slice.lines;
    let truncated = slice.truncated;
    const bytes = (arr) => arr.reduce((sum, l) => sum + Buffer.byteLength(l, 'utf8') + 1, 0);
    if (bytes(lines) > maxBytes) {
        const kept = [];
        let used = 0;
        for (const l of lines) {
            const b = Buffer.byteLength(l, 'utf8') + 1;
            if (used + b > maxBytes)
                break;
            kept.push(l);
            used += b;
        }
        lines = kept;
        truncated = true;
    }
    const actualTo = from + lines.length - 1;
    return {
        file_path: relPath,
        total_lines: slice.totalLines,
        from_line: from,
        to_line: actualTo,
        content: withLineNumbers(lines, from),
        truncated,
        next_call_hint: truncated
            ? { from_line: actualTo + 1, to_line: actualTo + maxLinesWithoutRange }
            : null,
        encoding: 'utf-8-bom',
        eol: 'crlf',
    };
}
export { isFile, countLines };
//# sourceMappingURL=modules.js.map