/**
 * Поиск объектов метаданных по имени.
 *
 * Используется инструментами `find_object` (P1-2) и `read_metadata_object` (P1-1).
 *
 * Ключевые требования:
 *   - обход только нужных каталогов видов (613 файлов вместо 74 534);
 *   - поиск сразу во всех корнях, возвращать ВСЕ вхождения;
 *   - кэш `objectsOfKind` переиспользуется, своего слоя не создаём.
 */

import { objectsOfKind, overrideModulesOf } from './cache.js';
import { isFile, listKindDirs, safeJoin } from './fsUtils.js';
import { loadObject } from './metadata.js';
import type { ObjectCache } from './metadata.js';
import type { LoadedRoot } from './workspace.js';
import * as path from 'node:path';
import { stat } from 'node:fs/promises';

export interface FoundObject {
  root: string;
  root_role: string;
  kind: string;
  name: string;
  file_path: string;
  /** Для расширений: borrowed | own. Для базы — null. */
  origin: 'borrowed' | 'own' | null;
  /** Есть ли точки переопределения в этом объекте (только расширения). */
  has_overrides: boolean;
  override_count: number;
}

/** Виды объектов, по которым имеет смысл искать (без служебных каталогов). */
const SERVICE_DIRS = new Set(['Ext', 'ERP', 'cache', 'node_modules', 'dist']);

export interface FindOptions {
  name: string;
  exact?: boolean;
  roots?: readonly LoadedRoot[];
  /** Ограничить виды (например, ['Documents']). */
  kinds?: readonly string[];
  limit?: number;
  /** Считать признак переопределений (дороже: сканирует модули расширения). */
  withOverrides?: boolean;
}

export interface FindResult {
  items: FoundObject[];
  total: number;
  scanned_kinds: number;
  truncated: boolean;
}

/**
 * Виды объектов корня по каталогам верхнего уровня.
 *
 * ВАЖНО: не использует objectsOf, потому что тот выполняет полный обход
 * дерева (8,5 с). Здесь читается только корневой каталог — миллисекунды.
 */
async function kindsFromDirs(
  root: LoadedRoot,
  filter?: readonly string[],
): Promise<string[]> {
  const dirs = await listKindDirs(root.path);
  return dirs.filter((d) => {
    if (SERVICE_DIRS.has(d)) return false;
    if (filter && filter.length > 0 && !filter.includes(d)) return false;
    return true;
  });
}

/** Общий кэш разобранных объектов (переживает вызовы внутри процесса). */
const localObjectCache: ObjectCache = new Map();

/**
 * Определяет origin объекта расширения по его XML.
 * Признак заимствования — <ExtendedConfigurationObject>, НЕ ObjectBelonging
 * (зафиксированное архитектурное решение).
 */
async function originOf(
  root: LoadedRoot,
  kind: string,
  relPath: string,
): Promise<'borrowed' | 'own' | null> {
  if (root.role !== 'extension') return null;
  const obj = await loadObject(root, kind, relPath, localObjectCache);
  return obj?.origin ?? null;
}

/**
 * Ищет объекты по имени во всех корнях и видах.
 *
 * Оптимизация: если задан `kinds`, обходятся только эти каталоги.
 * Иначе — виды перебираются по одному через `objectsOfKind` (кэш),
 * а не полным обходом дерева.
 */
export async function findObjects(options: FindOptions): Promise<FindResult> {
  const exact = options.exact ?? false;
  const limit = Math.min(options.limit ?? 50, 500);
  const need = exact ? options.name : options.name.toLowerCase();
  const roots = options.roots ?? [];

  const items: FoundObject[] = [];
  let total = 0;
  let scannedKinds = 0;
  let truncated = false;

  for (const root of roots) {
    // Виды берём из каталогов верхнего уровня: это миллисекунды.
    // objectsOf здесь использовать нельзя — он обходит всё дерево (8,5 с).
    const kinds = await kindsFromDirs(root, options.kinds);

    for (const kind of kinds) {
      scannedKinds++;
      const inKind = await objectsOfKind(root, kind);

      let overrides: Map<string, number> | null = null;
      if (options.withOverrides && root.role === 'extension') {
        overrides = await overrideModulesOf(root);
      }

      for (const obj of inKind) {
        const matches = exact
          ? obj.name === options.name
          : obj.name.toLowerCase().includes(need);
        if (!matches) continue;

        total++;
        if (items.length >= limit) {
          truncated = true;
          continue;
        }

        // Признак переопределения: ищем модули этого объекта среди
        // модулей расширения с аннотациями.
        let overrideCount = 0;
        if (overrides) {
          const prefix = `${kind}/${obj.name}/`;
          for (const [rel, cnt] of overrides) {
            if (rel.startsWith(prefix)) overrideCount += cnt;
          }
        }

        items.push({
          root: root.root_id,
          root_role: root.role,
          kind,
          name: obj.name,
          file_path: obj.relPath,
          origin: await originOf(root, kind, obj.relPath),
          has_overrides: overrideCount > 0,
          override_count: overrideCount,
        });
      }
    }
  }

  return { items, total, scanned_kinds: scannedKinds, truncated };
}

