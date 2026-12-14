/**
 * Быстрая проверка ядра на реальных данных.
 * Запуск: node --import tsx src/__tests__/smoke.ts <путь к рабочей папке>
 */
import * as path from 'node:path';
import { Workspace } from '../core/workspace.js';
import { scanExtension } from '../core/overrides.js';
import { OVERRIDE_ANNOTATIONS } from '../shared/types.js';
const ROOT = process.argv[2] ?? 'D:\\DeepSeek\\MCP';
function ok(label, actual, expected) {
    const pass = actual === expected;
    console.log(`  [${pass ? ' OK ' : 'FAIL'}] ${label}: ${String(actual)}` +
        (pass ? '' : ` (ожидалось ${String(expected)})`));
    return pass;
}
async function main() {
    let failures = 0;
    const check = (l, a, e) => {
        if (!ok(l, a, e))
            failures++;
    };
    console.log('=== Загрузка рабочего пространства ===');
    const ws = await Workspace.create(path.join(ROOT, 'Конфигурация'), [
        path.join(ROOT, 'ВКП_МаркировкаАстрон'),
        path.join(ROOT, 'ЭС_ВКП'),
        path.join(ROOT, 'EDiN_ЭДО'),
    ]);
    check('корней всего', ws.roots.length, 4);
    check('роль базы', ws.baseRoot?.role, 'base');
    check('имя базы', ws.baseRoot?.name, 'УправлениеПредприятиемДляБеларуси');
    check('версия базы', ws.baseRoot?.version, '2.5.22.193');
    check('формат выгрузки', ws.baseRoot?.export_format, '2.20');
    check('совместимость', ws.baseRoot?.compatibility_mode, 'Version8_3_27');
    check('база на поддержке', ws.baseRoot?.on_support, true);
    check('поставщиков .cf', ws.baseRoot?.parent_configurations.length, 3);
    for (const ext of ws.extensionRoots) {
        console.log(`  расширение ${ext.name}: purpose=${ext.purpose} prefix=${ext.name_prefix} ` +
            `on_support=${ext.on_support}`);
    }
    check('расширений', ws.extensionRoots.length, 3);
    console.log('');
    console.log('=== Сканирование переопределений ===');
    const t0 = Date.now();
    const cache = new Map();
    let total = 0;
    let resolved = 0;
    const perExt = new Map();
    const byAnn = {};
    for (const a of OVERRIDE_ANNOTATIONS)
        byAnn[a] = 0;
    for (const ext of ws.extensionRoots) {
        const res = await scanExtension(ext, ws.baseRoot, { cache });
        perExt.set(ext.name, res.records.length);
        total += res.records.length;
        resolved += res.resolved;
        for (const [k, v] of Object.entries(res.byAnnotation)) {
            byAnn[k] = (byAnn[k] ?? 0) + v;
        }
    }
    const elapsed = Date.now() - t0;
    console.log(`  время: ${elapsed} мс`);
    for (const [name, n] of perExt)
        console.log(`    ${name}: ${n}`);
    console.log(`  по аннотациям: ${JSON.stringify(byAnn)}`);
    check('точек всего', total, 52);
    check('разрешено', resolved, 52);
    check('ВКП_МаркировкаАстрон', perExt.get('ВКП_МаркировкаАстрон'), 15);
    check('ЭС_ВКП', perExt.get('ЭС_ВКП'), 37);
    check('EDiN_ЭДО', perExt.get('EDiN_ЭДО'), 0);
    check('&Вместо', byAnn['Вместо'], 17);
    check('&После', byAnn['После'], 23);
    check('&Перед', byAnn['Перед'], 9);
    check('&ИзменениеИКонтроль', byAnn['ИзменениеИКонтроль'], 3);
    console.log('');
    console.log('=== Эталонные случаи (не должны спутать с другими кандидатами) ===');
    const target = ws.findRoot('ВКП_МаркировкаАстрон');
    if (target) {
        const res = await scanExtension(target, ws.baseRoot, { cache });
        // Метод может переопределяться в НЕСКОЛЬКИХ формах одного объекта,
        // поэтому эталон ищется по паре (метод, ожидаемый путь), а не по имени.
        const cases = [
            ['ИзменитьСтатусКодовМаркировки', 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl', 920],
            [
                'ОбработатьШтрихКодНаСервере',
                'DataProcessors/юимРабочееМестоОператора/Forms/Маркировка/Ext/Form/Module.bsl',
                276,
            ],
            ['ДанныеДляПечатиЭтикеток', 'Catalogs/юимШаблоныЭтикеток/Ext/ManagerModule.bsl', 130],
        ];
        for (const [method, expPath, expLine] of cases) {
            const rec = res.records.find((r) => r.method_name === method && r.base_path === expPath);
            check(`${method} [${expPath.split('/').slice(-3, -2)[0] ?? ''}] резолв`, rec?.resolved ?? false, true);
            check(`${method} → строка`, rec?.base_line ?? null, expLine);
        }
        // Дополнительно: метод действительно переопределён в 2 формах и обе разрешены.
        const sameMethod = res.records.filter((r) => r.method_name === 'ОбработатьШтрихКодНаСервере');
        check('ОбработатьШтрихКодНаСервере: точек', sameMethod.length, 2);
        check('ОбработатьШтрихКодНаСервере: разрешено', sameMethod.filter((r) => r.resolved).length, 2);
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
//# sourceMappingURL=smoke.js.map