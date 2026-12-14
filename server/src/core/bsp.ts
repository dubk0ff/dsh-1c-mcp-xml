/**
 * Классификация кода БСП и состав подсистем БСП.
 *
 * Требования: ТЗ-справка-и-БСП §4.
 *
 * Ключевой принцип (§1.8): «типовой» НЕ доказывается отсутствием маркеров.
 * Правило 7 даёт `typical_or_unknown` с уверенностью `unknown` — это
 * осознанно честнее, чем назвать доработку типовым кодом и сломать
 * обновляемость.
 *
 * Версия БСП статически недоступна (§1.9): она хранится в данных ИБ.
 * Поле `bsp_version` всегда null со способом получения (ошибка R-7 ТЗ,
 * где предлагалось вычислить её из версии конфигурации).
 */

import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { McpError, type RootRole } from '../shared/types.js';
import { isFile, scanLines, stripBom, xmlSynonymLite } from './fsUtils.js';
import type { LoadedRoot } from './workspace.js';
import type { ObjectCache } from './metadata.js';

// ------------------------------------------------------------ ресурс префиксов

/** Хардкод-резерв: используется только если JSON-ресурс не найден рядом. */
const FALLBACK_PREFIXES: readonly string[] = [
  'ОбщегоНазначения',
  'Печать',
  'ОбменДанными',
  'РаботаСФайлами',
  'УправлениеДоступом',
  'Пользователи',
  'СтандартныеПодсистемы',
  'ИнтеграцияПодсистемБСП',
  'СтандартныеПодсистемыПовтИсп',
  'ОбновлениеИнформационнойБазы',
];

/**
 * Пути, где может лежать ресурс префиксов.
 *
 * `bsp.ts` попадает в разные места:
 *   - бандл:  dist/mcp-1c-xml.mjs  → от него: data/, src/data/, dist/data/;
 *   - tsc:    dist/core/bsp.js     → от него: ../data/, ../../src/data/.
 * Пробуем все варианты — лишние просто не существуют.
 */
function prefixCandidates(): string[] {
  let here = '';
  try {
    here = path.dirname(fileURLToPath(import.meta.url));
  } catch {
    // CJS-сборка: import.meta недоступен — работаем от каталога модуля.
    here = typeof __dirname === 'string' ? __dirname : process.cwd();
  }
  const rel = [
    ['data'],
    ['src', 'data'],
    ['dist', 'data'],
    ['..', 'data'],
    ['..', '..', 'src', 'data'],
    ['..', '..', 'data'],
  ];
  return rel.map((p) => path.join(here, ...p, 'bsp-prefixes.json'));
}

/**
 * Загружает список префиксов БСП.
 *
 * Список вынесен в `src/data/bsp-prefixes.json`, чтобы его можно было
 * расширять без пересборки (ТЗ §4.3.1). Ресурс ищется рядом с модулем;
 * если файла нет вовсе — берётся компактный резерв, чтобы сервер не падал.
 */
function loadPrefixes(): readonly string[] {
  for (const file of prefixCandidates()) {
    try {
      if (!existsSync(file)) continue;
      const parsed = JSON.parse(readFileSync(file, 'utf8')) as { prefixes?: unknown };
      if (Array.isArray(parsed.prefixes) && parsed.prefixes.length > 0) {
        return parsed.prefixes.filter((p): p is string => typeof p === 'string');
      }
    } catch {
      /* битый файл — пробуем следующий путь */
    }
  }
  return FALLBACK_PREFIXES;
}

/** Префиксы имён модулей БСП (правило 5). Расширяется правкой JSON. */
export const BSP_PREFIXES: readonly string[] = loadPrefixes();

/** Уровень уверенности (ТЗ §2.3). */
export type Confidence = 'proven' | 'inferred' | 'unknown';

// ------------------------------------------------------------------- маркеры

export interface MarkerDef {
  name: string;
  re: RegExp;
  /** Сколько вхождений нужно, чтобы маркер считался найденным. */
  minCount?: number;
}

/**
 * Маркеры БСП внутри кода (ТЗ §1.8).
 *
 * Пороги выбраны так, чтобы не срабатывало на случайное упоминание.
 * Замер по выгрузке ERP 2.5.22.193 подтверждает порог `ОбщегоНазначения.`
 * (3 вхождения): в модуле `ВКП_ОбщегоНазначенияСервер` расширения ЭС_ВКП
 * ровно 1 вхождение (`ОбщегоНазначения.ОписаниеТипаЧисло(15,3)`) —
 * при пороге 1 этот собственный модуль расширения был бы ошибочно
 * назван модулем БСП.
 */
