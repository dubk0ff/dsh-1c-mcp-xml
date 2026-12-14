/**
 * Проверка парсера метаданных и сканера процедур на реальных данных.
 */
import * as path from 'node:path';
import { Workspace } from '../core/workspace.js';
import { listObjectFiles, loadObject } from '../core/metadata.js';
import { listProcedures, readModule } from '../core/modules.js';
import { isFile } from '../core/fsUtils.js';
const ROOT = process.argv[2] ?? 'D:\\DeepSeek\\MCP';
let failures = 0;
function check(label, actual, expected) {
    const pass = actual === expected;
    if (!pass)
        failures++;
    console.log(`  [${pass ? ' OK ' : 'FAIL'}] ${label}: ${String(actual)}` +
        (pass ? '' : ` (ожидалось ${String(expected)})`));
}
async function main() {
    const ws = await Workspace.create(path.join(ROOT, 'Конфигурация'), [
        path.join(ROOT, 'ВКП_МаркировкаАстрон'),
    ]);
    const base = ws.baseRoot;
    const ext = ws.findRoot('ВКП_МаркировкаАстрон');
    if (!base || !ext)
        throw new Error('корни не загружены');
    console.log('=== Перечисление объектов базы ===');
    const files = await listObjectFiles(base);
    console.log(`  XML-объектов найдено: ${files.length}`);
    const byKind = new Map();
    for (const f of files)
        byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
    console.log(`  видов: ${byKind.size}`);
    check('Documents', byKind.get('Documents'), 613);
    check('CommonModules', byKind.get('CommonModules'), 3704);
    check('Catalogs', byKind.get('Catalogs'), 911);
    console.log('');
    console.log('=== Разбор объекта: Catalog.Контрагенты (база) ===');
    const cache = new Map();
    const kontr = files.find((f) => f.kind === 'Catalogs' && f.name === 'Контрагенты');
    if (!kontr)
        throw new Error('Контрагенты не найден');
    const obj = await loadObject(base, kontr.kind, kontr.relPath, cache);
    if (!obj)
        throw new Error('объект не разобран');
    console.log(`  имя: ${obj.name}, синоним: ${obj.synonym}`);
    console.log(`  реквизитов: ${obj.attributes.length}`);
    console.log(`  табличных частей: ${obj.tabular_sections.length}`);
    console.log(`  форм: ${obj.forms.length}, команд: ${obj.commands.length}`);
    const fullName = obj.attributes.find((a) => a.name === 'НаименованиеПолное');
    console.log(`  тип НаименованиеПолное: ${fullName?.type_repr ?? '—'}`);
    check('реквизитов у Контрагенты', obj.attributes.length > 0, true);
    check('тип строки распознан', fullName?.type_repr, 'Строка(250)');
    check('база: origin не определяется', obj.origin, null);
    console.log('');
    console.log('=== origin в расширении ===');
    const extFiles = await listObjectFiles(ext);
    const bor = extFiles.find((f) => f.kind === 'Catalogs' && f.name === 'Контрагенты');
    const own = extFiles.find((f) => f.kind === 'Catalogs' && f.name === 'ЮИ_ОфлайнОборудованиеНаСкладе');
    if (bor) {
        const o = await loadObject(ext, bor.kind, bor.relPath, cache);
        console.log(`  Контрагенты: origin=${o?.origin} uuid=${o?.extended_object_uuid?.slice(0, 8)}…`);
        check('Контрагенты origin', o?.origin, 'borrowed');
    }
    if (own) {
        const o = await loadObject(ext, own.kind, own.relPath, cache);
        console.log(`  ЮИ_ОфлайнОборудованиеНаСкладе: origin=${o?.origin}`);
        check('ЮИ_Офлайн origin', o?.origin, 'own');
        check('у собственного объекта есть формы', (o?.forms.length ?? 0) > 0, true);
    }
    console.log('');
    console.log('=== list_procedures: модуль расширения с &Вместо ===');
    const modRel = 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl';
    const modAbs = path.join(ext.path, modRel.split('/').join(path.sep));
    if (await isFile(modAbs)) {
        const procs = await listProcedures(modAbs);
        console.log(`  процедур найдено: ${procs.length}`);
        const withAnn = procs.filter((p) => p.annotation !== null);
        for (const p of withAnn.slice(0, 5)) {
            console.log(`    &${p.annotation}("${p.annotation_target}") → ${p.name} (строка ${p.line})`);
        }
        check('есть аннотации', withAnn.length > 0, true);
        const first = withAnn[0];
        check('annotation_target заполнен', Boolean(first?.annotation_target), true);
    }
    else {
        console.log('  модуль не найден, пропуск');
    }
    console.log('');
    console.log('=== read_module: диапазон строк ===');
    const baseModuleRel = 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl';
    const baseModuleAbs = path.join(base.path, baseModuleRel.split('/').join(path.sep));
    if (await isFile(baseModuleAbs)) {
        const m = await readModule(baseModuleAbs, baseModuleRel, {
            fromLine: 920,
            toLine: 924,
        });
        console.log(`  всего строк в модуле: ${m.total_lines}`);
        console.log(`  прочитано: ${m.from_line}..${m.to_line}, truncated=${m.truncated}`);
        const firstLine = m.content.split('\n')[0] ?? '';
        console.log(`  первая строка: ${firstLine.slice(0, 80)}`);
        check('диапазон верный', m.from_line, 920);
        check('нумерация строк есть', firstLine.startsWith('920\t'), true);
        check('это объявление метода', /Функция|Процедура/.test(firstLine), true);
    }
    console.log('');
    console.log('=== read_module: крупный модуль без диапазона (усечение) ===');
    const bigRel = 'CommonModules/МенеджерОбменаЧерезУниверсальныйФормат/Ext/Module.bsl';
    const bigAbs = path.join(base.path, bigRel.split('/').join(path.sep));
    if (await isFile(bigAbs)) {
        const t0 = Date.now();
        const m = await readModule(bigAbs, bigRel, {});
        const ms = Date.now() - t0;
        console.log(`  строк в модуле: ${m.total_lines}`);
        console.log(`  отдано: ${m.from_line}..${m.to_line} за ${ms} мс`);
        console.log(`  truncated: ${m.truncated}, next_call_hint: ${JSON.stringify(m.next_call_hint)}`);
        check('модуль большой', m.total_lines > 100000, true);
        check('усечено', m.truncated, true);
        check('есть подсказка продолжения', m.next_call_hint !== null, true);
        check('прочитано быстро (<3с)', ms < 3000, true);
    }
    console.log('');
    console.log('=== Защита от path traversal ===');
    try {
        const { safeJoin } = await import('../core/fsUtils.js');
        safeJoin(base.path, '../../../etc/passwd');
        check('traversal заблокирован', false, true);
    }
    catch (e) {
        check('traversal заблокирован', e.code, 'PATH_FORBIDDEN');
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
//# sourceMappingURL=metadata.test.js.map