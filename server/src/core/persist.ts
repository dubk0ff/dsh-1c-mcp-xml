/**
 * Персистентный (дисковый) кэш результатов дорогих операций.
 *
 * Задача: после первого запуска сервер не платит за повторный обход дерева
 * (67 445 каталогов) и сканирование модулей.
 *
 * Кэшируются РЕЗУЛЬТАТЫ операций, не содержимое файлов:
 *   - списки путей .bsl / .xml;
 *   - объекты метаданных и объекты по видам;
 *   - карта переопределений;
 *   - разобранные объекты метаданных.
 *
 * Ключевые требования (ТЗ-кэширование):
 *   - read-only по отношению к корням выгрузки; запись только в cache/;
 *   - атомарная запись (tmp + rename);
 *   - устойчивость к повреждению: битый кэш игнорируется, сервер не падает;
 *   - версионирование формата;
 *   - хеширование имён (кириллица, слэши в путях).
 */

import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Версия формата кэша. При несовпадении кэш пересобирается.
 *
 * История:
 *   1 — bsl-files / xml-files / objects / kind-objects / overrides;
 *   2 — добавлена часть `help-index` (ТЗ-справка-и-БСП §12):
 *       карта «объект → есть ли Help.xml / какие языки есть».
 */
export const CACHE_FORMAT_VERSION = 2;

/**
 * Каталог кэша по умолчанию — рядом с модулем сервера, не с cwd.
 *
 * Модуль может оказаться в разных местах:
 *   - разработка: <проект>/dist/core/persist.js  → подняться на 2 уровня;
 *   - бандл:      <проект>/dist/mcp-1c-xml.mjs   → подняться на 1 уровень;
 *   - распакованный архив: та же схема.
 *
 * Поэтому ищем вверх ближайший каталог, содержащий package.json,
 * и кладём кэш рядом с ним.
 *
 * ВАЖНО: подходит только package.json самого сервера. По пути вверх могут
 * лежать чужие манифесты — например, когда сервер распакован внутрь пакета
 * другого проекта (плагина DSH) или в каталог с пустым/битым package.json.
 * Поэтому кандидат проверяется на имя пакета «mcp-1c-xml» и на валидный
 * JSON; иначе поиск продолжается, а при неудаче берётся каталог модуля.
 */
const PACKAGE_NAME = 'mcp-1c-xml';

/** true, если каталог содержит package.json именно этого сервера. */
function isOwnPackageDir(dir: string): boolean {
  try {
    const file = path.join(dir, 'package.json');
    if (!fs.existsSync(file)) return false;
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as { name?: unknown };
    return parsed?.name === PACKAGE_NAME;
  } catch {
    // Пустой или битый package.json — не наш, идём дальше.
    return false;
  }
}

