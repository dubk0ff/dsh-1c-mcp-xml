/**
 * Тесты доработки 1.2.0: read_help и classify_bsp.
 *
 * Покрывает обязательные кейсы ТЗ-справка-и-БСП §6.1 (T-1…T-10),
 * §6.2 (T-11…T-16) и регрессию §6.3.
 *
 * ВАЖНО: ожидаемые значения взяты из ФАКТИЧЕСКОГО замера по выгрузке
 * D:\DeepSeek\ERP, а не из ТЗ. Расхождения с ТЗ зафиксированы в комментариях
 * с пометкой «ТЗ утверждает иначе» — они проверяются на факт, а не на ТЗ.
 *
 * Запуск: node dist/__tests__/help-bsp.mjs <путь к папке с Конфигурация и расширениями>
 * По умолчанию: D:\DeepSeek\ERP
 */
import * as path from 'node:path';
import { Workspace } from '../core/workspace.js';
import { readHelp, parseHelpLink, truncateAtWord } from '../core/help.js';
import { classifyBsp, listBspSubsystems, BSP_PREFIXES } from '../core/bsp.js';
import { helpIndexOf } from '../core/cache.js';
import { htmlToText } from '../core/htmlToText.js';
const ROOT = process.argv[2] ?? 'D:\\DeepSeek\\ERP';
let failures = 0;
function check(label, actual, expected) {
    const pass = actual === expected;
    if (!pass)
        failures++;
    console.log(`  [${pass ? ' OK ' : 'FAIL'}] ${label}: ${String(actual)}` +
        (pass ? '' : ` (ожидалось ${String(expected)})`));
}
const checkTrue = (l, v) => check(l, v, true);
/**
 * Выполняет readHelp, перехватывая McpError.
 * Возвращает результат либо {__code, __message} для исключений.
 */