export const BSP_MARKERS: readonly MarkerDef[] = [
  { name: 'ИнтеграцияПодсистемБСП.', re: /ИнтеграцияПодсистемБСП\./g },
  {
    name: 'ОбщегоНазначения.ПодсистемаСуществует',
    re: /ОбщегоНазначения\s*\.\s*ПодсистемаСуществует/g,
  },
  { name: 'СтандартныеПодсистемыПовтИсп.', re: /СтандартныеПодсистемыПовтИсп\./g },
  { name: 'ОбновлениеИнформационнойБазыБСП.', re: /ОбновлениеИнформационнойБазыБСП\./g },
  { name: 'БазовыеПраваВнешнихПользователейБСП', re: /БазовыеПраваВнешнихПользователейБСП/g },
  { name: 'ПроверкаВнедренияБСП', re: /ПроверкаВнедренияБСП/g },
  { name: 'ОбщегоНазначения.', re: /(?<!\.)ОбщегоНазначения\./g, minCount: 3 },
  { name: 'УправлениеДоступом.', re: /(?<!\.)УправлениеДоступом\./g, minCount: 2 },
  { name: 'ФункциональныеОпции.', re: /(?<!\.)ФункциональныеОпции\./g, minCount: 2 },
];

export interface MarkerHit {
  marker: string;
  count: number;
  /** До 10 первых номеров строк (1-based). */
  lines: number[];
}

/**
 * Имена подсистем в вызовах ПодсистемаСуществует("X").
 *
 * Именно `ОбщегоНазначения.ПодсистемаСуществует("…")` — единственная
 * фактическая форма, встреченная в выгрузке (26 раз в
 * СтандартныеПодсистемыСервер). Без префикса модуля вызов не матчится,
 * иначе в результат попадут одноимённые собственные функции.
 */
const SUBSYS_CALL_RE = /ОбщегоНазначения\s*\.\s*ПодсистемаСуществует\s*\(\s*"([^"]{1,200})"/g;

// ------------------------------------------------------------------ скан

export interface ModuleScan {
  markers: MarkerHit[];
  /** Имена подсистем, упомянутые в ОбщегоНазначения.ПодсистемаСуществует(). */
  bspSubsystems: string[];
  lines: number;
  /**
   * Число вызовов ИнтеграцияПодсистемБСП. (технология интеграции БСП).
   * Именно ЧИСЛО, а не флаг: в собственном модуле расширения такие вызовы
   * тоже встречаются, но «точкой интеграции» объект от этого не становится.
   */
  integration: number;
}

/**
 * Сканирует модуль на маркеры БСП.
 *
 * Один потоковый проход: строки не накапливаются, поэтому модули
 * на 103 211 строк (9,68 МБ) читаются без загрузки в память.
 */
export async function scanModuleForBsp(absPath: string): Promise<ModuleScan> {
  const counts = new Map<string, { count: number; lines: number[] }>();
  const subsystems = new Set<string>();
  let integrationCount = 0;

  const { totalLines } = await scanLines(absPath, (line, n) => {
    for (const def of BSP_MARKERS) {
      def.re.lastIndex = 0;
      let hits = 0;
      let m: RegExpExecArray | null;
      while ((m = def.re.exec(line)) !== null) {
        hits++;
        if (m[0].length === 0) def.re.lastIndex++;
      }
      if (hits === 0) continue;

      let entry = counts.get(def.name);
      if (!entry) {
        entry = { count: 0, lines: [] };
        counts.set(def.name, entry);
      }
      entry.count += hits;
      if (entry.lines.length < 10) entry.lines.push(n);
    }

    SUBSYS_CALL_RE.lastIndex = 0;
    let sm: RegExpExecArray | null;
    while ((sm = SUBSYS_CALL_RE.exec(line)) !== null) {
      const name = sm[1]?.trim();
      if (name) subsystems.add(name);
    }

    if (line.includes('ИнтеграцияПодсистемБСП.')) integrationCount++;
    return true;
  });

  const markers: MarkerHit[] = [];
  for (const def of BSP_MARKERS) {
    const entry = counts.get(def.name);
    if (!entry) continue;
    if (entry.count < (def.minCount ?? 1)) continue;
    markers.push({ marker: def.name, count: entry.count, lines: entry.lines });
  }

  return {
    markers,
    bspSubsystems: [...subsystems].sort(),
    lines: totalLines,
    integration: integrationCount,
  };
}

// -------------------------------------------------- разбор пути модуля кода

export interface ModulePathInfo {
  kind: string;
  objectName: string;
  formName: string | null;
  relPath: string;
}

/**
 * Разбирает путь на составляющие.
 *
 * Для не-.bsl пути (объект метаданных) имя объекта — последний сегмент:
 * подсистемы адресуются как Subsystems/A/Subsystems/B, поэтому брать
 * parts[1] нельзя — там окажется имя корневой подсистемы «A».
 */