/**
 * Ищет объект по пути `<Kind>/<Имя>.xml` либо по одному имени.
 *
 * Возвращает кандидатов. Если по имени найдено несколько — вызывающий
 * обязан вернуть неоднозначность, а не выбирать произвольно.
 *
 * Поддерживаются оба вида адресации (ТЗ-справка-и-БСП §5.4):
 *   - `<Kind>/<Имя>` — верхний уровень (быстро, через objectsOfKind);
 *   - вложенный путь — `Subsystems/A/Subsystems/B[/Subsystems/C]`,
 *     `<Kind>/<Имя>/<Kind2>/<Имя2>` (проверка по файловой системе).
 *
 * ВАЖНО про подсистемы: XML подсистемы лежит ПЛОСКО — рядом с её каталогом,
 * а не внутри него:
 *     Subsystems/Печать.xml        ← файл объекта
 *     Subsystems/Печать/           ← каталог (Ext, Subsystems, ...)
 * Поэтому для пути Subsystems/A проверяется `Subsystems/A.xml`, а не
 * `Subsystems/A/A.xml`. Наличие каталога без XML тоже допустимо — объект
 * всё равно существует (в ERP у 65 из 69 вложенных подсистем есть XML,
 * но каталог есть лишь у тех, у кого есть Ext).
 */
export async function resolveObject(
  root: LoadedRoot,
  pathOrName: string,
): Promise<{ candidates: FoundObject[] }> {
  const normalized = pathOrName.replace(/\\/g, '/').replace(/\.xml$/i, '').replace(/^\/+/, '');
  const slash = normalized.indexOf('/');

  if (slash > 0) {
    // Путь вида <Kind>/<Имя> — быстрая ветка через кэш вида.
    const kind = normalized.slice(0, slash);
    const name = normalized.slice(slash + 1);
    const inKind = await objectsOfKind(root, kind);
    const hit = inKind.find((o) => o.name === name);

    if (hit) {
      return {
        candidates: [
          {
            root: root.root_id,
            root_role: root.role,
            kind,
            name: hit.name,
            file_path: hit.relPath,
            origin: await originOf(root, kind, hit.relPath),
            has_overrides: false,
            override_count: 0,
          },
        ],
      };
    }

    // Может быть вложенный путь: подсистема, вложенный объект и т. п.
    const nested = await resolveNestedPath(root, normalized);
    if (nested) return { candidates: [nested] };
    return { candidates: [] };
  }

  // Только имя — искать по всем видам (регистронезависимо).
  const want = normalized.toLowerCase();
  const kinds = await kindsFromDirs(root);
  const found: FoundObject[] = [];

  for (const kind of kinds) {
    const inKind = await objectsOfKind(root, kind);
    for (const o of inKind) {
      if (o.name.toLowerCase() === want) {
        found.push({
          root: root.root_id,
          root_role: root.role,
          kind,
          name: o.name,
          file_path: o.relPath,
          origin: await originOf(root, kind, o.relPath),
          has_overrides: false,
          override_count: 0,
        });
      }
    }
  }

  return { candidates: found };
}

/**
 * Разрешает вложенный путь (подсистема любой глубины, объект внутри
 * подсистемы) по файловой системе.
 *
 * Возвращает `file_path` — путь XML-файла, если он есть, иначе путь каталога.
 * Отсутствие и файла, и каталога означает «объекта нет».
 */
async function resolveNestedPath(
  root: LoadedRoot,
  relPath: string,
): Promise<FoundObject | null> {
  const segments = relPath.split('/').filter((s) => s !== '' && s !== '.');
  if (segments.length < 2) return null;

  // Защита от выхода за корень.
  try {
    safeJoin(root.path, relPath);
  } catch {
    return null;
  }

  const kind = segments[0] as string;

  // --- 1. Подсистема: <...>/Subsystems/<Имя> (может быть вложенной) ---
  if (kind === 'Subsystems') {
    const name = segments[segments.length - 1] as string;
    const abs = path.resolve(root.path, relPath.split('/').join(path.sep));

    // Путь в метаданных = путь относительно каталога вида Subsystems:
    //   Subsystems/Печать            → Subsystems/Печать.xml
    //   Subsystems/A/Subsystems/B    → Subsystems/A/Subsystems/B.xml
    // Начальный `Subsystems` — это вид, он в имя файла не входит.
    const fileName = `${segments.slice(1).join('/')}.xml`;
    const fileAbs = path.resolve(root.path, kind, fileName.split('/').join(path.sep));

    if (await isFile(fileAbs)) {
      return {
        root: root.root_id,
        root_role: root.role,
        kind,
        name,
        // <Вид>/<путь объекта>.xml — так путь однозначно разбирается обратно.
        file_path: `${kind}/${fileName}`,
        origin: await originOf(root, kind, `${kind}/${fileName}`),
        has_overrides: false,
        override_count: 0,
      };
    }
    if (await isDir(abs)) {
      // Каталог без собственного XML — подсистема-контейнер
      // (ERP: Subsystems/СтандартныеПодсистемы). Объект существует.
      return {
        root: root.root_id,
        root_role: root.role,
        kind,
        name,
        file_path: relPath,
        origin: null,
        has_overrides: false,
        override_count: 0,
      };
    }
    return null;
  }

  // --- 2. Прочие вложенные пути: <Kind>/<Имя>/... ---
  // XML плоский: <Kind>/<Имя>.xml. Дополнительно проверяем вложенный вариант
  // на случай нестандартной выгрузки.
  const candidates = [`${segments.slice(0, 2).join('/')}.xml`, `${relPath}.xml`];
  for (const cand of candidates) {
    const abs = path.resolve(root.path, cand.split('/').join(path.sep));
    if (await isFile(abs)) {
      return {
        root: root.root_id,
        root_role: root.role,
        kind,
        name: segments[1] as string,
        file_path: cand,
        origin: await originOf(root, kind, cand),
        has_overrides: false,
        override_count: 0,
      };
    }
  }

  return null;
}

/** Проверяет, что путь — существующий каталог. */
async function isDir(abs: string): Promise<boolean> {
  try {
    return (await stat(abs)).isDirectory();
  } catch {
    return false;
  }
}
