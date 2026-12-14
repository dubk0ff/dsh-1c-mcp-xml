/**
 * Чтение встроенной справки 1С (Ext/Help/<lang>.html).
 *
 * Требования: ТЗ-справка-и-БСП §3.
 *
 * Проверенные факты о выгрузке (ERP, 19.10.2026):
 *   - Help.xml — указатель на язык: внутри только <Page>ru</Page>, текста нет;
 *   - рядом лежит Ext/Help/ru.html — это и есть текст;
 *   - справка есть у подсистемы, объекта и формы объекта (три уровня адресации);
 *   - в изученной выгрузке файл один — ru.html (lang=en не встречается);
 *   - справки в расширениях нет вовсе (0 Help.xml в трёх расширениях).
 *
 * Ключевой принцип: не выдавать догадку за факт. Если справки нет —
 * это HAS_NO_HELP (норма), а не ошибка и не «пустой ответ».
 */

import { readdir, readFile } from 'node:fs/promises';
import * as path from 'node:path';

import { McpError } from '../shared/types.js';
import { isFile, safeJoin, stripBom } from './fsUtils.js';
import { objectsOfKind } from './cache.js';
import type { LoadedRoot } from './workspace.js';
import {
  extractSection,
  extractTitle,
  htmlToText,
  sectionTitles,
  type Heading,
} from './htmlToText.js';

// ---------------------------------------------------------------- код ответа

/** Код результата read_help (ТЗ §3.9). */
export type HelpCode =
  | 'OK'
  | 'HAS_NO_HELP'
  | 'HELP_LANG_NOT_FOUND'
  | 'SECTION_NOT_FOUND'
  | 'OBJECT_NOT_FOUND'
  | 'AMBIGUOUS'
  | 'PATH_FORBIDDEN';

/** Уровень уверенности (ТЗ §2.3). */
export type Confidence = 'proven' | 'inferred' | 'unknown';

/** Вид адреса: подсистема / объект / форма. */
export type AddressKind = 'subsystem' | 'object' | 'form';

/** Поле `lang_source` ответа. */
export type LangSource = 'help_xml' | 'param' | 'fallback';

// ------------------------------------------------------------ адрес справки

export interface ResolvedAddress {
  kind: AddressKind;
  /** Путь относительно корня, POSIX, без /Ext. */
  path: string;
  /** Как адрес был получен — для поля confidence. */
  how: 'explicit' | 'short_name';
  /** Для краткой формы: сколько кандидатов и какие. */
  candidates?: string[];
}

/** Виды метаданных верхнего уровня (каталоги в выгрузке). */
const KIND_RE = /^[A-Za-z][A-Za-z0-9]*$/;

/**
 * Проверяет, что адрес указывает на существующий объект.
 *
 * ВАЖНО про раскладку выгрузки: XML объекта лежит ПЛОСКО — рядом с его
 * каталогом, а не внутри:
 *     Documents/РеализацияТоваровУслуг.xml   ← файл
 *     Documents/РеализацияТоваровУслуг/      ← каталог (Ext, Forms, ...)
 * Поэтому проверяем `<parent>/<Имя>.xml`, а НЕ `<dir>/<Имя>.xml`.
 * Дополнительно принимаем вложенный вариант (нестандартные выгрузки)
 * и просто существование каталога — объект всё равно существует.
 */
async function isObjectDir(rootAbs: string, rel: string): Promise<boolean> {
  const abs = path.resolve(rootAbs, rel.split('/').join(path.sep));
  const name = rel.slice(rel.lastIndexOf('/') + 1);
  const parent = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '';

  const siblings: string[] = [];
  if (parent !== '') siblings.push(path.resolve(rootAbs, parent.split('/').join(path.sep), `${name}.xml`));
  siblings.push(`${abs}.xml`); // <dir>.xml рядом с каталогом
  siblings.push(path.join(abs, `${name}.xml`)); // нестандартная вложенность

  for (const s of siblings) {
    if (await isFile(s)) return true;
  }
  return isDir(abs);
}