export function parseModulePath(relPath: string): ModulePathInfo | null {
  const parts = relPath.replace(/\\/g, '/').split('/').filter((p) => p !== '');
  if (parts.length < 2) return null;

  const kind = parts[0] as string;
  const isBsl = /\.bsl$/i.test(parts[parts.length - 1] as string);

  // Для .bsl имя объекта — второй сегмент: <Kind>/<Имя>/Ext/...
  // Для объекта/подсистемы — последний сегмент.
  const objectName = isBsl ? (parts[1] as string) : (parts[parts.length - 1] as string);

  const formsIdx = parts.indexOf('Forms');
  const formName =
    formsIdx > 0 && formsIdx + 1 < parts.length ? (parts[formsIdx + 1] as string) : null;

  return { kind, objectName, formName, relPath: parts.join('/') };
}

// ------------------------------------------------------------ классификация

export type Verdict =
  | 'extension_override'
  | 'extension_own'
  | 'bsp_integration'
  | 'bsp_subsystem'
  | 'bsp_module'
  | 'bsp_likely'
  | 'typical_or_unknown';

export interface Evidence {
  rule: number;
  detail: string;
}

export interface ClassifyOptions {
  root: LoadedRoot;
  /** Путь к .bsl или к объекту метаданных относительно корня. */
  path: string;
  objectCache?: ObjectCache;
}

export interface ClassifyResult {
  mode: 'classify';
  path: string;
  root: string;
  root_role: RootRole;
  verdict: Verdict;
  confidence: Confidence;
  evidence: Evidence[];
  bsp: {
    is_bsp_module: boolean;
    is_bsp_integration_point: boolean;
    bsp_subsystems_referenced: string[];
    markers_found: MarkerHit[];
  };
  /** Всегда null: статически не выводится (§1.9). */
  bsp_version: null;
  bsp_version_source: 'unavailable';
  bsp_version_note: string;
  module: {
    /** false — у объекта нет собственного модуля (проверять нечего). */
    has_module: boolean;
    lines: number;
    /** Число обычных модулей объекта (ObjectModule, ManagerModule, …). */
    module_files: string[];
  };
  warnings: string[];
}

export const BSP_VERSION_NOTE =
  'Версия БСП хранится в данных информационной базы и заполняется при ' +
  'обновлении; в XML-выгрузке её нет. Получить в базе: ' +
  'СтандартныеПодсистемыСервер.ВерсияБиблиотеки()';

/**
 * Проверяет, что имя начинается с префикса расширения.
 *
 * Проблема, проверенная на данных: `NamePrefix` в Configuration.xml
 * НЕ совпадает с фактическими префиксами объектов. У расширения ЭС_ВКП
 * NamePrefix = «ЭС», а все собственные модули названы «ВКП_…»
 * (ВКП_ОбщегоНазначенияСервер, ВКП_РТУСервер и т. д.). Опора только на
 * NamePrefix давала бы `typical_or_unknown` для собственного кода расширения.
 *
 * Поэтому префиксы берутся из двух источников:
 *   1. NamePrefix из Configuration.xml (штатный);
 *   2. известные префиксы разработчика по имени объекта расширения —
 *      тот же список, что guessVendor() в metadata.ts.
 */
const VENDOR_PREFIXES = ['ВКП_', 'ЮИМ_', 'ЮИ_', 'ЭС_', 'EDiN_'] as const;

export function matchesExtensionPrefix(name: string, prefix: string | null): boolean {
  const lower = name.toLowerCase();
  if (prefix && lower.startsWith(prefix.toLowerCase())) return true;
  return VENDOR_PREFIXES.some((p) => lower.startsWith(p.toLowerCase()));
}

/**
 * Входит ли объект в подсистему БСП «СтандартныеПодсистемы».
 * Учитывается и сам корневой объект (ровно BSP_ROOT), и всё вложенное.
 */
export function isInsideBspSubsystem(relPath: string): boolean {
  const clean = relPath.replace(/\\/g, '/').replace(/\/+$/, '');
  return clean === BSP_ROOT || clean.startsWith(`${BSP_ROOT}/`);
}

/** Сам контейнер подсистем БСП (ровно Subsystems/СтандартныеПодсистемы). */
function isBspContainer(relPath: string): boolean {
  return relPath.replace(/\\/g, '/').replace(/\/+$/, '') === BSP_ROOT;
}