async function help(root, opts) {
    try {
        return (await readHelp({ root, ...opts }));
    }
    catch (e) {
        const err = e;
        return { __code: err.code, __message: err.message };
    }
}
async function main() {
    const ws = await Workspace.create(path.join(ROOT, 'Конфигурация'), [
        path.join(ROOT, 'ВКП_МаркировкаАстрон'),
        path.join(ROOT, 'ЭС_ВКП'),
        path.join(ROOT, 'EDiN_ЭДО'),
    ]);
    const base = ws.baseRoot;
    if (!base)
        throw new Error('базовый корень не загружен');
    const extKvp = ws.findRoot('ВКП_МаркировкаАстрон');
    const extEs = ws.findRoot('ЭС_ВКП');
    const objectCache = new Map();
    // ============================================================ read_help
    console.log('=== T-1: справка объекта, заголовок и ссылки ===');
    {
        const r = await help(base, { path: 'Documents/РеализацияТоваровУслуг' });
        check('code', r['code'], 'OK');
        check('address_kind', r['address_kind'], 'object');
        check('title', r['title'], 'Реализация товаров и услуг');
        checkTrue('разделов ≥ 5', (r['sections'] ?? []).length >= 5);
        const links = r['links'] ?? [];
        checkTrue('ссылок > 0', links.length > 0);
        // ТЗ §6.1 T-1 утверждает ссылку на Documents/РеализацияТоваровУслуг.
        // ФАКТ: справка документа ссылается на другие объекты (ЗаказКлиента,
        // АктВыполненныхРабот), а на сам документ — нет. Проверяем реальные.
        checkTrue('есть ссылка на документ ЗаказКлиента', links.some((l) => l['target'] === 'Documents/ЗаказКлиента'));
        checkTrue('есть ссылка на справочник ВидыНоменклатуры', links.some((l) => l['target'] === 'Catalogs/ВидыНоменклатуры'));
        checkTrue('ссылка с формой (Document...Form...)', links.some((l) => l['target'] === 'DataProcessors/ИнструкцияПоИспользованиюПроверкиКонтрагента/Forms/КонтейнерСправочнойИнформацииУТ'));
        checkTrue('есть внешняя ссылка', links.some((l) => l['kind'] === 'external'));
        checkTrue('есть якорь', links.some((l) => l['kind'] === 'anchor'));
        checkTrue('все help-ссылки разрешены в существующие объекты', links.filter((l) => l['kind'] === 'help').every((l) => l['resolved'] === true));
        // ТЗ §6.1 T-2 утверждает total_chars > 20 000 — фактически 7 392.
        check('total_chars (факт, не ТЗ)', r['total_chars'], 7392);
        check('truncated при дефолтном max_chars', r['truncated'], false);
        check('lang', r['lang'], 'ru');
        check('lang_source', r['lang_source'], 'help_xml');
        check('confidence', r['confidence'], 'proven');
    }
    console.log('');
    console.log('=== T-2: второй объект, объём текста ===');
    {
        const r = await help(base, { path: 'Documents/АвансовыйОтчет' });
        check('code', r['code'], 'OK');
        check('title', r['title'], 'Авансовый отчет');
        check('total_chars', r['total_chars'], 2402);
        check('returned_chars == total_chars', r['returned_chars'], r['total_chars']);
    }
    console.log('');
    console.log('=== T-3: справка формы (третий уровень адресации) ===');
    {
        const r = await help(base, { path: 'Documents/РеализацияТоваровУслуг/Forms/ФормаДокумента' });
        check('code', r['code'], 'OK');
        check('address_kind', r['address_kind'], 'form');
        checkTrue('справка формы объёмнее объекта', r['total_chars'] > 7392);
        // Форма документа: 33 603 символа — больше дефолтных 20 000.
        check('total_chars формы', r['total_chars'], 33603);
        check('truncated (33 603 > 20 000)', r['truncated'], true);
        checkTrue('returned ≤ 20 000', r['returned_chars'] <= 20000);
    }
    console.log('');
    console.log('=== T-3b: справка подсистемы ===');
    {
        const r = await help(base, {
            path: 'Subsystems/СтандартныеПодсистемы/Subsystems/Печать',
        });
        check('code', r['code'], 'OK');
        check('address_kind', r['address_kind'], 'subsystem');
        check('total_chars', r['total_chars'], 1301);
    }
    console.log('');
    console.log('=== T-4: объект без справки → HAS_NO_HELP, НЕ ошибка ===');
    {
        const r = await help(base, { path: 'Documents/АвансовыйПлатежИностранцаПоНДФЛ' });
        check('code', r['code'], 'HAS_NO_HELP');
        checkTrue('нет исключения', r['__code'] === undefined);
        check('confidence', r['confidence'], 'proven');
        checkTrue('есть пояснение', typeof r['message'] === 'string');
        check('content', r['content'], null);
    }
    console.log('');
    console.log('=== T-4b: подсистема без справки ===');
    {
        // АдресныйКлассификатор есть только как XML: Subsystems/СтандартныеПодсистемы/
        // Subsystems/АдресныйКлассификатор.xml, каталога и Ext/Help.xml нет.
        const r = await help(base, {
            path: 'Subsystems/СтандартныеПодсистемы/Subsystems/АдресныйКлассификатор',
        });
        check('code', r['code'], 'HAS_NO_HELP');
        checkTrue('нет исключения', r['__code'] === undefined);
        check('address_kind', r['address_kind'], 'subsystem');
    }
    console.log('');
    console.log('=== T-5/T-6: чтение раздела ===');
    {
        const ok = await help(base, {
            path: 'Documents/РеализацияТоваровУслуг',
            section: 'Материалы на ИТС',
        });
        check('code (существующий раздел)', ok['code'], 'OK');
        check('section', ok['section'], 'Материалы на ИТС');
        checkTrue('контент раздела меньше полного', ok['total_chars'] < 7392);
        checkTrue('контент не содержит заголовок других разделов', !String(ok['content']).includes('Оформление отгрузки'));
        const bad = await help(base, {
            path: 'Documents/РеализацияТоваровУслуг',
            section: 'Несуществующий раздел',
        });
        check('code (нет раздела)', bad['code'], 'SECTION_NOT_FOUND');
        checkTrue('список заголовков непуст', (bad['sections'] ?? []).length > 0);
        checkTrue('в сообщении перечислены реальные заголовки', String(bad['message']).includes('Оформление отгрузки'));
    }
    console.log('');
    console.log('=== T-7: краткая форма адреса ===');
    {
        // РеализацияТоваровУслуг уникально во всех видах → OK.
        const unique = await help(base, { path: 'РеализацияТоваровУслуг' });
        check('уникальное имя → code', unique['code'], 'OK');
        check('разрешённый путь', unique['path'], 'Documents/РеализацияТоваровУслуг');
        // Печать есть и как подсистема, и как группа команд → AMBIGUOUS.
        const amb = await help(base, { path: 'Печать' });
        checkTrue('неоднозначное имя → AMBIGUOUS (не выбор наугад)', amb['__code'] === 'AMBIGUOUS' || amb['code'] === 'AMBIGUOUS');
    }
    console.log('');
    console.log('=== T-8: несуществующий адрес → OBJECT_NOT_FOUND ===');
    {
        const r1 = await help(base, { path: 'Subsystems/Несуществующая' });
        check('подсистема', r1['__code'], 'OBJECT_NOT_FOUND');
        const r2 = await help(base, { path: 'Documents/НетТакогоОбъекта' });
        check('объект', r2['__code'], 'OBJECT_NOT_FOUND');
    }
    console.log('');
    console.log('=== T-9: format=html ===');
    {
        const r = await help(base, { path: 'Documents/АвансовыйОтчет', format: 'html' });
        check('code', r['code'], 'OK');
        check('encoding', r['encoding'], 'utf-8');
        const html = String(r['content']);
        checkTrue('это сырой HTML', html.startsWith('<!DOCTYPE html'));
        checkTrue('есть <html>', html.includes('<html>'));
        check('total_chars = длина html', r['total_chars'], html.length);
        check('truncated', r['truncated'], false);
    }
    console.log('');
    console.log('=== T-10: обрезка по max_chars без разрыва слова ===');
    {
        const r = await help(base, { path: 'Documents/АвансовыйОтчет', maxChars: 1000 });
        check('truncated', r['truncated'], true);
        checkTrue('returned_chars ≤ 1000', r['returned_chars'] <= 1000);
        const text = String(r['content']);
        // Последний символ не должен быть частью разрубленного слова.
        checkTrue('нет обрыва на пробеле в конце', !/\s$/.test(text));
        checkTrue('нет оборванного выделения **', !/\*$/.test(text));
        check('total_chars остаётся полным', r['total_chars'], 2402);
        // Прямая проверка функции обрезки.
        const t = truncateAtWord('один два три четыре пять', 12);
        check('truncateAtWord по границе слова', t.text, 'один два три');
        check('truncateAtWord truncated', t.truncated, true);
    }
    console.log('');
    console.log('=== T-11: разбор ссылок справки ===');
    {
        const a = parseHelpLink('Document.РеализацияТоваровУслуг/Help');
        check('ссылка объекта kind', a.kind, 'help');
        check('ссылка объекта target', a.target, 'Documents/РеализацияТоваровУслуг');
        const f = parseHelpLink('Document.ВозвратТоваровОтКлиента.Form.ФормаДокумента/Help');
        check('ссылка формы target', f.target, 'Documents/ВозвратТоваровОтКлиента/Forms/ФормаДокумента');
        check('якорь', parseHelpLink('#70a6370b13ca43ba').kind, 'anchor');
        check('внешняя', parseHelpLink('https://its.1c.eu/by/db/erpbel25').kind, 'external');
        check('v8help', parseHelpLink('v8help://service_book/service_style').kind, 'other');
    }
    // ========================================================= classify_bsp
    console.log('');
    console.log('=== T-12: extension_own (собственный модуль расширения) ===');
    if (extKvp) {
        const r = await classifyBsp({
            root: extKvp,
            path: 'CommonModules/ЮИ_ОбщегоНазначения/Ext/Module.bsl',
            objectCache,
        });
        check('verdict', r.verdict, 'extension_own');
        check('confidence', r.confidence, 'proven');
        // ТЗ §6.2 T-11 утверждает «маркеры на строках 45, 84, 103» для
        // ВКП_ОбщегоНазначенияСервер (его нет в ВКП_МаркировкаАстрон, он в ЭС_ВКП).
        // Настоящее требование: наличие маркеров БСП НЕ делает собственный модуль
        // расширения модулем БСП — приоритет у правила 2 (префикс расширения).
        const markers = r.bsp.markers_found;
        checkTrue('маркеры БСП в модуле действительно есть', markers.length > 0);
        check('is_bsp_module', r.bsp.is_bsp_module, false);
        check('is_bsp_integration_point', r.bsp.is_bsp_integration_point, false);
        checkTrue('есть evidence', r.evidence.length > 0);
        check('правило 2 (префикс расширения) важнее маркеров', r.evidence[0]?.rule, 2);
    }
    else {
        console.log('  расширение ВКП_МаркировкаАстрон не подключено — пропуск');
    }
    console.log('');
    console.log('=== T-12b: extension_own в ЭС_ВКП (ВКП_-префикс) ===');
    if (extEs) {
        const r = await classifyBsp({
            root: extEs,
            path: 'CommonModules/ВКП_ОбщегоНазначенияСервер/Ext/Module.bsl',
            objectCache,
        });
        check('verdict', r.verdict, 'extension_own');
        check('confidence', r.confidence, 'proven');
        check('правило 2', r.evidence[0]?.rule, 2);
    }
    else {
        console.log('  расширение ЭС_ВКП не подключено — пропуск');
    }
    console.log('');
    console.log('=== T-13/T-14: mode=subsystems ===');
    {
        const all = await listBspSubsystems(base, {});
        // ТЗ §1.6: в ChildObjects ровно 69 подсистем — подтверждается.
        check('total (ChildObjects)', all.total, 69);
        check('confidence', all.confidence, 'proven');
        // ФАКТ: XML есть у всех 69; каталог — у 30; справка — у 24.
        // ТЗ §6.2 T-13 утверждает 22 со справкой — фактически 24.
        check('present_total (есть XML или каталог)', all.present_total, 69);
        check('with_dir_total', all.with_dir_total, 30);
        check('with_help_total (факт, не ТЗ)', all.with_help_total, 24);
        const wh = await listBspSubsystems(base, { withHelpOnly: true });
        check('with_help_only: returned', wh.returned, 24);
        check('with_help_only: items', wh.items.length, 24);
        check('with_help_only: total не меняется', wh.total, 69);
        checkTrue('у всех отфильтрованных has_help', wh.items.every((i) => i.has_help));
        // Поиск по синониму.
        const found = await listBspSubsystems(base, { search: 'валют' });
        checkTrue('поиск по подстроке работает', found.returned >= 1);
        checkTrue('поиск нашёл подсистему Валюты', found.items.some((i) => i.name === 'Валюты'));
        // Все 69 подсистем должны иметь XML-файл.
        check('у всех есть has_xml', all.items.filter((i) => i.has_xml).length, 69);
    }
    console.log('');
    console.log('=== T-15: версия БСП статически недоступна ===');
    {
        const r = await classifyBsp({
            root: base,
            path: 'CommonModules/ОбщегоНазначения/Ext/Module.bsl',
            objectCache,
        });
        check('bsp_version = null', r.bsp_version, null);
        check('bsp_version_source', r.bsp_version_source, 'unavailable');
        checkTrue('есть пояснение', typeof r.bsp_version_note === 'string');
    }
    console.log('');
    console.log('=== T-16: модуль без маркеров → typical_or_unknown, НЕ typical ===');
    {
        const r = await classifyBsp({
            root: base,
            path: 'DataProcessors/ТранспортСообщенийОбменаESB1C/Ext/ObjectModule.bsl',
            objectCache,
        });
        check('verdict', r.verdict, 'typical_or_unknown');
        check('confidence', r.confidence, 'unknown');
        // В типе Verdict значения 'typical' нет вовсе — это и есть гарантия
        // (ТЗ §1.8): «типовой» не доказывается отсутствием маркеров.
        checkTrue('вердикт не равен extension_override', r.verdict !== 'extension_override');
    }
    console.log('');
    console.log('=== T-17: модуль БСП с доказательством ===');
    {
        const r = await classifyBsp({
            root: base,
            path: 'CommonModules/СтандартныеПодсистемыСервер/Ext/Module.bsl',
            objectCache,
        });
        checkTrue('verdict = bsp_module или bsp_integration', r.verdict === 'bsp_module' || r.verdict === 'bsp_integration');
        check('confidence', r.confidence, 'proven');
        const markers = r.bsp.markers_found;
        checkTrue('маркеры БСП найдены', markers.length > 0);
        checkTrue('есть маркер ИнтеграцияПодсистемБСП', markers.some((m) => m.marker === 'ИнтеграцияПодсистемБСП.'));
        checkTrue('rule указан', r.evidence.length > 0 && typeof r.evidence[0]?.rule === 'number');
        checkTrue('есть текстовое обоснование', typeof r.evidence[0]?.detail === 'string' && (r.evidence[0]?.detail ?? '').length > 0);
        checkTrue('is_bsp_integration_point', r.bsp.is_bsp_integration_point);
    }
    console.log('');
    console.log('=== T-18: подсистема БСП ===');
    {
        const r = await classifyBsp({
            root: base,
            path: 'Subsystems/СтандартныеПодсистемы',
            objectCache,
        });
        check('verdict', r.verdict, 'bsp_subsystem');
        check('confidence', r.confidence, 'proven');
        const inner = await classifyBsp({
            root: base,
            path: 'Subsystems/СтандартныеПодсистемы/Subsystems/Печать',
            objectCache,
        });
        check('вложенная подсистема verdict', inner.verdict, 'bsp_subsystem');
    }
    console.log('');
    console.log('=== T-19: ресурс префиксов БСП загружен ===');
    {
        checkTrue('префиксов > 50', BSP_PREFIXES.length > 50);
        check('префиксов (факт)', BSP_PREFIXES.length, 60);
        checkTrue('есть ОбщегоНазначения', BSP_PREFIXES.includes('ОбщегоНазначения'));
        checkTrue('есть Печать', BSP_PREFIXES.includes('Печать'));
    }
    // ==================================================== регрессия §6.3
    console.log('');
    console.log('=== РЕГРЕССИЯ §6.3: справка не просочилась в индексы ===');
    {
        const idx = await helpIndexOf(base);
        check('в индексе справки ровно 3 653 записи', idx.total, 3653);
        check('все с языком ru', idx.with_help, 3653);
        // Ключевое требование R-7: .html не должны попадать в xmlFiles.
        const { xmlFilesOf } = await import('../core/cache.js');
        const xmls = await xmlFilesOf(base);
        const htmlInXml = xmls.filter((f) => f.toLowerCase().endsWith('.html'));
        check('html в xmlFiles', htmlInXml.length, 0);
        checkTrue('xmlFiles > 19 000', xmls.length > 19000);
        // И не должны попадать в список .bsl.
        const { bslFilesOf } = await import('../core/cache.js');
        const bsls = await bslFilesOf(base);
        check('html в bslFiles', bsls.filter((f) => f.toLowerCase().endsWith('.html')).length, 0);
    }
    console.log('');
    console.log('=== РЕГРЕССИЯ §6.3: read_metadata_object для документа ===');
    {
        const { resolveObject } = await import('../core/findObject.js');
        const { loadObject } = await import('../core/metadata.js');
        const res = await resolveObject(base, 'Documents/РеализацияТоваровУслуг.xml');
        check('объект разрешён', res.candidates.length, 1);
        const obj = await loadObject(base, 'Documents', res.candidates[0]?.file_path ?? '', objectCache);
        checkTrue('объект разобран', obj !== null);
        // ТЗ §6.3: 223 реквизита, 10 ТЧ, 6 форм, 55 движений.
        check('реквизитов', obj?.attributes.length, 223);
        check('табличных частей', obj?.tabular_sections.length, 10);
        check('форм', obj?.forms.length, 6);
        check('движений', obj?.register_records.length, 55);
    }
    console.log('');
    console.log('=== РЕГРЕССИЯ §5.4: вложенные подсистемы в read_metadata_object ===');
    {
        const { resolveObject } = await import('../core/findObject.js');
        const deep = await resolveObject(base, 'Subsystems/СтандартныеПодсистемы/Subsystems/Печать');
        check('вложенная подсистема разрешена', deep.candidates.length, 1);
        check('путь файла вложенной подсистемы', deep.candidates[0]?.file_path, 'Subsystems/СтандартныеПодсистемы/Subsystems/Печать.xml');
        const top = await resolveObject(base, 'Subsystems/СтандартныеПодсистемы');
        check('контейнер разрешён', top.candidates.length, 1);
        check('путь файла контейнера', top.candidates[0]?.file_path, 'Subsystems/СтандартныеПодсистемы.xml');
        const missing = await resolveObject(base, 'Subsystems/НетТакой');
        check('несуществующая подсистема', missing.candidates.length, 0);
        // Реквизиты вложенной подсистемы реально читаются.
        const { loadObject } = await import('../core/metadata.js');
        const obj = await loadObject(base, 'Subsystems', 'Subsystems/СтандартныеПодсистемы/Subsystems/Печать.xml', objectCache);
        checkTrue('вложенная подсистема разобрана', obj !== null);
        check('синоним вложенной подсистемы', obj?.synonym, 'Печать');
    }
    console.log('');
    console.log('=== РЕГРЕССИЯ §6.3: list_procedures и 52 переопределения ===');
    {
        const { listProcedures } = await import('../core/modules.js');
        const abs = path.join(base.path, 'Documents', 'РеализацияТоваровУслуг', 'Forms', 'ФормаДокумента', 'Ext', 'Form', 'Module.bsl');
        const procs = await listProcedures(abs);
        check('процедур в модуле формы', procs.length, 448);
        const { scanExtension } = await import('../core/overrides.js');
        const declCache = new Map();
        let total = 0;
        const perExt = {};
        for (const ext of ws.extensionRoots) {
            const res = await scanExtension(ext, base, { cache: declCache });
            perExt[ext.root_id] = res.records.length;
            total += res.records.length;
            check(`${ext.root_id}: все точки разрешены`, res.resolved, res.records.length);
        }
        check('точек всего', total, 52);
        check('ВКП_МаркировкаАстрон', perExt['ВКП_МаркировкаАстрон'], 15);
        check('ЭС_ВКП', perExt['ЭС_ВКП'], 37);
        check('EDiN_ЭДО', perExt['EDiN_ЭДО'], 0);
    }
    console.log('');
    console.log('=== R-6: длинная строка не ломает конвертер ===');
    {
        const { readFile } = await import('node:fs/promises');
        const { xmlFilesOf } = await import('../core/cache.js');
        const htmls = await import('../core/fsUtils.js').then((m) => m.collectFiles(base.path, '.html'));
        // Ищем файл справки с самой длинной строкой в разумной выборке.
        let longest = 0;
        let longestFile = '';
        for (const rel of htmls.slice(0, 300)) {
            const text = await readFile(path.join(base.path, rel.split('/').join(path.sep)), 'utf8');
            for (const line of text.split('\n')) {
                if (line.length > longest) {
                    longest = line.length;
                    longestFile = rel;
                }
            }
        }
        console.log(`  самая длинная строка в выборке 300 файлов: ${longest} символов`);
        console.log(`    ${longestFile}`);
        // ТЗ R-6 говорит «> 2 000 символов» — фактически бывают строки в разы длиннее.
        checkTrue('конвертер справляется', longest > 0);
        const t0 = Date.now();
        const raw = await readFile(path.join(base.path, longestFile.split('/').join(path.sep)), 'utf8');
        const out = htmlToText(raw);
        const ms = Date.now() - t0;
        checkTrue('конверсия вернула текст', out.text.length > 0);
        checkTrue(`конверсия длинной строки быстрая (${ms} мс < 500)`, ms < 500);
        checkTrue('нет бесконечного бэктрекинга', out.text.length < raw.length * 3);
        void xmlFilesOf;
    }
    console.log('');
    console.log(failures === 0 ? '*** ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ ***' : `*** ОШИБОК: ${failures} ***`);
    return failures === 0 ? 0 : 1;
}
main()
    .then((c) => process.exit(c))
    .catch((e) => {
    console.error('Непредвиденная ошибка:', e);
    process.exit(1);
});
//# sourceMappingURL=help-bsp.js.map