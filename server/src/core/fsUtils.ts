/**
 * Файловые утилиты: потоковое чтение, учёт BOM/CRLF, безопасные пути.
 *
 * Требования (MCP-server-functions.md, §6.3):
 *   - read-only: ничего не пишем в корни;
 *   - защита от path traversal;
 *   - модули до 9,68 МБ не грузим целиком, если нужен диапазон строк.
 */

import { createReadStream } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import * as path from 'node:path';
import * as readline from 'node:readline';

import { McpError } from '../shared/types.js';

/** Пути в ответах — всегда в POSIX-стиле. */
export function toPosix(p: string): string {
  return p.split(path.sep).join('/');
}

/**
 * Проверяет, что итоговый путь не выходит за пределы корня.
 * Бросает PATH_FORBIDDEN при попытке обхода.
 */
export function safeJoin(root: string, relative: string): string {
  const rootAbs = path.resolve(root);
  const target = path.resolve(rootAbs, relative.split('/').join(path.sep));

  const rel = path.relative(rootAbs, target);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new McpError(
      'PATH_FORBIDDEN',
      `Путь выходит за пределы корня: ${relative}`,
      'Указывайте путь относительно корня выгрузки.',
    );
  }
  return target;
}

/** Существует ли файл (без исключения). */
export async function isFile(absPath: string): Promise<boolean> {
  try {
    return (await stat(absPath)).isFile();
  } catch {
    return false;
  }
}

/**
 * Рекурсивно собирает файлы с указанным расширением.
 * Возвращает пути относительно корня в POSIX-стиле.
 * Каталоги, недоступные для чтения, молча пропускаются.
 *
 * ВНИМАНИЕ: полный обход базы — 67 445 каталогов и ~8,5 с на Windows.
 * Если нужен только конкретный вид объектов, используйте collectInKind().
 */
export async function collectFiles(
  root: string,
  extension: string,
  options: { skipDirs?: ReadonlySet<string> } = {},
): Promise<string[]> {
  const found: string[] = [];
  const wantExt = extension.toLowerCase();

  const walk = async (absDir: string, relDir: string): Promise<void> => {
    let entries;
    try {
      entries = await readdir(absDir, { withFileTypes: true });
    } catch {
      return;
    }

    // Разделяем: сначала файлы (их можно обработать сразу), затем каталоги.
    const subdirs: Array<{ abs: string; rel: string }> = [];

    for (const entry of entries) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (options.skipDirs?.has(entry.name)) continue;
        subdirs.push({ abs: path.join(absDir, entry.name), rel });
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(wantExt)) {
        found.push(rel);
      }
    }

    // Обход подкаталогов параллельно — существенно быстрее на Windows,
    // где стоимость определяется числом операций чтения каталогов.
    await Promise.all(subdirs.map((d) => walk(d.abs, d.rel)));
  };

  await walk(path.resolve(root), '');
  found.sort((a, b) => a.localeCompare(b, 'ru'));
  return found;
}

/**
 * Собирает файлы только внутри указанных подкаталогов верхнего уровня.
 *
 * Пример: collectInKind(root, 'Documents', '.xml') обходит
 * <root>/Documents вместо всего дерева — ~613 файлов вместо 74 534.
 */
export async function collectInKind(
  root: string,
  kindDirs: readonly string[],
  extension: string,
): Promise<string[]> {
  const out: string[] = [];
  for (const kind of kindDirs) {
    const sub = await collectFiles(
      path.join(path.resolve(root), kind),
      extension,
    );
    for (const rel of sub) out.push(`${kind}/${rel}`);
  }
  out.sort((a, b) => a.localeCompare(b, 'ru'));
  return out;
}

/** Перечисляет каталоги верхнего уровня (виды объектов). */
export async function listKindDirs(root: string): Promise<string[]> {
  try {
    const entries = await readdir(path.resolve(root), { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, 'ru'));
  } catch {
    return [];
  }
}

export interface LineScanResult {
  /** Число строк в файле. */
  totalLines: number;
  /** Был ли остановлен досрочно (onLine вернул false). */
  stopped: boolean;
}

/**
 * Потоковое построчное чтение.
 * onLine вызывается для каждой строки; возврат false останавливает чтение.
 */
export async function scanLines(
  absPath: string,
  onLine: (line: string, lineNumber: number) => boolean | void,
): Promise<LineScanResult> {
  const stream = createReadStream(absPath, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  let lineNumber = 0;
  let stopped = false;

  return new Promise<LineScanResult>((resolve, reject) => {
    rl.on('line', (line: string) => {
      lineNumber++;
      if (stopped) return;
      // Срезаем BOM, если строка первая и он есть.
      const clean = lineNumber === 1 ? stripBom(line) : line;
      if (onLine(clean, lineNumber) === false) {
        stopped = true;
        rl.close();
      }
    });
    rl.on('close', () => resolve({ totalLines: lineNumber, stopped }));
    rl.on('error', reject);
    stream.on('error', reject);
  });
}

/** Убирает BOM в начале строки. */
export function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/**
 * Синоним (ru) из XML — локальная копия логики workspace.xmlSynonym.
 *
 * Зачем дублировать: workspace.ts сам импортирует cache.ts, а тот — этот
 * модуль. Импорт workspace из fsUtils замкнул бы цикл. Функция здесь,
 * чтобы bsp.ts читал синонимы без риска circular import.
 */
export function xmlSynonymLite(xml: string, lang = 'ru'): string | null {
  const syn = /<Synonym(?:\s[^>]*)?>([\s\S]*?)<\/Synonym>/.exec(xml);
  if (!syn || syn[1] === undefined) return null;

  const itemRe = /<v8:item>([\s\S]*?)<\/v8:item>/g;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(syn[1])) !== null) {
    const block = m[1] ?? '';
    const langMatch = /<v8:lang>([^<]*)<\/v8:lang>/.exec(block);
    if (!langMatch || langMatch[1] !== lang) continue;
    const content = /<v8:content>([\s\S]*?)<\/v8:content>/.exec(block);
    if (!content || content[1] === undefined) return null;
    const value = content[1].trim();
    return value === '' ? null : value;
  }
  return null;
}

/** Считает число строк в файле, не загружая его целиком. */
export async function countLines(absPath: string): Promise<number> {
  const { totalLines } = await scanLines(absPath, () => true);
  return totalLines;
}

export interface SliceResult {
  lines: string[];
  fromLine: number;
  toLine: number;
  totalLines: number;
  truncated: boolean;
}

/**
 * Читает диапазон строк [from, to] включительно.
 *
 * ВАЖНО: чтобы вернуть корректный `totalLines`, чтение НЕ прекращается
 * досрочно — иначе для модуля в 103 211 строк мы получили бы 1001.
 * Строки за пределами диапазона отбрасываются, но файл дочитывается
 * ради точного счётчика строк.
 */
export async function readLineRange(
  absPath: string,
  from: number,
  to: number,
): Promise<SliceResult> {
  const collected: string[] = [];

  const { totalLines } = await scanLines(absPath, (line, n) => {
    if (n >= from && n <= to) collected.push(line);
    return true;
  });

  return {
    lines: collected,
    fromLine: from,
    toLine: Math.min(to, totalLines),
    totalLines,
    truncated: to < totalLines,
  };
}

/** Формат вывода: "N\tтекст" — обязательная нумерация строк. */
export function withLineNumbers(lines: string[], fromLine: number): string {
  return lines.map((l, i) => `${fromLine + i}\t${l}`).join('\n');
}