/**
 * Правила §4.3 — сверху вниз, первое сработавшее побеждает.
 *
 * 1. Объект расширения заимствован (ExtendedConfigurationObject) → extension_override, proven
 * 2. Имя объекта начинается с префикса расширения          → extension_own, proven
 * 3. Есть вызов ИнтеграцияПодсистемБСП                     → bsp_integration, proven
 * 4. Объект входит в подсистемы БСП                        → bsp_subsystem, proven
 * 5. Префикс имени модуля из списка БСП                    → bsp_module, inferred
 * 6. ≥ 3 различных маркеров БСП                            → bsp_likely, inferred
 * 7. Иначе                                                 → typical_or_unknown, unknown
 *
 * Дополнения относительно буквы ТЗ (обоснованы данными):
 *   - правила 1 и 2 работают только для корня-расширения: у базовой
 *     конфигурации нет ни префикса расширения, ни заимствования;
 *   - правило 4 срабатывает только при существующем объекте: в расширениях
 *     нет каталога Subsystems/СтандартныеПодсистемы, и «вложенность по пути»
 *     без проверки давала бы ложное срабатывание на любом несуществующем пути;
 *   - если у объекта нет ни одного модуля, скан не выполняется, а правила 3
 *     и 6 пропускаются: отсутствие кода — не доказательство «типовой».
 */