function defaultCacheDir(): string {
  try {
    const here = path.dirname(fileURLToPath(import.meta.url));
    let dir = here;
    for (let i = 0; i < 4; i++) {
      if (isOwnPackageDir(dir)) {
        return path.join(dir, 'cache');
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
    // Свой package.json не найден — используем каталог модуля.
    return path.join(here, 'cache');
  } catch {
    return path.join(process.cwd(), 'cache');
  }
}

export interface CacheOptions {
  /** Отключить кэш полностью (--no-cache). */
  disabled: boolean;
  /** Игнорировать существующий кэш (--rebuild-cache). */
  rebuild: boolean;
  /** Переопределение каталога (--cache-dir). */
  dir: string;
}

const options: CacheOptions = {
  disabled: false,
  rebuild: false,
  dir: defaultCacheDir(),
};

/** Настраивает параметры кэша (вызывается из CLI). */
export function configureCache(opts: Partial<CacheOptions>): void {
  if (opts.disabled !== undefined) options.disabled = opts.disabled;
  if (opts.rebuild !== undefined) options.rebuild = opts.rebuild;
  if (opts.dir !== undefined) options.dir = opts.dir;
}

export function cacheOptions(): Readonly<CacheOptions> {
  return options;
}

/** true, если кэш отключён или конфигурация не готова к записи. */
function cacheDisabled(): boolean {
  return options.disabled;
}

// ------------------------------------------------------------------ хеши

/** Короткий хеш пути корня — 16 hex-символов SHA-256. */
export function rootHash(rootPath: string): string {
  const norm = path.resolve(rootPath).toLowerCase();
  return createHash('sha256').update(norm, 'utf8').digest('hex').slice(0, 16);
}

/** Хеш относительного пути в POSIX-стиле (для имени файла объекта). */
export function pathHash(relPath: string): string {
  return createHash('sha256').update(relPath, 'utf8').digest('hex').slice(0, 32);
}

// ------------------------------------------------------- структура каталога

interface IndexEntry {
  root_hash: string;
  root_id: string;
  root_path: string;
  last_seen: string;
}

interface CacheIndex {
  roots: IndexEntry[];
}

function indexPath(): string {
  return path.join(options.dir, 'index.json');
}

function rootDir(hash: string): string {
  return path.join(options.dir, hash);
}

function partPath(hash: string, part: string): string {
  return path.join(rootDir(hash), `${part}.json`);
}

function objectsDir(hash: string): string {
  return path.join(rootDir(hash), 'objects');
}

/** Гарантирует существование каталога кэша; создаёт .gitignore. */
export async function ensureCacheDir(): Promise<boolean> {
  if (cacheDisabled()) return false;
  try {
    await fsp.mkdir(options.dir, { recursive: true });
    const gi = path.join(options.dir, '.gitignore');
    if (!fs.existsSync(gi)) {
      await fsp.writeFile(gi, '# Кэш mcp-1c-xml — не коммитить\n*\n', 'utf8');
    }
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------- атомарная запись/чтение

/**
 * Атомарная запись JSON: во временный файл, затем rename.
 * Прерывание записи не оставит повреждённый кэш.
 */
export async function writeJson(absPath: string, data: unknown): Promise<void> {
  if (cacheDisabled()) return;

  const dir = path.dirname(absPath);
  await fsp.mkdir(dir, { recursive: true });

  const payload = { format_version: CACHE_FORMAT_VERSION, data };
  const tmp = `${absPath}.tmp`;

  try {
    await fsp.writeFile(tmp, JSON.stringify(payload), 'utf8');
    await fsp.rename(tmp, absPath);
  } catch {
    // Не удалось записать — не фатально, кэш просто не сохранится.
    try {
      await fsp.unlink(tmp);
    } catch {
      /* ignore */
    }
  }
}

/**
 * Чтение JSON с защитой от повреждения.
 * Любая ошибка (нет файла, битый JSON, чужая версия формата) → null.
 * Сервер не должен падать из-за кэша.
 */
export async function readJson<T>(absPath: string): Promise<T | null> {
  if (cacheDisabled()) return null;
  try {
    const raw = await fsp.readFile(absPath, 'utf8');
    const parsed = JSON.parse(raw) as { format_version?: number; data?: T };
    if (parsed.format_version !== CACHE_FORMAT_VERSION) {
      warn(`кэш ${path.basename(absPath)}: версия формата не совпадает, игнорирую`);
      return null;
    }
    if (parsed.data === undefined) return null;
    return parsed.data;
  } catch (e) {
    // Отсутствие файла — нормальная ситуация (первый запуск).
    const code = (e as NodeJS.ErrnoException).code;
    if (code !== 'ENOENT') {
      warn(`кэш ${path.basename(absPath)}: повреждён, игнорирую`);
    }
    return null;
  }
}

/** Предупреждение в stderr (диагностика кэша). */
function warn(msg: string): void {
  process.stderr.write(`mcp-1c-xml: ${msg}\n`);
}

// ---------------------------------------------------------- части кэша

export type CachePart =
  | 'bsl-files'
  | 'xml-files'
  | 'html-files'
  | 'objects'
  | 'overrides'
  | 'help-index'
  | string; // kind-objects/<Kind> обрабатывается отдельно

export async function readPart<T>(hash: string, part: CachePart): Promise<T | null> {
  return readJson<T>(partPath(hash, part));
}

export async function writePart(
  hash: string,
  part: CachePart,
  data: unknown,
): Promise<void> {
  if (cacheDisabled() || options.rebuild) {
    // При --rebuild-cache старые части не переиспользуем, но и не мешаем записи.
  }
  await writeJson(partPath(hash, part), data);
}

/** Часть «объекты по виду» — отдельный файл на вид. */
export async function readKindObjects<T>(
  hash: string,
  kind: string,
): Promise<T | null> {
  return readJson<T>(path.join(rootDir(hash), 'kind-objects', `${kind}.json`));
}

export async function writeKindObjects(
  hash: string,
  kind: string,
  data: unknown,
): Promise<void> {
  await writeJson(path.join(rootDir(hash), 'kind-objects', `${kind}.json`), data);
}

/** Разобранный объект метаданных. */
export async function readCachedObject<T>(
  hash: string,
  relPath: string,
): Promise<T | null> {
  return readJson<T>(path.join(objectsDir(hash), `${pathHash(relPath)}.json`));
}

export async function writeCachedObject(
  hash: string,
  relPath: string,
  data: unknown,
): Promise<void> {
  await writeJson(path.join(objectsDir(hash), `${pathHash(relPath)}.json`), data);
}

// ---------------------------------------------------------- реестр корней

async function loadIndex(): Promise<CacheIndex> {
  const idx = await readJson<CacheIndex>(indexPath());
  if (idx && Array.isArray(idx.roots)) return idx;
  return { roots: [] };
}

async function saveIndex(idx: CacheIndex): Promise<void> {
  await writeJson(indexPath(), idx);
}

/**
 * Регистрирует корень в реестре (для диагностируемости кэша).
 * Соответствие «хеш → путь» хранится явно.
 */
export async function registerRoot(rootPath: string, rootId: string): Promise<string> {
  const hash = rootHash(rootPath);
  if (cacheDisabled()) return hash;

  try {
    const idx = await loadIndex();
    const now = new Date().toISOString();
    const existing = idx.roots.find((r) => r.root_hash === hash);
    if (existing) {
      existing.last_seen = now;
      existing.root_id = rootId;
      existing.root_path = path.resolve(rootPath);
    } else {
      idx.roots.push({
        root_hash: hash,
        root_id: rootId,
        root_path: path.resolve(rootPath),
        last_seen: now,
      });
    }
    await saveIndex(idx);
  } catch {
    /* не фатально */
  }
  return hash;
}

// ------------------------------------------------------------ диагностика

export interface CacheDiag {
  dir: string;
  disabled: boolean;
  size_bytes: number;
  roots: number;
}

/** Текущий размер кэша и число зарегистрированных корней. */
export async function cacheDiagnostics(): Promise<CacheDiag> {
  let size = 0;
  let roots = 0;
  try {
    const idx = await loadIndex();
    roots = idx.roots.length;
    size = await dirSize(options.dir);
  } catch {
    /* ignore */
  }
  return { dir: options.dir, disabled: options.disabled, size_bytes: size, roots };
}

async function dirSize(dir: string): Promise<number> {
  let total = 0;
  const walk = async (d: string): Promise<void> => {
    let entries;
    try {
      entries = await fsp.readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else {
        try {
          total += (await fsp.stat(p)).size;
        } catch {
          /* ignore */
        }
      }
    }
  };
  await walk(dir);
  return total;
}

/** Человекочитаемый размер. */
export function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(1)} МБ`;
}
