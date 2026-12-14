/**
 * Поиск по коду модулей.
 *
 * Требования: MCP-server-functions.md §3.5.
 *
 * Ключевые решения по производительности:
 *   - один проход по файлу: контекст «до» и «после» собирается в буфер,
 *     без повторного чтения файла;
 *   - ранний выход, как только набрано limit совпадений — поиск по
 *     19 025 модулям не должен читать всё дерево;
 *   - результаты детерминированно отсортированы.
 */

import * as path from 'node:path';

import { collectFiles, scanLines } from './fsUtils.js';
import { bslFilesOf, overrideModulesOf } from './cache.js';
import type { LoadedRoot } from './workspace.js';

export type SearchMode = 'substring' | 'word' | 'regex';

export interface SearchHit {
  root: string;
  file_path: string;
  line: number;
  match_text: string;
  context_before: string[];
  context_after: string[];
  is_override: boolean;
}

export interface SearchOptions {
  query: string;
  mode?: SearchMode;
  roots: readonly LoadedRoot[];
  pathPrefix?: string | undefined;
  onlyOverrides?: boolean;
  contextLines?: number;
  caseSensitive?: boolean;
  limit?: number;
  offset?: number;
  fileTimeoutMs?: number;
}

export interface SearchResult {
  hits: SearchHit[];
  total: number;
  scanned_files: number;
  truncated: boolean;
  /** true, если поиск остановлен досрочно по limit (total — нижняя оценка). */
  stopped_early: boolean;
  /**
   * true, если `total` — нижняя оценка, а не точное число совпадений
   * (поиск остановлен досрочно). Требование P0-2: агент не должен
   * принимать `total` за полное число.
   */
  total_is_lower_bound: boolean;
  /**
   * Пояснение. Заполняется ВСЕГДА при stopped_early, чтобы агент понимал,
   * как получить полное число.
   */
  note: string | null;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildMatcher(options: {
  query: string;
  mode: SearchMode;
  caseSensitive: boolean;
}): (line: string) => string | null {
  const { query, mode, caseSensitive } = options;

  if (mode === 'regex') {
    let re: RegExp;
    try {
      re = new RegExp(query, caseSensitive ? '' : 'i');
    } catch (e) {
      throw new Error(`Некорректное регулярное выражение: ${(e as Error).message}`);
    }
    return (line: string) => {
      const m = re.exec(line);
      return m ? m[0] : null;
    };
  }

  if (mode === 'word') {
    const re = new RegExp(
      `(?<![\\p{L}\\p{N}_])${escapeRegex(query)}(?![\\p{L}\\p{N}_])`,
      caseSensitive ? 'u' : 'iu',
    );
    return (line: string) => {
      const m = re.exec(line);
      return m ? m[0] : null;
    };
  }

  const needle = caseSensitive ? query : query.toLowerCase();
  return (line: string) => {
    const hay = caseSensitive ? line : line.toLowerCase();
    const idx = hay.indexOf(needle);
    return idx >= 0 ? line.slice(idx, idx + needle.length) : null;
  };
}

/**
 * Ищет совпадения по всем модулям указанных корней.
 *
 * Собирает контекст «до» и «после» за ОДИН проход: для каждой находки
 * хранится буфер предыдущих строк, а последующие дочитываются, пока
 * обрабатывается та же находка.
 */
export async function searchCode(options: SearchOptions): Promise<SearchResult> {
  const mode = options.mode ?? 'substring';
  const contextLines = Math.min(options.contextLines ?? 3, 20);
  // Дефолт повышен с 50 до 100 (требование P0-2 §4.2): 50 совпадений
  // слишком часто оказываются нижней оценкой, а не полным числом.
  const limit = Math.min(options.limit ?? 100, 500);
  const offset = options.offset ?? 0;
  const caseSensitive = options.caseSensitive ?? false;
  const fileTimeoutMs = options.fileTimeoutMs ?? 5000;

  const match = buildMatcher({ query: options.query, mode, caseSensitive });
  const hits: SearchHit[] = [];
  let total = 0;
  let scannedFiles = 0;
  let stoppedEarly = false;

  const need = offset + limit; // сколько совпадений нужно увидеть

  for (const root of options.roots) {
    // Переопределения существуют ТОЛЬКО в расширениях: аннотации
    // &Вместо/&После — механизм расширений, в основной конфигурации
    // их не бывает. Проверку роли делаем ДО обхода дерева, иначе
    // тратим ~8 с на обход 19 025 модулей ради нуля результатов.
    if (options.onlyOverrides && root.role !== 'extension') {
      continue;
    }

    let files = await bslFilesOf(root);

    if (options.pathPrefix) {
      const prefix = options.pathPrefix.replace(/\/\*\*$/, '');
      files = files.filter((f) => f.startsWith(prefix));
    }

    let overrideFiles: Set<string> | null = null;
    if (options.onlyOverrides) {
      const mods = await overrideModulesOf(root);
      overrideFiles = new Set(mods.keys());
      files = files.filter((f) => overrideFiles?.has(f));
    }

    for (const rel of files) {
      if (stoppedEarly) break;
      scannedFiles++;
      const abs = path.join(root.path, rel.split('/').join(path.sep));

      const started = Date.now();

      /** Находки текущего файла с уже собранным контекстом. */
      interface Pending {
        line: number;
        text: string;
        before: string[];
        after: string[];
        needAfter: number;
      }
      const pending: Pending[] = [];
      const beforeBuf: string[] = [];

      await scanLines(abs, (line, n) => {
        if (Date.now() - started > fileTimeoutMs) return false;

        // Дочитываем «после» для уже найденных записей.
        let stillNeed = false;
        for (const p of pending) {
          if (p.needAfter > 0) {
            p.after.push(line);
            p.needAfter--;
          }
          if (p.needAfter > 0) stillNeed = true;
        }

        const found = match(line);
        if (found !== null && (stillNeed || pending.length < need)) {
          pending.push({
            line: n,
            text: found,
            before: beforeBuf.slice(-contextLines),
            after: [],
            needAfter: contextLines,
          });
        }

        beforeBuf.push(line);
        if (beforeBuf.length > contextLines) beforeBuf.shift();

        // Достаточно данных: выходим, если все находки набрали контекст
        // и у нас уже есть limit+offset совпадений.
        const allHaveContext = pending.every((p) => p.needAfter === 0);
        if (pending.length >= need && allHaveContext) return false;

        return true;
      });

      for (const p of pending) {
        total++;
        if (total > offset && hits.length < limit) {
          hits.push({
            root: root.root_id,
            file_path: rel,
            line: p.line,
            match_text: p.text,
            context_before: p.before,
            context_after: p.after,
            is_override: overrideFiles !== null,
          });
        }
      }

      if (hits.length >= limit) {
        stoppedEarly = true;
        break;
      }
    }
  }

  // Детерминированный порядок: root → file_path → line.
  hits.sort((a, b) => {
    const r = a.root.localeCompare(b.root, 'ru');
    if (r !== 0) return r;
    const f = a.file_path.localeCompare(b.file_path, 'ru');
    if (f !== 0) return f;
    return a.line - b.line;
  });

  // Пояснение обязательно при досрочной остановке: агент должен понимать,
  // что `total` — нижняя оценка, и знать, как получить полное число.
  const note = stoppedEarly
    ? `total — нижняя оценка: поиск остановлен по limit=${limit}. ` +
      'Для полного числа увеличьте limit или задайте path_prefix. ' +
      `Просмотрено файлов: ${scannedFiles}.`
    : null;

  return {
    hits,
    total,
    scanned_files: scannedFiles,
    truncated: stoppedEarly || total > offset + hits.length,
    stopped_early: stoppedEarly,
    total_is_lower_bound: stoppedEarly,
    note,
  };
}