export async function classifyBsp(options: ClassifyOptions): Promise<ClassifyResult> {
  const { root } = options;
  const rawPath = options.path.replace(/\\/g, '/').replace(/^\/+/, '');
  if (rawPath === '') {
    throw new McpError(
      'INVALID_ARGUMENT',
      'Пустой путь',
      'Укажите путь вида CommonModules/Имя/Ext/Module.bsl или Subsystems/Имя.',
    );
  }

  const isBsl = /\.bsl$/i.test(rawPath);
  const relPath = rawPath.replace(/\.xml$/i, '').replace(/\/+$/, '');
  const absPath = path.resolve(root.path, relPath.split('/').join(path.sep));

  const info = parseModulePath(relPath);
  if (!info) {
    throw new McpError(
      'INVALID_ARGUMENT',
      `Не удалось разобрать путь: ${rawPath}`,
      'Укажите путь вида CommonModules/Имя/Ext/Module.bsl или Documents/Имя.',
    );
  }

  // Что именно проверяем: один модуль или все модули объекта.
  const evidence: Evidence[] = [];
  const warnings: string[] = [];

  let moduleFiles: string[] = [];
  let hasObject = false;

  if (isBsl) {
    if (!(await isFile(absPath))) {
      throw new McpError(
        'OBJECT_NOT_FOUND',
        `Модуль не найден: ${relPath}`,
        'Укажите существующий .bsl относительно корня или путь к объекту метаданных.',
      );
    }
    moduleFiles = [relPath];
    hasObject = true;
  } else {
    // Каталог объекта: собираем его собственные модули.
    moduleFiles = await collectObjectModules(root, relPath);
    hasObject = await isObjectPresent(root, relPath);
    if (!hasObject && moduleFiles.length === 0) {
      throw new McpError(
        'OBJECT_NOT_FOUND',
        `Объект не найден: ${relPath}`,
        'Укажите существующий .bsl, объект (<Kind>/<Имя>) или подсистему.',
      );
    }
  }

  const hasModule = moduleFiles.length > 0;

  // Скан нужен для правил 3 и 6 и для поля bsp в любом случае.
  let scan: ModuleScan = { markers: [], bspSubsystems: [], lines: 0, integration: 0 };
  if (hasModule) {
    scan = await scanMany(root, moduleFiles);
  }

  // --- правило 1: заимствованный объект расширения ---
  if (root.role === 'extension' && info.kind !== 'Subsystems') {
    const origin = await readOrigin(root, info.kind, info.objectName);
    if (origin === 'borrowed') {
      evidence.push({
        rule: 1,
        detail:
          `Объект ${info.kind}/${info.objectName} заимствован из базовой ` +
          'конфигурации (в XML есть <ExtendedConfigurationObject>)',
      });
      return buildResult({
        root,
        relPath,
        verdict: 'extension_override',
        confidence: 'proven',
        evidence,
        scan,
        hasModule,
        moduleFiles,
        warnings: [
          'Объект заимствован: правка живёт в расширении и не меняет типовой ' +
            'код. Обновляемость сохраняется.',
        ],
      });
    }

    // --- правило 2: имя с префиксом расширения ---
    if (matchesExtensionPrefix(info.objectName, root.name_prefix)) {
      const matched =
        root.name_prefix &&
        info.objectName.toLowerCase().startsWith(root.name_prefix.toLowerCase())
          ? `«${root.name_prefix}» (NamePrefix)`
          : `«${VENDOR_PREFIXES.find((p) =>
              info.objectName.toLowerCase().startsWith(p.toLowerCase()),
            )}» (префикс разработчика)`;
      evidence.push({
        rule: 2,
        detail: `Имя объекта начинается с префикса расширения ${matched}`,
      });
      return buildResult({
        root,
        relPath,
        verdict: 'extension_own',
        confidence: 'proven',
        evidence,
        scan,
        hasModule,
        moduleFiles,
        warnings: ['Собственный объект расширения — типовой код не затрагивается.'],
      });
    }
  }

  // --- правило 3: точка интеграции БСП ---
  if (scan.integration) {
    const hit = scan.markers.find((m) => m.marker === 'ИнтеграцияПодсистемБСП.');
    evidence.push({
      rule: 3,
      detail:
        'Найден вызов ИнтеграцияПодсистемБСП' +
        (hit && hit.lines.length > 0 ? ` (строки ${hit.lines.join(', ')})` : ''),
    });
    return buildResult({
      root,
      relPath,
      verdict: 'bsp_integration',
      confidence: 'proven',
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        'Это штатная точка интеграции с БСП. Доработки размещайте в расширении: ' +
          'правка прямо в модуле сломает обновляемость.',
      ],
    });
  }

  // --- правило 4: объект входит в подсистемы БСП и существует ---
  // Путь .bsl прокручиваем до своего объекта (<Kind>/<Имя>), иначе проверка
  // существования смотрела бы на каталог модуля.
  const ownerPath = isBsl ? `${info.kind}/${info.objectName}` : info.relPath;
  if (isInsideBspSubsystem(ownerPath) && (await isObjectPresent(root, ownerPath))) {
    evidence.push({
      rule: 4,
      detail: `Путь проходит через ${BSP_ROOT} и объект существует: ${ownerPath}`,
    });
    return buildResult({
      root,
      relPath,
      verdict: 'bsp_subsystem',
      confidence: 'proven',
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        'Объект входит в состав подсистемы «Стандартные подсистемы» (БСП). ' +
          'Правка ломает обновляемость.',
      ],
    });
  }

  // --- правило 5: префикс имени объекта БСП ---
  // Проверяем имя ОБЪЕКТА (CommonModules/СтандартныеПодсистемыКлиент), а не
  // весь путь. Сам контейнер Subsystems/СтандартныеПодсистемы сюда не
  // попадает: он либо уже отбит правилом 4, либо БСП в конфигурации нет.
  const prefixHit = isBspContainer(relPath)
    ? undefined
    : BSP_PREFIXES.find((p) =>
        info.objectName.toLowerCase().startsWith(p.toLowerCase()),
      );
  if (prefixHit) {
    evidence.push({
      rule: 5,
      detail: `Имя объекта «${info.objectName}» начинается с префикса БСП «${prefixHit}»`,
    });
    return buildResult({
      root,
      relPath,
      verdict: 'bsp_module',
      confidence: 'inferred',
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        'Классификация по имени модуля: возможны исключения. ' +
          'Проверьте маркеры в разделе bsp.',
      ],
    });
  }

  // --- правило 6: ≥3 различных маркеров БСП ---
  if (hasModule && scan.markers.length >= 3) {
    evidence.push({
      rule: 6,
      detail:
        `Различных маркеров БСП: ${scan.markers.length} ` +
        `(${scan.markers.map((m) => m.marker).join(', ')})`,
    });
    return buildResult({
      root,
      relPath,
      verdict: 'bsp_likely',
      confidence: 'inferred',
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        'Код активно использует БСП, но это не доказывает типовое ' +
          'происхождение. Проверяйте индивидуально.',
      ],
    });
  }

  // --- правило 7: ничего не сработало ---
  evidence.push({
    rule: 7,
    detail: hasModule
      ? 'Ни один признак БСП не сработал'
      : 'У объекта нет модулей — проверить признаки БСП в коде нельзя',
  });
  return buildResult({
    root,
    relPath,
    verdict: 'typical_or_unknown',
    confidence: 'unknown',
    evidence,
    scan,
    hasModule,
    moduleFiles,
    warnings: [
      'Отсутствие маркеров БСП НЕ доказывает типовое происхождение. ' +
        'Модуль может быть как типовым кодом конфигурации, так и доработкой: ' +
        'по выгрузке это не устанавливается.',
    ],
  });
}

const BSP_ROOT = 'Subsystems/СтандартныеПодсистемы';

