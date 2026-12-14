/**
 * Отпечаток корня и проверка валидности кэша.
 *
 * Задача: определить, изменились ли данные выгрузки, НЕ выполняя обход дерева
 * (обход занимает ~8,5 с и свёл бы на нет весь выигрыш кэша).
 *
 * Отпечаток строится по дешёвым признакам:
 *   - <Version> из Configuration.xml;
 *   - mtime файла Configuration.xml;
 *   - версия формата выгрузки;
 *   - режим совместимости.
 *
 * Осознанный компромисс: правка отдельного .bsl без перевыгрузки конфигурации
 * кэш не инвалидирует. Для сценария «выгрузка — событие, а не поток» это
 * допустимо (см. ТЗ-кэширование §6.3).
 */
import * as fsp from 'node:fs/promises';
import * as path from 'node:path';
import { readJson, writeJson, rootHash } from './persist.js';
/**
 * Строит отпечаток корня. Читает только Configuration.xml — это дёшево
 * (файл ~200 КБ), обход дерева НЕ выполняется.
 */
export async function buildFingerprint(root) {
    try {
        const st = await fsp.stat(root.configPath);
        return {
            config_version: root.version,
            config_mtime_ms: Math.floor(st.mtimeMs),
            export_format: root.export_format,
            compat_mode: root.compatibility_mode,
        };
    }
    catch {
        return null;
    }
}
/** Путь к meta.json корня. */
function metaPath(cacheDir, hash) {
    return path.join(cacheDir, hash, 'meta.json');
}
/**
 * Проверяет валидность кэша корня.
 *
 * @returns true, если кэш можно использовать.
 */
export async function isCacheValid(root, cacheDir) {
    const hash = rootHash(root.path);
    const meta = await readJson(metaPath(cacheDir, hash));
    if (!meta || !meta.fingerprint)
        return false;
    const current = await buildFingerprint(root);
    if (!current)
        return false;
    // Сравнение версии и режима — самое надёжное.
    if (meta.fingerprint.config_version !== current.config_version)
        return false;
    if (meta.fingerprint.export_format !== current.export_format)
        return false;
    if (meta.fingerprint.compat_mode !== current.compat_mode)
        return false;
    // mtime: если Configuration.xml новее, чем момент сборки кэша — перевыгрузка.
    if (current.config_mtime_ms > meta.fingerprint.config_mtime_ms)
        return false;
    return true;
}
/** Записывает meta.json после сборки части кэша. */
export async function writeMeta(root, cacheDir, buildMs, parts) {
    const hash = rootHash(root.path);
    const fp = await buildFingerprint(root);
    if (!fp)
        return;
    await writeJson(metaPath(cacheDir, hash), {
        built_at: new Date().toISOString(),
        build_ms: buildMs,
        fingerprint: fp,
        parts,
    });
}
//# sourceMappingURL=fingerprint.js.map