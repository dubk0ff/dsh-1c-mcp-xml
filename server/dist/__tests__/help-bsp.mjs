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

// src/shared/types.ts
function buildCompatibilityNote(rootName, role, mode) {
  if (!mode) return null;
  const detail = COMPATIBILITY_NOTES[mode];
  const label = role === "extension" ? "\u0420\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435" : "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F";
  if (!detail) {
    return `${label} ${rootName}: \u0440\u0435\u0436\u0438\u043C \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u0438 ${mode} \u2014 \u0442\u043E\u0447\u043D\u044B\u0435 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u044F \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u044B`;
  }
  return `${label} ${rootName}: \u0440\u0435\u0436\u0438\u043C ${mode} \u2014 ${detail}`;
}
var COMPATIBILITY_NOTES, OVERRIDE_ANNOTATIONS, McpError, BEHAVIOR_NOTES;
var init_types = __esm({
  "src/shared/types.ts"() {
    "use strict";
    COMPATIBILITY_NOTES = {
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
    OVERRIDE_ANNOTATIONS = [
      "\u0412\u043C\u0435\u0441\u0442\u043E",
      "\u041F\u043E\u0441\u043B\u0435",
      "\u041F\u0435\u0440\u0435\u0434",
      "\u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435\u0418\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C"
    ];
    McpError = class extends Error {
      code;
      hint;
      constructor(code, message, hint) {
        super(message);
        this.name = "McpError";
        this.code = code;
        this.hint = hint;
      }
    };
    BEHAVIOR_NOTES = {
      \u0412\u043C\u0435\u0441\u0442\u043E: "\u0417\u0430\u043C\u0435\u043D\u044F\u0435\u0442 \u0431\u0430\u0437\u043E\u0432\u044B\u0439 \u043C\u0435\u0442\u043E\u0434 \u0446\u0435\u043B\u0438\u043A\u043E\u043C",
      \u041F\u043E\u0441\u043B\u0435: "\u0412\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0431\u0430\u0437\u043E\u0432\u043E\u0433\u043E \u043C\u0435\u0442\u043E\u0434\u0430",
      \u041F\u0435\u0440\u0435\u0434: "\u0412\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F \u0434\u043E \u0431\u0430\u0437\u043E\u0432\u043E\u0433\u043E \u043C\u0435\u0442\u043E\u0434\u0430",
      \u0418\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0435\u0418\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C: "\u0418\u0437\u043C\u0435\u043D\u044F\u0435\u0442 \u0431\u0430\u0437\u043E\u0432\u044B\u0439 \u043C\u0435\u0442\u043E\u0434 \u0441 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u0435\u043C \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0439"
    };
  }
});

// src/core/fsUtils.ts
var fsUtils_exports = {};
__export(fsUtils_exports, {
  collectFiles: () => collectFiles,
  collectInKind: () => collectInKind,
  countLines: () => countLines,
  isFile: () => isFile,
  listKindDirs: () => listKindDirs,
  readLineRange: () => readLineRange,
  safeJoin: () => safeJoin,
  scanLines: () => scanLines,
  stripBom: () => stripBom,
  toPosix: () => toPosix,
  withLineNumbers: () => withLineNumbers,
  xmlSynonymLite: () => xmlSynonymLite
});
import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import * as path from "node:path";
import * as readline from "node:readline";
function toPosix(p) {
  return p.split(path.sep).join("/");
}
function safeJoin(root, relative2) {
  const rootAbs = path.resolve(root);
  const target = path.resolve(rootAbs, relative2.split("/").join(path.sep));
  const rel = path.relative(rootAbs, target);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new McpError(
      "PATH_FORBIDDEN",
      `\u041F\u0443\u0442\u044C \u0432\u044B\u0445\u043E\u0434\u0438\u0442 \u0437\u0430 \u043F\u0440\u0435\u0434\u0435\u043B\u044B \u043A\u043E\u0440\u043D\u044F: ${relative2}`,
      "\u0423\u043A\u0430\u0437\u044B\u0432\u0430\u0439\u0442\u0435 \u043F\u0443\u0442\u044C \u043E\u0442\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u043A\u043E\u0440\u043D\u044F \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0438."
    );
  }
  return target;
}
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
async function collectInKind(root, kindDirs, extension) {
  const out = [];
  for (const kind of kindDirs) {
    const sub = await collectFiles(
      path.join(path.resolve(root), kind),
      extension
    );
    for (const rel of sub) out.push(`${kind}/${rel}`);
  }
  out.sort((a, b) => a.localeCompare(b, "ru"));
  return out;
}
async function listKindDirs(root) {
  try {
    const entries = await readdir(path.resolve(root), { withFileTypes: true });
    return entries.filter((e) => e.isDirectory()).map((e) => e.name).sort((a, b) => a.localeCompare(b, "ru"));
  } catch {
    return [];
  }
}
async function scanLines(absPath, onLine) {
  const stream = createReadStream(absPath, { encoding: "utf8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  let lineNumber = 0;
  let stopped = false;
  return new Promise((resolve7, reject) => {
    rl.on("line", (line) => {
      lineNumber++;
      if (stopped) return;
      const clean = lineNumber === 1 ? stripBom(line) : line;
      if (onLine(clean, lineNumber) === false) {
        stopped = true;
        rl.close();
      }
    });
    rl.on("close", () => resolve7({ totalLines: lineNumber, stopped }));
    rl.on("error", reject);
    stream.on("error", reject);
  });
}
function stripBom(text) {
  return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}
function xmlSynonymLite(xml, lang = "ru") {
  const syn = /<Synonym(?:\s[^>]*)?>([\s\S]*?)<\/Synonym>/.exec(xml);
  if (!syn || syn[1] === void 0) return null;
  const itemRe = /<v8:item>([\s\S]*?)<\/v8:item>/g;
  let m;
  while ((m = itemRe.exec(syn[1])) !== null) {
    const block = m[1] ?? "";
    const langMatch = /<v8:lang>([^<]*)<\/v8:lang>/.exec(block);
    if (!langMatch || langMatch[1] !== lang) continue;
    const content = /<v8:content>([\s\S]*?)<\/v8:content>/.exec(block);
    if (!content || content[1] === void 0) return null;
    const value = content[1].trim();
    return value === "" ? null : value;
  }
  return null;
}
async function countLines(absPath) {
  const { totalLines } = await scanLines(absPath, () => true);
  return totalLines;
}
async function readLineRange(absPath, from, to) {
  const collected = [];
  const { totalLines } = await scanLines(absPath, (line, n) => {
    if (n >= from && n <= to) collected.push(line);
    return true;
  });
  return {
    lines: collected,
    fromLine: from,
    toLine: Math.min(to, totalLines),
    totalLines,
    truncated: to < totalLines
  };
}
function withLineNumbers(lines, fromLine) {
  return lines.map((l, i) => `${fromLine + i}	${l}`).join("\n");
}
var init_fsUtils = __esm({
  "src/core/fsUtils.ts"() {
    "use strict";
    init_types();
  }
});

// src/core/overrides.ts
var overrides_exports = {};
__export(overrides_exports, {
  findDeclaration: () => findDeclaration,
  parseModulePath: () => parseModulePath,
  resolvePoint: () => resolvePoint,
  scanExtension: () => scanExtension,
  scanModuleForOverrides: () => scanModuleForOverrides
});
import * as path2 from "node:path";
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
var ANNOTATION_RE, DECLARATION_RE;
var init_overrides = __esm({
  "src/core/overrides.ts"() {
    "use strict";
    init_types();
    init_fsUtils();
    init_cache();
    ANNOTATION_RE = new RegExp(
      `^\\s*&(${OVERRIDE_ANNOTATIONS.join("|")})\\s*\\(\\s*"([^"]*)"\\s*\\)`
    );
    DECLARATION_RE = /^\s*(?:Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*\(/i;
  }
});

// src/core/metadata.ts
var metadata_exports = {};
__export(metadata_exports, {
  guessVendor: () => guessVendor,
  listObjectFiles: () => listObjectFiles,
  loadObject: () => loadObject,
  normalizeType: () => normalizeType,
  parseMetadataObject: () => parseMetadataObject
});
import { readFile } from "node:fs/promises";
import * as path3 from "node:path";
function normalizeType(typeBlock) {
  const parts = [];
  const typeRe = /<v8:Type>([^<]+)<\/v8:Type>/g;
  let m;
  while ((m = typeRe.exec(typeBlock)) !== null) {
    const raw = (m[1] ?? "").trim();
    if (raw === "") continue;
    const refMatch = /^cfg:([A-Za-z]+)\.(.+)$/.exec(raw);
    if (refMatch) {
      parts.push(normalizeRefType(refMatch[1] ?? "", refMatch[2] ?? ""));
      continue;
    }
    if (raw === "xs:string") {
      parts.push(withQualifiers("\u0421\u0442\u0440\u043E\u043A\u0430", typeBlock, "v8:StringQualifiers", "v8:Length"));
    } else if (raw === "xs:decimal") {
      const digits = qualifier(typeBlock, "v8:NumberQualifiers", "v8:Digits");
      const fraction = qualifier(typeBlock, "v8:NumberQualifiers", "v8:FractionDigits") ?? qualifier(typeBlock, "v8:NumberQualifiers", "v8:Scale");
      parts.push(
        digits !== null || fraction !== null ? `\u0427\u0438\u0441\u043B\u043E(${digits ?? "?"},${fraction ?? "?"})` : "\u0427\u0438\u0441\u043B\u043E"
      );
    } else if (raw === "xs:boolean") {
      parts.push("\u0411\u0443\u043B\u0435\u0432\u043E");
    } else if (raw === "xs:dateTime") {
      parts.push("\u0414\u0430\u0442\u0430");
    } else if (raw === "v8:ValueStorage") {
      parts.push("\u0425\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435\u0417\u043D\u0430\u0447\u0435\u043D\u0438\u044F");
    } else if (raw.startsWith("v8:")) {
      parts.push(raw.slice(3));
    } else {
      parts.push(raw);
    }
  }
  const uniq = [...new Set(parts)];
  return uniq.length > 0 ? uniq.join(", ") : null;
}
function qualifier(block, group, tag) {
  const g = new RegExp(`<${group}>([\\s\\S]*?)</${group}>`).exec(block);
  if (!g || g[1] === void 0) return null;
  return xmlTag(g[1], tag);
}
function withQualifiers(base, block, group, tag) {
  const len = qualifier(block, group, tag);
  return len !== null ? `${base}(${len})` : base;
}
function normalizeRefType(prefix, name) {
  const map = {
    CatalogRef: "\u0421\u043F\u0440\u0430\u0432\u043E\u0447\u043D\u0438\u043A\u0421\u0441\u044B\u043B\u043A\u0430",
    DocumentRef: "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0421\u0441\u044B\u043B\u043A\u0430",
    EnumRef: "\u041F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u0435\u043D\u0438\u0435\u0421\u0441\u044B\u043B\u043A\u0430",
    ChartOfAccountsRef: "\u041F\u043B\u0430\u043D\u0421\u0447\u0435\u0442\u043E\u0432\u0421\u0441\u044B\u043B\u043A\u0430",
    ChartOfCharacteristicTypesRef: "\u041F\u043B\u0430\u043D\u0412\u0438\u0434\u043E\u0432\u0425\u0430\u0440\u0430\u043A\u0442\u0435\u0440\u0438\u0441\u0442\u0438\u043A\u0421\u0441\u044B\u043B\u043A\u0430",
    ExchangePlanRef: "\u041F\u043B\u0430\u043D\u041E\u0431\u043C\u0435\u043D\u0430\u0421\u0441\u044B\u043B\u043A\u0430",
    BusinessProcessRef: "\u0411\u0438\u0437\u043D\u0435\u0441\u041F\u0440\u043E\u0446\u0435\u0441\u0441\u0421\u0441\u044B\u043B\u043A\u0430",
    TaskRef: "\u0417\u0430\u0434\u0430\u0447\u0430\u0421\u0441\u044B\u043B\u043A\u0430",
    InformationRegisterRef: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0421\u0432\u0435\u0434\u0435\u043D\u0438\u0439\u0421\u0441\u044B\u043B\u043A\u0430",
    AccumulationRegisterRef: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u041D\u0430\u043A\u043E\u043F\u043B\u0435\u043D\u0438\u044F\u0421\u0441\u044B\u043B\u043A\u0430",
    DefinedType: "\u041E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0435\u043C\u044B\u0439\u0422\u0438\u043F"
  };
  return `${map[prefix] ?? prefix}.${name}`;
}
function extractElements(xml, tag) {
  const out = [];
  const re = new RegExp(`<${tag}\\s[^>]*>([\\s\\S]*?)</${tag}>`, "g");
  let m;
  while ((m = re.exec(xml)) !== null) out.push(m[1] ?? "");
  return out;
}
function attributeFrom(block, ownerKind, tabular) {
  const props = xmlTag(block, "Properties") ?? block;
  const name = xmlTag(props, "Name");
  if (!name) return null;
  const typeBlock = xmlTag(props, "Type") ?? "";
  return {
    owner_kind: ownerKind,
    tabular_name: tabular,
    name,
    type_repr: typeBlock ? normalizeType(typeBlock) : null,
    synonym: xmlSynonym(props)
  };
}
function parseMetadataObject(xml, kind, relPath, rootId, rootRole) {
  const rootPropsMatch = /<Properties>([\s\S]*?)<\/Properties>/.exec(xml);
  const rootProps = rootPropsMatch?.[1] ?? "";
  const name = xmlTag(rootProps, "Name") ?? path3.basename(relPath, ".xml");
  const extendedUuid = xmlTag(rootProps, "ExtendedConfigurationObject");
  const belonging = xmlTag(rootProps, "ObjectBelonging");
  const origin = rootRole === "extension" ? extendedUuid ? "borrowed" : "own" : null;
  const attributes = [];
  for (const block of extractElements(xml, "Attribute")) {
    const a = attributeFrom(block, "Attribute", null);
    if (a) attributes.push(a);
  }
  for (const block of extractElements(xml, "Dimension")) {
    const a = attributeFrom(block, "Dimension", null);
    if (a) attributes.push(a);
  }
  for (const block of extractElements(xml, "Resource")) {
    const a = attributeFrom(block, "Resource", null);
    if (a) attributes.push(a);
  }
  const tabular_sections = [];
  const tsRe = /<TabularSection\s[^>]*>([\s\S]*?)<\/TabularSection>/g;
  let ts;
  while ((ts = tsRe.exec(xml)) !== null) {
    const block = ts[1] ?? "";
    const propsMatch = /<Properties>([\s\S]*?)<\/Properties>/.exec(block);
    const props = propsMatch?.[1] ?? "";
    const tsName = xmlTag(props, "Name");
    if (!tsName) continue;
    const tsAttrs = [];
    for (const aBlock of extractElements(block, "Attribute")) {
      const a = attributeFrom(aBlock, "Attribute", tsName);
      if (a) tsAttrs.push(a);
    }
    tabular_sections.push({
      name: tsName,
      synonym: xmlSynonym(props),
      attributes: tsAttrs
    });
  }
  const withoutTabular = xml.replace(
    /<TabularSection\s[^>]*>[\s\S]*?<\/TabularSection>/g,
    ""
  );
  const forms = [];
  const commands = [];
  const formRe = /<Form>([^<]+)<\/Form>/g;
  let f;
  while ((f = formRe.exec(withoutTabular)) !== null) {
    const formName = (f[1] ?? "").trim();
    if (formName) forms.push({ name: formName, has_module: false });
  }
  const cmdRe = /<Command>([^<]+)<\/Command>/g;
  let c;
  while ((c = cmdRe.exec(withoutTabular)) !== null) {
    const cmd = (c[1] ?? "").trim();
    if (cmd) commands.push(cmd);
  }
  const register_records = [];
  const rr = /<RegisterRecords>([\s\S]*?)<\/RegisterRecords>/.exec(xml);
  if (rr?.[1]) {
    const re = /<xr:Item[^>]*>([^<]+)<\/xr:Item>/g;
    let i;
    while ((i = re.exec(rr[1])) !== null) {
      const v = (i[1] ?? "").trim();
      if (v) register_records.push(v);
    }
  }
  return {
    root: rootId,
    root_role: rootRole,
    kind,
    name,
    synonym: xmlSynonym(rootProps),
    origin,
    extended_object_uuid: extendedUuid,
    file_path: relPath,
    module_count: 0,
    form_count: forms.length,
    attributes,
    tabular_sections,
    forms,
    commands,
    register_records,
    vendor_guess: guessVendor(name)
  };
}
function guessVendor(name) {
  const known = ["\u0412\u041A\u041F_", "\u042E\u0418_", "\u042E\u0418\u041C_", "\u044E\u0438\u043C", "\u042D\u0421_", "EDiN_"];
  for (const p of known) {
    if (name.startsWith(p)) return p;
  }
  return null;
}
async function loadObject(root, kind, relPath, cache2) {
  const key = `${root.root_id}\0${relPath}`;
  const cached = cache2.get(key);
  if (cached) return cached;
  let xml;
  try {
    xml = await readFile(path3.join(root.path, relPath.split("/").join(path3.sep)), "utf8");
  } catch {
    return null;
  }
  const obj = parseMetadataObject(xml, kind, relPath, root.root_id, root.role);
  cache2.set(key, obj);
  return obj;
}
async function listObjectFiles(root) {
  const all = await collectFiles(root.path, ".xml");
  const out = [];
  for (const rel of all) {
    const parts = rel.split("/");
    if (parts.length !== 2) continue;
    const [kind, file] = parts;
    if (kind === "Ext") continue;
    const name = file.replace(/\.xml$/i, "");
    if (name === "Configuration" || name === "ConfigDumpInfo") continue;
    out.push({ kind, name, relPath: rel });
  }
  return out;
}
var init_metadata = __esm({
  "src/core/metadata.ts"() {
    "use strict";
    init_workspace();
    init_fsUtils();
  }
});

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
import * as path4 from "node:path";
import { fileURLToPath } from "node:url";
function isOwnPackageDir(dir) {
  try {
    const file = path4.join(dir, "package.json");
    if (!fs.existsSync(file)) return false;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return parsed?.name === PACKAGE_NAME;
  } catch {
    return false;
  }
}
function defaultCacheDir() {
  try {
    const here = path4.dirname(fileURLToPath(import.meta.url));
    let dir = here;
    for (let i = 0; i < 4; i++) {
      if (isOwnPackageDir(dir)) {
        return path4.join(dir, "cache");
      }
      const parent = path4.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
    return path4.join(here, "cache");
  } catch {
    return path4.join(process.cwd(), "cache");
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
  const norm = path4.resolve(rootPath).toLowerCase();
  return createHash("sha256").update(norm, "utf8").digest("hex").slice(0, 16);
}
function pathHash(relPath) {
  return createHash("sha256").update(relPath, "utf8").digest("hex").slice(0, 32);
}
function indexPath() {
  return path4.join(options.dir, "index.json");
}
function rootDir(hash) {
  return path4.join(options.dir, hash);
}
function partPath(hash, part) {
  return path4.join(rootDir(hash), `${part}.json`);
}
function objectsDir(hash) {
  return path4.join(rootDir(hash), "objects");
}
async function ensureCacheDir() {
  if (cacheDisabled()) return false;
  try {
    await fsp.mkdir(options.dir, { recursive: true });
    const gi = path4.join(options.dir, ".gitignore");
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
  const dir = path4.dirname(absPath);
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
      warn(`\u043A\u044D\u0448 ${path4.basename(absPath)}: \u0432\u0435\u0440\u0441\u0438\u044F \u0444\u043E\u0440\u043C\u0430\u0442\u0430 \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442, \u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u044E`);
      return null;
    }
    if (parsed.data === void 0) return null;
    return parsed.data;
  } catch (e) {
    const code = e.code;
    if (code !== "ENOENT") {
      warn(`\u043A\u044D\u0448 ${path4.basename(absPath)}: \u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0451\u043D, \u0438\u0433\u043D\u043E\u0440\u0438\u0440\u0443\u044E`);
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
  return readJson(path4.join(rootDir(hash), "kind-objects", `${kind}.json`));
}
async function writeKindObjects(hash, kind, data) {
  await writeJson(path4.join(rootDir(hash), "kind-objects", `${kind}.json`), data);
}
async function readCachedObject(hash, relPath) {
  return readJson(path4.join(objectsDir(hash), `${pathHash(relPath)}.json`));
}
async function writeCachedObject(hash, relPath, data) {
  await writeJson(path4.join(objectsDir(hash), `${pathHash(relPath)}.json`), data);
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
      existing.root_path = path4.resolve(rootPath);
    } else {
      idx.roots.push({
        root_hash: hash,
        root_id: rootId,
        root_path: path4.resolve(rootPath),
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
      const p = path4.join(d, e.name);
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

// src/core/fingerprint.ts
import * as fsp2 from "node:fs/promises";
import * as path5 from "node:path";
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
  return path5.join(cacheDir, hash, "meta.json");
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
var init_fingerprint = __esm({
  "src/core/fingerprint.ts"() {
    "use strict";
    init_persist();
  }
});

// src/core/cache.ts
var cache_exports = {};
__export(cache_exports, {
  bslFilesOf: () => bslFilesOf,
  cacheStats: () => cacheStats,
  cachedObjectOf: () => cachedObjectOf,
  helpIndexOf: () => helpIndexOf,
  htmlFilesOf: () => htmlFilesOf,
  objectsOf: () => objectsOf,
  objectsOfKind: () => objectsOfKind,
  overrideModulesOf: () => overrideModulesOf,
  resetCache: () => resetCache,
  xmlFilesOf: () => xmlFilesOf
});
import * as path6 from "node:path";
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
async function xmlFilesOf(root) {
  const s = slot(root);
  if (s.xmlFiles) return s.xmlFiles;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readPart(disk.hash, "xml-files");
    if (fromDisk && fromDisk.length > 0) {
      s.xmlFiles = fromDisk;
      s.fromDisk++;
      return fromDisk;
    }
  }
  s.xmlFiles = await collectFiles(root.path, ".xml");
  s.computed++;
  if (disk.hash) {
    await writePart(disk.hash, "xml-files", s.xmlFiles);
    await ensureMeta(root, disk.hash, 0);
  }
  return s.xmlFiles;
}
async function objectsOf(root) {
  const s = slot(root);
  if (s.objects) return s.objects;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readPart(
      disk.hash,
      "objects"
    );
    if (fromDisk && fromDisk.length > 0) {
      s.objects = fromDisk;
      s.fromDisk++;
      return fromDisk;
    }
  }
  s.objects = await listObjectFiles(root);
  s.computed++;
  if (disk.hash) {
    await writePart(disk.hash, "objects", s.objects);
    await ensureMeta(root, disk.hash, 0);
  }
  return s.objects;
}
async function overrideModulesOf(root) {
  const s = slot(root);
  if (s.overrideModules) return s.overrideModules;
  if (root.role !== "extension") {
    s.overrideModules = /* @__PURE__ */ new Map();
    s.computed++;
    return s.overrideModules;
  }
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readPart(disk.hash, "overrides");
    if (fromDisk) {
      s.overrideModules = new Map(fromDisk);
      s.fromDisk++;
      return s.overrideModules;
    }
  }
  const files = await bslFilesOf(root);
  const found = /* @__PURE__ */ new Map();
  for (const rel of files) {
    const abs = path6.join(root.path, rel.split("/").join(path6.sep));
    const points = await scanModuleForOverrides(abs);
    if (points.length > 0) found.set(rel, points.length);
  }
  s.overrideModules = found;
  s.computed++;
  if (disk.hash) {
    await writePart(disk.hash, "overrides", [...found.entries()]);
    await ensureMeta(root, disk.hash, 0);
  }
  return found;
}
async function htmlFilesOf(root) {
  const s = slot(root);
  if (s.htmlFiles) return s.htmlFiles;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readPart(disk.hash, "html-files");
    if (fromDisk && fromDisk.length > 0) {
      s.htmlFiles = fromDisk;
      s.fromDisk++;
      return fromDisk;
    }
  }
  const t0 = Date.now();
  s.htmlFiles = await collectFiles(root.path, ".html");
  s.computed++;
  if (disk.hash) {
    await writePart(disk.hash, "html-files", s.htmlFiles);
    await ensureMeta(root, disk.hash, Date.now() - t0);
  }
  return s.htmlFiles;
}
async function objectsOfKind(root, kind) {
  const s = slot(root);
  s.kindObjects ??= /* @__PURE__ */ new Map();
  const cached = s.kindObjects.get(kind);
  if (cached) return cached;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readKindObjects(
      disk.hash,
      kind
    );
    if (fromDisk && fromDisk.length > 0) {
      s.kindObjects.set(kind, fromDisk);
      s.fromDisk++;
      return fromDisk;
    }
  }
  const files = await collectInKind(root.path, [kind], ".xml");
  const out = [];
  for (const rel of files) {
    const rest = rel.slice(kind.length + 1);
    if (rest.includes("/")) continue;
    const name = rest.replace(/\.xml$/i, "");
    if (name === "Configuration" || name === "ConfigDumpInfo") continue;
    out.push({ kind, name, relPath: rel });
  }
  s.kindObjects.set(kind, out);
  s.computed++;
  if (disk.hash) {
    await writeKindObjects(disk.hash, kind, out);
    await ensureMeta(root, disk.hash, 0);
  }
  return out;
}
async function helpIndexOf(root) {
  const s = slot(root);
  if (s.helpIndex) return s.helpIndex;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readPart(disk.hash, "help-index");
    if (fromDisk && Array.isArray(fromDisk.items)) {
      s.helpIndex = fromDisk;
      s.fromDisk++;
      return fromDisk;
    }
  }
  const xmlFiles = await xmlFilesOf(root);
  const byPath = /* @__PURE__ */ new Map();
  for (const rel of xmlFiles) {
    const m = HELP_XML_RE.exec(rel);
    if (m && m[1]) {
      const key = m[1];
      if (!byPath.has(key)) byPath.set(key, /* @__PURE__ */ new Set());
    }
  }
  const htmlFiles = await htmlFilesOf(root);
  for (const rel of htmlFiles) {
    const m = HELP_HTML_RE.exec(rel);
    if (m && m[1] && m[2]) {
      const key = m[1];
      const set = byPath.get(key) ?? /* @__PURE__ */ new Set();
      set.add(m[2]);
      byPath.set(key, set);
    }
  }
  const items = [...byPath.entries()].map(([p, set]) => ({ path: p, langs: [...set].sort() })).sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  const withHelp = items.filter((i) => i.langs.length > 0).length;
  s.helpIndex = { total: items.length, with_help: withHelp, items };
  s.computed++;
  if (disk.hash) {
    await writePart(disk.hash, "help-index", s.helpIndex);
    await ensureMeta(root, disk.hash, 0);
  }
  return s.helpIndex;
}
async function cachedObjectOf(root, relPath, compute) {
  const key = `${root.root_id}\0${relPath}`;
  const memo = objectMemo.get(key);
  if (memo !== void 0) return memo;
  const disk = await diskFor(root);
  if (disk.canRead && disk.hash) {
    const fromDisk = await readCachedObject(disk.hash, relPath);
    if (fromDisk) {
      objectMemo.set(key, fromDisk);
      slot(root).fromDisk++;
      return fromDisk;
    }
  }
  const value = await compute();
  if (value !== null) {
    objectMemo.set(key, value);
    slot(root).computed++;
    if (disk.hash) {
      await writeCachedObject(disk.hash, relPath, value);
      await ensureMeta(root, disk.hash, 0);
    }
  }
  return value;
}
function resetCache() {
  cache.clear();
  objectMemo.clear();
}
function cacheStats() {
  return [...cache.entries()].map(([root, s]) => ({
    root,
    bsl: s.bslFiles !== null,
    objects: s.objects !== null,
    overrides: s.overrideModules !== null,
    help_index: s.helpIndex !== null,
    from_disk: s.fromDisk,
    computed: s.computed
  }));
}
var cache, HELP_XML_RE, HELP_HTML_RE, objectMemo;
var init_cache = __esm({
  "src/core/cache.ts"() {
    "use strict";
    init_fsUtils();
    init_overrides();
    init_metadata();
    init_persist();
    init_fingerprint();
    cache = /* @__PURE__ */ new Map();
    HELP_XML_RE = /^(.*?)\/Ext\/Help\.xml$/i;
    HELP_HTML_RE = /^(.*?)\/Ext\/Help\/([^/]+)\.html$/i;
    objectMemo = /* @__PURE__ */ new Map();
  }
});

// src/core/workspace.ts
import { readFile as readFile3, stat as stat4, readdir as readdir3 } from "node:fs/promises";
import * as path7 from "node:path";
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
  const dir = path7.join(root, "Ext", "ParentConfigurations");
  try {
    const entries = await readdir3(dir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isFile()) continue;
      try {
        const s = await stat4(path7.join(dir, e.name));
        parents.push({ file: e.name, size_bytes: s.size });
      } catch {
      }
    }
    parents.sort((a, b) => b.size_bytes - a.size_bytes);
  } catch {
  }
  const binPath = path7.join(root, "Ext", "ParentConfigurations.bin");
  const hasBin = await isFile(binPath);
  return { onSupport: parents.length > 0 || hasBin, parents };
}
async function loadRoot(rootPath) {
  const abs = path7.resolve(rootPath);
  if (!await stat4(abs).catch(() => null)) {
    throw new McpError("CONFIG_NOT_FOUND", `\u041F\u0443\u0442\u044C \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442: ${abs}`);
  }
  const configPath = path7.join(abs, "Configuration.xml");
  if (!await isFile(configPath)) {
    throw new McpError(
      "CONFIG_INVALID",
      `\u041D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D Configuration.xml \u0432 ${abs}`,
      "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u0440\u0435\u043D\u044C \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0438 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438 (\u043A\u0430\u0442\u0430\u043B\u043E\u0433 \u0441 Configuration.xml)."
    );
  }
  const xml = await readFile3(configPath, "utf8");
  const exportFormat = /<MetaDataObject[^>]*\sversion="([^"]+)"/.exec(xml)?.[1] ?? null;
  const purpose = xmlTag(xml, "ConfigurationExtensionPurpose");
  const role = purpose ? "extension" : "base";
  const name = xmlTag(xml, "Name") ?? path7.basename(abs);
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
var SUPPORT_NOTE, Workspace;
var init_workspace = __esm({
  "src/core/workspace.ts"() {
    "use strict";
    init_types();
    init_fsUtils();
    init_cache();
    SUPPORT_NOTE = "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F \u043D\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0435. \u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438 \u0432 XML \u043D\u0435 \u043E\u0442\u0440\u0430\u0436\u0430\u0435\u0442\u0441\u044F. \u0414\u043E\u0440\u0430\u0431\u043E\u0442\u043A\u0438 \u0438\u0449\u0438\u0442\u0435 \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F\u0445.";
    Workspace = class _Workspace {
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
  }
});

// src/core/findObject.ts
var findObject_exports = {};
__export(findObject_exports, {
  findObjects: () => findObjects,
  resolveObject: () => resolveObject
});
import * as path10 from "node:path";
import { stat as stat5 } from "node:fs/promises";
async function kindsFromDirs(root, filter) {
  const dirs = await listKindDirs(root.path);
  return dirs.filter((d) => {
    if (SERVICE_DIRS.has(d)) return false;
    if (filter && filter.length > 0 && !filter.includes(d)) return false;
    return true;
  });
}
async function originOf(root, kind, relPath) {
  if (root.role !== "extension") return null;
  const obj = await loadObject(root, kind, relPath, localObjectCache);
  return obj?.origin ?? null;
}
async function findObjects(options2) {
  const exact = options2.exact ?? false;
  const limit = Math.min(options2.limit ?? 50, 500);
  const need = exact ? options2.name : options2.name.toLowerCase();
  const roots = options2.roots ?? [];
  const items = [];
  let total = 0;
  let scannedKinds = 0;
  let truncated = false;
  for (const root of roots) {
    const kinds = await kindsFromDirs(root, options2.kinds);
    for (const kind of kinds) {
      scannedKinds++;
      const inKind = await objectsOfKind(root, kind);
      let overrides = null;
      if (options2.withOverrides && root.role === "extension") {
        overrides = await overrideModulesOf(root);
      }
      for (const obj of inKind) {
        const matches = exact ? obj.name === options2.name : obj.name.toLowerCase().includes(need);
        if (!matches) continue;
        total++;
        if (items.length >= limit) {
          truncated = true;
          continue;
        }
        let overrideCount = 0;
        if (overrides) {
          const prefix = `${kind}/${obj.name}/`;
          for (const [rel, cnt] of overrides) {
            if (rel.startsWith(prefix)) overrideCount += cnt;
          }
        }
        items.push({
          root: root.root_id,
          root_role: root.role,
          kind,
          name: obj.name,
          file_path: obj.relPath,
          origin: await originOf(root, kind, obj.relPath),
          has_overrides: overrideCount > 0,
          override_count: overrideCount
        });
      }
    }
  }
  return { items, total, scanned_kinds: scannedKinds, truncated };
}
async function resolveObject(root, pathOrName) {
  const normalized = pathOrName.replace(/\\/g, "/").replace(/\.xml$/i, "").replace(/^\/+/, "");
  const slash = normalized.indexOf("/");
  if (slash > 0) {
    const kind = normalized.slice(0, slash);
    const name = normalized.slice(slash + 1);
    const inKind = await objectsOfKind(root, kind);
    const hit = inKind.find((o) => o.name === name);
    if (hit) {
      return {
        candidates: [
          {
            root: root.root_id,
            root_role: root.role,
            kind,
            name: hit.name,
            file_path: hit.relPath,
            origin: await originOf(root, kind, hit.relPath),
            has_overrides: false,
            override_count: 0
          }
        ]
      };
    }
    const nested = await resolveNestedPath(root, normalized);
    if (nested) return { candidates: [nested] };
    return { candidates: [] };
  }
  const want = normalized.toLowerCase();
  const kinds = await kindsFromDirs(root);
  const found = [];
  for (const kind of kinds) {
    const inKind = await objectsOfKind(root, kind);
    for (const o of inKind) {
      if (o.name.toLowerCase() === want) {
        found.push({
          root: root.root_id,
          root_role: root.role,
          kind,
          name: o.name,
          file_path: o.relPath,
          origin: await originOf(root, kind, o.relPath),
          has_overrides: false,
          override_count: 0
        });
      }
    }
  }
  return { candidates: found };
}
async function resolveNestedPath(root, relPath) {
  const segments = relPath.split("/").filter((s) => s !== "" && s !== ".");
  if (segments.length < 2) return null;
  try {
    safeJoin(root.path, relPath);
  } catch {
    return null;
  }
  const kind = segments[0];
  if (kind === "Subsystems") {
    const name = segments[segments.length - 1];
    const abs = path10.resolve(root.path, relPath.split("/").join(path10.sep));
    const fileName = `${segments.slice(1).join("/")}.xml`;
    const fileAbs = path10.resolve(root.path, kind, fileName.split("/").join(path10.sep));
    if (await isFile(fileAbs)) {
      return {
        root: root.root_id,
        root_role: root.role,
        kind,
        name,
        // <Вид>/<путь объекта>.xml — так путь однозначно разбирается обратно.
        file_path: `${kind}/${fileName}`,
        origin: await originOf(root, kind, `${kind}/${fileName}`),
        has_overrides: false,
        override_count: 0
      };
    }
    if (await isDir2(abs)) {
      return {
        root: root.root_id,
        root_role: root.role,
        kind,
        name,
        file_path: relPath,
        origin: null,
        has_overrides: false,
        override_count: 0
      };
    }
    return null;
  }
  const candidates = [`${segments.slice(0, 2).join("/")}.xml`, `${relPath}.xml`];
  for (const cand of candidates) {
    const abs = path10.resolve(root.path, cand.split("/").join(path10.sep));
    if (await isFile(abs)) {
      return {
        root: root.root_id,
        root_role: root.role,
        kind,
        name: segments[1],
        file_path: cand,
        origin: await originOf(root, kind, cand),
        has_overrides: false,
        override_count: 0
      };
    }
  }
  return null;
}
async function isDir2(abs) {
  try {
    return (await stat5(abs)).isDirectory();
  } catch {
    return false;
  }
}
var SERVICE_DIRS, localObjectCache;
var init_findObject = __esm({
  "src/core/findObject.ts"() {
    "use strict";
    init_cache();
    init_fsUtils();
    init_metadata();
    SERVICE_DIRS = /* @__PURE__ */ new Set(["Ext", "ERP", "cache", "node_modules", "dist"]);
    localObjectCache = /* @__PURE__ */ new Map();
  }
});

// src/core/modules.ts
var modules_exports = {};
__export(modules_exports, {
  countLines: () => countLines,
  isFile: () => isFile,
  listProcedures: () => listProcedures,
  listProceduresDetailed: () => listProceduresDetailed,
  parseParams: () => parseParams,
  readModule: () => readModule
});
function parseParams(header) {
  const open = header.indexOf("(");
  if (open < 0) return [];
  const close = header.lastIndexOf(")");
  const inner = (close > open ? header.slice(open + 1, close) : header.slice(open + 1)).trim();
  if (inner === "") return [];
  return inner.split(",").map((p) => p.trim()).filter((p) => p !== "");
}
async function listProceduresDetailed(absPath, options2 = {}) {
  const includeAnnotations = options2.includeAnnotations !== false;
  const result = [];
  let pendingDirective = null;
  let pendingAnnotation = null;
  let pendingTarget = null;
  let pendingDoc = [];
  let openIdx = -1;
  let sawUnclosed = false;
  let headerBuf = null;
  let headerStartLine = 0;
  let headerDirective = null;
  let headerAnnotation = null;
  let headerTarget = null;
  let headerDoc = [];
  const pushDecl = (name, isFunction, headerText, lineNo) => {
    if (openIdx >= 0) {
      const prev = result[openIdx];
      if (prev && prev.end_line === null) {
        prev.end_line = lineNo - 1;
        sawUnclosed = true;
      }
    }
    result.push({
      name,
      line: lineNo,
      end_line: null,
      is_function: isFunction,
      is_export: /Экспорт/i.test(headerText),
      compilation_directive: headerDirective ?? pendingDirective,
      annotation: headerAnnotation ?? pendingAnnotation,
      annotation_target: headerTarget ?? pendingTarget,
      parameters: parseParams(headerText),
      doc_comment: headerDoc.length > 0 ? headerDoc.join("\n") : pendingDoc.length > 0 ? pendingDoc.join("\n") : null
    });
    openIdx = result.length - 1;
    pendingDirective = null;
    pendingAnnotation = null;
    pendingTarget = null;
    pendingDoc = [];
  };
  await scanLines(absPath, (line, lineNo) => {
    const trimmed = line.trim();
    if (headerBuf !== null) {
      headerBuf += " " + trimmed;
      if (trimmed.includes(")")) {
        const closeIdx = headerBuf.indexOf(")");
        const head = headerBuf.slice(0, closeIdx + 1);
        const nameMatch = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i.exec(head);
        if (nameMatch && nameMatch[1] && nameMatch[2]) {
          pushDecl(
            nameMatch[2],
            nameMatch[1].toLowerCase() === "\u0444\u0443\u043D\u043A\u0446\u0438\u044F",
            head,
            headerStartLine
          );
        }
        headerBuf = null;
      } else if (lineNo - headerStartLine > 20) {
        const nameMatch = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i.exec(
          headerBuf
        );
        if (nameMatch && nameMatch[1] && nameMatch[2]) {
          pushDecl(
            nameMatch[2],
            nameMatch[1].toLowerCase() === "\u0444\u0443\u043D\u043A\u0446\u0438\u044F",
            headerBuf,
            headerStartLine
          );
        }
        headerBuf = null;
      }
      return;
    }
    if (openIdx >= 0) {
      if (END_RE.test(line)) {
        const rec = result[openIdx];
        if (rec) rec.end_line = lineNo;
        openIdx = -1;
      }
      return;
    }
    if (trimmed === "") {
      pendingDoc = [];
      return;
    }
    if (trimmed.startsWith("//")) {
      pendingDoc.push(trimmed.replace(/^\/\/\s?/, ""));
      return;
    }
    if (PREPROC_RE.test(line)) return;
    const dir = DIRECTIVE_RE.exec(line);
    if (dir) {
      pendingDirective = dir[1] ?? null;
      return;
    }
    if (includeAnnotations) {
      const ann = ANNOTATION_RE2.exec(line);
      if (ann && ann[1]) {
        pendingAnnotation = ann[1];
        pendingTarget = (ann[2] ?? "").trim() || null;
        return;
      }
    }
    const headerOnly = HEADER_ONLY_RE.exec(line);
    if (headerOnly && headerOnly[1] && headerOnly[2]) {
      headerBuf = trimmed;
      headerStartLine = lineNo;
      headerDirective = pendingDirective;
      headerAnnotation = pendingAnnotation;
      headerTarget = pendingTarget;
      headerDoc = pendingDoc;
      return;
    }
    const decl = DECLARATION_RE2.exec(line);
    if (decl && decl[1] && decl[2]) {
      pushDecl(
        decl[2],
        decl[1].toLowerCase() === "\u0444\u0443\u043D\u043A\u0446\u0438\u044F",
        line,
        lineNo
      );
      return;
    }
    pendingDoc = [];
  });
  let incomplete = false;
  const notes = [];
  if (openIdx >= 0) {
    incomplete = true;
    notes.push("\u043C\u043E\u0434\u0443\u043B\u044C \u043E\u0431\u043E\u0440\u0432\u0430\u043D \u043D\u0430 \u0441\u0435\u0440\u0435\u0434\u0438\u043D\u0435 \u043F\u0440\u043E\u0446\u0435\u0434\u0443\u0440\u044B (\u043D\u0435\u0442 \u041A\u043E\u043D\u0435\u0446\u041F\u0440\u043E\u0446\u0435\u0434\u0443\u0440\u044B/\u041A\u043E\u043D\u0435\u0446\u0424\u0443\u043D\u043A\u0446\u0438\u0438)");
  }
  if (sawUnclosed) {
    incomplete = true;
    notes.push("\u043E\u0431\u043D\u0430\u0440\u0443\u0436\u0435\u043D\u044B \u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u044F \u0431\u0435\u0437 \u043F\u0430\u0440\u043D\u043E\u0439 \u041A\u043E\u043D\u0435\u0446\u041F\u0440\u043E\u0446\u0435\u0434\u0443\u0440\u044B/\u041A\u043E\u043D\u0435\u0446\u0424\u0443\u043D\u043A\u0446\u0438\u0438");
  }
  if (headerBuf !== null) {
    incomplete = true;
    notes.push("\u043D\u0435\u0437\u0430\u043A\u0440\u044B\u0442\u044B\u0439 \u043C\u043D\u043E\u0433\u043E\u0441\u0442\u0440\u043E\u0447\u043D\u044B\u0439 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u043F\u0440\u043E\u0446\u0435\u0434\u0443\u0440\u044B");
  }
  return {
    procedures: result,
    incomplete,
    parse_note: notes.length > 0 ? notes.join("; ") : null
  };
}
async function listProcedures(absPath, options2 = {}) {
  const detailed = await listProceduresDetailed(absPath, options2);
  return detailed.procedures;
}
async function readModule(absPath, relPath, options2 = {}) {
  const maxBytes = options2.maxBytes ?? 1e6;
  const maxLinesWithoutRange = options2.maxLinesWithoutRange ?? 1e3;
  let from;
  let to;
  if (options2.aroundLine !== void 0) {
    const ctx = options2.contextLines ?? 40;
    from = Math.max(1, options2.aroundLine - ctx);
    to = options2.aroundLine + ctx;
  } else if (options2.fromLine !== void 0 || options2.toLine !== void 0) {
    from = Math.max(1, options2.fromLine ?? 1);
    to = options2.toLine ?? from + maxLinesWithoutRange - 1;
  } else {
    from = 1;
    to = maxLinesWithoutRange;
  }
  const slice = await readLineRange(absPath, from, to);
  let lines = slice.lines;
  let truncated = slice.truncated;
  const bytes = (arr) => arr.reduce((sum, l) => sum + Buffer.byteLength(l, "utf8") + 1, 0);
  if (bytes(lines) > maxBytes) {
    const kept = [];
    let used = 0;
    for (const l of lines) {
      const b = Buffer.byteLength(l, "utf8") + 1;
      if (used + b > maxBytes) break;
      kept.push(l);
      used += b;
    }
    lines = kept;
    truncated = true;
  }
  const actualTo = from + lines.length - 1;
  return {
    file_path: relPath,
    total_lines: slice.totalLines,
    from_line: from,
    to_line: actualTo,
    content: withLineNumbers(lines, from),
    truncated,
    next_call_hint: truncated ? { from_line: actualTo + 1, to_line: actualTo + maxLinesWithoutRange } : null,
    encoding: "utf-8-bom",
    eol: "crlf"
  };
}
var DECLARATION_RE2, HEADER_ONLY_RE, DIRECTIVE_RE, ANNOTATION_RE2, END_RE, PREPROC_RE;
var init_modules = __esm({
  "src/core/modules.ts"() {
    "use strict";
    init_fsUtils();
    init_types();
    DECLARATION_RE2 = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i;
    HEADER_ONLY_RE = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*$/i;
    DIRECTIVE_RE = /^\s*&(НаКлиенте|НаСервере|НаСервереБезКонтекста|НаКлиентеНаСервереБезКонтекста|НаКлиентеНаСервере)\s*$/i;
    ANNOTATION_RE2 = new RegExp(
      `^\\s*&(${OVERRIDE_ANNOTATIONS.join("|")})\\s*\\(\\s*"([^"]*)"\\s*\\)`
    );
    END_RE = /^\s*(КонецПроцедуры|КонецФункции)(?![A-Za-zА-Яа-яЁё0-9_])/i;
    PREPROC_RE = /^\s*#(Область|КонецОбласти|Если|КонецЕсли|Иначе|Вставка|КонецВставки|Удаление|КонецУдаления)/i;
  }
});

// src/__tests__/help-bsp.ts
init_workspace();
import * as path11 from "node:path";

// src/core/help.ts
init_types();
init_fsUtils();
init_cache();
import { readdir as readdir4, readFile as readFile4 } from "node:fs/promises";
import * as path8 from "node:path";

// src/core/htmlToText.ts
var DROP_WITH_CONTENT = /* @__PURE__ */ new Set(["script", "style", "head", "title", "noscript"]);
var VOID_DROP = /* @__PURE__ */ new Set([
  "link",
  "meta",
  "html",
  "body",
  "img",
  "hr",
  "input",
  "col",
  "colgroup",
  "map",
  "area"
]);
var HEADINGS = {
  h1: "#",
  h2: "##",
  h3: "###",
  h4: "####",
  h5: "#####",
  h6: "######"
};
var BLOCK = /* @__PURE__ */ new Set([
  "p",
  "div",
  "ul",
  "ol",
  "table",
  "tr",
  "blockquote",
  "dl",
  "dt",
  "dd",
  "pre",
  "center",
  "tbody",
  "form",
  "section",
  "article",
  "header",
  "footer",
  "menu"
]);
var INLINE_DROP = /* @__PURE__ */ new Set([
  "span",
  "font",
  "tt",
  "u",
  "sub",
  "sup",
  "code",
  "nobr",
  "cut",
  "ut",
  "small",
  "big",
  "var",
  "s",
  "strike",
  "del",
  "ins",
  "abbr",
  "cite",
  "label",
  "address",
  "q"
]);
var ENTITIES = {
  nbsp: "\xA0",
  laquo: "\xAB",
  raquo: "\xBB",
  mdash: "\u2014",
  ndash: "\u2013",
  quot: '"',
  amp: "&",
  lt: "<",
  gt: ">",
  apos: "'",
  copy: "\xA9",
  reg: "\xAE",
  trade: "\u2122",
  hellip: "\u2026",
  bull: "\u2022",
  middot: "\xB7",
  deg: "\xB0",
  plusmn: "\xB1",
  times: "\xD7",
  divide: "\xF7",
  euro: "\u20AC",
  pound: "\xA3",
  yen: "\xA5",
  sect: "\xA7",
  para: "\xB6",
  dagger: "\u2020",
  permil: "\u2030",
  larr: "\u2190",
  rarr: "\u2192",
  uarr: "\u2191",
  darr: "\u2193",
  ne: "\u2260",
  le: "\u2264",
  ge: "\u2265",
  shy: "\xAD",
  thinsp: "\u2009",
  ensp: "\u2002",
  emsp: "\u2003",
  rsquo: "\u2019",
  lsquo: "\u2018",
  ldquo: "\u201C",
  rdquo: "\u201D"
};
function decodeEntities(text) {
  if (!text.includes("&")) return text;
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]{1,31});/g, (whole, body) => {
    if (body[0] === "#") {
      const hex = body[1] === "x" || body[1] === "X";
      const code = parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code <= 0 || code > 1114111) return whole;
      if (code >= 55296 && code <= 57343) return whole;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole;
      }
    }
    return ENTITIES[body] ?? whole;
  });
}
var HEADING_MARK = "";
var LI_PENDING = "";
var Builder = class {
  parts = [];
  length = 0;
  /** Сколько переводов строки накопилось «в ожидании». */
  pendingNewlines = 0;
  /** Не выводить перевод строки, если текст ещё пуст. */
  started = false;
  /** Заголовки в порядке открытия: уровень + позиция. */
  headingStack = [];
  /** Позиции (в собранном тексте) объявленных заголовков. */
  headingMarks = [];
  /** Невидимые для пользователя служебные части (маркеры) не считаем длиной? */
  hrefs = [];
  get pos() {
    return this.length + this.pendingNewlines;
  }
  newline(count = 1) {
    this.pendingNewlines = Math.max(this.pendingNewlines, count);
  }
  /** Служебный символ: не сдвигает видимую длину, но есть в потоке. */
  marker(ch) {
    this.flushNewlines();
    this.parts.push(ch);
    this.started = true;
  }
  text(value) {
    if (value === "") return;
    this.flushNewlines();
    this.parts.push(value);
    this.length += value.length;
    this.started = true;
  }
  flushNewlines() {
    if (this.pendingNewlines === 0) return;
    if (!this.started) {
      this.pendingNewlines = 0;
      return;
    }
    const nl = "\n".repeat(this.pendingNewlines);
    this.parts.push(nl);
    this.length += nl.length;
    this.pendingNewlines = 0;
  }
  /** Пункт списка: `- ` выводится только если за ним будет текст. */
  listItem() {
    this.newline(1);
    this.marker(LI_PENDING);
  }
  openHeading(level) {
    this.newline(2);
    this.headingStack.push({ level, from: this.pos });
    this.marker(HEADING_MARK + level);
    this.headingMarks.push({ level, pos: -1 });
  }
  closeHeading(level) {
    let idx = -1;
    for (let i = this.headingStack.length - 1; i >= 0; i--) {
      const entry = this.headingStack[i];
      if (entry && entry.level === level) {
        idx = i;
        break;
      }
    }
    if (idx < 0) return;
    this.headingStack.length = idx;
    this.newline(2);
  }
  finish() {
    this.flushNewlines();
    let out = this.parts.join("");
    out = out.replace(new RegExp(`${LI_PENDING}(?=\\s*(?:\\n|$))`, "g"), "");
    out = out.split(LI_PENDING).join("- ");
    out = out.replace(
      new RegExp(`${HEADING_MARK}([1-6])`, "g"),
      (_m, lv) => `

${"#".repeat(Number(lv))} `
    );
    out = out.replace(/\n{3,}/g, "\n\n");
    out = out.replace(/[ \t\u00a0]+$/gm, "");
    out = out.trim();
    const headings = [];
    const re = /^(#{1,6}) (.+)$/gm;
    let m;
    while ((m = re.exec(out)) !== null) {
      headings.push({
        level: m[1].length,
        text: m[2].trim(),
        start: m.index
      });
    }
    return { text: out, headings };
  }
};
function attr(attrs, name) {
  const re = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]{0,4096})"|'([^']{0,4096})'|([^\\s"'>]{1,4096}))`,
    "i"
  );
  const m = re.exec(attrs);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}
