/**
 * Чтение модулей и оглавление процедур.
 *
 * Требования: MCP-server-functions.md §3.4, §3.6.
 * Ключевое: модуль на 103 211 строк не читается целиком, если нужен диапазон.
 */

import { isFile, readLineRange, scanLines, withLineNumbers, countLines } from './fsUtils.js';
import { OVERRIDE_ANNOTATIONS, type OverrideAnnotation } from '../shared/types.js';

/**
 * Объявление процедуры/функции. Вызов Имя(...) объявлением не считается.
 * Скобка может быть и в следующей строке (многострочный заголовок).
 */
const DECLARATION_RE =
  /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i;

/**
 * Заголовок, у которого объявление есть, а скобка ещё не встречена.
 * Служит для распознавания многострочных заголовков вида:
 *   Процедура Имя(
 *       Параметр1,
 *       Параметр2)
 */
const HEADER_ONLY_RE =
  /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*$/i;

/** Директивы компиляции — НЕ переопределения. */
const DIRECTIVE_RE =
  /^\s*&(НаКлиенте|НаСервере|НаСервереБезКонтекста|НаКлиентеНаСервереБезКонтекста|НаКлиентеНаСервере)\s*$/i;

/** Аннотация переопределения с именем целевого метода. */
const ANNOTATION_RE = new RegExp(
  `^\\s*&(${OVERRIDE_ANNOTATIONS.join('|')})\\s*\\(\\s*"([^"]*)"\\s*\\)`,
);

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

export interface ProcedureInfo {
  name: string;
  line: number;
  end_line: number | null;
  is_function: boolean;
  is_export: boolean;
  compilation_directive: string | null;
  annotation: OverrideAnnotation | null;
  annotation_target: string | null;
  parameters: string[];
  doc_comment: string | null;
}

export interface ProceduresResult {
  procedures: ProcedureInfo[];
  /**
   * true, если оглавление может быть неполным:
   *   - последняя процедура не закрыта (файл оборван);
   *   - обнаружено объявление без парной КонецПроцедуры/КонецФункции.
   */
  incomplete: boolean;
  /** Пояснение к incomplete, null при полном результате. */
  parse_note: string | null;
}