/** Проверяет наличие каталога. */
async function isDir(abs: string): Promise<boolean> {
  try {
    const { stat } = await import('node:fs/promises');
    return (await stat(abs)).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Разрешает адрес справки внутри корня.
 *
 * Поддерживаются форматы из ТЗ §3.3:
 *   Подсистема: Subsystems/Продажи/Subsystems/ОптовыеПродажи
 *   Объект:     Documents/РеализацияТоваровУслуг
 *   Форма:      Documents/РеализацияТоваровУслуг/Forms/ФормаДокумента
 *   Краткая:    РеализацияТоваровУслуг (поиск по всем видам)
 *
 * ВАЖНО: несуществующий путь НЕ превращается в «нет справки». Различаем
 * «объекта нет» (OBJECT_NOT_FOUND) и «объект есть, справки нет» (HAS_NO_HELP).
 */
export async function resolveHelpAddress(
  root: LoadedRoot,
  rawPath: string,
): Promise<ResolvedAddress> {
  const clean = rawPath
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/\.xml$/i, '');

  if (clean === '') {
    throw new McpError(
      'INVALID_ARGUMENT',
      'Пустой адрес справки',
      'Укажите путь вида Documents/РеализацияТоваровУслуг.',
    );
  }

  // Защита от обхода: safeJoin бросит PATH_FORBIDDEN.
  safeJoin(root.path, clean);

  const parts = clean.split('/');

  // --- форма: .../Forms/<Имя> ---
  const formsIdx = parts.indexOf('Forms');
  if (formsIdx > 0 && formsIdx === parts.length - 2) {
    const owner = parts.slice(0, formsIdx).join('/');
    const ok = await isObjectDir(root.path, owner);
    if (!ok) {
      throw new McpError(
        'OBJECT_NOT_FOUND',
        `Объект-владелец формы не найден: ${owner}`,
        'Проверьте путь до Forms/: он должен указывать на существующий объект.',
      );
    }
    return { kind: 'form', path: clean, how: 'explicit' };
  }

  // --- подсистема: сегменты через /Subsystems/ ---
  if (!parts.includes('Subsystems')) {
    // не подсистема
  }

  // --- полный путь с видом (первый сегмент — каталог вида) ---
  if (KIND_RE.test(parts[0] ?? '')) {
    const kind = parts[0] as string;
    const kindDir = path.resolve(root.path, kind);
    if (await isDir(kindDir)) {
      // Подсистема может быть вложенной: Subsystems/A/Subsystems/B[/Subsystems/C...]
      if (kind === 'Subsystems') {
        const itselAbs = path.resolve(root.path, clean.split('/').join(path.sep));
        // Есть XML-файл (у подсистемы может не быть своего каталога —
        // например, Subsystems/.../АдресныйКлассификатор.xml без каталога)
        // либо есть каталог (контейнер вложенных подсистем).
        const exists = (await isFile(`${itselAbs}.xml`)) || (await isDir(itselAbs));
        if (!exists) {
          throw new McpError(
            'OBJECT_NOT_FOUND',
            `Подсистема не найдена: ${clean}`,
            'Путь вложенной подсистемы строится склейкой через Subsystems: ' +
              'Subsystems/Продажи/Subsystems/ОптовыеПродажи. ' +
              'Список подсистем: list_metadata_objects(kind="Subsystems").',
          );
        }
        return { kind: 'subsystem', path: clean, how: 'explicit' };
      }

      const isObj = parts.length === 2 && (await isObjectDir(root.path, clean));
      if (isObj) return { kind: 'object', path: clean, how: 'explicit' };

      // Форма уже обработана выше; прочие вложенные пути — не справка объекта.
      throw new McpError(
        'OBJECT_NOT_FOUND',
        `Объект не найден: ${clean}`,
        'Поддерживаются адреса: <Kind>/<Имя>, <Kind>/<Имя>/Forms/<Форма>, ' +
          'Subsystems/.../Subsystems/<Имя>.',
      );
    }
  }

  // --- краткая форма: только имя, ищем по всем видам ---
  const candidates = await findByName(root, parts[parts.length - 1] as string);
  if (candidates.length === 0) {
    throw new McpError(
      'OBJECT_NOT_FOUND',
      `Объект не найден: ${rawPath}`,
      'Проверьте имя или укажите вид: Documents/Имя. Поиск по имени: find_object.',
    );
  }
  if (candidates.length > 1) {
    // Принцип ядра: не выбирать произвольно.
    throw new McpError(
      'AMBIGUOUS',
      `Имя ${rawPath} соответствует нескольким объектам (${candidates.length})`,
      'Уточните путь: ' + candidates.map((c) => c).join(', '),
    );
  }
  return { kind: 'object', path: candidates[0] as string, how: 'short_name' };
}

/**
 * Ищет объекты по точному имени во всех видах корня, включая подсистемы.
 *
 * Подсистемы ищутся на всех уровнях вложенности: в 1С подсистема живёт в
 * каталоге `<Родитель>/Subsystems/`, поэтому адрес — это склейка через
 * `/Subsystems/`. Без этого краткий адрес `Печать` находил только
 * `CommandGroups/Печать` и разрешался к единственному кандидату, хотя
 * реально есть ещё и `Subsystems/СтандартныеПодсистемы/Subsystems/Печать`.
 * Принцип ядра — не выбирать кандидата наугад (ТЗ §1.7).
 */
async function findByName(root: LoadedRoot, name: string): Promise<string[]> {
  const { listKindDirs } = await import('./fsUtils.js');
  const dirs = await listKindDirs(root.path);
  const out: string[] = [];
  const want = name.toLowerCase();

  for (const kind of dirs) {
    // Служебные каталоги и Cache не являются видами объектов.
    if (kind === 'Ext' || kind === 'cache') continue;
    if (kind === 'Subsystems') {
      out.push(...(await findSubsystemsByName(root, kind, name)));
      continue;
    }
    const objs = await objectsOfKind(root, kind);
    for (const o of objs) {
      if (o.name.toLowerCase() === want) out.push(`${kind}/${o.name}`);
    }
  }
  return out;
}

/** Рекурсивно ищет подсистемы с точным именем на всех уровнях вложенности. */
async function findSubsystemsByName(
  root: LoadedRoot,
  kind: string,
  name: string,
): Promise<string[]> {
  const out: string[] = [];
  const want = name.toLowerCase();

  const walk = async (prefix: string): Promise<void> => {
    const abs = path.resolve(root.path, prefix.split('/').join(path.sep));
    let entries;
    try {
      entries = await readdir(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isFile() || !/\.xml$/i.test(e.name)) continue;
      const base = e.name.replace(/\.xml$/i, '');
      if (base.toLowerCase() !== want) continue;
      // prefix = "Subsystems" → адрес "Subsystems/Печать";
      // prefix = "Subsystems/СтандартныеПодсистемы/Subsystems" →
      //           адрес "Subsystems/СтандартныеПодсистемы/Subsystems/Печать".
      out.push(`${prefix}/${base}`);
    }
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      // Вложенные подсистемы лежат в <Имя>/Subsystems/.
      const child = `${prefix}/${e.name}/Subsystems`;
      if (await isDir(path.resolve(root.path, child.split('/').join(path.sep)))) {
        await walk(child);
      }
    }
  };

  await walk(kind);
  return out;
}