/**
 * Существует ли объект.
 *
 * Для .bsl — сам файл.
 * Для объекта — рядом лежащий <Kind>/<Имя>.xml ЛИБО каталог <Имя>/.
 *
 * ВАЖНО: XML объекта лежит НЕ внутри его каталога, а рядом с ним.
 * Проверено: Subsystems/СтандартныеПодсистемы.xml существует, а
 * Subsystems/СтандартныеПодсистемы/СтандартныеПодсистемы.xml — нет.
 * И наоборот: у подсистем БСП XML есть у всех 69, а каталог — только у 30
 * (у которых есть Ext/). Поэтому признак существования — ЛЮБОЙ из двух.
 */
async function isObjectPresent(root: LoadedRoot, relPath: string): Promise<boolean> {
  const clean = relPath.replace(/\\/g, '/').replace(/\/+$/, '');
  const abs = path.resolve(root.path, clean.split('/').join(path.sep));

  if (/\.bsl$/i.test(clean)) return isFile(abs);

  const parts = clean.split('/');
  const name = parts[parts.length - 1] as string;
  const parentRel = parts.slice(0, -1).join('/');
  const parentAbs = path.resolve(root.path, parentRel.split('/').join(path.sep));

  // Плоская схема: XML рядом с каталогом объекта.
  if (await isFile(path.join(parentAbs, `${name}.xml`))) return true;
  // Вложенная защита: XML внутри каталога (у объектов верхнего уровня).
  if (await isFile(path.join(abs, `${name}.xml`))) return true;

  try {
    const { stat } = await import('node:fs/promises');
    return (await stat(abs)).isDirectory();
  } catch {
    return false;
  }
}

// Собирает модули объекта: <rel>/Ext/<X>Module.bsl и
// <rel>/Forms/<Форма>/Ext/Form/Module.bsl.
async function collectObjectModules(root: LoadedRoot, relPath: string): Promise<string[]> {
  const { readdir, stat } = await import('node:fs/promises');
  const clean = relPath.replace(/\\/g, '/').replace(/\/+$/, '');
  const dirAbs = path.resolve(root.path, clean.split('/').join(path.sep));
  const out: string[] = [];

  const isDir = async (p: string): Promise<boolean> => {
    try {
      return (await stat(p)).isDirectory();
    } catch {
      return false;
    }
  };

  // Ext/<X>Module.bsl, но НЕ Ext/Form/Module.bsl и не Ext/Help.
  const extDir = path.join(dirAbs, 'Ext');
  if (await isDir(extDir)) {
    try {
      for (const e of await readdir(extDir, { withFileTypes: true })) {
        if (!e.isFile()) continue;
        if (!/Module\.bsl$/i.test(e.name)) continue;
        out.push(`${clean}/Ext/${e.name}`);
      }
    } catch {
      /* нет Ext */
    }
  }

  // Forms/<Форма>/Ext/Form/Module.bsl
  const formsDir = path.join(dirAbs, 'Forms');
  if (await isDir(formsDir)) {
    try {
      for (const e of await readdir(formsDir, { withFileTypes: true })) {
        if (!e.isDirectory()) continue;
        const rel = `${clean}/Forms/${e.name}/Ext/Form/Module.bsl`;
        if (await isFile(path.resolve(root.path, rel.split('/').join(path.sep)))) out.push(rel);
      }
    } catch {
      /* нет Forms */
    }
  }

  out.sort((a, b) => a.localeCompare(b, 'ru'));
  return out;
}

/** Сканирует несколько модулей, объединяя результаты. */
async function scanMany(root: LoadedRoot, files: readonly string[]): Promise<ModuleScan> {
  const merged = new Map<string, MarkerHit>();
  const subsystems = new Set<string>();
  let lines = 0;
  let integration = 0;

  for (const rel of files) {
    const abs = path.resolve(root.path, rel.split('/').join(path.sep));
    const one = await scanModuleForBsp(abs);
    lines += one.lines;
    integration += one.integration;
    for (const s of one.bspSubsystems) subsystems.add(s);
    for (const hit of one.markers) {
      const prev = merged.get(hit.marker);
      if (prev) prev.count += hit.count;
      else merged.set(hit.marker, { ...hit, lines: [...hit.lines] });
    }
  }

  return {
    markers: [...merged.values()],
    bspSubsystems: [...subsystems].sort(),
    lines,
    integration,
  };
}

/** Читает признак заимствования из XML объекта расширения. */
async function readOrigin(
  root: LoadedRoot,
  kind: string,
  name: string,
): Promise<'borrowed' | 'own' | null> {
  const abs = path.resolve(root.path, kind, `${name}.xml`);
  try {
    const xml = stripBom(await readFile(abs, 'utf8'));
    // Признак заимствования — ExtendedConfigurationObject, не ObjectBelonging.
    return /<ExtendedConfigurationObject>[^<]+<\/ExtendedConfigurationObject>/.test(xml)
      ? 'borrowed'
      : 'own';
  } catch {
    return null;
  }
}

