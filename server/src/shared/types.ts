/**
 * Общие типы сервера.
 *
 * Терминология — по MCP-server-functions.md:
 *   root   — корень выгрузки (основная конфигурация или расширение)
 *   origin — borrowed (заимствован из базы) | own (собственный объект расширения)
 */

export type RootRole = 'base' | 'extension';

/** Поставщик поддержки (файл .cf в Ext/ParentConfigurations). */
export interface ParentConfiguration {
  file: string;
  size_bytes: number;
}

/** Описание одного корня выгрузки. */
export interface RootInfo {
  root_id: string;
  role: RootRole;
  path: string;
  name: string;
  synonym: string | null;
  version: string | null;
  vendor: string | null;
  /** ConfigurationExtensionPurpose — только у расширений. */
  purpose: string | null;
  /** NamePrefix — только у расширений. */
  name_prefix: string | null;
  compatibility_mode: string | null;
  export_format: string | null;
  script_variant: string | null;
  default_run_mode: string | null;
  /** true, если есть Ext/ParentConfigurations или ParentConfigurations.bin. */
  on_support: boolean;
  parent_configurations: ParentConfiguration[];
  support_note: string | null;
  /**
   * Справочная строка о режиме совместимости (P2-2).
   * Статическая таблица, без анализа кода на «слишком новые» конструкции.
   */
  compatibility_note: string | null;
  objects_total: number;
  modules_total: number;
  override_points: number;
}

/**
 * Справочные сведения о режимах совместимости платформы (P2-2).
 *
 * Таблица статическая: сообщаем, какие возможности платформы доступны
 * в данном режиме. Код на предмет «слишком новых» конструкций НЕ анализируется.
 */
export const COMPATIBILITY_NOTES: Record<string, string> = {
  Version8_3_14: 'доступны возможности 8.3.14 и ниже; нет новых средств 8.3.15+ (например, расширенных механизмов работы с версиями объектов)',
  Version8_3_15: 'доступны возможности 8.3.15 и ниже',
  Version8_3_16: 'доступны возможности 8.3.16 и ниже',
  Version8_3_17: 'доступны возможности 8.3.17 и ниже',
  Version8_3_18: 'доступны возможности 8.3.18 и ниже',
  Version8_3_19: 'доступны возможности 8.3.19 и ниже',
  Version8_3_20: 'доступны возможности 8.3.20 и ниже',
  Version8_3_21: 'доступны возможности 8.3.21 и ниже',
  Version8_3_22: 'доступны возможности 8.3.22 и ниже',
  Version8_3_23: 'доступны возможности 8.3.23 и ниже',
  Version8_3_24: 'доступны возможности 8.3.24 и ниже',
  Version8_3_25: 'доступны возможности 8.3.25 и ниже',
  Version8_3_26: 'доступны возможности 8.3.26 и ниже',
  Version8_3_27: 'доступны возможности 8.3.27 и ниже',
  DontUse: 'режим совместимости не используется — доступны все возможности текущей платформы',
};

/** Формирует строку-предупреждение о режиме совместимости корня. */
export function buildCompatibilityNote(
  rootName: string,
  role: RootRole,
  mode: string | null,
): string | null {
  if (!mode) return null;

  const detail = COMPATIBILITY_NOTES[mode];
  const label = role === 'extension' ? 'Расширение' : 'Конфигурация';

  if (!detail) {
    return `${label} ${rootName}: режим совместимости ${mode} — точные ограничения неизвестны`;
  }
  return `${label} ${rootName}: режим ${mode} — ${detail}`;
}

/** Точка переопределения — аннотация &Вместо/&После/&Перед/&ИзменениеИКонтроль. */
export type OverrideAnnotation = 'Вместо' | 'После' | 'Перед' | 'ИзменениеИКонтроль';

export const OVERRIDE_ANNOTATIONS: readonly OverrideAnnotation[] = [
  'Вместо',
  'После',
  'Перед',
  'ИзменениеИКонтроль',
];

/** Причина неразрешённого базового метода. */
export type UnresolvedReason =
  | 'base_not_found'
  | 'method_not_found'
  | 'base_root_missing';

export interface OverrideRecord {
  annotation: OverrideAnnotation;
  method_name: string;
  ext_path: string;
  ext_line: number;
  ext_total_lines: number;
  base_path: string | null;
  base_line: number | null;
  base_total_lines: number | null;
  base_declaration: string | null;
  resolved: boolean;
  reason: UnresolvedReason | null;
  behavior_note: string;
  /** Объект-владелец модуля: вид, имя, форма. */
  object_kind: string | null;
  object_name: string | null;
  form_name: string | null;
}

/** Ошибка с кодом — по разделу 5 MCP-server-functions.md. */
export class McpError extends Error {
  readonly code: string;
  readonly hint: string | undefined;

  constructor(code: string, message: string, hint?: string) {
    super(message);
    this.name = 'McpError';
    this.code = code;
    this.hint = hint;
  }
}

export const BEHAVIOR_NOTES: Record<OverrideAnnotation, string> = {
  Вместо: 'Заменяет базовый метод целиком',
  После: 'Выполняется после базового метода',
  Перед: 'Выполняется до базового метода',
  ИзменениеИКонтроль: 'Изменяет базовый метод с контролем изменений',
};