function findClose(html, tag, from) {
  const needle = `</${tag}`;
  let i = from;
  const lower = html.toLowerCase();
  while (i < html.length) {
    const at = lower.indexOf(needle, i);
    if (at < 0) return null;
    const after = html[at + needle.length];
    if (after === ">" || after === " " || after === "	" || after === "\n" || after === "\r") {
      const gt = html.indexOf(">", at);
      if (gt < 0) return null;
      return { start: at, end: gt + 1 };
    }
    i = at + needle.length;
  }
  return null;
}
function htmlToText(html, options2 = {}) {
  const keepEmphasis = options2.keepEmphasis ?? true;
  const b = new Builder();
  const unknown = /* @__PURE__ */ new Set();
  let i = 0;
  const n = html.length;
  while (i < n) {
    const lt = html.indexOf("<", i);
    if (lt < 0) {
      b.text(decodeEntities(html.slice(i)));
      break;
    }
    if (lt > i) b.text(decodeEntities(html.slice(i, lt)));
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (html.startsWith("<!", lt)) {
      const end = html.indexOf(">", lt + 2);
      i = end < 0 ? n : end + 1;
      continue;
    }
    if (html.startsWith("<?", lt)) {
      const end = html.indexOf(">", lt + 2);
      i = end < 0 ? n : end + 1;
      continue;
    }
    const gt = html.indexOf(">", lt + 1);
    if (gt < 0) {
      b.text(decodeEntities(html.slice(lt)));
      break;
    }
    const raw = html.slice(lt + 1, gt);
    i = gt + 1;
    const isClose = raw.startsWith("/");
    const body = isClose ? raw.slice(1) : raw;
    const nameMatch = /^([a-zA-Z][a-zA-Z0-9]*)/.exec(body);
    if (!nameMatch) {
      b.text(decodeEntities(`<${raw}>`));
      continue;
    }
    const tag = nameMatch[1].toLowerCase();
    const attrs = body.slice(nameMatch[1] !== void 0 ? nameMatch[1].length : 0);
    if (DROP_WITH_CONTENT.has(tag)) {
      if (!isClose) {
        const close = findClose(html, tag, i);
        if (close) {
          i = close.end;
        }
      }
      continue;
    }
    const level = HEADINGS[tag] ? Number(tag.slice(1)) : 0;
    if (level > 0) {
      if (isClose) {
        b.closeHeading(level);
      } else {
        b.openHeading(level);
      }
      continue;
    }
    if (tag === "br") {
      b.newline(1);
      continue;
    }
    if (tag === "li") {
      if (!isClose) b.listItem();
      continue;
    }
    if (tag === "a") {
      if (isClose) continue;
      const href = attr(attrs, "href");
      if (href) b.hrefs.push(href);
      continue;
    }
    if (tag === "b" || tag === "strong") {
      if (keepEmphasis) b.text("**");
      continue;
    }
    if (tag === "i" || tag === "em") {
      if (keepEmphasis) b.text("*");
      continue;
    }
    if (BLOCK.has(tag)) {
      b.newline(2);
      continue;
    }
    if (VOID_DROP.has(tag) || INLINE_DROP.has(tag)) {
      if (tag === "img" && !isClose) {
        const src = attr(attrs, "src");
        if (src) b.hrefs.push(src);
      }
      continue;
    }
    if (tag === "td" || tag === "th") {
      b.text(" ");
      continue;
    }
    if (!isClose) unknown.add(tag);
  }
  const { text, headings } = b.finish();
  return {
    text,
    headings,
    hrefs: b.hrefs,
    unknownTags: [...unknown].sort()
  };
}
function extractTitle(text) {
  const m = /^# (.+)$/m.exec(text);
  return m && m[1] !== void 0 ? m[1].trim() : null;
}
function sectionTitles(headings) {
  const out = [];
  let seenH1 = false;
  for (const h of headings) {
    if (h.level === 1 && !seenH1) {
      seenH1 = true;
      continue;
    }
    out.push(h.text);
  }
  return out;
}
function extractSection(text, headings, query) {
  const needle = query.trim().toLowerCase();
  const available = sectionTitles(headings);
  if (needle === "") return null;
  let hit = headings.find((h) => h.text.trim().toLowerCase() === needle);
  if (!hit) hit = headings.find((h) => h.text.toLowerCase().includes(needle));
  if (!hit) return null;
  const bodyStart = text.indexOf("\n", hit.start);
  const from = bodyStart < 0 ? text.length : bodyStart + 1;
  let to = text.length;
  for (const h of headings) {
    if (h.start <= hit.start) continue;
    if (h.level <= hit.level) {
      to = h.start;
      break;
    }
  }
  return {
    content: text.slice(from, to).trim(),
    title: hit.text,
    level: hit.level,
    available
  };
}

