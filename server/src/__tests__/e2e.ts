/**
 * Сквозной тест MCP-сервера: запускает сервер как дочерний процесс,
 * общается по stdio (JSON-RPC) и проверяет все 6 инструментов
 * на реальных данных.
 *
 * Запуск: node dist/__tests__/e2e.cjs <путь к рабочей папке>
 * Переопределение пути к серверу: переменная MCP_1C_SERVER.
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import * as path from 'node:path';
import { existsSync } from 'node:fs';

const ROOT = process.argv[2] ?? 'D:\\DeepSeek\\MCP';

/**
 * Путь к серверу. В поставке это single-file бандл dist/mcp-1c-xml.mjs.
 * Ищем рядом с тестом (когда распакован архив), затем в текущем каталоге.
 */
function resolveServer(): string {
  const fromEnv = process.env['MCP_1C_SERVER'];
  if (fromEnv) return fromEnv;

  const candidates = [
    // рядом с тестом: <корень>/dist/__tests__/ -> <корень>/dist/
    path.resolve(process.cwd(), 'dist', 'mcp-1c-xml.mjs'),
    path.resolve(path.dirname(process.argv[1] ?? ''), '..', 'mcp-1c-xml.mjs'),
    path.resolve(process.cwd(), 'mcp-1c-xml', 'dist', 'mcp-1c-xml.mjs'),
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return candidates[0] as string;
}

const SERVER = resolveServer();

let failures = 0;
function check(label: string, actual: unknown, expected: unknown): void {
  const pass = actual === expected;
  if (!pass) failures++;
  console.log(
    `  [${pass ? ' OK ' : 'FAIL'}] ${label}: ${String(actual)}` +
      (pass ? '' : ` (ожидалось ${String(expected)})`),
  );
}

function checkTrue(label: string, value: boolean): void {
  check(label, value, true);
}

interface ToolText {
  content: Array<{ type: string; text: string }>;
  isError?: boolean;
}

/** Вызывает инструмент и разбирает JSON из текстового ответа. */
async function call(
  client: Client,
  name: string,
  args: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const res = (await client.callTool({ name, arguments: args })) as ToolText;
  const text = res.content[0]?.text ?? '';
  if (res.isError || text.startsWith('Ошибка [')) {
    return { __error: text };
  }
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { __raw: text };
  }
}