function buildResult(args: {
  root: LoadedRoot;
  relPath: string;
  verdict: Verdict;
  confidence: Confidence;
  evidence: Evidence[];
  scan: ModuleScan;
  hasModule: boolean;
  moduleFiles: readonly string[];
  warnings: string[];
}): ClassifyResult {
  const v = args.verdict;
  return {
    mode: 'classify',
    path: args.relPath,
    root: args.root.root_id,
    root_role: args.root.role,
    verdict: v,
    confidence: args.confidence,
    evidence: args.evidence,
    bsp: {
      is_bsp_module:
        v === 'bsp_module' ||
        v === 'bsp_integration' ||
        v === 'bsp_subsystem' ||
        v === 'bsp_likely',
      // «Точка интеграции» — только у модуля, который сам признан модулем
      // или подсистемой БСП. Собственный модуль расширения вызывает
      // ИнтеграцияПодсистемБСП.*, но точкой интеграции БСП не является.
      is_bsp_integration_point:
        args.scan.integration > 0 &&
        (v === 'bsp_module' || v === 'bsp_integration' || v === 'bsp_subsystem'),
      bsp_subsystems_referenced: args.scan.bspSubsystems,
      markers_found: args.scan.markers,
    },
    bsp_version: null,
    bsp_version_source: 'unavailable',
    bsp_version_note: BSP_VERSION_NOTE,
    module: {
      has_module: args.hasModule,
      lines: args.scan.lines,
      module_files: [...args.moduleFiles],
    },
    warnings: args.warnings,
  };
}

// ------------------------------------------------------- состав подсистем

export interface BspSubsystemItem {
  name: string;
  synonym: string | null;
  /** Путь к XML подсистемы относительно корня. */
  path: string | null;
  /** Найдена ли подсистема в выгрузке (XML или каталог). */
  present: boolean;
  /**
   * Есть ли у подсистемы собственный <Имя>.xml.
   *
   * Проверенный факт: из 69 подсистем БСП XML есть у ВСЕХ 69
   * (`Subsystems/СтандартныеПодсистемы/Subsystems/<Имя>.xml`), а каталог
   * `<Имя>/` — только у 30. Каталог появляется, когда у подсистемы есть
   * Ext/ (справка, командный интерфейс). Отсутствие каталога НЕ значит,
   * что подсистемы нет.
   */
  has_xml: boolean;
  /** Есть ли каталог <Имя>/ (значит, есть Ext/). */
  has_dir: boolean;
  has_help: boolean;
  help_path: string | null;
  /** Число вложенных подсистем первого уровня по ChildObjects. */
  sub_count: number;
}

export interface BspSubsystemsResult {
  mode: 'subsystems';
  total: number;
  returned: number;
  source: string | null;
  /** Сколько подсистем реально найдено в выгрузке. */
  present_total: number;
  /** Сколько с каталогом (есть Ext/). */
  with_dir_total: number;
  with_help_total: number;
  confidence: Confidence;
  note: string | null;
  items: BspSubsystemItem[];
}

const BSP_ROOT_XML = `${BSP_ROOT}.xml`;

/**
 * Состав БСП (ТЗ §4.6): читаем ChildObjects файла СтандартныеПодсистемы.xml,
 * а НЕ обходим каталог — иначе потеряем подсистемы без Ext/ и захватим лишнее.
 *
 * Проверено на выгрузке ERP 2.5.22.193:
 *   - ChildObjects перечисляет 69 подсистем;
 *   - XML есть у всех 69 (Subsystems/СтандартныеПодсистемы/Subsystems/<Имя>.xml);
 *   - каталогов <Имя>/ — 30 (у них есть Ext/CommandInterface.xml или справка);
 *   - справка Ext/Help/ru.html — у 24.
 *
 * Отсюда два вывода, расходящихся с ТЗ:
 *   - «каталогов только 30, значит 39 подсистем отсутствуют» — НЕВЕРНО:
 *     отсутствуют не подсистемы, а каталоги Ext/;
 *   - «справка у 22 из 69» (§11.5, T-13) — фактически 24 из 69.
 */