// src/core/help.ts
var KIND_RE = /^[A-Za-z][A-Za-z0-9]*$/;
async function isObjectDir(rootAbs, rel) {
  const abs = path8.resolve(rootAbs, rel.split("/").join(path8.sep));
  const name = rel.slice(rel.lastIndexOf("/") + 1);
  const parent = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "";
  const siblings = [];
  if (parent !== "") siblings.push(path8.resolve(rootAbs, parent.split("/").join(path8.sep), `${name}.xml`));
  siblings.push(`${abs}.xml`);
  siblings.push(path8.join(abs, `${name}.xml`));
  for (const s of siblings) {
    if (await isFile(s)) return true;
  }
  return isDir(abs);
}
async function isDir(abs) {
  try {
    const { stat: stat6 } = await import("node:fs/promises");
    return (await stat6(abs)).isDirectory();
  } catch {
    return false;
  }
}
async function resolveHelpAddress(root, rawPath) {
  const clean = rawPath.replace(/\\/g, "/").replace(/^\/+/, "").replace(/\/+$/, "").replace(/\.xml$/i, "");
  if (clean === "") {
    throw new McpError(
      "INVALID_ARGUMENT",
      "\u041F\u0443\u0441\u0442\u043E\u0439 \u0430\u0434\u0440\u0435\u0441 \u0441\u043F\u0440\u0430\u0432\u043A\u0438",
      "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043F\u0443\u0442\u044C \u0432\u0438\u0434\u0430 Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433."
    );
  }
  safeJoin(root.path, clean);
  const parts = clean.split("/");
  const formsIdx = parts.indexOf("Forms");
  if (formsIdx > 0 && formsIdx === parts.length - 2) {
    const owner = parts.slice(0, formsIdx).join("/");
    const ok = await isObjectDir(root.path, owner);
    if (!ok) {
      throw new McpError(
        "OBJECT_NOT_FOUND",
        `\u041E\u0431\u044A\u0435\u043A\u0442-\u0432\u043B\u0430\u0434\u0435\u043B\u0435\u0446 \u0444\u043E\u0440\u043C\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: ${owner}`,
        "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u0443\u0442\u044C \u0434\u043E Forms/: \u043E\u043D \u0434\u043E\u043B\u0436\u0435\u043D \u0443\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0430 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 \u043E\u0431\u044A\u0435\u043A\u0442."
      );
    }
    return { kind: "form", path: clean, how: "explicit" };
  }
  if (!parts.includes("Subsystems")) {
  }
  if (KIND_RE.test(parts[0] ?? "")) {
    const kind = parts[0];
    const kindDir = path8.resolve(root.path, kind);
    if (await isDir(kindDir)) {
      if (kind === "Subsystems") {
        const itselAbs = path8.resolve(root.path, clean.split("/").join(path8.sep));
        const exists = await isFile(`${itselAbs}.xml`) || await isDir(itselAbs);
        if (!exists) {
          throw new McpError(
            "OBJECT_NOT_FOUND",
            `\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430: ${clean}`,
            '\u041F\u0443\u0442\u044C \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0439 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B \u0441\u0442\u0440\u043E\u0438\u0442\u0441\u044F \u0441\u043A\u043B\u0435\u0439\u043A\u043E\u0439 \u0447\u0435\u0440\u0435\u0437 Subsystems: Subsystems/\u041F\u0440\u043E\u0434\u0430\u0436\u0438/Subsystems/\u041E\u043F\u0442\u043E\u0432\u044B\u0435\u041F\u0440\u043E\u0434\u0430\u0436\u0438. \u0421\u043F\u0438\u0441\u043E\u043A \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C: list_metadata_objects(kind="Subsystems").'
          );
        }
        return { kind: "subsystem", path: clean, how: "explicit" };
      }
      const isObj = parts.length === 2 && await isObjectDir(root.path, clean);
      if (isObj) return { kind: "object", path: clean, how: "explicit" };
      throw new McpError(
        "OBJECT_NOT_FOUND",
        `\u041E\u0431\u044A\u0435\u043A\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: ${clean}`,
        "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0442\u0441\u044F \u0430\u0434\u0440\u0435\u0441\u0430: <Kind>/<\u0418\u043C\u044F>, <Kind>/<\u0418\u043C\u044F>/Forms/<\u0424\u043E\u0440\u043C\u0430>, Subsystems/.../Subsystems/<\u0418\u043C\u044F>."
      );
    }
  }
  const candidates = await findByName(root, parts[parts.length - 1]);
  if (candidates.length === 0) {
    throw new McpError(
      "OBJECT_NOT_FOUND",
      `\u041E\u0431\u044A\u0435\u043A\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: ${rawPath}`,
      "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0438\u043C\u044F \u0438\u043B\u0438 \u0443\u043A\u0430\u0436\u0438\u0442\u0435 \u0432\u0438\u0434: Documents/\u0418\u043C\u044F. \u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0438\u043C\u0435\u043D\u0438: find_object."
    );
  }
  if (candidates.length > 1) {
    throw new McpError(
      "AMBIGUOUS",
      `\u0418\u043C\u044F ${rawPath} \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u0438\u043C \u043E\u0431\u044A\u0435\u043A\u0442\u0430\u043C (${candidates.length})`,
      "\u0423\u0442\u043E\u0447\u043D\u0438\u0442\u0435 \u043F\u0443\u0442\u044C: " + candidates.map((c) => c).join(", ")
    );
  }
  return { kind: "object", path: candidates[0], how: "short_name" };
}
async function findByName(root, name) {
  const { listKindDirs: listKindDirs2 } = await Promise.resolve().then(() => (init_fsUtils(), fsUtils_exports));
  const dirs = await listKindDirs2(root.path);
  const out = [];
  const want = name.toLowerCase();
  for (const kind of dirs) {
    if (kind === "Ext" || kind === "cache") continue;
    if (kind === "Subsystems") {
      out.push(...await findSubsystemsByName(root, kind, name));
      continue;
    }
    const objs = await objectsOfKind(root, kind);
    for (const o of objs) {
      if (o.name.toLowerCase() === want) out.push(`${kind}/${o.name}`);
    }
  }
  return out;
}
async function findSubsystemsByName(root, kind, name) {
  const out = [];
  const want = name.toLowerCase();
  const walk = async (prefix) => {
    const abs = path8.resolve(root.path, prefix.split("/").join(path8.sep));
    let entries;
    try {
      entries = await readdir4(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isFile() || !/\.xml$/i.test(e.name)) continue;
      const base = e.name.replace(/\.xml$/i, "");
      if (base.toLowerCase() !== want) continue;
      out.push(`${prefix}/${base}`);
    }
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      const child = `${prefix}/${e.name}/Subsystems`;
      if (await isDir(path8.resolve(root.path, child.split("/").join(path8.sep)))) {
        await walk(child);
      }
    }
  };
  await walk(kind);
  return out;
}
function helpXmlAbs(rootAbs, relPath) {
  return path8.resolve(rootAbs, relPath.split("/").join(path8.sep), "Ext", "Help.xml");
}
async function readHelpPointer(dirAbs, helpXmlAbs2) {
  let page = null;
  try {
    const xml = stripBom(await readFile4(helpXmlAbs2, "utf8"));
    const m = /<Page(?:\s[^>]*)?>([\s\S]*?)<\/Page>/.exec(xml);
    if (m && m[1] !== void 0) {
      const v = m[1].trim();
      page = v === "" ? null : v;
    }
  } catch {
  }
  const availableLangs = [];
  try {
    const entries = await readdir4(path8.join(dirAbs, "Ext", "Help"), { withFileTypes: true });
    for (const e of entries) {
      if (!e.isFile()) continue;
      const m = /^(.+)\.html$/i.exec(e.name);
      if (m && m[1] !== void 0) availableLangs.push(m[1]);
    }
    availableLangs.sort();
  } catch {
  }
  return { page, availableLangs };
}
var KIND_PREFIX_MAP = {
  Catalog: "Catalogs",
  Document: "Documents",
  DataProcessor: "DataProcessors",
  Report: "Reports",
  CommonModule: "CommonModules",
  CommonForm: "CommonForms",
  InformationRegister: "InformationRegisters",
  AccumulationRegister: "AccumulationRegisters",
  AccountingRegister: "AccountingRegisters",
  CalculationRegister: "CalculationRegisters",
  Enum: "Enums",
  ChartOfAccounts: "ChartsOfAccounts",
  ChartOfCharacteristicTypes: "ChartsOfCharacteristicTypes",
  ChartOfCalculationTypes: "ChartsOfCalculationTypes",
  BusinessProcess: "BusinessProcesses",
  Task: "Tasks",
  ExchangePlan: "ExchangePlans",
  Constant: "Constants",
  FilterCriterion: "FilterCriteria",
  Sequence: "Sequences",
  DocumentJournal: "DocumentJournals",
  ExternalDataSource: "ExternalDataSources",
  Role: "Roles",
  Subsystem: "Subsystems",
  Process: "Processes"
};
function parseHelpLink(raw) {
  const href = raw.trim();
  if (href.startsWith("#")) return { kind: "anchor", raw: href };
  if (/^https?:\/\//i.test(href)) return { kind: "external", raw: href };
  if (/^v8help:\/\//i.test(href)) return { kind: "other", raw: href };
  const m = /^([A-Za-z]+)\.([^/.]+)(?:\.(Form)\.([^/.]+))?(?:\/Help)?$/.exec(href);
  if (m && m[1] !== void 0 && m[2] !== void 0) {
    const dir = KIND_PREFIX_MAP[m[1]];
    if (!dir) return { kind: "other", raw: href };
    const name = m[2];
    if (m[3] === "Form" && m[4] !== void 0) {
      return { kind: "help", raw: href, target: `${dir}/${name}/Forms/${m[4]}` };
    }
    return { kind: "help", raw: href, target: `${dir}/${name}` };
  }
  return { kind: "other", raw: href };
}
async function markResolved(root, links) {
  const seen = /* @__PURE__ */ new Map();
  for (const link of links) {
    if (link.kind !== "help" || !link.target) continue;
    let ok = seen.get(link.target);
    if (ok === void 0) {
      const abs = path8.resolve(root.path, link.target.split("/").join(path8.sep));
      ok = await isDir(abs);
      seen.set(link.target, ok);
    }
    link.resolved = ok;
  }
  return links;
}
var DEFAULT_MAX_CHARS = 2e4;
var NO_HELP_MESSAGE = "\u0423 \u043E\u0431\u044A\u0435\u043A\u0442\u0430 \u043D\u0435\u0442 \u0432\u0441\u0442\u0440\u043E\u0435\u043D\u043D\u043E\u0439 \u0441\u043F\u0440\u0430\u0432\u043A\u0438. \u042D\u0442\u043E \u043D\u043E\u0440\u043C\u0430\u043B\u044C\u043D\u043E: \u0432 \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0435 ERP \u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u0435\u0441\u0442\u044C \u0443 3 653 \u043E\u0431\u044A\u0435\u043A\u0442\u043E\u0432 \u0438\u0437 ~19 303, \u0442\u043E \u0435\u0441\u0442\u044C \u043B\u0438\u0448\u044C \u0443 \u0447\u0430\u0441\u0442\u0438 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438.";
function truncateAtWord(text, maxChars) {
  if (text.length <= maxChars) return { text, truncated: false };
  if (maxChars <= 0) return { text: "", truncated: true };
  const next = text.charAt(maxChars);
  if (/\s/.test(next)) {
    return { text: text.slice(0, maxChars), truncated: true };
  }
  let cut = text.slice(0, maxChars);
  const window = Math.max(0, maxChars - 120);
  const idx = text.slice(window, maxChars).search(/\s\S*$/);
  if (idx > 0) {
    cut = text.slice(0, window + idx);
  }
  cut = cut.replace(/\*+$/, "").replace(/\s+$/, "");
  return { text: cut, truncated: true };
}
async function readHelp(options2) {
  const { root } = options2;
  const format = options2.format ?? "text";
  const maxChars = options2.maxChars ?? DEFAULT_MAX_CHARS;
  const address = await resolveHelpAddress(root, options2.path);
  const dirAbs = path8.resolve(root.path, address.path.split("/").join(path8.sep));
  const base = {
    root: root.root_id,
    path: address.path,
    address_kind: address.kind,
    help_path: null,
    lang: null,
    lang_source: null,
    available_langs: [],
    format,
    title: null,
    sections: [],
    content: null,
    total_chars: 0,
    returned_chars: 0,
    truncated: false,
    links: [],
    code: "OK",
    confidence: address.how === "explicit" ? "proven" : "proven"
  };
  const hxAbs = helpXmlAbs(root.path, address.path);
  if (!await isFile(hxAbs)) {
    return {
      ...base,
      code: "HAS_NO_HELP",
      message: NO_HELP_MESSAGE,
      confidence: "proven"
    };
  }
  const pointer = await readHelpPointer(dirAbs, hxAbs);
  let lang;
  let langSource;
  if (options2.lang) {
    lang = options2.lang;
    langSource = "param";
  } else if (pointer.page) {
    lang = pointer.page;
    langSource = "help_xml";
  } else {
    lang = "ru";
    langSource = "fallback";
  }
  base.lang = lang;
  base.lang_source = langSource;
  base.available_langs = pointer.availableLangs;
  const htmlRel = `${address.path}/Ext/Help/${lang}.html`;
  const htmlAbs = path8.resolve(root.path, htmlRel.split("/").join(path8.sep));
  if (!await isFile(htmlAbs)) {
    return {
      ...base,
      help_path: null,
      code: "HELP_LANG_NOT_FOUND",
      message: `Help.xml \u0435\u0441\u0442\u044C, \u043D\u043E \u0444\u0430\u0439\u043B\u0430 ${lang}.html \u043D\u0435\u0442. ` + (pointer.availableLangs.length > 0 ? `\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0435 \u044F\u0437\u044B\u043A\u0438: ${pointer.availableLangs.join(", ")}.` : "\u0412 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 Ext/Help \u043D\u0435\u0442 \u043D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E .html."),
      unknown_reason: "help_lang_file_missing",
      confidence: "proven"
    };
  }
  base.help_path = htmlRel;
  const rawHtml = stripBom(await readFile4(htmlAbs, "utf8"));
  if (format === "html") {
    return {
      ...base,
      content: rawHtml,
      encoding: "utf-8",
      total_chars: rawHtml.length,
      returned_chars: rawHtml.length,
      truncated: false,
      confidence: "proven"
    };
  }
  const converted = htmlToText(rawHtml);
  let headings = converted.headings;
  let text = converted.text;
  let sectionTitle = null;
  if (options2.section) {
    const found = extractSection(text, headings, options2.section);
    if (!found) {
      return {
        ...base,
        title: extractTitle(text),
        sections: sectionTitles(headings),
        content: null,
        code: "SECTION_NOT_FOUND",
        message: `\u0420\u0430\u0437\u0434\u0435\u043B \xAB${options2.section}\xBB \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D. ` + (converted.headings.length > 0 ? `\u0420\u0435\u0430\u043B\u044C\u043D\u044B\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438: ${sectionTitles(headings).join("; ")}.` : "\u0412 \u0441\u043F\u0440\u0430\u0432\u043A\u0435 \u043D\u0435\u0442 \u043D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0430."),
        unknown_reason: "section_not_found",
        confidence: "proven"
      };
    }
    text = found.content;
    sectionTitle = found.title;
    headings = headings.filter((h) => h.text !== found.title);
  }
  const links = await markResolved(
    root,
    converted.hrefs.map((h) => parseHelpLink(h))
  );
  const totalChars = text.length;
  const { text: clipped, truncated } = truncateAtWord(text, maxChars);
  const result = {
    ...base,
    title: extractTitle(converted.text),
    sections: sectionTitles(converted.headings),
    content: format === "sections" ? null : clipped,
    total_chars: totalChars,
    returned_chars: format === "sections" ? 0 : clipped.length,
    truncated,
    links,
    code: "OK",
    confidence: "proven"
  };
  if (options2.section) result.section = sectionTitle;
  if (format === "sections") {
    result.section_items = [...converted.headings].sort((a, b) => a.start - b.start).map((h) => {
      let to = converted.text.length;
      for (const other of converted.headings) {
        if (other.start <= h.start) continue;
        if (other.level <= h.level) {
          to = other.start;
          break;
        }
      }
      const bodyStart = converted.text.indexOf("\n", h.start);
      const from = bodyStart < 0 ? converted.text.length : bodyStart + 1;
      return { level: h.level, title: h.text, chars: Math.max(0, to - from) };
    });
    result.content = null;
    result.returned_chars = 0;
    result.truncated = false;
  }
  return result;
}

// src/core/bsp.ts
init_types();
init_fsUtils();
import { readFile as readFile5 } from "node:fs/promises";
import { existsSync as existsSync2, readFileSync as readFileSync2 } from "node:fs";
import * as path9 from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
var FALLBACK_PREFIXES = [
  "\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F",
  "\u041F\u0435\u0447\u0430\u0442\u044C",
  "\u041E\u0431\u043C\u0435\u043D\u0414\u0430\u043D\u043D\u044B\u043C\u0438",
  "\u0420\u0430\u0431\u043E\u0442\u0430\u0421\u0424\u0430\u0439\u043B\u0430\u043C\u0438",
  "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435\u0414\u043E\u0441\u0442\u0443\u043F\u043E\u043C",
  "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0438",
  "\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B",
  "\u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F",
  "\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B\u041F\u043E\u0432\u0442\u0418\u0441\u043F",
  "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435\u0418\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0438\u043E\u043D\u043D\u043E\u0439\u0411\u0430\u0437\u044B"
];
function prefixCandidates() {
  let here = "";
  try {
    here = path9.dirname(fileURLToPath2(import.meta.url));
  } catch {
    here = typeof __dirname === "string" ? __dirname : process.cwd();
  }
  const rel = [
    ["data"],
    ["src", "data"],
    ["dist", "data"],
    ["..", "data"],
    ["..", "..", "src", "data"],
    ["..", "..", "data"]
  ];
  return rel.map((p) => path9.join(here, ...p, "bsp-prefixes.json"));
}
function loadPrefixes() {
  for (const file of prefixCandidates()) {
    try {
      if (!existsSync2(file)) continue;
      const parsed = JSON.parse(readFileSync2(file, "utf8"));
      if (Array.isArray(parsed.prefixes) && parsed.prefixes.length > 0) {
        return parsed.prefixes.filter((p) => typeof p === "string");
      }
    } catch {
    }
  }
  return FALLBACK_PREFIXES;
}
var BSP_PREFIXES = loadPrefixes();
var BSP_MARKERS = [
  { name: "\u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F.", re: /ИнтеграцияПодсистемБСП\./g },
  {
    name: "\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F.\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430\u0421\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442",
    re: /ОбщегоНазначения\s*\.\s*ПодсистемаСуществует/g
  },
  { name: "\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B\u041F\u043E\u0432\u0442\u0418\u0441\u043F.", re: /СтандартныеПодсистемыПовтИсп\./g },
  { name: "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435\u0418\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0438\u043E\u043D\u043D\u043E\u0439\u0411\u0430\u0437\u044B\u0411\u0421\u041F.", re: /ОбновлениеИнформационнойБазыБСП\./g },
  { name: "\u0411\u0430\u0437\u043E\u0432\u044B\u0435\u041F\u0440\u0430\u0432\u0430\u0412\u043D\u0435\u0448\u043D\u0438\u0445\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u0439\u0411\u0421\u041F", re: /БазовыеПраваВнешнихПользователейБСП/g },
  { name: "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430\u0412\u043D\u0435\u0434\u0440\u0435\u043D\u0438\u044F\u0411\u0421\u041F", re: /ПроверкаВнедренияБСП/g },
  { name: "\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F.", re: /(?<!\.)ОбщегоНазначения\./g, minCount: 3 },
  { name: "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435\u0414\u043E\u0441\u0442\u0443\u043F\u043E\u043C.", re: /(?<!\.)УправлениеДоступом\./g, minCount: 2 },
  { name: "\u0424\u0443\u043D\u043A\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0435\u041E\u043F\u0446\u0438\u0438.", re: /(?<!\.)ФункциональныеОпции\./g, minCount: 2 }
];
var SUBSYS_CALL_RE = /ОбщегоНазначения\s*\.\s*ПодсистемаСуществует\s*\(\s*"([^"]{1,200})"/g;
async function scanModuleForBsp(absPath) {
  const counts = /* @__PURE__ */ new Map();
  const subsystems = /* @__PURE__ */ new Set();
  let integrationCount = 0;
  const { totalLines } = await scanLines(absPath, (line, n) => {
    for (const def of BSP_MARKERS) {
      def.re.lastIndex = 0;
      let hits = 0;
      let m;
      while ((m = def.re.exec(line)) !== null) {
        hits++;
        if (m[0].length === 0) def.re.lastIndex++;
      }
      if (hits === 0) continue;
      let entry = counts.get(def.name);
      if (!entry) {
        entry = { count: 0, lines: [] };
        counts.set(def.name, entry);
      }
      entry.count += hits;
      if (entry.lines.length < 10) entry.lines.push(n);
    }
    SUBSYS_CALL_RE.lastIndex = 0;
    let sm;
    while ((sm = SUBSYS_CALL_RE.exec(line)) !== null) {
      const name = sm[1]?.trim();
      if (name) subsystems.add(name);
    }
    if (line.includes("\u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F.")) integrationCount++;
    return true;
  });
  const markers = [];
  for (const def of BSP_MARKERS) {
    const entry = counts.get(def.name);
    if (!entry) continue;
    if (entry.count < (def.minCount ?? 1)) continue;
    markers.push({ marker: def.name, count: entry.count, lines: entry.lines });
  }
  return {
    markers,
    bspSubsystems: [...subsystems].sort(),
    lines: totalLines,
    integration: integrationCount
  };
}
function parseModulePath2(relPath) {
  const parts = relPath.replace(/\\/g, "/").split("/").filter((p) => p !== "");
  if (parts.length < 2) return null;
  const kind = parts[0];
  const isBsl = /\.bsl$/i.test(parts[parts.length - 1]);
  const objectName = isBsl ? parts[1] : parts[parts.length - 1];
  const formsIdx = parts.indexOf("Forms");
  const formName = formsIdx > 0 && formsIdx + 1 < parts.length ? parts[formsIdx + 1] : null;
  return { kind, objectName, formName, relPath: parts.join("/") };
}
var BSP_VERSION_NOTE = "\u0412\u0435\u0440\u0441\u0438\u044F \u0411\u0421\u041F \u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F \u0432 \u0434\u0430\u043D\u043D\u044B\u0445 \u0438\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0438\u043E\u043D\u043D\u043E\u0439 \u0431\u0430\u0437\u044B \u0438 \u0437\u0430\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F \u043F\u0440\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0438; \u0432 XML-\u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0435 \u0435\u0451 \u043D\u0435\u0442. \u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0432 \u0431\u0430\u0437\u0435: \u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B\u0421\u0435\u0440\u0432\u0435\u0440.\u0412\u0435\u0440\u0441\u0438\u044F\u0411\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438()";
var VENDOR_PREFIXES = ["\u0412\u041A\u041F_", "\u042E\u0418\u041C_", "\u042E\u0418_", "\u042D\u0421_", "EDiN_"];
function matchesExtensionPrefix(name, prefix) {
  const lower = name.toLowerCase();
  if (prefix && lower.startsWith(prefix.toLowerCase())) return true;
  return VENDOR_PREFIXES.some((p) => lower.startsWith(p.toLowerCase()));
}
function isInsideBspSubsystem(relPath) {
  const clean = relPath.replace(/\\/g, "/").replace(/\/+$/, "");
  return clean === BSP_ROOT || clean.startsWith(`${BSP_ROOT}/`);
}
function isBspContainer(relPath) {
  return relPath.replace(/\\/g, "/").replace(/\/+$/, "") === BSP_ROOT;
}
async function classifyBsp(options2) {
  const { root } = options2;
  const rawPath = options2.path.replace(/\\/g, "/").replace(/^\/+/, "");
  if (rawPath === "") {
    throw new McpError(
      "INVALID_ARGUMENT",
      "\u041F\u0443\u0441\u0442\u043E\u0439 \u043F\u0443\u0442\u044C",
      "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043F\u0443\u0442\u044C \u0432\u0438\u0434\u0430 CommonModules/\u0418\u043C\u044F/Ext/Module.bsl \u0438\u043B\u0438 Subsystems/\u0418\u043C\u044F."
    );
  }
  const isBsl = /\.bsl$/i.test(rawPath);
  const relPath = rawPath.replace(/\.xml$/i, "").replace(/\/+$/, "");
  const absPath = path9.resolve(root.path, relPath.split("/").join(path9.sep));
  const info = parseModulePath2(relPath);
  if (!info) {
    throw new McpError(
      "INVALID_ARGUMENT",
      `\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C \u043F\u0443\u0442\u044C: ${rawPath}`,
      "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043F\u0443\u0442\u044C \u0432\u0438\u0434\u0430 CommonModules/\u0418\u043C\u044F/Ext/Module.bsl \u0438\u043B\u0438 Documents/\u0418\u043C\u044F."
    );
  }
  const evidence = [];
  const warnings = [];
  let moduleFiles = [];
  let hasObject = false;
  if (isBsl) {
    if (!await isFile(absPath)) {
      throw new McpError(
        "OBJECT_NOT_FOUND",
        `\u041C\u043E\u0434\u0443\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: ${relPath}`,
        "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 .bsl \u043E\u0442\u043D\u043E\u0441\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u043A\u043E\u0440\u043D\u044F \u0438\u043B\u0438 \u043F\u0443\u0442\u044C \u043A \u043E\u0431\u044A\u0435\u043A\u0442\u0443 \u043C\u0435\u0442\u0430\u0434\u0430\u043D\u043D\u044B\u0445."
      );
    }
    moduleFiles = [relPath];
    hasObject = true;
  } else {
    moduleFiles = await collectObjectModules(root, relPath);
    hasObject = await isObjectPresent(root, relPath);
    if (!hasObject && moduleFiles.length === 0) {
      throw new McpError(
        "OBJECT_NOT_FOUND",
        `\u041E\u0431\u044A\u0435\u043A\u0442 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D: ${relPath}`,
        "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 .bsl, \u043E\u0431\u044A\u0435\u043A\u0442 (<Kind>/<\u0418\u043C\u044F>) \u0438\u043B\u0438 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0443."
      );
    }
  }
  const hasModule = moduleFiles.length > 0;
  let scan = { markers: [], bspSubsystems: [], lines: 0, integration: 0 };
  if (hasModule) {
    scan = await scanMany(root, moduleFiles);
  }
  if (root.role === "extension" && info.kind !== "Subsystems") {
    const origin = await readOrigin(root, info.kind, info.objectName);
    if (origin === "borrowed") {
      evidence.push({
        rule: 1,
        detail: `\u041E\u0431\u044A\u0435\u043A\u0442 ${info.kind}/${info.objectName} \u0437\u0430\u0438\u043C\u0441\u0442\u0432\u043E\u0432\u0430\u043D \u0438\u0437 \u0431\u0430\u0437\u043E\u0432\u043E\u0439 \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438 (\u0432 XML \u0435\u0441\u0442\u044C <ExtendedConfigurationObject>)`
      });
      return buildResult({
        root,
        relPath,
        verdict: "extension_override",
        confidence: "proven",
        evidence,
        scan,
        hasModule,
        moduleFiles,
        warnings: [
          "\u041E\u0431\u044A\u0435\u043A\u0442 \u0437\u0430\u0438\u043C\u0441\u0442\u0432\u043E\u0432\u0430\u043D: \u043F\u0440\u0430\u0432\u043A\u0430 \u0436\u0438\u0432\u0451\u0442 \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0438 \u0438 \u043D\u0435 \u043C\u0435\u043D\u044F\u0435\u0442 \u0442\u0438\u043F\u043E\u0432\u043E\u0439 \u043A\u043E\u0434. \u041E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u043C\u043E\u0441\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F."
        ]
      });
    }
    if (matchesExtensionPrefix(info.objectName, root.name_prefix)) {
      const matched = root.name_prefix && info.objectName.toLowerCase().startsWith(root.name_prefix.toLowerCase()) ? `\xAB${root.name_prefix}\xBB (NamePrefix)` : `\xAB${VENDOR_PREFIXES.find(
        (p) => info.objectName.toLowerCase().startsWith(p.toLowerCase())
      )}\xBB (\u043F\u0440\u0435\u0444\u0438\u043A\u0441 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u043A\u0430)`;
      evidence.push({
        rule: 2,
        detail: `\u0418\u043C\u044F \u043E\u0431\u044A\u0435\u043A\u0442\u0430 \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0442\u0441\u044F \u0441 \u043F\u0440\u0435\u0444\u0438\u043A\u0441\u0430 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F ${matched}`
      });
      return buildResult({
        root,
        relPath,
        verdict: "extension_own",
        confidence: "proven",
        evidence,
        scan,
        hasModule,
        moduleFiles,
        warnings: ["\u0421\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u043E\u0431\u044A\u0435\u043A\u0442 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F \u2014 \u0442\u0438\u043F\u043E\u0432\u043E\u0439 \u043A\u043E\u0434 \u043D\u0435 \u0437\u0430\u0442\u0440\u0430\u0433\u0438\u0432\u0430\u0435\u0442\u0441\u044F."]
      });
    }
  }
  if (scan.integration) {
    const hit = scan.markers.find((m) => m.marker === "\u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F.");
    evidence.push({
      rule: 3,
      detail: "\u041D\u0430\u0439\u0434\u0435\u043D \u0432\u044B\u0437\u043E\u0432 \u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F" + (hit && hit.lines.length > 0 ? ` (\u0441\u0442\u0440\u043E\u043A\u0438 ${hit.lines.join(", ")})` : "")
    });
    return buildResult({
      root,
      relPath,
      verdict: "bsp_integration",
      confidence: "proven",
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        "\u042D\u0442\u043E \u0448\u0442\u0430\u0442\u043D\u0430\u044F \u0442\u043E\u0447\u043A\u0430 \u0438\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u0438 \u0441 \u0411\u0421\u041F. \u0414\u043E\u0440\u0430\u0431\u043E\u0442\u043A\u0438 \u0440\u0430\u0437\u043C\u0435\u0449\u0430\u0439\u0442\u0435 \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0438: \u043F\u0440\u0430\u0432\u043A\u0430 \u043F\u0440\u044F\u043C\u043E \u0432 \u043C\u043E\u0434\u0443\u043B\u0435 \u0441\u043B\u043E\u043C\u0430\u0435\u0442 \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u043C\u043E\u0441\u0442\u044C."
      ]
    });
  }
  const ownerPath = isBsl ? `${info.kind}/${info.objectName}` : info.relPath;
  if (isInsideBspSubsystem(ownerPath) && await isObjectPresent(root, ownerPath)) {
    evidence.push({
      rule: 4,
      detail: `\u041F\u0443\u0442\u044C \u043F\u0440\u043E\u0445\u043E\u0434\u0438\u0442 \u0447\u0435\u0440\u0435\u0437 ${BSP_ROOT} \u0438 \u043E\u0431\u044A\u0435\u043A\u0442 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442: ${ownerPath}`
    });
    return buildResult({
      root,
      relPath,
      verdict: "bsp_subsystem",
      confidence: "proven",
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        "\u041E\u0431\u044A\u0435\u043A\u0442 \u0432\u0445\u043E\u0434\u0438\u0442 \u0432 \u0441\u043E\u0441\u0442\u0430\u0432 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B \xAB\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B\xBB (\u0411\u0421\u041F). \u041F\u0440\u0430\u0432\u043A\u0430 \u043B\u043E\u043C\u0430\u0435\u0442 \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u043C\u043E\u0441\u0442\u044C."
      ]
    });
  }
  const prefixHit = isBspContainer(relPath) ? void 0 : BSP_PREFIXES.find(
    (p) => info.objectName.toLowerCase().startsWith(p.toLowerCase())
  );
  if (prefixHit) {
    evidence.push({
      rule: 5,
      detail: `\u0418\u043C\u044F \u043E\u0431\u044A\u0435\u043A\u0442\u0430 \xAB${info.objectName}\xBB \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0442\u0441\u044F \u0441 \u043F\u0440\u0435\u0444\u0438\u043A\u0441\u0430 \u0411\u0421\u041F \xAB${prefixHit}\xBB`
    });
    return buildResult({
      root,
      relPath,
      verdict: "bsp_module",
      confidence: "inferred",
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        "\u041A\u043B\u0430\u0441\u0441\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u044F \u043F\u043E \u0438\u043C\u0435\u043D\u0438 \u043C\u043E\u0434\u0443\u043B\u044F: \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B \u0438\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043C\u0430\u0440\u043A\u0435\u0440\u044B \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 bsp."
      ]
    });
  }
  if (hasModule && scan.markers.length >= 3) {
    evidence.push({
      rule: 6,
      detail: `\u0420\u0430\u0437\u043B\u0438\u0447\u043D\u044B\u0445 \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 \u0411\u0421\u041F: ${scan.markers.length} (${scan.markers.map((m) => m.marker).join(", ")})`
    });
    return buildResult({
      root,
      relPath,
      verdict: "bsp_likely",
      confidence: "inferred",
      evidence,
      scan,
      hasModule,
      moduleFiles,
      warnings: [
        "\u041A\u043E\u0434 \u0430\u043A\u0442\u0438\u0432\u043D\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u0411\u0421\u041F, \u043D\u043E \u044D\u0442\u043E \u043D\u0435 \u0434\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u0442\u0438\u043F\u043E\u0432\u043E\u0435 \u043F\u0440\u043E\u0438\u0441\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435. \u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0439\u0442\u0435 \u0438\u043D\u0434\u0438\u0432\u0438\u0434\u0443\u0430\u043B\u044C\u043D\u043E."
      ]
    });
  }
  evidence.push({
    rule: 7,
    detail: hasModule ? "\u041D\u0438 \u043E\u0434\u0438\u043D \u043F\u0440\u0438\u0437\u043D\u0430\u043A \u0411\u0421\u041F \u043D\u0435 \u0441\u0440\u0430\u0431\u043E\u0442\u0430\u043B" : "\u0423 \u043E\u0431\u044A\u0435\u043A\u0442\u0430 \u043D\u0435\u0442 \u043C\u043E\u0434\u0443\u043B\u0435\u0439 \u2014 \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043F\u0440\u0438\u0437\u043D\u0430\u043A\u0438 \u0411\u0421\u041F \u0432 \u043A\u043E\u0434\u0435 \u043D\u0435\u043B\u044C\u0437\u044F"
  });
  return buildResult({
    root,
    relPath,
    verdict: "typical_or_unknown",
    confidence: "unknown",
    evidence,
    scan,
    hasModule,
    moduleFiles,
    warnings: [
      "\u041E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0438\u0435 \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 \u0411\u0421\u041F \u041D\u0415 \u0434\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u0442\u0438\u043F\u043E\u0432\u043E\u0435 \u043F\u0440\u043E\u0438\u0441\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u0435. \u041C\u043E\u0434\u0443\u043B\u044C \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u043A\u0430\u043A \u0442\u0438\u043F\u043E\u0432\u044B\u043C \u043A\u043E\u0434\u043E\u043C \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u0438, \u0442\u0430\u043A \u0438 \u0434\u043E\u0440\u0430\u0431\u043E\u0442\u043A\u043E\u0439: \u043F\u043E \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0435 \u044D\u0442\u043E \u043D\u0435 \u0443\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442\u0441\u044F."
    ]
  });
}
var BSP_ROOT = "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B";
async function isObjectPresent(root, relPath) {
  const clean = relPath.replace(/\\/g, "/").replace(/\/+$/, "");
  const abs = path9.resolve(root.path, clean.split("/").join(path9.sep));
  if (/\.bsl$/i.test(clean)) return isFile(abs);
  const parts = clean.split("/");
  const name = parts[parts.length - 1];
  const parentRel = parts.slice(0, -1).join("/");
  const parentAbs = path9.resolve(root.path, parentRel.split("/").join(path9.sep));
  if (await isFile(path9.join(parentAbs, `${name}.xml`))) return true;
  if (await isFile(path9.join(abs, `${name}.xml`))) return true;
  try {
    const { stat: stat6 } = await import("node:fs/promises");
    return (await stat6(abs)).isDirectory();
  } catch {
    return false;
  }
}
async function collectObjectModules(root, relPath) {
  const { readdir: readdir5, stat: stat6 } = await import("node:fs/promises");
  const clean = relPath.replace(/\\/g, "/").replace(/\/+$/, "");
  const dirAbs = path9.resolve(root.path, clean.split("/").join(path9.sep));
  const out = [];
  const isDir3 = async (p) => {
    try {
      return (await stat6(p)).isDirectory();
    } catch {
      return false;
    }
  };
  const extDir = path9.join(dirAbs, "Ext");
  if (await isDir3(extDir)) {
    try {
      for (const e of await readdir5(extDir, { withFileTypes: true })) {
        if (!e.isFile()) continue;
        if (!/Module\.bsl$/i.test(e.name)) continue;
        out.push(`${clean}/Ext/${e.name}`);
      }
    } catch {
    }
  }
  const formsDir = path9.join(dirAbs, "Forms");
  if (await isDir3(formsDir)) {
    try {
      for (const e of await readdir5(formsDir, { withFileTypes: true })) {
        if (!e.isDirectory()) continue;
        const rel = `${clean}/Forms/${e.name}/Ext/Form/Module.bsl`;
        if (await isFile(path9.resolve(root.path, rel.split("/").join(path9.sep)))) out.push(rel);
      }
    } catch {
    }
  }
  out.sort((a, b) => a.localeCompare(b, "ru"));
  return out;
}
async function scanMany(root, files) {
  const merged = /* @__PURE__ */ new Map();
  const subsystems = /* @__PURE__ */ new Set();
  let lines = 0;
  let integration = 0;
  for (const rel of files) {
    const abs = path9.resolve(root.path, rel.split("/").join(path9.sep));
    const one = await scanModuleForBsp(abs);
    lines += one.lines;
    integration += one.integration;
    for (const s of one.bspSubsystems) subsystems.add(s);
    for (const hit of one.markers) {
      const prev = merged.get(hit.marker);
      if (prev) prev.count += hit.count;
      else merged.set(hit.marker, { ...hit, lines: [...hit.lines] });
    }
  }
  return {
    markers: [...merged.values()],
    bspSubsystems: [...subsystems].sort(),
    lines,
    integration
  };
}
async function readOrigin(root, kind, name) {
  const abs = path9.resolve(root.path, kind, `${name}.xml`);
  try {
    const xml = stripBom(await readFile5(abs, "utf8"));
    return /<ExtendedConfigurationObject>[^<]+<\/ExtendedConfigurationObject>/.test(xml) ? "borrowed" : "own";
  } catch {
    return null;
  }
}
function buildResult(args) {
  const v = args.verdict;
  return {
    mode: "classify",
    path: args.relPath,
    root: args.root.root_id,
    root_role: args.root.role,
    verdict: v,
    confidence: args.confidence,
    evidence: args.evidence,
    bsp: {
      is_bsp_module: v === "bsp_module" || v === "bsp_integration" || v === "bsp_subsystem" || v === "bsp_likely",
      // «Точка интеграции» — только у модуля, который сам признан модулем
      // или подсистемой БСП. Собственный модуль расширения вызывает
      // ИнтеграцияПодсистемБСП.*, но точкой интеграции БСП не является.
      is_bsp_integration_point: args.scan.integration > 0 && (v === "bsp_module" || v === "bsp_integration" || v === "bsp_subsystem"),
      bsp_subsystems_referenced: args.scan.bspSubsystems,
      markers_found: args.scan.markers
    },
    bsp_version: null,
    bsp_version_source: "unavailable",
    bsp_version_note: BSP_VERSION_NOTE,
    module: {
      has_module: args.hasModule,
      lines: args.scan.lines,
      module_files: [...args.moduleFiles]
    },
    warnings: args.warnings
  };
}
var BSP_ROOT_XML = `${BSP_ROOT}.xml`;
async function listBspSubsystems(root, options2 = {}) {
  const xmlAbs = path9.resolve(root.path, BSP_ROOT_XML.split("/").join(path9.sep));
  if (!await isFile(xmlAbs)) {
    return {
      mode: "subsystems",
      total: 0,
      returned: 0,
      source: null,
      present_total: 0,
      with_dir_total: 0,
      with_help_total: 0,
      confidence: "unknown",
      note: `\u0424\u0430\u0439\u043B ${BSP_ROOT_XML} \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u0432 \u043A\u043E\u0440\u043D\u0435 ${root.root_id}: \u043A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F \u043D\u0435 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u0442 \u0411\u0421\u041F \u043B\u0438\u0431\u043E \u044D\u0442\u043E \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435.`,
      items: []
    };
  }
  const xml = stripBom(await readFile5(xmlAbs, "utf8"));
  const childBlock = /<ChildObjects>([\s\S]*?)<\/ChildObjects>/.exec(xml);
  const names = [];
  if (childBlock && childBlock[1] !== void 0) {
    const re = /<Subsystem>([^<]+)<\/Subsystem>/g;
    let m;
    while ((m = re.exec(childBlock[1])) !== null) {
      const n = m[1]?.trim();
      if (n) names.push(n);
    }
  }
  const nested = `${BSP_ROOT}/Subsystems`;
  const dirs = await listNestedDirs(root, nested);
  const items = [];
  let presentTotal = 0;
  let withDirTotal = 0;
  let withHelpTotal = 0;
  for (const name of names) {
    const objRel = `${nested}/${name}.xml`;
    const dirRel = `${nested}/${name}`;
    const xmlAbsOne = path9.resolve(root.path, objRel.split("/").join(path9.sep));
    const dirAbs = path9.resolve(root.path, dirRel.split("/").join(path9.sep));
    const hasXml = await isFile(xmlAbsOne);
    const hasDir = dirs.has(name);
    const present = hasXml || hasDir;
    let synonym = null;
    let subCount = 0;
    if (hasXml) {
      const objXml = await readFileSafe(xmlAbsOne);
      if (objXml) {
        synonym = xmlSynonymLite(objXml);
        const cb = /<ChildObjects>([\s\S]*?)<\/ChildObjects>/.exec(objXml);
        if (cb && cb[1] !== void 0) {
          subCount = (cb[1].match(/<Subsystem>/g) ?? []).length;
        }
      }
    }
    const hasHelp = await isFile(path9.join(dirAbs, "Ext", "Help", "ru.html"));
    if (present) presentTotal++;
    if (hasDir) withDirTotal++;
    if (hasHelp) withHelpTotal++;
    items.push({
      name,
      synonym,
      path: hasXml ? objRel : hasDir ? dirRel : null,
      present,
      has_xml: hasXml,
      has_dir: hasDir,
      has_help: hasHelp,
      help_path: hasHelp ? `${dirRel}/Ext/Help/ru.html` : null,
      sub_count: subCount
    });
  }
  let filtered = items;
  if (options2.search) {
    const needle = options2.search.toLowerCase();
    filtered = filtered.filter(
      (i) => i.name.toLowerCase().includes(needle) || (i.synonym ?? "").toLowerCase().includes(needle)
    );
  }
  if (options2.withHelpOnly) filtered = filtered.filter((i) => i.has_help);
  const returned = filtered.length;
  const missing = names.length - presentTotal;
  const parts = [];
  if (missing > 0) {
    parts.push(
      `\u0418\u0437 ${names.length} \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C ChildObjects \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0432 \u0432\u044B\u0433\u0440\u0443\u0437\u043A\u0435: ${missing}.`
    );
  }
  parts.push(
    `\u0421\u043F\u0440\u0430\u0432\u043A\u0430 (Ext/Help/ru.html) \u0435\u0441\u0442\u044C \u0443 ${withHelpTotal} \u0438\u0437 ${presentTotal}; \u043A\u0430\u0442\u0430\u043B\u043E\u0433 Ext/ \u2014 \u0443 ${withDirTotal}. \u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0442 \u0442\u043E\u043B\u044C\u043A\u043E XML-\u0444\u0430\u0439\u043B\u043E\u043C.`
  );
  return {
    mode: "subsystems",
    total: names.length,
    returned,
    source: BSP_ROOT_XML,
    present_total: presentTotal,
    with_dir_total: withDirTotal,
    with_help_total: withHelpTotal,
    confidence: "proven",
    note: parts.join(" "),
    items: filtered
  };
}
async function listNestedDirs(root, nested) {
  const { readdir: readdir5 } = await import("node:fs/promises");
  const dir = path9.resolve(root.path, nested.split("/").join(path9.sep));
  const out = /* @__PURE__ */ new Set();
  try {
    for (const e of await readdir5(dir, { withFileTypes: true })) {
      if (e.isDirectory()) out.add(e.name);
    }
  } catch {
  }
  return out;
}
async function readFileSafe(abs) {
  try {
    return stripBom(await readFile5(abs, "utf8"));
  } catch {
    return null;
  }
}