async function main(): Promise<number> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [
      SERVER,
      '--root',
      path.join(ROOT, 'Конфигурация'),
      '--extension',
      path.join(ROOT, 'ВКП_МаркировкаАстрон'),
      '--extension',
      path.join(ROOT, 'ЭС_ВКП'),
      '--extension',
      path.join(ROOT, 'EDiN_ЭДО'),
    ],
    stderr: 'pipe',
  });

  const client = new Client({ name: 'e2e-test', version: '1.0.0' });
  await client.connect(transport);
  console.log('=== Подключение к серверу: OK ===');

  console.log('');
  console.log('=== Список инструментов ===');
  const tools = await client.listTools();
  const names = tools.tools.map((t) => t.name).sort();
  console.log('  ' + names.join(', '));
  check('инструментов', names.length, 11);
  for (const expected of [
    'workspace_info',
    'list_metadata_objects',
    'list_overrides',
    'read_module',
    'search_code',
    'list_procedures',
    // Добавлены в 1.1.0 (P1-1, P1-2, P1-3)
    'read_metadata_object',
    'find_object',
    'get_override_context',
    // Добавлены в 1.2.0 (ТЗ-справка-и-БСП)
    'read_help',
    'classify_bsp',
  ]) {
    checkTrue(`есть ${expected}`, names.includes(expected));
  }

  console.log('');
  console.log('=== 1. workspace_info ===');
  const info = await call(client, 'workspace_info', {});
  const roots = info['roots'] as Array<Record<string, unknown>>;
  check('корней', roots?.length, 4);
  const base = roots?.find((r) => r['role'] === 'base');
  check('имя базы', base?.['name'], 'УправлениеПредприятиемДляБеларуси');
  check('база на поддержке', base?.['on_support'], true);
  check('поставщиков .cf', (base?.['parent_configurations'] as unknown[])?.length, 3);
  const ext = roots?.find((r) => r['root_id'] === 'ВКП_МаркировкаАстрон');
  check('purpose расширения', ext?.['purpose'], 'Customization');
  check('name_prefix', ext?.['name_prefix'], 'ВКПАстрон_');

  console.log('');
  console.log('=== 2. list_metadata_objects ===');
  // Без root — сумма по всем корням: 613 (база) + 36 (расширения) = 649.
  const allDocs = await call(client, 'list_metadata_objects', { kind: 'Documents' });
  check('документов по всем корням', allDocs['total'], 649);
  // С root=base — только база.
  const docs = await call(client, 'list_metadata_objects', {
    root: 'base',
    kind: 'Documents',
  });
  check('документов в базе', docs['total'], 613);
  const commonModules = await call(client, 'list_metadata_objects', {
    root: 'base',
    kind: 'CommonModules',
  });
  check('общих модулей в базе', commonModules['total'], 3704);
  const extDocs = await call(client, 'list_metadata_objects', {
    root: 'ВКП_МаркировкаАстрон',
    kind: 'Documents',
  });
  check('документов в расширении ВКП', extDocs['total'], 9);
  const cat = await call(client, 'list_metadata_objects', {
    root: 'ВКП_МаркировкаАстрон',
    kind: 'Catalogs',
    origin: 'borrowed',
  });
  checkTrue('заимствованных справочников > 0', (cat['total'] as number) > 0);

  console.log('');
  console.log('=== 3. list_overrides (ядро) ===');
  const ov = await call(client, 'list_overrides', {});
  check('точек всего', ov['total'], 52);
  const overrides = ov['overrides'] as Array<Record<string, unknown>>;
  check('возвращено', overrides?.length, 52);
  const resolvedCount = overrides?.filter((o) => o['resolved'] === true).length;
  check('разрешено', resolvedCount, 52);

  // Эталон: ДанныеДляПечатиЭтикеток → ManagerModule:130
  const ref = overrides?.find((o) => o['method_name'] === 'ДанныеДляПечатиЭтикеток');
  check(
    'ДанныеДляПечатиЭтикеток → путь',
    ref?.['base_path'],
    'Catalogs/юимШаблоныЭтикеток/Ext/ManagerModule.bsl',
  );
  check('ДанныеДляПечатиЭтикеток → строка', ref?.['base_line'], 130);
  checkTrue('есть behavior_note', Boolean(ref?.['behavior_note']));

  // Фильтр по аннотации
  const vmesto = await call(client, 'list_overrides', { annotation: 'Вместо' });
  check('только &Вместо', vmesto['total'], 17);
  const posle = await call(client, 'list_overrides', { annotation: 'После' });
  check('только &После', posle['total'], 23);

  // Режим B: инструмент на не-расширении
  const notExt = await call(client, 'list_overrides', { extension: 'base' });
  checkTrue('NOT_AN_EXTENSION для базы', String(notExt['__error']).includes('NOT_AN_EXTENSION'));

  console.log('');
  console.log('=== 4. read_module ===');
  const mod = await call(client, 'read_module', {
    root: 'base',
    path: 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl',
    from_line: 920,
    to_line: 922,
  });
  check('всего строк в модуле', mod['total_lines'], 17728);
  check('from_line', mod['from_line'], 920);
  const content = String(mod['content'] ?? '');
  checkTrue('нумерация строк', content.startsWith('920\t'));
  checkTrue('строка 920 — объявление', /Функция|Процедура/.test(content.split('\n')[0] ?? ''));

  // Крупный модуль
  const big = await call(client, 'read_module', {
    root: 'base',
    path: 'CommonModules/МенеджерОбменаЧерезУниверсальныйФормат/Ext/Module.bsl',
  });
  check('крупный модуль строк', big['total_lines'], 103211);
  check('усечено', big['truncated'], true);
  checkTrue('есть next_call_hint', big['next_call_hint'] !== null);

  // Path traversal
  const bad = await call(client, 'read_module', { root: 'base', path: '../../../etc/passwd' });
  checkTrue('PATH_FORBIDDEN', String(bad['__error']).includes('PATH_FORBIDDEN'));

  console.log('');
  console.log('=== 5. search_code ===');
  const sc = await call(client, 'search_code', {
    query: 'Справочники.Контрагенты',
    root: 'ВКП_МаркировкаАстрон',
    limit: 10,
  });
  checkTrue('найдены совпадения', (sc['total'] as number) > 0);
  const hits = sc['hits'] as Array<Record<string, unknown>>;
  checkTrue('есть context_before', Array.isArray(hits?.[0]?.['context_before']));

  const ovSearch = await call(client, 'search_code', {
    query: 'Контрагенты',
    only_overrides: true,
    root: 'ВКП_МаркировкаАстрон',
    limit: 5,
  });
  checkTrue('only_overrides работает', (ovSearch['scanned_files'] as number) > 0);
  checkTrue(
    'only_overrides сузил выборку',
    (ovSearch['scanned_files'] as number) < 82,
  );

  console.log('');
  console.log('=== 6. list_procedures ===');
  const procs = await call(client, 'list_procedures', {
    root: 'ВКП_МаркировкаАстрон',
    path: 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl',
  });
  const list = procs['procedures'] as Array<Record<string, unknown>>;
  checkTrue('процедуры найдены', (procs['total'] as number) > 0);
  const withAnn = list?.find((p) => p['annotation'] !== null);
  check('аннотация распознана', withAnn?.['annotation'], 'Вместо');
  check(
    'annotation_target',
    withAnn?.['annotation_target'],
    'ИзменитьСтатусКодовМаркировки',
  );

  // ---------------------------------------------- 7. read_metadata_object
  console.log('');
  console.log('=== 7. read_metadata_object (P1-1) ===');
  const meta = await call(client, 'read_metadata_object', {
    root: 'base',
    path: 'Documents/РеализацияТоваровУслуг.xml',
  });
  check('вид', meta['kind'], 'Documents');
  const ts = meta['tabular_sections'] as Array<Record<string, unknown>>;
  checkTrue('табличные части есть', (ts?.length ?? 0) > 0);
  const tovary = ts?.find((t) => t['name'] === 'Товары');
  checkTrue('есть ТЧ Товары', Boolean(tovary));
  const tovaryAttrs = tovary?.['attributes'] as Array<Record<string, unknown>>;
  checkTrue('в ТЧ Товары есть реквизиты', (tovaryAttrs?.length ?? 0) > 0);
  const nom = tovaryAttrs?.find((a) => a['name'] === 'Номенклатура');
  check('тип реквизита Номенклатура', nom?.['type_repr'], 'СправочникСсылка.Номенклатура');
  checkTrue('движения найдены', ((meta['register_records'] as unknown[])?.length ?? 0) > 0);

  // ---------------------------------------------------------- 8. find_object
  console.log('');
  console.log('=== 8. find_object (P1-2) ===');
  const fo = await call(client, 'find_object', {
    name: 'РеализацияТоваровУслуг',
    exact: true,
    with_overrides: true,
  });
  check('вхождений', fo['total'], 4);
  const items = fo['items'] as Array<Record<string, unknown>>;
  checkTrue('есть вхождение в базе', items.some((i) => i['root_role'] === 'base'));
  checkTrue(
    'есть вхождение в расширении',
    items.some((i) => i['root_role'] === 'extension'),
  );

  // ------------------------------------------------- 9. get_override_context
  console.log('');
  console.log('=== 9. get_override_context (P1-3) ===');
  const goc = await call(client, 'get_override_context', {
    method_name: 'ИзменитьСтатусКодовМаркировки',
  });
  check('точек', goc['found'], 1);
  const pts = goc['points'] as Array<Record<string, unknown>>;
  const pt = pts?.[0];
  check('аннотация', pt?.['annotation'], 'Вместо');
  const ptBase = pt?.['base'] as Record<string, unknown>;
  check('строка в базе', ptBase?.['line'], 920);
  checkTrue('есть код расширения', Boolean(pt?.['ext_code']));
  checkTrue('есть код базы', Boolean(pt?.['base_code']));

  // ------------------------------------------ 10. P0-1: полное оглавление
  console.log('');
  console.log('=== 10. list_procedures: полное оглавление (P0-1) ===');
  const full = await call(client, 'list_procedures', {
    root: 'base',
    path: 'Documents/РеализацияТоваровУслуг/Forms/ФормаДокумента/Ext/Form/Module.bsl',
  });
  check('процедур (эталон 448)', full['total'], 448);
  check('incomplete', full['incomplete'], false);

  // -------------------------------------- 11. P0-2: note при stopped_early
  console.log('');
  console.log('=== 11. search_code: note при stopped_early (P0-2) ===');
  const limited = await call(client, 'search_code', {
    query: 'Процедура',
    root: 'base',
    limit: 1,
  });
  check('stopped_early', limited['stopped_early'], true);
  check('total_is_lower_bound', limited['total_is_lower_bound'], true);
  checkTrue('note заполнен', typeof limited['note'] === 'string' && limited['note'].length > 0);

  // ------------------------------------------------ 12. read_help (1.2.0)
  console.log('');
  console.log('=== 12. read_help (1.2.0) ===');
  const hp = await call(client, 'read_help', {
    root: 'base',
    path: 'Documents/РеализацияТоваровУслуг',
  });
  check('code', hp['code'], 'OK');
  check('title', hp['title'], 'Реализация товаров и услуг');
  check('total_chars', hp['total_chars'], 7392);
  checkTrue('разделы есть', ((hp['sections'] as unknown[]) ?? []).length >= 5);
  checkTrue('links есть', ((hp['links'] as unknown[]) ?? []).length > 0);

  const noHelp = await call(client, 'read_help', {
    root: 'base',
    path: 'Documents/АвансовыйПлатежИностранцаПоНДФЛ',
  });
  check('нет справки — не ошибка', noHelp['code'], 'HAS_NO_HELP');

  // --------------------------------------------- 13. classify_bsp (1.2.0)
  console.log('');
  console.log('=== 13. classify_bsp (1.2.0) ===');
  const cls = await call(client, 'classify_bsp', {
    root: 'base',
    path: 'CommonModules/СтандартныеПодсистемыСервер/Ext/Module.bsl',
  });
  checkTrue(
    'вердикт БСП',
    cls['verdict'] === 'bsp_module' || cls['verdict'] === 'bsp_integration',
  );
  check('confidence', cls['confidence'], 'proven');
  check('bsp_version недоступна', cls['bsp_version'], null);

  const clsOwn = await call(client, 'classify_bsp', {
    root: 'ВКП_МаркировкаАстрон',
    path: 'CommonModules/ЮИ_ОбщегоНазначения/Ext/Module.bsl',
  });
  check('собственный модуль расширения', clsOwn['verdict'], 'extension_own');

  const clsSub = await call(client, 'classify_bsp', {
    root: 'base',
    mode: 'subsystems',
  });
  check('подсистем БСП', clsSub['total'], 69);
  check('со справкой', clsSub['with_help_total'], 24);

  await client.close();

  console.log('');
  console.log(failures === 0 ? '*** ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ ***' : `*** ОШИБОК: ${failures} ***`);
  return failures === 0 ? 0 : 1;
}

main()
  .then((c) => process.exit(c))
  .catch((e: unknown) => {
    console.error('Непредвиденная ошибка:', e);
    process.exit(1);
  });