// --------------------------------------------------------------- Help.xml

export interface HelpPointer {
  /** Язык из <Page>, либо null. */
  page: string | null;
  /** Языки, для которых реально есть Ext/Help/<lang>.html. */
  availableLangs: string[];
}

/**
 * Где лежит Help.xml для адреса.
 *
 * РАСКЛАДКА ВЫГРУЗКИ (проверено на ERP 2.5.22.193 по всем 3 653 объектам):
 *   Documents/РеализацияТоваровУслуг.xml              ← XML объекта (плоско)
 *   Documents/РеализацияТоваровУслуг/                 ← каталог объекта
 *     ├─ Ext/Help.xml                                 ← УКАЗАТЕЛЬ (только <Page>)
 *     ├─ Ext/Help/ru.html                             ← ТЕКСТ справки
 *     └─ Forms/..., Templates/...
 *
 * То есть Help.xml лежит в Ext/, а не в корне каталога объекта и не рядом
 * с XML. Проверено: `Documents/<Имя>/Help.xml` не существует ни у одного
 * объекта (0 из 3 653), `<Имя>/Ext/Help.xml` — у всех 3 653.
 */
function helpXmlAbs(rootAbs: string, relPath: string): string {
  return path.resolve(rootAbs, relPath.split('/').join(path.sep), 'Ext', 'Help.xml');
}

/** Читает Help.xml и перечисляет доступные языки. */
async function readHelpPointer(dirAbs: string, helpXmlAbs: string): Promise<HelpPointer> {
  let page: string | null = null;
  try {
    const xml = stripBom(await readFile(helpXmlAbs, 'utf8'));
    const m = /<Page(?:\s[^>]*)?>([\s\S]*?)<\/Page>/.exec(xml);
    if (m && m[1] !== undefined) {
      const v = m[1].trim();
      page = v === '' ? null : v;
    }
  } catch {
    /* Help.xml нет — вызывающий это уже проверил */
  }

  const availableLangs: string[] = [];
  try {
    const entries = await readdir(path.join(dirAbs, 'Ext', 'Help'), { withFileTypes: true });
    for (const e of entries) {
      if (!e.isFile()) continue;
      const m = /^(.+)\.html$/i.exec(e.name);
      if (m && m[1] !== undefined) availableLangs.push(m[1]);
    }
    availableLangs.sort();
  } catch {
    /* каталога нет */
  }

  return { page, availableLangs };
}