/** Разбирает список параметров из заголовка объявления. */
export function parseParams(header: string): string[] {
  const open = header.indexOf('(');
  if (open < 0) return [];
  const close = header.lastIndexOf(')');
  // Незакрытая скобка — многострочный заголовок; берём всё до конца строки.
  const inner = (close > open ? header.slice(open + 1, close) : header.slice(open + 1)).trim();
  if (inner === '') return [];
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
export async function listProceduresDetailed(
  absPath: string,
  options: { includeAnnotations?: boolean } = {},
): Promise<ProceduresResult> {
  const includeAnnotations = options.includeAnnotations !== false;
  const result: ProcedureInfo[] = [];

  let pendingDirective: string | null = null;
  let pendingAnnotation: OverrideAnnotation | null = null;
  let pendingTarget: string | null = null;
  let pendingDoc: string[] = [];
  /** Индекс последней незакрытой процедуры. */
  let openIdx = -1;
  /** true, если предыдущая процедура была закрыта неявно новым объявлением. */
  let sawUnclosed = false;
  /** Незакрытый многострочный заголовок: собираем параметры. */
  let headerBuf: string | null = null;
  let headerStartLine = 0;
  let headerDirective: string | null = null;
  let headerAnnotation: OverrideAnnotation | null = null;
  let headerTarget: string | null = null;
  let headerDoc: string[] = [];

  /** Регистрирует новое объявление, закрывая предыдущее при необходимости. */
  const pushDecl = (
    name: string,
    isFunction: boolean,
    headerText: string,
    lineNo: number,
  ): void => {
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
      doc_comment:
        headerDoc.length > 0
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
        const nameMatch =
          /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i.exec(head);
        if (nameMatch && nameMatch[1] && nameMatch[2]) {
          pushDecl(
            nameMatch[2],
            nameMatch[1].toLowerCase() === 'функция',
            head,
            headerStartLine,
          );
        }
        headerBuf = null;
      } else if (lineNo - headerStartLine > 20) {
        // Слишком длинный заголовок — прекращаем сбор, регистрируем как есть.
        const nameMatch =
          /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i.exec(
            headerBuf,
          );
        if (nameMatch && nameMatch[1] && nameMatch[2]) {
          pushDecl(
            nameMatch[2],
            nameMatch[1].toLowerCase() === 'функция',
            headerBuf,
            headerStartLine,
          );
        }
        headerBuf = null;
      }
      return;
    }

    // --- Внутри тела процедуры ---
    if (openIdx >= 0) {
      if (END_RE.test(line)) {
        const rec = result[openIdx];
        if (rec) rec.end_line = lineNo;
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
    if (PREPROC_RE.test(line)) return;

    const dir = DIRECTIVE_RE.exec(line);
    if (dir) {
      pendingDirective = dir[1] ?? null;
      return;
    }

    if (includeAnnotations) {
      const ann = ANNOTATION_RE.exec(line);
      if (ann && ann[1]) {
        pendingAnnotation = ann[1] as OverrideAnnotation;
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
      pushDecl(
        decl[2],
        decl[1].toLowerCase() === 'функция',
        line,
        lineNo,
      );
      return;
    }

    // Прочий значимый текст сбрасывает накопленную преамбулу.
    pendingDoc = [];
  });

  // --- Оценка полноты результата ---
  let incomplete = false;
  const notes: string[] = [];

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
export async function listProcedures(
  absPath: string,
  options: { includeAnnotations?: boolean } = {},
): Promise<ProcedureInfo[]> {
  const detailed = await listProceduresDetailed(absPath, options);
  return detailed.procedures;
}

export interface ModuleText {
  file_path: string;
  total_lines: number;
  from_line: number;
  to_line: number;
  content: string;
  truncated: boolean;
  next_call_hint: { from_line: number; to_line: number } | null;
  encoding: string;
  eol: string;
}

/**
 * Читает модуль: диапазон строк либо оглавление + начало для крупных файлов.
 *
 * @param maxLinesWithoutRange  сколько строк отдать, если диапазон не указан
 *                              и модуль слишком велик
 */
export async function readModule(
  absPath: string,
  relPath: string,
  options: {
    fromLine?: number | undefined;
    toLine?: number | undefined;
    aroundLine?: number | undefined;
    contextLines?: number | undefined;
    maxBytes?: number | undefined;
    maxLinesWithoutRange?: number | undefined;
  } = {},
): Promise<ModuleText> {
  const maxBytes = options.maxBytes ?? 1_000_000;
  const maxLinesWithoutRange = options.maxLinesWithoutRange ?? 1000;

  let from: number;
  let to: number;

  if (options.aroundLine !== undefined) {
    const ctx = options.contextLines ?? 40;
    from = Math.max(1, options.aroundLine - ctx);
    to = options.aroundLine + ctx;
  } else if (options.fromLine !== undefined || options.toLine !== undefined) {
    from = Math.max(1, options.fromLine ?? 1);
    to = options.toLine ?? from + maxLinesWithoutRange - 1;
  } else {
    // Диапазон не задан — читаем начало.
    from = 1;
    to = maxLinesWithoutRange;
  }

  const slice = await readLineRange(absPath, from, to);

  // Ограничение по объёму: обрезаем построчно, не разрывая строку.
  let lines = slice.lines;
  let truncated = slice.truncated;
  const bytes = (arr: string[]): number =>
    arr.reduce((sum, l) => sum + Buffer.byteLength(l, 'utf8') + 1, 0);

  if (bytes(lines) > maxBytes) {
    const kept: string[] = [];
    let used = 0;
    for (const l of lines) {
      const b = Buffer.byteLength(l, 'utf8') + 1;
      if (used + b > maxBytes) break;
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