// src/__tests__/help-bsp.ts
init_cache();
var ROOT = process.argv[2] ?? "D:\\DeepSeek\\ERP";
var failures = 0;
function check(label, actual, expected) {
  const pass = actual === expected;
  if (!pass) failures++;
  console.log(
    `  [${pass ? " OK " : "FAIL"}] ${label}: ${String(actual)}` + (pass ? "" : ` (\u043E\u0436\u0438\u0434\u0430\u043B\u043E\u0441\u044C ${String(expected)})`)
  );
}
var checkTrue = (l, v) => check(l, v, true);
async function help(root, opts) {
  try {
    return await readHelp({ root, ...opts });
  } catch (e) {
    const err = e;
    return { __code: err.code, __message: err.message };
  }
}
async function main() {
  const ws = await Workspace.create(path11.join(ROOT, "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F"), [
    path11.join(ROOT, "\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D"),
    path11.join(ROOT, "\u042D\u0421_\u0412\u041A\u041F"),
    path11.join(ROOT, "EDiN_\u042D\u0414\u041E")
  ]);
  const base = ws.baseRoot;
  if (!base) throw new Error("\u0431\u0430\u0437\u043E\u0432\u044B\u0439 \u043A\u043E\u0440\u0435\u043D\u044C \u043D\u0435 \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D");
  const extKvp = ws.findRoot("\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D");
  const extEs = ws.findRoot("\u042D\u0421_\u0412\u041A\u041F");
  const objectCache = /* @__PURE__ */ new Map();
  console.log("=== T-1: \u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u043E\u0431\u044A\u0435\u043A\u0442\u0430, \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u0438 \u0441\u0441\u044B\u043B\u043A\u0438 ===");
  {
    const r = await help(base, { path: "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433" });
    check("code", r["code"], "OK");
    check("address_kind", r["address_kind"], "object");
    check("title", r["title"], "\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F \u0442\u043E\u0432\u0430\u0440\u043E\u0432 \u0438 \u0443\u0441\u043B\u0443\u0433");
    checkTrue("\u0440\u0430\u0437\u0434\u0435\u043B\u043E\u0432 \u2265 5", (r["sections"] ?? []).length >= 5);
    const links = r["links"] ?? [];
    checkTrue("\u0441\u0441\u044B\u043B\u043E\u043A > 0", links.length > 0);
    checkTrue(
      "\u0435\u0441\u0442\u044C \u0441\u0441\u044B\u043B\u043A\u0430 \u043D\u0430 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442 \u0417\u0430\u043A\u0430\u0437\u041A\u043B\u0438\u0435\u043D\u0442\u0430",
      links.some((l) => l["target"] === "Documents/\u0417\u0430\u043A\u0430\u0437\u041A\u043B\u0438\u0435\u043D\u0442\u0430")
    );
    checkTrue(
      "\u0435\u0441\u0442\u044C \u0441\u0441\u044B\u043B\u043A\u0430 \u043D\u0430 \u0441\u043F\u0440\u0430\u0432\u043E\u0447\u043D\u0438\u043A \u0412\u0438\u0434\u044B\u041D\u043E\u043C\u0435\u043D\u043A\u043B\u0430\u0442\u0443\u0440\u044B",
      links.some((l) => l["target"] === "Catalogs/\u0412\u0438\u0434\u044B\u041D\u043E\u043C\u0435\u043D\u043A\u043B\u0430\u0442\u0443\u0440\u044B")
    );
    checkTrue(
      "\u0441\u0441\u044B\u043B\u043A\u0430 \u0441 \u0444\u043E\u0440\u043C\u043E\u0439 (Document...Form...)",
      links.some(
        (l) => l["target"] === "DataProcessors/\u0418\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F\u041F\u043E\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D\u0438\u044E\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0438\u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u0430/Forms/\u041A\u043E\u043D\u0442\u0435\u0439\u043D\u0435\u0440\u0421\u043F\u0440\u0430\u0432\u043E\u0447\u043D\u043E\u0439\u0418\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0438\u0438\u0423\u0422"
      )
    );
    checkTrue("\u0435\u0441\u0442\u044C \u0432\u043D\u0435\u0448\u043D\u044F\u044F \u0441\u0441\u044B\u043B\u043A\u0430", links.some((l) => l["kind"] === "external"));
    checkTrue("\u0435\u0441\u0442\u044C \u044F\u043A\u043E\u0440\u044C", links.some((l) => l["kind"] === "anchor"));
    checkTrue(
      "\u0432\u0441\u0435 help-\u0441\u0441\u044B\u043B\u043A\u0438 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u044B \u0432 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0435 \u043E\u0431\u044A\u0435\u043A\u0442\u044B",
      links.filter((l) => l["kind"] === "help").every((l) => l["resolved"] === true)
    );
    check("total_chars (\u0444\u0430\u043A\u0442, \u043D\u0435 \u0422\u0417)", r["total_chars"], 7392);
    check("truncated \u043F\u0440\u0438 \u0434\u0435\u0444\u043E\u043B\u0442\u043D\u043E\u043C max_chars", r["truncated"], false);
    check("lang", r["lang"], "ru");
    check("lang_source", r["lang_source"], "help_xml");
    check("confidence", r["confidence"], "proven");
  }
  console.log("");
  console.log("=== T-2: \u0432\u0442\u043E\u0440\u043E\u0439 \u043E\u0431\u044A\u0435\u043A\u0442, \u043E\u0431\u044A\u0451\u043C \u0442\u0435\u043A\u0441\u0442\u0430 ===");
  {
    const r = await help(base, { path: "Documents/\u0410\u0432\u0430\u043D\u0441\u043E\u0432\u044B\u0439\u041E\u0442\u0447\u0435\u0442" });
    check("code", r["code"], "OK");
    check("title", r["title"], "\u0410\u0432\u0430\u043D\u0441\u043E\u0432\u044B\u0439 \u043E\u0442\u0447\u0435\u0442");
    check("total_chars", r["total_chars"], 2402);
    check("returned_chars == total_chars", r["returned_chars"], r["total_chars"]);
  }
  console.log("");
  console.log("=== T-3: \u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u0444\u043E\u0440\u043C\u044B (\u0442\u0440\u0435\u0442\u0438\u0439 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u0430\u0434\u0440\u0435\u0441\u0430\u0446\u0438\u0438) ===");
  {
    const r = await help(base, { path: "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433/Forms/\u0424\u043E\u0440\u043C\u0430\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430" });
    check("code", r["code"], "OK");
    check("address_kind", r["address_kind"], "form");
    checkTrue("\u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u0444\u043E\u0440\u043C\u044B \u043E\u0431\u044A\u0451\u043C\u043D\u0435\u0435 \u043E\u0431\u044A\u0435\u043A\u0442\u0430", r["total_chars"] > 7392);
    check("total_chars \u0444\u043E\u0440\u043C\u044B", r["total_chars"], 33603);
    check("truncated (33 603 > 20 000)", r["truncated"], true);
    checkTrue("returned \u2264 20 000", r["returned_chars"] <= 2e4);
  }
  console.log("");
  console.log("=== T-3b: \u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B ===");
  {
    const r = await help(base, {
      path: "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B/Subsystems/\u041F\u0435\u0447\u0430\u0442\u044C"
    });
    check("code", r["code"], "OK");
    check("address_kind", r["address_kind"], "subsystem");
    check("total_chars", r["total_chars"], 1301);
  }
  console.log("");
  console.log("=== T-4: \u043E\u0431\u044A\u0435\u043A\u0442 \u0431\u0435\u0437 \u0441\u043F\u0440\u0430\u0432\u043A\u0438 \u2192 HAS_NO_HELP, \u041D\u0415 \u043E\u0448\u0438\u0431\u043A\u0430 ===");
  {
    const r = await help(base, { path: "Documents/\u0410\u0432\u0430\u043D\u0441\u043E\u0432\u044B\u0439\u041F\u043B\u0430\u0442\u0435\u0436\u0418\u043D\u043E\u0441\u0442\u0440\u0430\u043D\u0446\u0430\u041F\u043E\u041D\u0414\u0424\u041B" });
    check("code", r["code"], "HAS_NO_HELP");
    checkTrue("\u043D\u0435\u0442 \u0438\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F", r["__code"] === void 0);
    check("confidence", r["confidence"], "proven");
    checkTrue("\u0435\u0441\u0442\u044C \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0435", typeof r["message"] === "string");
    check("content", r["content"], null);
  }
  console.log("");
  console.log("=== T-4b: \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u0431\u0435\u0437 \u0441\u043F\u0440\u0430\u0432\u043A\u0438 ===");
  {
    const r = await help(base, {
      path: "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B/Subsystems/\u0410\u0434\u0440\u0435\u0441\u043D\u044B\u0439\u041A\u043B\u0430\u0441\u0441\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440"
    });
    check("code", r["code"], "HAS_NO_HELP");
    checkTrue("\u043D\u0435\u0442 \u0438\u0441\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F", r["__code"] === void 0);
    check("address_kind", r["address_kind"], "subsystem");
  }
  console.log("");
  console.log("=== T-5/T-6: \u0447\u0442\u0435\u043D\u0438\u0435 \u0440\u0430\u0437\u0434\u0435\u043B\u0430 ===");
  {
    const ok = await help(base, {
      path: "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433",
      section: "\u041C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B \u043D\u0430 \u0418\u0422\u0421"
    });
    check("code (\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 \u0440\u0430\u0437\u0434\u0435\u043B)", ok["code"], "OK");
    check("section", ok["section"], "\u041C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B \u043D\u0430 \u0418\u0422\u0421");
    checkTrue("\u043A\u043E\u043D\u0442\u0435\u043D\u0442 \u0440\u0430\u0437\u0434\u0435\u043B\u0430 \u043C\u0435\u043D\u044C\u0448\u0435 \u043F\u043E\u043B\u043D\u043E\u0433\u043E", ok["total_chars"] < 7392);
    checkTrue(
      "\u043A\u043E\u043D\u0442\u0435\u043D\u0442 \u043D\u0435 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u0442 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043E\u043A \u0434\u0440\u0443\u0433\u0438\u0445 \u0440\u0430\u0437\u0434\u0435\u043B\u043E\u0432",
      !String(ok["content"]).includes("\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435 \u043E\u0442\u0433\u0440\u0443\u0437\u043A\u0438")
    );
    const bad = await help(base, {
      path: "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433",
      section: "\u041D\u0435\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 \u0440\u0430\u0437\u0434\u0435\u043B"
    });
    check("code (\u043D\u0435\u0442 \u0440\u0430\u0437\u0434\u0435\u043B\u0430)", bad["code"], "SECTION_NOT_FOUND");
    checkTrue("\u0441\u043F\u0438\u0441\u043E\u043A \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u043E\u0432 \u043D\u0435\u043F\u0443\u0441\u0442", (bad["sections"] ?? []).length > 0);
    checkTrue(
      "\u0432 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0438 \u043F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u0435\u043D\u044B \u0440\u0435\u0430\u043B\u044C\u043D\u044B\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438",
      String(bad["message"]).includes("\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435 \u043E\u0442\u0433\u0440\u0443\u0437\u043A\u0438")
    );
  }
  console.log("");
  console.log("=== T-7: \u043A\u0440\u0430\u0442\u043A\u0430\u044F \u0444\u043E\u0440\u043C\u0430 \u0430\u0434\u0440\u0435\u0441\u0430 ===");
  {
    const unique = await help(base, { path: "\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433" });
    check("\u0443\u043D\u0438\u043A\u0430\u043B\u044C\u043D\u043E\u0435 \u0438\u043C\u044F \u2192 code", unique["code"], "OK");
    check("\u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D\u043D\u044B\u0439 \u043F\u0443\u0442\u044C", unique["path"], "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433");
    const amb = await help(base, { path: "\u041F\u0435\u0447\u0430\u0442\u044C" });
    checkTrue(
      "\u043D\u0435\u043E\u0434\u043D\u043E\u0437\u043D\u0430\u0447\u043D\u043E\u0435 \u0438\u043C\u044F \u2192 AMBIGUOUS (\u043D\u0435 \u0432\u044B\u0431\u043E\u0440 \u043D\u0430\u0443\u0433\u0430\u0434)",
      amb["__code"] === "AMBIGUOUS" || amb["code"] === "AMBIGUOUS"
    );
  }
  console.log("");
  console.log("=== T-8: \u043D\u0435\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 \u0430\u0434\u0440\u0435\u0441 \u2192 OBJECT_NOT_FOUND ===");
  {
    const r1 = await help(base, { path: "Subsystems/\u041D\u0435\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0430\u044F" });
    check("\u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430", r1["__code"], "OBJECT_NOT_FOUND");
    const r2 = await help(base, { path: "Documents/\u041D\u0435\u0442\u0422\u0430\u043A\u043E\u0433\u043E\u041E\u0431\u044A\u0435\u043A\u0442\u0430" });
    check("\u043E\u0431\u044A\u0435\u043A\u0442", r2["__code"], "OBJECT_NOT_FOUND");
  }
  console.log("");
  console.log("=== T-9: format=html ===");
  {
    const r = await help(base, { path: "Documents/\u0410\u0432\u0430\u043D\u0441\u043E\u0432\u044B\u0439\u041E\u0442\u0447\u0435\u0442", format: "html" });
    check("code", r["code"], "OK");
    check("encoding", r["encoding"], "utf-8");
    const html = String(r["content"]);
    checkTrue("\u044D\u0442\u043E \u0441\u044B\u0440\u043E\u0439 HTML", html.startsWith("<!DOCTYPE html"));
    checkTrue("\u0435\u0441\u0442\u044C <html>", html.includes("<html>"));
    check("total_chars = \u0434\u043B\u0438\u043D\u0430 html", r["total_chars"], html.length);
    check("truncated", r["truncated"], false);
  }
  console.log("");
  console.log("=== T-10: \u043E\u0431\u0440\u0435\u0437\u043A\u0430 \u043F\u043E max_chars \u0431\u0435\u0437 \u0440\u0430\u0437\u0440\u044B\u0432\u0430 \u0441\u043B\u043E\u0432\u0430 ===");
  {
    const r = await help(base, { path: "Documents/\u0410\u0432\u0430\u043D\u0441\u043E\u0432\u044B\u0439\u041E\u0442\u0447\u0435\u0442", maxChars: 1e3 });
    check("truncated", r["truncated"], true);
    checkTrue("returned_chars \u2264 1000", r["returned_chars"] <= 1e3);
    const text = String(r["content"]);
    checkTrue("\u043D\u0435\u0442 \u043E\u0431\u0440\u044B\u0432\u0430 \u043D\u0430 \u043F\u0440\u043E\u0431\u0435\u043B\u0435 \u0432 \u043A\u043E\u043D\u0446\u0435", !/\s$/.test(text));
    checkTrue("\u043D\u0435\u0442 \u043E\u0431\u043E\u0440\u0432\u0430\u043D\u043D\u043E\u0433\u043E \u0432\u044B\u0434\u0435\u043B\u0435\u043D\u0438\u044F **", !/\*$/.test(text));
    check("total_chars \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u043F\u043E\u043B\u043D\u044B\u043C", r["total_chars"], 2402);
    const t = truncateAtWord("\u043E\u0434\u0438\u043D \u0434\u0432\u0430 \u0442\u0440\u0438 \u0447\u0435\u0442\u044B\u0440\u0435 \u043F\u044F\u0442\u044C", 12);
    check("truncateAtWord \u043F\u043E \u0433\u0440\u0430\u043D\u0438\u0446\u0435 \u0441\u043B\u043E\u0432\u0430", t.text, "\u043E\u0434\u0438\u043D \u0434\u0432\u0430 \u0442\u0440\u0438");
    check("truncateAtWord truncated", t.truncated, true);
  }
  console.log("");
  console.log("=== T-11: \u0440\u0430\u0437\u0431\u043E\u0440 \u0441\u0441\u044B\u043B\u043E\u043A \u0441\u043F\u0440\u0430\u0432\u043A\u0438 ===");
  {
    const a = parseHelpLink("Document.\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433/Help");
    check("\u0441\u0441\u044B\u043B\u043A\u0430 \u043E\u0431\u044A\u0435\u043A\u0442\u0430 kind", a.kind, "help");
    check("\u0441\u0441\u044B\u043B\u043A\u0430 \u043E\u0431\u044A\u0435\u043A\u0442\u0430 target", a.target, "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433");
    const f = parseHelpLink("Document.\u0412\u043E\u0437\u0432\u0440\u0430\u0442\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u041E\u0442\u041A\u043B\u0438\u0435\u043D\u0442\u0430.Form.\u0424\u043E\u0440\u043C\u0430\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430/Help");
    check("\u0441\u0441\u044B\u043B\u043A\u0430 \u0444\u043E\u0440\u043C\u044B target", f.target, "Documents/\u0412\u043E\u0437\u0432\u0440\u0430\u0442\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u041E\u0442\u041A\u043B\u0438\u0435\u043D\u0442\u0430/Forms/\u0424\u043E\u0440\u043C\u0430\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430");
    check("\u044F\u043A\u043E\u0440\u044C", parseHelpLink("#70a6370b13ca43ba").kind, "anchor");
    check("\u0432\u043D\u0435\u0448\u043D\u044F\u044F", parseHelpLink("https://its.1c.eu/by/db/erpbel25").kind, "external");
    check("v8help", parseHelpLink("v8help://service_book/service_style").kind, "other");
  }
  console.log("");
  console.log("=== T-12: extension_own (\u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u043C\u043E\u0434\u0443\u043B\u044C \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F) ===");
  if (extKvp) {
    const r = await classifyBsp({
      root: extKvp,
      path: "CommonModules/\u042E\u0418_\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F/Ext/Module.bsl",
      objectCache
    });
    check("verdict", r.verdict, "extension_own");
    check("confidence", r.confidence, "proven");
    const markers = r.bsp.markers_found;
    checkTrue("\u043C\u0430\u0440\u043A\u0435\u0440\u044B \u0411\u0421\u041F \u0432 \u043C\u043E\u0434\u0443\u043B\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0435\u0441\u0442\u044C", markers.length > 0);
    check("is_bsp_module", r.bsp.is_bsp_module, false);
    check("is_bsp_integration_point", r.bsp.is_bsp_integration_point, false);
    checkTrue("\u0435\u0441\u0442\u044C evidence", r.evidence.length > 0);
    check("\u043F\u0440\u0430\u0432\u0438\u043B\u043E 2 (\u043F\u0440\u0435\u0444\u0438\u043A\u0441 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F) \u0432\u0430\u0436\u043D\u0435\u0435 \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432", r.evidence[0]?.rule, 2);
  } else {
    console.log("  \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435 \u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D \u043D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u2014 \u043F\u0440\u043E\u043F\u0443\u0441\u043A");
  }
  console.log("");
  console.log("=== T-12b: extension_own \u0432 \u042D\u0421_\u0412\u041A\u041F (\u0412\u041A\u041F_-\u043F\u0440\u0435\u0444\u0438\u043A\u0441) ===");
  if (extEs) {
    const r = await classifyBsp({
      root: extEs,
      path: "CommonModules/\u0412\u041A\u041F_\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F\u0421\u0435\u0440\u0432\u0435\u0440/Ext/Module.bsl",
      objectCache
    });
    check("verdict", r.verdict, "extension_own");
    check("confidence", r.confidence, "proven");
    check("\u043F\u0440\u0430\u0432\u0438\u043B\u043E 2", r.evidence[0]?.rule, 2);
  } else {
    console.log("  \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435 \u042D\u0421_\u0412\u041A\u041F \u043D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u2014 \u043F\u0440\u043E\u043F\u0443\u0441\u043A");
  }
  console.log("");
  console.log("=== T-13/T-14: mode=subsystems ===");
  {
    const all = await listBspSubsystems(base, {});
    check("total (ChildObjects)", all.total, 69);
    check("confidence", all.confidence, "proven");
    check("present_total (\u0435\u0441\u0442\u044C XML \u0438\u043B\u0438 \u043A\u0430\u0442\u0430\u043B\u043E\u0433)", all.present_total, 69);
    check("with_dir_total", all.with_dir_total, 30);
    check("with_help_total (\u0444\u0430\u043A\u0442, \u043D\u0435 \u0422\u0417)", all.with_help_total, 24);
    const wh = await listBspSubsystems(base, { withHelpOnly: true });
    check("with_help_only: returned", wh.returned, 24);
    check("with_help_only: items", wh.items.length, 24);
    check("with_help_only: total \u043D\u0435 \u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F", wh.total, 69);
    checkTrue("\u0443 \u0432\u0441\u0435\u0445 \u043E\u0442\u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 has_help", wh.items.every((i) => i.has_help));
    const found = await listBspSubsystems(base, { search: "\u0432\u0430\u043B\u044E\u0442" });
    checkTrue("\u043F\u043E\u0438\u0441\u043A \u043F\u043E \u043F\u043E\u0434\u0441\u0442\u0440\u043E\u043A\u0435 \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442", found.returned >= 1);
    checkTrue(
      "\u043F\u043E\u0438\u0441\u043A \u043D\u0430\u0448\u0451\u043B \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0443 \u0412\u0430\u043B\u044E\u0442\u044B",
      found.items.some((i) => i.name === "\u0412\u0430\u043B\u044E\u0442\u044B")
    );
    check("\u0443 \u0432\u0441\u0435\u0445 \u0435\u0441\u0442\u044C has_xml", all.items.filter((i) => i.has_xml).length, 69);
  }
  console.log("");
  console.log("=== T-15: \u0432\u0435\u0440\u0441\u0438\u044F \u0411\u0421\u041F \u0441\u0442\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430 ===");
  {
    const r = await classifyBsp({
      root: base,
      path: "CommonModules/\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F/Ext/Module.bsl",
      objectCache
    });
    check("bsp_version = null", r.bsp_version, null);
    check("bsp_version_source", r.bsp_version_source, "unavailable");
    checkTrue("\u0435\u0441\u0442\u044C \u043F\u043E\u044F\u0441\u043D\u0435\u043D\u0438\u0435", typeof r.bsp_version_note === "string");
  }
  console.log("");
  console.log("=== T-16: \u043C\u043E\u0434\u0443\u043B\u044C \u0431\u0435\u0437 \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 \u2192 typical_or_unknown, \u041D\u0415 typical ===");
  {
    const r = await classifyBsp({
      root: base,
      path: "DataProcessors/\u0422\u0440\u0430\u043D\u0441\u043F\u043E\u0440\u0442\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439\u041E\u0431\u043C\u0435\u043D\u0430ESB1C/Ext/ObjectModule.bsl",
      objectCache
    });
    check("verdict", r.verdict, "typical_or_unknown");
    check("confidence", r.confidence, "unknown");
    checkTrue("\u0432\u0435\u0440\u0434\u0438\u043A\u0442 \u043D\u0435 \u0440\u0430\u0432\u0435\u043D extension_override", r.verdict !== "extension_override");
  }
  console.log("");
  console.log("=== T-17: \u043C\u043E\u0434\u0443\u043B\u044C \u0411\u0421\u041F \u0441 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u043E\u043C ===");
  {
    const r = await classifyBsp({
      root: base,
      path: "CommonModules/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B\u0421\u0435\u0440\u0432\u0435\u0440/Ext/Module.bsl",
      objectCache
    });
    checkTrue(
      "verdict = bsp_module \u0438\u043B\u0438 bsp_integration",
      r.verdict === "bsp_module" || r.verdict === "bsp_integration"
    );
    check("confidence", r.confidence, "proven");
    const markers = r.bsp.markers_found;
    checkTrue("\u043C\u0430\u0440\u043A\u0435\u0440\u044B \u0411\u0421\u041F \u043D\u0430\u0439\u0434\u0435\u043D\u044B", markers.length > 0);
    checkTrue(
      "\u0435\u0441\u0442\u044C \u043C\u0430\u0440\u043A\u0435\u0440 \u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F",
      markers.some((m) => m.marker === "\u0418\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044F\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0411\u0421\u041F.")
    );
    checkTrue("rule \u0443\u043A\u0430\u0437\u0430\u043D", r.evidence.length > 0 && typeof r.evidence[0]?.rule === "number");
    checkTrue(
      "\u0435\u0441\u0442\u044C \u0442\u0435\u043A\u0441\u0442\u043E\u0432\u043E\u0435 \u043E\u0431\u043E\u0441\u043D\u043E\u0432\u0430\u043D\u0438\u0435",
      typeof r.evidence[0]?.detail === "string" && (r.evidence[0]?.detail ?? "").length > 0
    );
    checkTrue("is_bsp_integration_point", r.bsp.is_bsp_integration_point);
  }
  console.log("");
  console.log("=== T-18: \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u0411\u0421\u041F ===");
  {
    const r = await classifyBsp({
      root: base,
      path: "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B",
      objectCache
    });
    check("verdict", r.verdict, "bsp_subsystem");
    check("confidence", r.confidence, "proven");
    const inner = await classifyBsp({
      root: base,
      path: "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B/Subsystems/\u041F\u0435\u0447\u0430\u0442\u044C",
      objectCache
    });
    check("\u0432\u043B\u043E\u0436\u0435\u043D\u043D\u0430\u044F \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430 verdict", inner.verdict, "bsp_subsystem");
  }
  console.log("");
  console.log("=== T-19: \u0440\u0435\u0441\u0443\u0440\u0441 \u043F\u0440\u0435\u0444\u0438\u043A\u0441\u043E\u0432 \u0411\u0421\u041F \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D ===");
  {
    checkTrue("\u043F\u0440\u0435\u0444\u0438\u043A\u0441\u043E\u0432 > 50", BSP_PREFIXES.length > 50);
    check("\u043F\u0440\u0435\u0444\u0438\u043A\u0441\u043E\u0432 (\u0444\u0430\u043A\u0442)", BSP_PREFIXES.length, 60);
    checkTrue("\u0435\u0441\u0442\u044C \u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F", BSP_PREFIXES.includes("\u041E\u0431\u0449\u0435\u0433\u043E\u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F"));
    checkTrue("\u0435\u0441\u0442\u044C \u041F\u0435\u0447\u0430\u0442\u044C", BSP_PREFIXES.includes("\u041F\u0435\u0447\u0430\u0442\u044C"));
  }
  console.log("");
  console.log("=== \u0420\u0415\u0413\u0420\u0415\u0421\u0421\u0418\u042F \xA76.3: \u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u043D\u0435 \u043F\u0440\u043E\u0441\u043E\u0447\u0438\u043B\u0430\u0441\u044C \u0432 \u0438\u043D\u0434\u0435\u043A\u0441\u044B ===");
  {
    const idx = await helpIndexOf(base);
    check("\u0432 \u0438\u043D\u0434\u0435\u043A\u0441\u0435 \u0441\u043F\u0440\u0430\u0432\u043A\u0438 \u0440\u043E\u0432\u043D\u043E 3 653 \u0437\u0430\u043F\u0438\u0441\u0438", idx.total, 3653);
    check("\u0432\u0441\u0435 \u0441 \u044F\u0437\u044B\u043A\u043E\u043C ru", idx.with_help, 3653);
    const { xmlFilesOf: xmlFilesOf2 } = await Promise.resolve().then(() => (init_cache(), cache_exports));
    const xmls = await xmlFilesOf2(base);
    const htmlInXml = xmls.filter((f) => f.toLowerCase().endsWith(".html"));
    check("html \u0432 xmlFiles", htmlInXml.length, 0);
    checkTrue("xmlFiles > 19 000", xmls.length > 19e3);
    const { bslFilesOf: bslFilesOf2 } = await Promise.resolve().then(() => (init_cache(), cache_exports));
    const bsls = await bslFilesOf2(base);
    check(
      "html \u0432 bslFiles",
      bsls.filter((f) => f.toLowerCase().endsWith(".html")).length,
      0
    );
  }
  console.log("");
  console.log("=== \u0420\u0415\u0413\u0420\u0415\u0421\u0421\u0418\u042F \xA76.3: read_metadata_object \u0434\u043B\u044F \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430 ===");
  {
    const { resolveObject: resolveObject2 } = await Promise.resolve().then(() => (init_findObject(), findObject_exports));
    const { loadObject: loadObject2 } = await Promise.resolve().then(() => (init_metadata(), metadata_exports));
    const res = await resolveObject2(base, "Documents/\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433.xml");
    check("\u043E\u0431\u044A\u0435\u043A\u0442 \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D", res.candidates.length, 1);
    const obj = await loadObject2(
      base,
      "Documents",
      res.candidates[0]?.file_path ?? "",
      objectCache
    );
    checkTrue("\u043E\u0431\u044A\u0435\u043A\u0442 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D", obj !== null);
    check("\u0440\u0435\u043A\u0432\u0438\u0437\u0438\u0442\u043E\u0432", obj?.attributes.length, 223);
    check("\u0442\u0430\u0431\u043B\u0438\u0447\u043D\u044B\u0445 \u0447\u0430\u0441\u0442\u0435\u0439", obj?.tabular_sections.length, 10);
    check("\u0444\u043E\u0440\u043C", obj?.forms.length, 6);
    check("\u0434\u0432\u0438\u0436\u0435\u043D\u0438\u0439", obj?.register_records.length, 55);
  }
  console.log("");
  console.log("=== \u0420\u0415\u0413\u0420\u0415\u0421\u0421\u0418\u042F \xA75.4: \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u044B\u0435 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B \u0432 read_metadata_object ===");
  {
    const { resolveObject: resolveObject2 } = await Promise.resolve().then(() => (init_findObject(), findObject_exports));
    const deep = await resolveObject2(base, "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B/Subsystems/\u041F\u0435\u0447\u0430\u0442\u044C");
    check("\u0432\u043B\u043E\u0436\u0435\u043D\u043D\u0430\u044F \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0430", deep.candidates.length, 1);
    check(
      "\u043F\u0443\u0442\u044C \u0444\u0430\u0439\u043B\u0430 \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0439 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B",
      deep.candidates[0]?.file_path,
      "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B/Subsystems/\u041F\u0435\u0447\u0430\u0442\u044C.xml"
    );
    const top = await resolveObject2(base, "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B");
    check("\u043A\u043E\u043D\u0442\u0435\u0439\u043D\u0435\u0440 \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D", top.candidates.length, 1);
    check(
      "\u043F\u0443\u0442\u044C \u0444\u0430\u0439\u043B\u0430 \u043A\u043E\u043D\u0442\u0435\u0439\u043D\u0435\u0440\u0430",
      top.candidates[0]?.file_path,
      "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B.xml"
    );
    const missing = await resolveObject2(base, "Subsystems/\u041D\u0435\u0442\u0422\u0430\u043A\u043E\u0439");
    check("\u043D\u0435\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0430\u044F \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430", missing.candidates.length, 0);
    const { loadObject: loadObject2 } = await Promise.resolve().then(() => (init_metadata(), metadata_exports));
    const obj = await loadObject2(
      base,
      "Subsystems",
      "Subsystems/\u0421\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0435\u041F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B/Subsystems/\u041F\u0435\u0447\u0430\u0442\u044C.xml",
      objectCache
    );
    checkTrue("\u0432\u043B\u043E\u0436\u0435\u043D\u043D\u0430\u044F \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D\u0430", obj !== null);
    check("\u0441\u0438\u043D\u043E\u043D\u0438\u043C \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u043E\u0439 \u043F\u043E\u0434\u0441\u0438\u0441\u0442\u0435\u043C\u044B", obj?.synonym, "\u041F\u0435\u0447\u0430\u0442\u044C");
  }
  console.log("");
  console.log("=== \u0420\u0415\u0413\u0420\u0415\u0421\u0421\u0418\u042F \xA76.3: list_procedures \u0438 52 \u043F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u044F ===");
  {
    const { listProcedures: listProcedures2 } = await Promise.resolve().then(() => (init_modules(), modules_exports));
    const abs = path11.join(
      base.path,
      "Documents",
      "\u0420\u0435\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F\u0422\u043E\u0432\u0430\u0440\u043E\u0432\u0423\u0441\u043B\u0443\u0433",
      "Forms",
      "\u0424\u043E\u0440\u043C\u0430\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430",
      "Ext",
      "Form",
      "Module.bsl"
    );
    const procs = await listProcedures2(abs);
    check("\u043F\u0440\u043E\u0446\u0435\u0434\u0443\u0440 \u0432 \u043C\u043E\u0434\u0443\u043B\u0435 \u0444\u043E\u0440\u043C\u044B", procs.length, 448);
    const { scanExtension: scanExtension2 } = await Promise.resolve().then(() => (init_overrides(), overrides_exports));
    const declCache = /* @__PURE__ */ new Map();
    let total = 0;
    const perExt = {};
    for (const ext of ws.extensionRoots) {
      const res = await scanExtension2(ext, base, { cache: declCache });
      perExt[ext.root_id] = res.records.length;
      total += res.records.length;
      check(`${ext.root_id}: \u0432\u0441\u0435 \u0442\u043E\u0447\u043A\u0438 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u044B`, res.resolved, res.records.length);
    }
    check("\u0442\u043E\u0447\u0435\u043A \u0432\u0441\u0435\u0433\u043E", total, 52);
    check("\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D", perExt["\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D"], 15);
    check("\u042D\u0421_\u0412\u041A\u041F", perExt["\u042D\u0421_\u0412\u041A\u041F"], 37);
    check("EDiN_\u042D\u0414\u041E", perExt["EDiN_\u042D\u0414\u041E"], 0);
  }
  console.log("");
  console.log("=== R-6: \u0434\u043B\u0438\u043D\u043D\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430 \u043D\u0435 \u043B\u043E\u043C\u0430\u0435\u0442 \u043A\u043E\u043D\u0432\u0435\u0440\u0442\u0435\u0440 ===");
  {
    const { readFile: readFile6 } = await import("node:fs/promises");
    const { xmlFilesOf: xmlFilesOf2 } = await Promise.resolve().then(() => (init_cache(), cache_exports));
    const htmls = await Promise.resolve().then(() => (init_fsUtils(), fsUtils_exports)).then(
      (m) => m.collectFiles(base.path, ".html")
    );
    let longest = 0;
    let longestFile = "";
    for (const rel of htmls.slice(0, 300)) {
      const text = await readFile6(path11.join(base.path, rel.split("/").join(path11.sep)), "utf8");
      for (const line of text.split("\n")) {
        if (line.length > longest) {
          longest = line.length;
          longestFile = rel;
        }
      }
    }
    console.log(`  \u0441\u0430\u043C\u0430\u044F \u0434\u043B\u0438\u043D\u043D\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430 \u0432 \u0432\u044B\u0431\u043E\u0440\u043A\u0435 300 \u0444\u0430\u0439\u043B\u043E\u0432: ${longest} \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432`);
    console.log(`    ${longestFile}`);
    checkTrue("\u043A\u043E\u043D\u0432\u0435\u0440\u0442\u0435\u0440 \u0441\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F", longest > 0);
    const t0 = Date.now();
    const raw = await readFile6(
      path11.join(base.path, longestFile.split("/").join(path11.sep)),
      "utf8"
    );
    const out = htmlToText(raw);
    const ms = Date.now() - t0;
    checkTrue("\u043A\u043E\u043D\u0432\u0435\u0440\u0441\u0438\u044F \u0432\u0435\u0440\u043D\u0443\u043B\u0430 \u0442\u0435\u043A\u0441\u0442", out.text.length > 0);
    checkTrue(`\u043A\u043E\u043D\u0432\u0435\u0440\u0441\u0438\u044F \u0434\u043B\u0438\u043D\u043D\u043E\u0439 \u0441\u0442\u0440\u043E\u043A\u0438 \u0431\u044B\u0441\u0442\u0440\u0430\u044F (${ms} \u043C\u0441 < 500)`, ms < 500);
    checkTrue("\u043D\u0435\u0442 \u0431\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u043E\u0433\u043E \u0431\u044D\u043A\u0442\u0440\u0435\u043A\u0438\u043D\u0433\u0430", out.text.length < raw.length * 3);
    void xmlFilesOf2;
  }
  console.log("");
  console.log(failures === 0 ? "*** \u0412\u0421\u0415 \u041F\u0420\u041E\u0412\u0415\u0420\u041A\u0418 \u041F\u0420\u041E\u0419\u0414\u0415\u041D\u042B ***" : `*** \u041E\u0428\u0418\u0411\u041E\u041A: ${failures} ***`);
  return failures === 0 ? 0 : 1;
}
main().then((c) => process.exit(c)).catch((e) => {
  console.error("\u041D\u0435\u043F\u0440\u0435\u0434\u0432\u0438\u0434\u0435\u043D\u043D\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430:", e);
  process.exit(1);
});