// ---------------------------------------------------------------- результат

export interface HelpLink {
  kind: 'help' | 'anchor' | 'external' | 'other';
  raw: string;
  /** Для kind=help: путь в метаданных, например Documents/РеализацияТоваровУслуг. */
  target?: string;
  /** Для kind=help: найден ли объект в выгрузке (без ошибки, если нет). */
  resolved?: boolean;
}

/**
 * Таблица соответствия «имя вида в ссылке» → «каталог в выгрузке».
 * Требование ТЗ §3.7. Проверено по фактическим каталогам выгрузки.
 */
export const KIND_PREFIX_MAP: Record<string, string> = {
  Catalog: 'Catalogs',
  Document: 'Documents',
  DataProcessor: 'DataProcessors',
  Report: 'Reports',
  CommonModule: 'CommonModules',
  CommonForm: 'CommonForms',
  InformationRegister: 'InformationRegisters',
  AccumulationRegister: 'AccumulationRegisters',
  AccountingRegister: 'AccountingRegisters',
  CalculationRegister: 'CalculationRegisters',
  Enum: 'Enums',
  ChartOfAccounts: 'ChartsOfAccounts',
  ChartOfCharacteristicTypes: 'ChartsOfCharacteristicTypes',
  ChartOfCalculationTypes: 'ChartsOfCalculationTypes',
  BusinessProcess: 'BusinessProcesses',
  Task: 'Tasks',
  ExchangePlan: 'ExchangePlans',
  Constant: 'Constants',
  FilterCriterion: 'FilterCriteria',
  Sequence: 'Sequences',
  DocumentJournal: 'DocumentJournals',
  ExternalDataSource: 'ExternalDataSources',
  Role: 'Roles',
  Subsystem: 'Subsystems',
  Process: 'Processes',
};

/**
 * Разбирает сырую ссылку из справки (ТЗ §3.7).
 *
 * Форматы, встреченные в данных:
 *   Document.РеализацияТоваровУслуг/Help
 *   Document.ВозвратТоваровОтКлиента.Form.ФормаДокумента/Help
 *   DataProcessor.ИнструкцияПоИспользованиюПроверкиКонтрагента.Form.КонтейнерСправочнойИнформацииУТ/Help
 *   #70a6370b...
 *   https://its.1c.eu/by/db/erpbel25
 *   v8help://service_book/service_style
 */
