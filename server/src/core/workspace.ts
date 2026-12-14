/**
 * Workspace — набор корней выгрузки (база + расширения).
 *
 * Определяет роль корня, читает Configuration.xml, обнаруживает поддержку.
 * Требования: MCP-server-functions.md §3.1, TZ v3.1 §1-A.
 */

import { readFile, stat, readdir } from 'node:fs/promises';
import * as path from 'node:path';

import { McpError, buildCompatibilityNote } from '../shared/types.js';
import type { ParentConfiguration, RootInfo, RootRole } from '../shared/types.js';
import { collectFiles, isFile } from './fsUtils.js';
import { bslFilesOf, xmlFilesOf } from './cache.js';

/** Простейшее извлечение значения тега из XML без полного разбора. */
export function xmlTag(xml: string, tag: string): string | null {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`);
  const m = re.exec(xml);
  if (!m || m[1] === undefined) return null;
  const value = m[1].trim();
  return value === '' ? null : value;
}

/** Значение <v8:content> для указанного языка из блока Synonym. */
export function xmlSynonym(xml: string, lang = 'ru'): string | null {
  const syn = xmlTag(xml, 'Synonym');
  if (!syn) return null;

  const itemRe = /<v8:item>([\s\S]*?)<\/v8:item>/g;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(syn)) !== null) {
    const block = m[1] ?? '';
    if (xmlTag(block, 'v8:lang') === lang) {
      return xmlTag(block, 'v8:content');
    }
  }
  return null;
}

/**
 * Обнаруживает поддержку: Ext/ParentConfigurations/ или ParentConfigurations.bin.
 * Сами .cf НЕ читаются — только перечисляются (TZ v3.1 §1-A.3).
 */
async function detectSupport(root: string): Promise<{
  onSupport: boolean;
  parents: ParentConfiguration[];
}> {
  const parents: ParentConfiguration[] = [];
  const dir = path.join(root, 'Ext', 'ParentConfigurations');

  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isFile()) continue;
      try {
        const s = await stat(path.join(dir, e.name));
        parents.push({ file: e.name, size_bytes: s.size });
      } catch {
        /* пропускаем нечитаемые */
      }
    }
    parents.sort((a, b) => b.size_bytes - a.size_bytes);
  } catch {
    /* каталога нет — нормально */
  }

  const binPath = path.join(root, 'Ext', 'ParentConfigurations.bin');
  const hasBin = await isFile(binPath);

  return { onSupport: parents.length > 0 || hasBin, parents };
}

const SUPPORT_NOTE =
  'Конфигурация на поддержке. Состояние поддержки в XML не отражается. ' +
  'Доработки ищите в расширениях.';

export interface LoadedRoot extends RootInfo {
  /** Абсолютный путь к Configuration.xml. */
  configPath: string;
}

/** Загружает и описывает один корень выгрузки. */
export async function loadRoot(rootPath: string): Promise<LoadedRoot> {
  const abs = path.resolve(rootPath);

  if (!(await stat(abs).catch(() => null))) {
    throw new McpError('CONFIG_NOT_FOUND', `Путь не существует: ${abs}`);
  }

  const configPath = path.join(abs, 'Configuration.xml');
  if (!(await isFile(configPath))) {
    throw new McpError(
      'CONFIG_INVALID',
      `Не найден Configuration.xml в ${abs}`,
      'Укажите корень выгрузки конфигурации (каталог с Configuration.xml).',
    );
  }

  const xml = await readFile(configPath, 'utf8');

  // Версия формата — атрибут version корневого элемента.
  const exportFormat = /<MetaDataObject[^>]*\sversion="([^"]+)"/.exec(xml)?.[1] ?? null;

  const purpose = xmlTag(xml, 'ConfigurationExtensionPurpose');
  const role: RootRole = purpose ? 'extension' : 'base';

  const name = xmlTag(xml, 'Name') ?? path.basename(abs);
  const { onSupport, parents } = await detectSupport(abs);

  // ВАЖНО: счётчики модулей и объектов НЕ считаются при загрузке корня.
  // Полный обход занимает ~11 с на Windows (67 445 каталогов), а SDK
  // запускает пробный процесс при подключении — такой старт недопустим.
  // Счётчики заполняются лениво через ensureCounts().
  const info: LoadedRoot = {
    root_id: name,
    role,
    path: abs,
    name,
    synonym: xmlSynonym(xml),
    version: xmlTag(xml, 'Version'),
    vendor: xmlTag(xml, 'Vendor'),
    purpose,
    name_prefix: xmlTag(xml, 'NamePrefix'),
    compatibility_mode:
      xmlTag(xml, 'CompatibilityMode') ??
      xmlTag(xml, 'ConfigurationExtensionCompatibilityMode'),
    export_format: exportFormat,
    script_variant: xmlTag(xml, 'ScriptVariant'),
    default_run_mode: xmlTag(xml, 'DefaultRunMode'),
    on_support: onSupport,
    parent_configurations: parents,
    support_note: onSupport ? SUPPORT_NOTE : null,
    compatibility_note: buildCompatibilityNote(
      name,
      role,
      xmlTag(xml, 'CompatibilityMode') ??
        xmlTag(xml, 'ConfigurationExtensionCompatibilityMode'),
    ),
    objects_total: -1, // -1 = ещё не посчитано
    modules_total: -1,
    override_points: 0, // заполняется Workspace после сканирования
    configPath,
  };

  return info;
}

/**
 * Лениво заполняет счётчики объектов и модулей корня.
 * Обход дерева дорогой, поэтому выполняется только при необходимости —
 * при вызове workspace_info.
 */
export async function ensureCounts(root: LoadedRoot): Promise<void> {
  if (root.modules_total < 0) {
    root.modules_total = (await bslFilesOf(root)).length;
  }
  if (root.objects_total < 0) {
    root.objects_total = (await xmlFilesOf(root)).length;
  }
}

/** Рабочее пространство: база + расширения. */
export class Workspace {
  private constructor(
    readonly roots: LoadedRoot[],
  ) {}

  static async create(
    basePath: string | null,
    extensionPaths: readonly string[],
  ): Promise<Workspace> {
    const roots: LoadedRoot[] = [];

    if (basePath) roots.push(await loadRoot(basePath));
    for (const ext of extensionPaths) {
      const loaded = await loadRoot(ext);
      if (loaded.role !== 'extension') {
        throw new McpError(
          'EXTENSION_INVALID',
          `Каталог ${loaded.path} не является расширением`,
          'У расширения в Configuration.xml должен быть ConfigurationExtensionPurpose.',
        );
      }
      roots.push(loaded);
    }

    if (roots.length === 0) {
      throw new McpError(
        'INVALID_ARGUMENT',
        'Не указан ни один корень',
        'Укажите --root для базы и/или --extension для расширений.',
      );
    }

    return new Workspace(roots);
  }

  get baseRoot(): LoadedRoot | null {
    return this.roots.find((r) => r.role === 'base') ?? null;
  }

  get extensionRoots(): LoadedRoot[] {
    return this.roots.filter((r) => r.role === 'extension');
  }

  /** Ищет корень по имени, root_id или пути. */
  findRoot(idOrPath: string): LoadedRoot | null {
    const needle = idOrPath.toLowerCase();
    return (
      this.roots.find(
        (r) =>
          r.root_id.toLowerCase() === needle ||
          r.name.toLowerCase() === needle ||
          r.path.toLowerCase() === needle,
      ) ?? null
    );
  }
}
