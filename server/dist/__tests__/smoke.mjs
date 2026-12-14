var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/core/persist.ts
var persist_exports = {};
__export(persist_exports, {
  CACHE_FORMAT_VERSION: () => CACHE_FORMAT_VERSION,
  cacheDiagnostics: () => cacheDiagnostics,
  cacheOptions: () => cacheOptions,
  configureCache: () => configureCache,
  ensureCacheDir: () => ensureCacheDir,
  humanSize: () => humanSize,
  pathHash: () => pathHash,
  readCachedObject: () => readCachedObject,
  readJson: () => readJson,
  readKindObjects: () => readKindObjects,
  readPart: () => readPart,
  registerRoot: () => registerRoot,
  rootHash: () => rootHash,
  writeCachedObject: () => writeCachedObject,
  writeJson: () => writeJson,
  writeKindObjects: () => writeKindObjects,
  writePart: () => writePart
});
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as fsp from "node:fs/promises";
import * as path3 from "node:path";
import { fileURLToPath } from "node:url";
function isOwnPackageDir(dir) {
  try {
    const file = path3.join(dir, "package.json");
    if (!fs.existsSync(file)) return false;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return parsed?.name === PACKAGE_NAME;
  } catch {
    return false;
  }
}
function defaultCacheDir() {
  try {
    const here = path3.dirname(fileURLToPath(import.meta.url));
    let dir = here;
    for (let i = 0; i < 4; i++) {
      if (isOwnPackageDir(dir)) {
        return path3.join(dir, "cache");
      }
      const parent = path3.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
    return path3.join(here, "cache");
  } catch {
    return path3.join(process.cwd(), "cache");
  }
}
function configureCache(opts) {
  if (opts.disabled !== void 0) options.disabled = opts.disabled;
  if (opts.rebuild !== void 0) options.rebuild = opts.rebuild;
  if (opts.dir !== void 0) options.dir = opts.dir;
}
function cacheOptions() {
  return options;
}
function cacheDisabled() {
  return options.disabled;
}
function rootHash(rootPath) {
  const norm = path3.resolve(rootPath).toLowerCase();
  return createHash("sha256").update(norm, "utf8").digest("hex").slice(0, 16);
}
function pathHash(relPath) {
  return createHash("sha256").update(relPath, "utf8").digest("hex").slice(0, 32);
}
function indexPath() {
  return path3.join(options.dir, "index.json");
}
function rootDir(hash) {
  return path3.join(options.dir, hash);
}
function partPath(hash, part) {
  return path3.join(rootDir(hash), `${part}.json`);
}
function objectsDir(hash) {
  return path3.join(rootDir(hash), "objects");
}
async function ensureCacheDir() {
  if (cacheDisabled()) return false;
  try {
    await fsp.mkdir(options.dir, { recursive: true });
    const gi = path3.join(options.dir, ".gitignore");
    if (!fs.existsSync(gi)) {
      await fsp.writeFile(gi, "# \u041A\u044D\u0448 mcp-1c-xml \u2014 \u043D\u0435 \u043A\u043E\u043C\u043C\u0438\u0442\u0438\u0442\u044C\n*\n", "utf8");
    }
    return true;
  } catch {
    return false;
  }
}
async function writeJson(absPath, data) {
  if (cacheDisabled()) return;
  const dir = path3.dirname(absPath);
  await fsp.mkdir(dir, { recursive: true });
  const payload = { format_version: CACHE_FORMAT_VERSION, data };
  const tmp = `${absPath}.tmp`;
  try {
    await fsp.writeFile(tmp, JSON.stringify(payload), "utf8");
    await fsp.rename(tmp, absPath);
  } catch {
    try {
      await fsp.unlink(tmp);
    } catch {
    }
  }
}
async function readJson(absPath) {
  if (cacheDisabled()) return null;
  try {
    const raw = await fsp.readFile(absPath, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed.format_version !== CACHE_FORMAT_VERSION) {
      warn(`\u043A\u044D\u0448 ${path3.basename(absPath)}: \u0432\u0435\u0440\u0441\u0438\u044F \u0444\u043E\u0440\u043C\u0430\u0442\u0430 \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442, \u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u044E`);
      return null;
    }
    if (parsed.data === void 0) return null;
    return parsed.data;
  } catch (e) {
    const code = e.code;
    if (code !== "ENOENT") {
      warn(`\u043A\u044D\u0448 ${path3.basename(absPath)}: \u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0451\u043D, \u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u044E`);
    }
    return null;
  }
}
function warn(msg) {
  process.stderr.write(`mcp-1c-xml: ${msg}
`);
}
async function readPart(hash, part) {
  return readJson(partPath(hash, part));
}
async function writePart(hash, part, data) {
  if (cacheDisabled() || options.rebuild) {
  }
  await writeJson(partPath(hash, part), data);
}
async function readKindObjects(hash, kind) {
  return readJson(path3.join(rootDir(hash), "kind-objects", `${kind}.json`));
}
async function writeKindObjects(hash, kind, data) {
  await writeJson(path3.join(rootDir(hash), "kind-objects", `${kind}.json`), data);
}
async function readCachedObject(hash, relPath) {
  return readJson(path3.join(objectsDir(hash), `${pathHash(relPath)}.json`));
}
async function writeCachedObject(hash, relPath, data) {
  await writeJson(path3.join(objectsDir(hash), `${pathHash(relPath)}.json`), data);
}
async function loadIndex() {
  const idx = await readJson(indexPath());
  if (idx && Array.isArray(idx.roots)) return idx;
  return { roots: [] };
}
async function saveIndex(idx) {
  await writeJson(indexPath(), idx);
}
async function registerRoot(rootPath, rootId) {
  const hash = rootHash(rootPath);
  if (cacheDisabled()) return hash;
  try {
    const idx = await loadIndex();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const existing = idx.roots.find((r) => r.root_hash === hash);
    if (existing) {
      existing.last_seen = now;
      existing.root_id = rootId;
      existing.root_path = path3.resolve(rootPath);
    } else {
      idx.roots.push({
        root_hash: hash,
        root_id: rootId,
        root_path: path3.resolve(rootPath),
        last_seen: now
      });
    }
    await saveIndex(idx);
  } catch {
  }
  return hash;
}
async function cacheDiagnostics() {
  let size = 0;
  let roots = 0;
  try {
    const idx = await loadIndex();
    roots = idx.roots.length;
    size = await dirSize(options.dir);
  } catch {
  }
  return { dir: options.dir, disabled: options.disabled, size_bytes: size, roots };
}
async function dirSize(dir) {
  let total = 0;
  const walk = async (d) => {
    let entries;
    try {
      entries = await fsp.readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = path3.join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else {
        try {
          total += (await fsp.stat(p)).size;
        } catch {
        }
      }
    }
  };
  await walk(dir);
  return total;
}
function humanSize(bytes) {
  if (bytes < 1024) return `${bytes} \u0411`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} \u041A\u0411`;
  return `${(bytes / 1024 / 1024).toFixed(1)} \u041C\u0411`;
}
var CACHE_FORMAT_VERSION, PACKAGE_NAME, options;
var init_persist = __esm({
  "src/core/persist.ts"() {
    "use strict";
    CACHE_FORMAT_VERSION = 2;
    PACKAGE_NAME = "mcp-1c-xml";
    options = {
      disabled: false,
      rebuild: false,
      dir: defaultCacheDir()
    };
  }
});

// src/__tests__/smoke.ts
import * as path6 from "node:path";

// src/core/workspace.ts
import { readFile as readFile2, stat as stat4, readdir as readdir3 } from "node:fs/promises";
import * as path5 from "node:path";

// src/shared/types.ts
var COMPATIBILITY_NOTES = {
  Version8_3_14: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.14 \u0438 \u043D\u0438\u0436\u0435; \u043D\u0435\u0442 \u043D\u043E\u0432\u044B\u0445 \u0441\u0440\u0435\u0434\u0441\u0442\u0432 8.3.15+ (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u043D\u044B\u0445 \u043C\u0435\u0445\u0430\u043D\u0438\u0437\u043C\u043E\u0432 \u0440\u0430\u0431\u043E\u0442\u044B \u0441 \u0432\u0435\u0440\u0441\u0438\u044F\u043C\u0438 \u043E\u0431\u044A\u0435\u043A\u0442\u043E\u0432)",
  Version8_3_15: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.15 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_16: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.16 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_17: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.17 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_18: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.18 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_19: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.19 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_20: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.20 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_21: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.21 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_22: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.22 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_23: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.23 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_24: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.24 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_25: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.25 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_26: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.26 \u0438 \u043D\u0438\u0436\u0435",
  Version8_3_27: "\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 8.3.27 \u0438 \u043D\u0438\u0436\u0435",
  DontUse: "\u0440\u0435\u0436\u0438\u043C \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u0438 \u043D\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u2014 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B \u0432\u0441\u0435 \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u043F\u043B\u0430\u0442\u0444\u043E\u0440\u043C\u044B"
};
function buildCompatibilityNote(rootName, role, mode) {
  if (!mode) return null;
  const detail = COMPATIBILITY_NOTES[mode];
  const label = role === "extension" ? "\u0420\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435" : "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F";
  if (!detail) {
    return `${label} ${rootName}: \u0440\u0435\u0436\u0438\u043C \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u0438 ${mode} \u2014 \u0442\u043E\u0447\u043D\u044B\u0435 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u044F \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B`;
  }
  return `${label} ${rootName}: \u0440\u0435\u0436\u0438\u043C ${mode} \u2014 ${detail}`;
}
var OVERRIDE_ANNOTATIONS = [
  "\u0412\u043C\u0435\u0441\u0442\u043E",
  "\u041F\u043E\u0441\u043B\u0435",
  "\u041F\u0435\u0440\u0435\u0434",
  "\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435\u0418\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C"
];
var McpError = class extends Error {
  code;
  hint;
  constructor(code, message, hint) {
    super(message);
    this.name = "McpError";
    this.code = code;
    this.hint = hint;
  }
};
var BEHAVIOR_NOTES = {
  \u0412\u043C\u0435\u0441\u0442\u043E: "\u0417\u0430\u043C\u0435\u043D\u044F\u0435\u0442 \u0431\u0430\u0437\u043E\u0432\u044B\u0439 \u043C\u0435\u0442\u043E\u0434 \u0446\u0435\u043B\u0438\u043A\u043E\u043C",
  \u041F\u043E\u0441\u043B\u0435: "\u0412\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0431\u0430\u0437\u043E\u0432\u043E\u0433\u043E \u043C\u0435\u0442\u043E\u0434\u0430",
  \u041F\u0435\u0440\u0435\u0434: "\u0412\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F \u0434\u043E \u0431\u0430\u0437\u043E\u0432\u043E\u0433\u043E \u043C\u0435\u0442\u043E\u0434\u0430",
  \u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435\u0418\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C: "\u0418\u0437\u043C\u0435\u043D\u044F\u0435\u0442 \u0431\u0430\u0437\u043E\u0432\u044B\u0439 \u043C\u0435\u0442\u043E\u0434 \u0441 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u0435\u043C \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0439"
};

// src/core/fsUtils.ts
import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import * as path from "node:path";
import * as readline from "node:readline";
async function isFile(absPath) {
  try {
    return (await stat(absPath)).isFile();
  } catch {
    return false;
  }
}
async function collectFiles(root, extension, options2 = {}) {
  const found = [];
  const wantExt = extension.toLowerCase();
  const walk = async (absDir, relDir) => {
    let entries;
    try {
      entries = await readdir(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    const subdirs = [];
    for (const entry of entries) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (options2.skipDirs?.has(entry.name)) continue;
        subdirs.push({ abs: path.join(absDir, entry.name), rel });
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(wantExt)) {
        found.push(rel);
      }
    }
    await Promise.all(subdirs.map((d) => walk(d.abs, d.rel)));
  };
  await walk(path.resolve(root), "");
  found.sort((a, b) => a.localeCompare(b, "ru"));
  return found;
}
async function scanLines(absPath, onLine) {
  const stream = createReadStream(absPath, { encoding: "utf8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  let lineNumber = 0;
  let stopped = false;
  return new Promise((resolve4, reject) => {
    rl.on("line", (line) => {
      lineNumber++;
      if (stopped) return;
      const clean = lineNumber === 1 ? stripBom(line) : line;
      if (onLine(clean, lineNumber) === false) {
        stopped = true;
        rl.close();
      }
    });
    rl.on("close", () => resolve4({ totalLines: lineNumber, stopped }));
    rl.on("error", reject);
    stream.on("error", reject);
  });
}
function stripBom(text) {
  return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}

// src/core/overrides.ts
import * as path2 from "node:path";
var ANNOTATION_RE = new RegExp(
  `^\\s*&(${OVERRIDE_ANNOTATIONS.join("|")})\\s*\\(\\s*"([^"]*)"\\s*\\)`
);
var DECLARATION_RE = /^\s*(?:Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*\(/i;
async function scanModuleForOverrides(absPath) {
  const points = [];
  await scanLines(absPath, (line, lineNumber) => {
    const m = ANNOTATION_RE.exec(line);
    if (m && m[1] && m[2] !== void 0) {
      points.push({
        annotation: m[1],
        method_name: m[2].trim(),
        ext_line: lineNumber
      });
    }
  });
  return points;
}
async function findDeclaration(absPath, methodName) {
  const wanted = methodName.toLowerCase();
  const found = [];
  const { totalLines } = await scanLines(absPath, (line, lineNumber) => {
    const m = DECLARATION_RE.exec(line);
    if (m && m[1] && m[1].toLowerCase() === wanted) {
      found.push({ line: lineNumber, declaration: line.trim() });
      return false;
    }
    return true;
  });
  const first = found[0];
  return first ? { line: first.line, declaration: first.declaration, totalLines } : null;
}
function parseModulePath(relPath) {
  const parts = relPath.split("/");
  const object_kind = parts[0] ?? null;
  const object_name = parts.length > 1 ? parts[1] ?? null : null;
  let form_name = null;
  const formsIdx = parts.indexOf("Forms");
  if (formsIdx >= 0 && parts.length > formsIdx + 1) {
    form_name = parts[formsIdx + 1] ?? null;
  }
  return { object_kind, object_name, form_name };
}
async function resolvePoint(point, extRelPath, extTotalLines, baseRoot, cache2) {
  const parsed = parseModulePath(extRelPath);
  const record = {
    annotation: point.annotation,
    method_name: point.method_name,
    ext_path: extRelPath,
    ext_line: point.ext_line,
    ext_total_lines: extTotalLines,
    base_path: extRelPath,
    // путь совпадает — это и есть правило разрешения
    base_line: null,
    base_total_lines: null,
    base_declaration: null,
    resolved: false,
    reason: null,
    behavior_note: BEHAVIOR_NOTES[point.annotation],
    object_kind: parsed.object_kind,
    object_name: parsed.object_name,
    form_name: parsed.form_name
  };
  if (!baseRoot) {
    record.reason = "base_root_missing";
    return record;
  }
  const absBase = path2.join(
    baseRoot.path,
    extRelPath.split("/").join(path2.sep)
  );
  if (!await isFile(absBase)) {
    record.reason = "base_not_found";
    return record;
  }
  const key = `${absBase}\0${point.method_name.toLowerCase()}`;
  if (!cache2.has(key)) {
    cache2.set(key, await findDeclaration(absBase, point.method_name));
  }
  const hit = cache2.get(key) ?? null;
  if (hit) {
    record.resolved = true;
    record.base_line = hit.line;
    record.base_total_lines = hit.totalLines;
    record.base_declaration = hit.declaration;
  } else {
    record.reason = "method_not_found";
  }
  return record;
}
async function scanExtension(extRoot, baseRoot, options2 = {}) {
  const resolveBase = options2.resolveBase !== false;
  const cache2 = options2.cache ?? /* @__PURE__ */ new Map();
  const records = [];
  const bslFiles = await bslFilesOf(extRoot);
  for (const rel of bslFiles) {
    const abs = path2.join(extRoot.path, rel.split("/").join(path2.sep));
    const points = await scanModuleForOverrides(abs);
    if (points.length === 0) continue;
    const extScan = await scanLines(abs, () => true);
    const extTotalLines = extScan.totalLines;
    for (const point of points) {
      records.push(
        await resolvePoint(
          point,
          rel,
          extTotalLines,
          resolveBase ? baseRoot : null,
          cache2
        )
      );
    }
  }
  const byAnnotation = {};
  for (const a of OVERRIDE_ANNOTATIONS) byAnnotation[a] = 0;
  let resolved = 0;
  for (const r of records) {
    byAnnotation[r.annotation] = (byAnnotation[r.annotation] ?? 0) + 1;
    if (r.resolved) resolved++;
  }
  return { records, byAnnotation, resolved };
}

// src/core/cache.ts
init_persist();

// src/core/fingerprint.ts
init_persist();
import * as fsp2 from "node:fs/promises";
import * as path4 from "node:path";
async function buildFingerprint(root) {
  try {
    const st = await fsp2.stat(root.configPath);
    return {
      config_version: root.version,
      config_mtime_ms: Math.floor(st.mtimeMs),
      export_format: root.export_format,
      compat_mode: root.compatibility_mode
    };
  } catch {
    return null;
  }
}
function metaPath(cacheDir, hash) {
  return path4.join(cacheDir, hash, "meta.json");
}
async function isCacheValid(root, cacheDir) {
  const hash = rootHash(root.path);
  const meta = await readJson(metaPath(cacheDir, hash));
  if (!meta || !meta.fingerprint) return false;
  const current = await buildFingerprint(root);
  if (!current) return false;
  if (meta.fingerprint.config_version !== current.config_version) return false;
  if (meta.fingerprint.export_format !== current.export_format) return false;
  if (meta.fingerprint.compat_mode !== current.compat_mode) return false;
  if (current.config_mtime_ms > meta.fingerprint.config_mtime_ms) return false;
  return true;
}
async function writeMeta(root, cacheDir, buildMs, parts) {
  const hash = rootHash(root.path);
  const fp = await buildFingerprint(root);
  if (!fp) return;
  await writeJson(metaPath(cacheDir, hash), {
    built_at: (/* @__PURE__ */ new Date()).toISOString(),
    build_ms: buildMs,
    fingerprint: fp,
    parts
  });
}

// src/core/cache.ts
var cache = /* @__PURE__ */ new Map();
function slot(root) {
  let entry = cache.get(root.root_id);
  if (!entry) {
    entry = {
      bslFiles: null,
      xmlFiles: null,
      htmlFiles: null,
      objects: null,
      overrideModules: null,
      kindObjects: null,
      helpIndex: null,
      hash: null,
      diskValid: null,
      fromDisk: 0,
      computed: 0
    };
    cache.set(root.root_id, entry);
  }
  return entry;
}
async function diskFor(root) {
  const s = slot(root);
  const opts = cacheOptions();
  if (opts.disabled) return { canRead: false, hash: null };
  if (s.hash === null) {
    const { rootHash: rootHash2 } = await Promise.resolve().then(() => (init_persist(), persist_exports));
    s.hash = rootHash2(root.path);
  }
  if (s.diskValid === null) {
    s.diskValid = opts.rebuild ? false : await isCacheValid(root, opts.dir);
  }
  return { canRead: s.diskValid, hash: s.hash };
}
async function ensureMeta(root, hash, buildMs) {
  try {
    const { cacheOptions: opts } = await Promise.resolve().then(() => (init_persist(), persist_exports));
    await writeMeta(root, opts().dir, buildMs, { built: true });
    void hash;
  } catch {
  }
}
async function bslFilesOf(root) {
  const s = slot(root);
  if (s.bslFiles) return s.bslFiles;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readPart(disk.hash, "bsl-files");
    if (fromDisk && fromDisk.length > 0) {
      s.bslFiles = fromDisk;
      s.fromDisk++;
      return fromDisk;
    }
  }
  const t0 = Date.now();
  s.bslFiles = await collectFiles(root.path, ".bsl");
  s.computed++;
  if (disk.hash) {
    await writePart(disk.hash, "bsl-files", s.bslFiles);
    await ensureMeta(root, disk.hash, Date.now() - t0);
  }
  return s.bslFiles;
}

// src/core/workspace.ts
function xmlTag(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`);
  const m = re.exec(xml);
  if (!m || m[1] === void 0) return null;
  const value = m[1].trim();
  return value === "" ? null : value;
}
function xmlSynonym(xml, lang = "ru") {
  const syn = xmlTag(xml, "Synonym");
  if (!syn) return null;
  const itemRe = /<v8:item>([\s\S]*?)<\/v8:item>/g;
  let m;
  while ((m = itemRe.exec(syn)) !== null) {
    const block = m[1] ?? "";
    if (xmlTag(block, "v8:lang") === lang) {
      return xmlTag(block, "v8:content");
    }
  }
  return null;
}
async function detectSupport(root) {
  const parents = [];
  const dir = path5.join(root, "Ext", "ParentConfigurations");
  try {
    const entries = await readdir3(dir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isFile()) continue;
      try {
        const s = await stat4(path5.join(dir, e.name));
        parents.push({ file: e.name, size_bytes: s.size });
      } catch {
      }
    }
    parents.sort((a, b) => b.size_bytes - a.size_bytes);
  } catch {
  }
  const binPath = path5.join(root, "Ext", "ParentConfigurations.bin");
  const hasBin = await isFile(binPath);
  return { onSupport: parents.length > 0 || hasBin, parents };
}
var SUPPORT_NOTE = "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F \u043D\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0435. \u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438 \u0432 XML \u043D\u0435 \u043E\u0442\u0440\u0430\u0436\u0430\u0435\u0442\u0441\u044F. \u0414\u043E\u0440\u0430\u0431\u043E\u0442\u043A\u0438 \u0438\u0449\u0438\u0442\u0435 \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F\u0445.";
async function loadRoot(rootPath) {
  const abs = path5.resolve(rootPath);
  if (!await stat4(abs).catch(() => null)) {
    throw new McpError("CONFIG_NOT_FOUND", `\u041F\u0443\u0442\u044C \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442: ${abs}`);
  }
  const configPath = path5.join(abs, "Configuration.xml");
  if (!await isFile(configPath)) {
    throw new McpError(
      "CONFIG_INVALID",
      `\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D Configuration.xml \u0432 ${abs}`,
      "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u0440\u0435\u043D\u044C \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0438 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438 (\u043A\u0430\u0442\u0430\u043B\u043E\u0433 \u0441 Configuration.xml)."
    );
  }
  const xml = await readFile2(configPath, "utf8");
  const exportFormat = /<MetaDataObject[^>]*\sversion="([^"]+)"/.exec(xml)?.[1] ?? null;
  const purpose = xmlTag(xml, "ConfigurationExtensionPurpose");
  const role = purpose ? "extension" : "base";
  const name = xmlTag(xml, "Name") ?? path5.basename(abs);
  const { onSupport, parents } = await detectSupport(abs);
  const info = {
    root_id: name,
    role,
    path: abs,
    name,
    synonym: xmlSynonym(xml),
    version: xmlTag(xml, "Version"),
    vendor: xmlTag(xml, "Vendor"),
    purpose,
    name_prefix: xmlTag(xml, "NamePrefix"),
    compatibility_mode: xmlTag(xml, "CompatibilityMode") ?? xmlTag(xml, "ConfigurationExtensionCompatibilityMode"),
    export_format: exportFormat,
    script_variant: xmlTag(xml, "ScriptVariant"),
    default_run_mode: xmlTag(xml, "DefaultRunMode"),
    on_support: onSupport,
    parent_configurations: parents,
    support_note: onSupport ? SUPPORT_NOTE : null,
    compatibility_note: buildCompatibilityNote(
      name,
      role,
      xmlTag(xml, "CompatibilityMode") ?? xmlTag(xml, "ConfigurationExtensionCompatibilityMode")
    ),
    objects_total: -1,
    // -1 = ещё не посчитано
    modules_total: -1,
    override_points: 0,
    // заполняется Workspace после сканирования
    configPath
  };
  return info;
}
var Workspace = class _Workspace {
  constructor(roots) {
    this.roots = roots;
  }
  roots;
  static async create(basePath, extensionPaths) {
    const roots = [];
    if (basePath) roots.push(await loadRoot(basePath));
    for (const ext of extensionPaths) {
      const loaded = await loadRoot(ext);
      if (loaded.role !== "extension") {
        throw new McpError(
          "EXTENSION_INVALID",
          `\u041A\u0430\u0442\u0430\u043B\u043E\u0433 ${loaded.path} \u043D\u0435 \u044F\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435\u043C`,
          "\u0423 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F \u0432 Configuration.xml \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C ConfigurationExtensionPurpose."
        );
      }
      roots.push(loaded);
    }
    if (roots.length === 0) {
      throw new McpError(
        "INVALID_ARGUMENT",
        "\u041D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D \u043D\u0438 \u043E\u0434\u0438\u043D \u043A\u043E\u0440\u0435\u043D\u044C",
        "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 --root \u0434\u043B\u044F \u0431\u0430\u0437\u044B \u0438/\u0438\u043B\u0438 --extension \u0434\u043B\u044F \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0439."
      );
    }
    return new _Workspace(roots);
  }
  get baseRoot() {
    return this.roots.find((r) => r.role === "base") ?? null;
  }
  get extensionRoots() {
    return this.roots.filter((r) => r.role === "extension");
  }
  /** Ищет корень по имени, root_id или пути. */
  findRoot(idOrPath) {
    const needle = idOrPath.toLowerCase();
    return this.roots.find(
      (r) => r.root_id.toLowerCase() === needle || r.name.toLowerCase() === needle || r.path.toLowerCase() === needle
    ) ?? null;
  }
};

// src/__tests__/smoke.ts
var ROOT = process.argv[2] ?? "D:\\DeepSeek\\MCP";
function ok(label, actual, expected) {
  const pass = actual === expected;
  console.log(
    `  [${pass ? " OK " : "FAIL"}] ${label}: ${String(actual)}` + (pass ? "" : ` (\u043E\u0436\u0438\u0434\u0430\u043B\u043E\u0441\u044C ${String(expected)})`)
  );
  return pass;
}
async function main() {
  let failures = 0;
  const check = (l, a, e) => {
    if (!ok(l, a, e)) failures++;
  };
  console.log("=== \u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0440\u0430\u0431\u043E\u0447\u0435\u0433\u043E \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430 ===");
  const ws = await Workspace.create(path6.join(ROOT, "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F"), [
    path6.join(ROOT, "\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D"),
    path6.join(ROOT, "\u042D\u0421_\u0412\u041A\u041F"),
    path6.join(ROOT, "EDiN_\u042D\u0414\u041E")
  ]);
  check("\u043A\u043E\u0440\u043D\u0435\u0439 \u0432\u0441\u0435\u0433\u043E", ws.roots.length, 4);
  check("\u0440\u043E\u043B\u044C \u0431\u0430\u0437\u044B", ws.baseRoot?.role, "base");
  check("\u0438\u043C\u044F \u0431\u0430\u0437\u044B", ws.baseRoot?.name, "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435\u041F\u0440\u0435\u0434\u043F\u0440\u0438\u044F\u0442\u0438\u0435\u043C\u0414\u043B\u044F\u0411\u0435\u043B\u0430\u0440\u0443\u0441\u0438");
  check("\u0432\u0435\u0440\u0441\u0438\u044F \u0431\u0430\u0437\u044B", ws.baseRoot?.version, "2.5.22.193");
  check("\u0444\u043E\u0440\u043C\u0430\u0442 \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0438", ws.baseRoot?.export_format, "2.20");
  check("\u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u044C", ws.baseRoot?.compatibility_mode, "Version8_3_27");
  check("\u0431\u0430\u0437\u0430 \u043D\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0435", ws.baseRoot?.on_support, true);
  check("\u043F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A\u043E\u0432 .cf", ws.baseRoot?.parent_configurations.length, 3);
  for (const ext of ws.extensionRoots) {
    console.log(
      `  \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435 ${ext.name}: purpose=${ext.purpose} prefix=${ext.name_prefix} on_support=${ext.on_support}`
    );
  }
  check("\u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0439", ws.extensionRoots.length, 3);
  console.log("");
  console.log("=== \u0421\u043A\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0439 ===");
  const t0 = Date.now();
  const cache2 = /* @__PURE__ */ new Map();
  let total = 0;
  let resolved = 0;
  const perExt = /* @__PURE__ */ new Map();
  const byAnn = {};
  for (const a of OVERRIDE_ANNOTATIONS) byAnn[a] = 0;
  for (const ext of ws.extensionRoots) {
    const res = await scanExtension(ext, ws.baseRoot, { cache: cache2 });
    perExt.set(ext.name, res.records.length);
    total += res.records.length;
    resolved += res.resolved;
    for (const [k, v] of Object.entries(res.byAnnotation)) {
      byAnn[k] = (byAnn[k] ?? 0) + v;
    }
  }
  const elapsed = Date.now() - t0;
  console.log(`  \u0432\u0440\u0435\u043C\u044F: ${elapsed} \u043C\u0441`);
  for (const [name, n] of perExt) console.log(`    ${name}: ${n}`);
  console.log(`  \u043F\u043E \u0430\u043D\u043D\u043E\u0442\u0430\u0446\u0438\u044F\u043C: ${JSON.stringify(byAnn)}`);
  check("\u0442\u043E\u0447\u0435\u043A \u0432\u0441\u0435\u0433\u043E", total, 52);
  check("\u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u043E", resolved, 52);
  check("\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D", perExt.get("\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D"), 15);
  check("\u042D\u0421_\u0412\u041A\u041F", perExt.get("\u042D\u0421_\u0412\u041A\u041F"), 37);
  check("EDiN_\u042D\u0414\u041E", perExt.get("EDiN_\u042D\u0414\u041E"), 0);
  check("&\u0412\u043C\u0435\u0441\u0442\u043E", byAnn["\u0412\u043C\u0435\u0441\u0442\u043E"], 17);
  check("&\u041F\u043E\u0441\u043B\u0435", byAnn["\u041F\u043E\u0441\u043B\u0435"], 23);
  check("&\u041F\u0435\u0440\u0435\u0434", byAnn["\u041F\u0435\u0440\u0435\u0434"], 9);
  check("&\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435\u0418\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C", byAnn["\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435\u0418\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C"], 3);
  console.log("");
  console.log("=== \u042D\u0442\u0430\u043B\u043E\u043D\u043D\u044B\u0435 \u0441\u043B\u0443\u0447\u0430\u0438 (\u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u044B \u0441\u043F\u0443\u0442\u0430\u0442\u044C \u0441 \u0434\u0440\u0443\u0433\u0438\u043C\u0438 \u043A\u0430\u043D\u0434\u0438\u0434\u0430\u0442\u0430\u043C\u0438) ===");
  const target = ws.findRoot("\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D");
  if (target) {
    const res = await scanExtension(target, ws.baseRoot, { cache: cache2 });
    const cases = [
      ["\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C\u0421\u0442\u0430\u0442\u0443\u0441\u041A\u043E\u0434\u043E\u0432\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0438", "CommonModules/\u044E\u0438\u043C\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0421\u0435\u0440\u0432\u0435\u0440/Ext/Module.bsl", 920],
      [
        "\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C\u0428\u0442\u0440\u0438\u0445\u041A\u043E\u0434\u041D\u0430\u0421\u0435\u0440\u0432\u0435\u0440\u0435",
        "DataProcessors/\u044E\u0438\u043C\u0420\u0430\u0431\u043E\u0447\u0435\u0435\u041C\u0435\u0441\u0442\u043E\u041E\u043F\u0435\u0440\u0430\u0442\u043E\u0440\u0430/Forms/\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430/Ext/Form/Module.bsl",
        276
      ],
      ["\u0414\u0430\u043D\u043D\u044B\u0435\u0414\u043B\u044F\u041F\u0435\u0447\u0430\u0442\u0438\u042D\u0442\u0438\u043A\u0435\u0442\u043E\u043A", "Catalogs/\u044E\u0438\u043C\u0428\u0430\u0431\u043B\u043E\u043D\u044B\u042D\u0442\u0438\u043A\u0435\u0442\u043E\u043A/Ext/ManagerModule.bsl", 130]
    ];
    for (const [method, expPath, expLine] of cases) {
      const rec = res.records.find((r) => r.method_name === method && r.base_path === expPath);
      check(`${method} [${expPath.split("/").slice(-3, -2)[0] ?? ""}] \u0440\u0435\u0437\u043E\u043B\u0432`, rec?.resolved ?? false, true);
      check(`${method} \u2192 \u0441\u0442\u0440\u043E\u043A\u0430`, rec?.base_line ?? null, expLine);
    }
    const sameMethod = res.records.filter(
      (r) => r.method_name === "\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C\u0428\u0442\u0440\u0438\u0445\u041A\u043E\u0434\u041D\u0430\u0421\u0435\u0440\u0432\u0435\u0440\u0435"
    );
    check("\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C\u0428\u0442\u0440\u0438\u0445\u041A\u043E\u0434\u041D\u0430\u0421\u0435\u0440\u0432\u0435\u0440\u0435: \u0442\u043E\u0447\u0435\u043A", sameMethod.length, 2);
    check("\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C\u0428\u0442\u0440\u0438\u0445\u041A\u043E\u0434\u041D\u0430\u0421\u0435\u0440\u0432\u0435\u0440\u0435: \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u043E", sameMethod.filter((r) => r.resolved).length, 2);
  }
  console.log("");
  console.log(failures === 0 ? "*** \u0412\u0421\u0415 \u041F\u0420\u041E\u0412\u0415\u0420\u041A\u0418 \u041F\u0420\u041E\u0419\u0414\u0415\u041D\u042B ***" : `*** \u041E\u0428\u0418\u0411\u041E\u041A: ${failures} ***`);
  return failures === 0 ? 0 : 1;
}
main().then((c) => process.exit(c)).catch((e) => {
  console.error("\u041D\u0435\u043F\u0440\u0435\u0434\u0432\u0438\u0434\u0435\u043D\u043D\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430:", e);
  process.exit(1);
});
