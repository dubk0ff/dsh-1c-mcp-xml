/**
 * Сборка сервера.
 *
 * Делает две вещи:
 *   1) single-file бандл dist/mcp-1c-xml.mjs — для поставки (1,4 МБ без node_modules);
 *   2) обычную компиляцию tsc в dist/ — для тестов, которым нужны отдельные модули.
 *
 * Запуск: node build.mjs
 */

import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
process.chdir(root);

const OUT_BUNDLE = 'dist/mcp-1c-xml.mjs';

/**
 * Абсолютный рабочий каталог для esbuild.
 *
 * Без него esbuild поднимается по дереву в поисках `package.json` и
 * спотыкается о пустой файл в каталоге-родителе (например, в каталоге,
 * куда установлен плагин): сборка падает с
 * «Unexpected end of file in JSON». Явный absWorkingDir запирает
 * разрешение модулей внутри каталога сервера и делает сборку независимой
 * от того, что лежит выше.
 */
const ABS_WORKING_DIR = root;

/** Общие опции esbuild: привязка к каталогу сервера. */
const COMMON = { absWorkingDir: ABS_WORKING_DIR };

function mb(bytes) {
  return (bytes / 1048576).toFixed(2) + ' МБ';
}

console.log('=== Сборка mcp-1c-xml ===');
console.log('');

// --- 1. Single-file бандл ---
console.log('1. Single-file бандл (для поставки)...');
await build({
  ...COMMON,
  entryPoints: ['src/index.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  // banner с shebang НЕ добавляем: ESM не принимает #! после первой строки,
  // а запуск идёт через `node file.mjs`.
  outfile: OUT_BUNDLE,
  // Внешними остаются только встроенные модули Node — всё остальное внутрь.
  external: [],
  logLevel: 'warning',
  minify: false, // сохраняем читаемость для отладки
  sourcemap: false,
});

const bundleSize = statSync(OUT_BUNDLE).size;
console.log(`   ${OUT_BUNDLE}: ${mb(bundleSize)}`);
console.log('   (node_modules в поставку не входят)');

// --- 1b. Ресурс префиксов БСП ---
// bsp.ts читает data/bsp-prefixes.json во время работы, чтобы список можно
// было расширять без пересборки. Бандл сам файл не содержит, поэтому копируем.
mkdirSync('dist/data', { recursive: true });
copyFileSync('src/data/bsp-prefixes.json', 'dist/data/bsp-prefixes.json');
console.log('   dist/data/bsp-prefixes.json скопирован');
console.log('');

// --- 2. Самодостаточные тесты (входят в поставку) ---
// Тесты, которые не зависят от внешних пакетов, собираются в бандлы —
// их можно запускать из распакованного архива без `npm install`.
console.log('2. Самодостаточные тесты (входят в поставку)...');

/** Тесты без внешних зависимостей — собираются как ESM. */
const SELF_CONTAINED = [
  { entry: 'src/__tests__/smoke.ts', out: 'dist/__tests__/smoke.mjs' },
  { entry: 'src/__tests__/metadata.test.ts', out: 'dist/__tests__/metadata.mjs' },
  { entry: 'src/__tests__/help-bsp.ts', out: 'dist/__tests__/help-bsp.mjs' },
];

/**
 * Тесты, которые выступают MCP-клиентом: им нужен SDK. Он включается
 * в бандл, поэтому формат — CJS (cross-spawn использует require,
 * что несовместимо с ESM).
 */
const CLIENT_TESTS = [
  { entry: 'src/__tests__/e2e.ts', out: 'dist/__tests__/e2e.cjs' },
  { entry: 'src/__tests__/edge.ts', out: 'dist/__tests__/edge.cjs' },
];

for (const t of SELF_CONTAINED) {
  await build({
    ...COMMON,
    entryPoints: [t.entry],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'esm',
    outfile: t.out,
    logLevel: 'warning',
  });
  console.log(`   ${t.out}: ${(statSync(t.out).size / 1024).toFixed(0)} КБ`);
}

for (const t of CLIENT_TESTS) {
  await build({
    ...COMMON,
    entryPoints: [t.entry],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outfile: t.out,
    logLevel: 'warning',
  });
  console.log(`   ${t.out}: ${(statSync(t.out).size / 1024).toFixed(0)} КБ`);
}
console.log('');

// --- 3. Компиляция tsc (для разработки) ---
// Шаг необязательный: бандл и самодостаточные тесты уже собраны выше.
// tsc нужен только для отладочной компиляции в dist/**/*.js и требует
// devDependencies. Без них продолжаем с предупреждением, а не падаем:
// иначе распакованная поставка не соберётся без `npm install`.
console.log('3. Компиляция tsc (для разработки)...');
const tsc = path.join('node_modules', 'typescript', 'bin', 'tsc');
const tscRoot = path.join('node_modules', 'typescript');
if (!existsSync(tscRoot)) {
  console.log('   ПРОПУЩЕНО: typescript не установлен (нет devDependencies).');
  console.log('   Бандл и тесты собраны, для запуска сервера этого достаточно.');
  console.log('   Для полной сборки: npm install && node build.mjs');
} else {
  try {
    execFileSync(process.execPath, [tsc], { stdio: 'inherit' });
    console.log('   dist/ собран');
  } catch {
    console.error('   ОШИБКА компиляции tsc');
    process.exit(1);
  }
}

console.log('');
console.log('=== Готово ===');
console.log(`  Поставка:  ${OUT_BUNDLE} (${mb(bundleSize)})`);
console.log('  Тесты:     dist/__tests__/{smoke,metadata,help-bsp}.mjs, {e2e,edge}.cjs');
console.log('');
console.log('Запуск сервера:');
console.log('  node dist/mcp-1c-xml.mjs --root <база> [--extension <расширение>]');
console.log('');
console.log('Проверка сервера:');
console.log('  node dist/__tests__/smoke.mjs [<путь к выгрузке>]');
