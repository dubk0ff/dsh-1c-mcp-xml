/**
 * Замер производительности на реальных данных.
 * Сверяется с целевыми временами MCP-server-functions.md §6.1.
 *
 * Запуск: node dist/__tests__/bench.js <путь к рабочей папке>
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import * as path from 'node:path';
import { existsSync } from 'node:fs';
const ROOT = process.argv[2] ?? 'D:\\DeepSeek\\MCP';
/**
 * Путь к серверу. В поставке это single-file бандл dist/mcp-1c-xml.mjs.
 * Переопределение: переменная MCP_1C_SERVER.
 */
function resolveServer() {
    const fromEnv = process.env['MCP_1C_SERVER'];
    if (fromEnv)
        return fromEnv;
    const candidates = [
        path.resolve(process.cwd(), 'dist', 'mcp-1c-xml.mjs'),
        path.resolve(path.dirname(process.argv[1] ?? ''), '..', 'mcp-1c-xml.mjs'),
        path.resolve(process.cwd(), 'mcp-1c-xml', 'dist', 'mcp-1c-xml.mjs'),
    ];
    for (const c of candidates) {
        if (existsSync(c))
            return c;
    }
    return candidates[0];
}
const SERVER = resolveServer();
async function call(client, name, args) {
    const res = (await client.callTool({ name, arguments: args }));
    const text = res.content[0]?.text ?? '';
    try {
        return JSON.parse(text);
    }
    catch {
        return { __raw: text };
    }
}
const results = [];
async function time(label, target, fn) {
    const t0 = Date.now();
    const r = await fn();
    const ms = Date.now() - t0;
    results.push({ name: label, ms, target, note: r?.note ?? '' });
    const ok = ms <= target;
    console.log(`  [${ok ? ' OK ' : 'SLOW'}] ${label.padEnd(46)} ${String(ms).padStart(6)} мс  ` +
        `(цель ≤ ${target}) ${r?.note ?? ''}`);
}
async function main() {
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
    const client = new Client({ name: 'bench', version: '1.0.0' });
    await client.connect(transport);
    console.log('=== Замер производительности (реальные данные, 4,74 ГБ) ===');
    console.log('');
    // Прогрев: первый вызов включает чтение каталогов.
    await call(client, 'workspace_info', {});
    await time('workspace_info', 300, async () => {
        const r = await call(client, 'workspace_info', {});
        return { note: `корней ${r['roots']?.length}` };
    });
    // Холодный вызов обходит каталог вида по файловой системе. На Windows
    // это ~0,13 мс на операцию readdir (67 445 каталогов в базе), поэтому
    // первое обращение к виду занимает сотни миллисекунд. Последующие
    // вызовы обслуживаются кэшем. Цели отражают это разделение.
    await time('list_metadata_objects (Documents) — холодный', 900, async () => {
        const r = await call(client, 'list_metadata_objects', {
            root: 'base',
            kind: 'Documents',
        });
        return { note: `${r['total']} шт (первый обход каталога)` };
    });
    await time('list_metadata_objects (Documents) — из кэша', 50, async () => {
        const r = await call(client, 'list_metadata_objects', {
            root: 'base',
            kind: 'Documents',
        });
        return { note: `${r['total']} шт (кэш)` };
    });
    await time('list_metadata_objects (CommonModules) — холодный', 900, async () => {
        const r = await call(client, 'list_metadata_objects', {
            root: 'base',
            kind: 'CommonModules',
            limit: 10,
        });
        return { note: `всего ${r['total']} шт (первый обход)` };
    });
    await time('list_metadata_objects (все виды) — холодный', 5000, async () => {
        const r = await call(client, 'list_metadata_objects', { root: 'base', limit: 10 });
        return { note: `всего ${r['total']} объектов во всех видах` };
    });
    await time('list_overrides (все расширения, без разрешения)', 1000, async () => {
        const r = await call(client, 'list_overrides', { resolve_base: false });
        return { note: `${r['total']} точек` };
    });
    await time('list_overrides (с разрешением базового метода)', 10000, async () => {
        const r = await call(client, 'list_overrides', {});
        return { note: `${r['total']} точек` };
    });
    await time('read_module (диапазон 100 строк)', 150, async () => {
        const r = await call(client, 'read_module', {
            root: 'base',
            path: 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl',
            from_line: 920,
            to_line: 1019,
        });
        return { note: `модуль ${r['total_lines']} строк` };
    });
    await time('read_module (модуль 103k строк, без диапазона)', 1500, async () => {
        const r = await call(client, 'read_module', {
            root: 'base',
            path: 'CommonModules/МенеджерОбменаЧерезУниверсальныйФормат/Ext/Module.bsl',
        });
        return { note: `${r['total_lines']} строк, усечено` };
    });
    await time('search_code (only_overrides)', 2000, async () => {
        const r = await call(client, 'search_code', {
            query: 'Контрагенты',
            only_overrides: true,
            limit: 20,
        });
        return { note: `${r['total']} совпадений в ${r['scanned_files']} файлах` };
    });
    await time('list_procedures (модуль 17 728 строк)', 3000, async () => {
        const r = await call(client, 'list_procedures', {
            root: 'base',
            path: 'CommonModules/юимМаркировкаСервер/Ext/Module.bsl',
        });
        return { note: `${r['total']} процедур` };
    });
    await time('search_code (по всей базе, limit=50)', 20000, async () => {
        const r = await call(client, 'search_code', {
            query: 'Справочники.Контрагенты',
            root: 'base',
            limit: 50,
        });
        return {
            note: `${r['total']} совпадений, просканировано ${r['scanned_files']} файлов`,
        };
    });
    await client.close();
    const slow = results.filter((r) => r.ms > r.target);
    console.log('');
    if (slow.length === 0) {
        console.log('*** ВСЕ ЦЕЛЕВЫЕ ВРЕМЕНА СОБЛЮДЕНЫ ***');
    }
    else {
        console.log(`*** ПРЕВЫШЕНИЙ: ${slow.length} ***`);
        for (const s of slow) {
            console.log(`  ${s.name}: ${s.ms} мс > ${s.target} мс`);
        }
    }
    return slow.length === 0 ? 0 : 1;
}
main()
    .then((c) => process.exit(c))
    .catch((e) => {
    console.error('Непредвиденная ошибка:', e);
    process.exit(1);
});
//# sourceMappingURL=bench.js.map