export async function listBspSubsystems(
  root: LoadedRoot,
  options: { search?: string; withHelpOnly?: boolean } = {},
): Promise<BspSubsystemsResult> {
  const xmlAbs = path.resolve(root.path, BSP_ROOT_XML.split('/').join(path.sep));

  if (!(await isFile(xmlAbs))) {
    return {
      mode: 'subsystems',
      total: 0,
      returned: 0,
      source: null,
      present_total: 0,
      with_dir_total: 0,
      with_help_total: 0,
      confidence: 'unknown',
      note:
        `Файл ${BSP_ROOT_XML} не найден в корне ${root.root_id}: ` +
        'конфигурация не содержит БСП либо это расширение.',
      items: [],
    };
  }

  const xml = stripBom(await readFile(xmlAbs, 'utf8'));

  const childBlock = /<ChildObjects>([\s\S]*?)<\/ChildObjects>/.exec(xml);
  const names: string[] = [];
  if (childBlock && childBlock[1] !== undefined) {
    const re = /<Subsystem>([^<]+)<\/Subsystem>/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(childBlock[1])) !== null) {
      const n = m[1]?.trim();
      if (n) names.push(n);
    }
  }

  const nested = `${BSP_ROOT}/Subsystems`;
  const dirs = await listNestedDirs(root, nested);

  const items: BspSubsystemItem[] = [];
  let presentTotal = 0;
  let withDirTotal = 0;
  let withHelpTotal = 0;

  for (const name of names) {
    const objRel = `${nested}/${name}.xml`;
    const dirRel = `${nested}/${name}`;

    const xmlAbsOne = path.resolve(root.path, objRel.split('/').join(path.sep));
    const dirAbs = path.resolve(root.path, dirRel.split('/').join(path.sep));

    const hasXml = await isFile(xmlAbsOne);
    const hasDir = dirs.has(name);
    const present = hasXml || hasDir;

    let synonym: string | null = null;
    let subCount = 0;
    if (hasXml) {
      // Синоним и вложенные подсистемы — из XML: он есть всегда,
      // в отличие от каталога.
      const objXml = await readFileSafe(xmlAbsOne);
      if (objXml) {
        synonym = xmlSynonymLite(objXml);
        const cb = /<ChildObjects>([\s\S]*?)<\/ChildObjects>/.exec(objXml);
        if (cb && cb[1] !== undefined) {
          subCount = (cb[1].match(/<Subsystem>/g) ?? []).length;
        }
      }
    }

    const hasHelp = await isFile(path.join(dirAbs, 'Ext', 'Help', 'ru.html'));

    if (present) presentTotal++;
    if (hasDir) withDirTotal++;
    if (hasHelp) withHelpTotal++;

    items.push({
      name,
      synonym,
      path: hasXml ? objRel : hasDir ? dirRel : null,
      present,
      has_xml: hasXml,
      has_dir: hasDir,
      has_help: hasHelp,
      help_path: hasHelp ? `${dirRel}/Ext/Help/ru.html` : null,
      sub_count: subCount,
    });
  }

  let filtered = items;
  if (options.search) {
    const needle = options.search.toLowerCase();
    filtered = filtered.filter(
      (i) =>
        i.name.toLowerCase().includes(needle) ||
        (i.synonym ?? '').toLowerCase().includes(needle),
    );
  }
  if (options.withHelpOnly) filtered = filtered.filter((i) => i.has_help);

  // has_help зависит от параметра, поэтому returned считаем после фильтра,
  // а total — это полный состав ChildObjects (свойство конфигурации).
  const returned = filtered.length;

  const missing = names.length - presentTotal;
  const parts: string[] = [];
  if (missing > 0) {
    parts.push(
      `Из ${names.length} подсистем ChildObjects не найдено в выгрузке: ${missing}.`,
    );
  }
  parts.push(
    `Справка (Ext/Help/ru.html) есть у ${withHelpTotal} из ${presentTotal}; ` +
      `каталог Ext/ — у ${withDirTotal}. Остальные существуют только XML-файлом.`,
  );

  return {
    mode: 'subsystems',
    total: names.length,
    returned,
    source: BSP_ROOT_XML,
    present_total: presentTotal,
    with_dir_total: withDirTotal,
    with_help_total: withHelpTotal,
    confidence: 'proven',
    note: parts.join(' '),
    items: filtered,
  };
}

/** Каталоги внутри <BSP_ROOT>/Subsystems. */
async function listNestedDirs(root: LoadedRoot, nested: string): Promise<Set<string>> {
  const { readdir } = await import('node:fs/promises');
  const dir = path.resolve(root.path, nested.split('/').join(path.sep));
  const out = new Set<string>();
  try {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (e.isDirectory()) out.add(e.name);
    }
  } catch {
    /* каталога нет */
  }
  return out;
}

async function readFileSafe(abs: string): Promise<string | null> {
  try {
    return stripBom(await readFile(abs, 'utf8'));
  } catch {
    return null;
  }
}

/** Имена присутствующих подсистем БСП — для подсказок в ошибках. */
export async function bspSubsystemNames(root: LoadedRoot): Promise<string[]> {
  const res = await listBspSubsystems(root);
  return res.items.filter((i) => i.present).map((i) => i.name);
}