export function parseHelpLink(raw: string): HelpLink {
  const href = raw.trim();

  if (href.startsWith('#')) return { kind: 'anchor', raw: href };
  if (/^https?:\/\//i.test(href)) return { kind: 'external', raw: href };
  if (/^v8help:\/\//i.test(href)) return { kind: 'other', raw: href };

  // <Kind>.<Имя>[/Help]
  // <Kind>.<Имя>.Form.<Форма>[/Help]
  const m = /^([A-Za-z]+)\.([^/.]+)(?:\.(Form)\.([^/.]+))?(?:\/Help)?$/.exec(href);
  if (m && m[1] !== undefined && m[2] !== undefined) {
    const dir = KIND_PREFIX_MAP[m[1]];
    if (!dir) return { kind: 'other', raw: href };
    const name = m[2];
    if (m[3] === 'Form' && m[4] !== undefined) {
      return { kind: 'help', raw: href, target: `${dir}/${name}/Forms/${m[4]}` };
    }
    return { kind: 'help', raw: href, target: `${dir}/${name}` };
  }

  return { kind: 'other', raw: href };
}

/**
 * Помечает ссылки как resolved / не resolved.
 *
 * Требование ТЗ §3.7: НЕ валидировать обращением к диску как к ошибке.
 * Здесь проверяется только существование каталога, и результат — лишь
 * подсказка (`resolved`), а не причина отказа.
 */
async function markResolved(
  root: LoadedRoot,
  links: HelpLink[],
): Promise<HelpLink[]> {
  const seen = new Map<string, boolean>();

  for (const link of links) {
    if (link.kind !== 'help' || !link.target) continue;
    let ok = seen.get(link.target);
    if (ok === undefined) {
      const abs = path.resolve(root.path, link.target.split('/').join(path.sep));
      ok = await isDir(abs);
      seen.set(link.target, ok);
    }
    link.resolved = ok;
  }
  return links;
}

export interface ReadHelpOptions {
  root: LoadedRoot;
  path: string;
  lang?: string;
  format?: 'text' | 'html' | 'sections';
  section?: string;
  maxChars?: number;
}

/** Элемент оглавления для format=sections. */
export interface HelpSectionItem {
  level: number;
  title: string;
  /** Длина текста раздела в символах (для оценки объёма). */
  chars: number;
}

export interface ReadHelpResult {
  root: string;
  path: string;
  address_kind: AddressKind;
  help_path: string | null;
  lang: string | null;
  lang_source: LangSource | null;
  available_langs: string[];
  format: 'text' | 'html' | 'sections';
  title: string | null;
  sections: string[];
  /** Оглавление — только при format=sections. */
  section_items?: HelpSectionItem[];
  content: string | null;
  /** Кодировка для format=html. */
  encoding?: string;
  section?: string | null;
  total_chars: number;
  returned_chars: number;
  truncated: boolean;
  links: HelpLink[];
  code: HelpCode;
  message?: string;
  unknown_reason?: string;
  confidence: Confidence;
}

const DEFAULT_MAX_CHARS = 20_000;
const NO_HELP_MESSAGE =
  'У объекта нет встроенной справки. Это нормально: в выгрузке ERP справка есть ' +
  'у 3 653 объектов из ~19 303, то есть лишь у части конфигурации.';

/**
 * Обрезает текст по max_chars, не разрывая слово (ТЗ §6.1, T-10).
 * Возвращает { text, truncated }.
 */
export function truncateAtWord(text: string, maxChars: number): {
  text: string;
  truncated: boolean;
} {
  if (text.length <= maxChars) return { text, truncated: false };
  if (maxChars <= 0) return { text: '', truncated: true };

  // Уложились в maxChars ровно по границе слова: обрыв произошёл (в тексте
  // есть продолжение), но ни одно слово не разрублено.
  const next = text.charAt(maxChars);
  if (/\s/.test(next)) {
    return { text: text.slice(0, maxChars), truncated: true };
  }

  // Отступаем к последнему пробелу в пределах разумного окна.
  let cut = text.slice(0, maxChars);
  const window = Math.max(0, maxChars - 120);
  const idx = text.slice(window, maxChars).search(/\s\S*$/);
  if (idx > 0) {
    cut = text.slice(0, window + idx);
  }
  // Если пробела нет вовсе (сплошная строка) — оставляем как есть.
  // Не оставляем хвостовое `**`/`*` от оборванного выделения.
  cut = cut.replace(/\*+$/, '').replace(/\s+$/, '');
  return { text: cut, truncated: true };
}

/**
 * Читает справку (ТЗ §3.4).
 *
 * Возвращает объект с полем `code`. Исключения (McpError) бросаются только
 * для OBJECT_NOT_FOUND / AMBIGUOUS / PATH_FORBIDDEN — так их увидит
 * вызывающий как ошибку. HAS_NO_HELP ошибкой НЕ является.
 */
export async function readHelp(options: ReadHelpOptions): Promise<ReadHelpResult> {
  const { root } = options;
  const format = options.format ?? 'text';
  const maxChars = options.maxChars ?? DEFAULT_MAX_CHARS;

  // 1. Разрешение адреса.
  const address = await resolveHelpAddress(root, options.path);
  const dirAbs = path.resolve(root.path, address.path.split('/').join(path.sep));

  const base: ReadHelpResult = {
    root: root.root_id,
    path: address.path,
    address_kind: address.kind,
    help_path: null,
    lang: null,
    lang_source: null,
    available_langs: [],
    format,
    title: null,
    sections: [],
    content: null,
    total_chars: 0,
    returned_chars: 0,
    truncated: false,
    links: [],
    code: 'OK',
    confidence: address.how === 'explicit' ? 'proven' : 'proven',
  };

  // 2. Есть ли Help.xml (в <Объект>/Ext/Help.xml).
  const hxAbs = helpXmlAbs(root.path, address.path);
  if (!(await isFile(hxAbs))) {
    return {
      ...base,
      code: 'HAS_NO_HELP',
      message: NO_HELP_MESSAGE,
      confidence: 'proven',
    };
  }

  // 3-4. Язык: параметр → <Page> → 'ru'.
  const pointer = await readHelpPointer(dirAbs, hxAbs);
  let lang: string;
  let langSource: LangSource;
  if (options.lang) {
    lang = options.lang;
    langSource = 'param';
  } else if (pointer.page) {
    lang = pointer.page;
    langSource = 'help_xml';
  } else {
    lang = 'ru';
    langSource = 'fallback';
  }

  base.lang = lang;
  base.lang_source = langSource;
  base.available_langs = pointer.availableLangs;

  // 5. Есть ли файл этого языка.
  const htmlRel = `${address.path}/Ext/Help/${lang}.html`;
  const htmlAbs = path.resolve(root.path, htmlRel.split('/').join(path.sep));

  if (!(await isFile(htmlAbs))) {
    return {
      ...base,
      help_path: null,
      code: 'HELP_LANG_NOT_FOUND',
      message:
        `Help.xml есть, но файла ${lang}.html нет. ` +
        (pointer.availableLangs.length > 0
          ? `Доступные языки: ${pointer.availableLangs.join(', ')}.`
          : 'В каталоге Ext/Help нет ни одного .html.'),
      unknown_reason: 'help_lang_file_missing',
      confidence: 'proven',
    };
  }

  base.help_path = htmlRel;

  // 6. Читаем HTML (UTF-8, без BOM).
  const rawHtml = stripBom(await readFile(htmlAbs, 'utf8'));

  // 7. format=html — как есть, кэш не используем (§5.3 п.4).
  if (format === 'html') {
    return {
      ...base,
      content: rawHtml,
      encoding: 'utf-8',
      total_chars: rawHtml.length,
      returned_chars: rawHtml.length,
      truncated: false,
      confidence: 'proven',
    };
  }

  // 8. Конвертация HTML→текст (выполняется на каждый вызов; результат
  //    кэшируется вызывающей стороной, если нужно — см. §5.3).
  const converted = htmlToText(rawHtml);
  let headings: Heading[] = converted.headings;
  let text = converted.text;

  // 9. Раздел (§3.6).
  let sectionTitle: string | null = null;
  if (options.section) {
    const found = extractSection(text, headings, options.section);
    if (!found) {
      return {
        ...base,
        title: extractTitle(text),
        sections: sectionTitles(headings),
        content: null,
        code: 'SECTION_NOT_FOUND',
        message:
          `Раздел «${options.section}» не найден. ` +
          (converted.headings.length > 0
            ? `Реальные заголовки: ${sectionTitles(headings).join('; ')}.`
            : 'В справке нет ни одного заголовка.'),
        unknown_reason: 'section_not_found',
        confidence: 'proven',
      };
    }
    text = found.content;
    sectionTitle = found.title;
    // Заголовки внутри раздела нужны для format=sections.
    headings = headings.filter((h) => h.text !== found.title);
  }

  // 10. Ссылки.
  const links = await markResolved(
    root,
    converted.hrefs.map((h) => parseHelpLink(h)),
  );

  // 11. Обрезка.
  const totalChars = text.length;
  const { text: clipped, truncated } = truncateAtWord(text, maxChars);

  const result: ReadHelpResult = {
    ...base,
    title: extractTitle(converted.text),
    sections: sectionTitles(converted.headings),
    content: format === 'sections' ? null : clipped,
    total_chars: totalChars,
    returned_chars: format === 'sections' ? 0 : clipped.length,
    truncated,
    links,
    code: 'OK',
    confidence: 'proven',
  };

  if (options.section) result.section = sectionTitle;

  if (format === 'sections') {
    // Только оглавление: заголовки с уровнями и объёмом раздела.
    result.section_items = [...converted.headings]
      .sort((a, b) => a.start - b.start)
      .map((h) => {
        // Длина раздела — до следующего заголовка того же или высшего уровня.
        let to = converted.text.length;
        for (const other of converted.headings) {
          if (other.start <= h.start) continue;
          if (other.level <= h.level) {
            to = other.start;
            break;
          }
        }
        const bodyStart = converted.text.indexOf('\n', h.start);
        const from = bodyStart < 0 ? converted.text.length : bodyStart + 1;
        return { level: h.level, title: h.text, chars: Math.max(0, to - from) };
      });
    result.content = null;
    result.returned_chars = 0;
    result.truncated = false;
  }

  return result;
}
