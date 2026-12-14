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
var COMPATIBILITY_NOTES, OVERRIDE_ANNOTATIONS, McpError;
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

// src/core/persist.ts
import * as fs from "node:fs";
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
var PACKAGE_NAME, options;
var init_persist = __esm({
  "src/core/persist.ts"() {
    "use strict";
    PACKAGE_NAME = "mcp-1c-xml";
    options = {
      disabled: false,
      rebuild: false,
      dir: defaultCacheDir()
    };
  }
});

// src/__tests__/metadata.test.ts
import * as path5 from "node:path";

// src/core/workspace.ts
init_types();
init_fsUtils();
import { readFile as readFile2, stat as stat2, readdir as readdir2 } from "node:fs/promises";
import * as path4 from "node:path";

// src/core/cache.ts
init_fsUtils();

// src/core/overrides.ts
init_types();
init_fsUtils();
var ANNOTATION_RE = new RegExp(
  `^\\s*&(${OVERRIDE_ANNOTATIONS.join("|")})\\s*\\(\\s*"([^"]*)"\\s*\\)`
);

// src/core/metadata.ts
import { readFile } from "node:fs/promises";
import * as path2 from "node:path";
init_fsUtils();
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
  const name = xmlTag(rootProps, "Name") ?? path2.basename(relPath, ".xml");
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
async function loadObject(root, kind, relPath, cache) {
  const key = `${root.root_id}\0${relPath}`;
  const cached = cache.get(key);
  if (cached) return cached;
  let xml;
  try {
    xml = await readFile(path2.join(root.path, relPath.split("/").join(path2.sep)), "utf8");
  } catch {
    return null;
  }
  const obj = parseMetadataObject(xml, kind, relPath, root.root_id, root.role);
  cache.set(key, obj);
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

// src/core/cache.ts
init_persist();

// src/core/fingerprint.ts
init_persist();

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
  const dir = path4.join(root, "Ext", "ParentConfigurations");
  try {
    const entries = await readdir2(dir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isFile()) continue;
      try {
        const s = await stat2(path4.join(dir, e.name));
        parents.push({ file: e.name, size_bytes: s.size });
      } catch {
      }
    }
    parents.sort((a, b) => b.size_bytes - a.size_bytes);
  } catch {
  }
  const binPath = path4.join(root, "Ext", "ParentConfigurations.bin");
  const hasBin = await isFile(binPath);
  return { onSupport: parents.length > 0 || hasBin, parents };
}
var SUPPORT_NOTE = "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F \u043D\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0435. \u0421\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438 \u0432 XML \u043D\u0435 \u043E\u0442\u0440\u0430\u0436\u0430\u0435\u0442\u0441\u044F. \u0414\u043E\u0440\u0430\u0431\u043E\u0442\u043A\u0438 \u0438\u0449\u0438\u0442\u0435 \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F\u0445.";
async function loadRoot(rootPath) {
  const abs = path4.resolve(rootPath);
  if (!await stat2(abs).catch(() => null)) {
    throw new McpError("CONFIG_NOT_FOUND", `\u041F\u0443\u0442\u044C \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442: ${abs}`);
  }
  const configPath = path4.join(abs, "Configuration.xml");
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
  const name = xmlTag(xml, "Name") ?? path4.basename(abs);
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

// src/core/modules.ts
init_fsUtils();
init_types();
var DECLARATION_RE = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)/i;
var HEADER_ONLY_RE = /^\s*(Процедура|Функция)\s+([A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*)\s*$/i;
var DIRECTIVE_RE = /^\s*&(НаКлиенте|НаСервере|НаСервереБезКонтекста|НаКлиентеНаСервереБезКонтекста|НаКлиентеНаСервере)\s*$/i;
var ANNOTATION_RE2 = new RegExp(
  `^\\s*&(${OVERRIDE_ANNOTATIONS.join("|")})\\s*\\(\\s*"([^"]*)"\\s*\\)`
);
var END_RE = /^\s*(КонецПроцедуры|КонецФункции)(?![A-Za-zА-Яа-яЁё0-9_])/i;
var PREPROC_RE = /^\s*#(Область|КонецОбласти|Если|КонецЕсли|Иначе|Вставка|КонецВставки|Удаление|КонецУдаления)/i;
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
    const decl = DECLARATION_RE.exec(line);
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

// src/__tests__/metadata.test.ts
init_fsUtils();
var ROOT = process.argv[2] ?? "D:\\DeepSeek\\MCP";
var failures = 0;
function check(label, actual, expected) {
  const pass = actual === expected;
  if (!pass) failures++;
  console.log(
    `  [${pass ? " OK " : "FAIL"}] ${label}: ${String(actual)}` + (pass ? "" : ` (\u043E\u0436\u0438\u0434\u0430\u043B\u043E\u0441\u044C ${String(expected)})`)
  );
}
async function main() {
  const ws = await Workspace.create(path5.join(ROOT, "\u041A\u043E\u043D\u0444\u0438\u0433\u0443\u0440\u0430\u0446\u0438\u044F"), [
    path5.join(ROOT, "\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D")
  ]);
  const base = ws.baseRoot;
  const ext = ws.findRoot("\u0412\u041A\u041F_\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0410\u0441\u0442\u0440\u043E\u043D");
  if (!base || !ext) throw new Error("\u043A\u043E\u0440\u043D\u0438 \u043D\u0435 \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u044B");
  console.log("=== \u041F\u0435\u0440\u0435\u0447\u0438\u0441\u043B\u0435\u043D\u0438\u0435 \u043E\u0431\u044A\u0435\u043A\u0442\u043E\u0432 \u0431\u0430\u0437\u044B ===");
  const files = await listObjectFiles(base);
  console.log(`  XML-\u043E\u0431\u044A\u0435\u043A\u0442\u043E\u0432 \u043D\u0430\u0439\u0434\u0435\u043D\u043E: ${files.length}`);
  const byKind = /* @__PURE__ */ new Map();
  for (const f of files) byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
  console.log(`  \u0432\u0438\u0434\u043E\u0432: ${byKind.size}`);
  check("Documents", byKind.get("Documents"), 613);
  check("CommonModules", byKind.get("CommonModules"), 3704);
  check("Catalogs", byKind.get("Catalogs"), 911);
  console.log("");
  console.log("=== \u0420\u0430\u0437\u0431\u043E\u0440 \u043E\u0431\u044A\u0435\u043A\u0442\u0430: Catalog.\u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B (\u0431\u0430\u0437\u0430) ===");
  const cache = /* @__PURE__ */ new Map();
  const kontr = files.find((f) => f.kind === "Catalogs" && f.name === "\u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B");
  if (!kontr) throw new Error("\u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D");
  const obj = await loadObject(base, kontr.kind, kontr.relPath, cache);
  if (!obj) throw new Error("\u043E\u0431\u044A\u0435\u043A\u0442 \u043D\u0435 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D");
  console.log(`  \u0438\u043C\u044F: ${obj.name}, \u0441\u0438\u043D\u043E\u043D\u0438\u043C: ${obj.synonym}`);
  console.log(`  \u0440\u0435\u043A\u0432\u0438\u0437\u0438\u0442\u043E\u0432: ${obj.attributes.length}`);
  console.log(`  \u0442\u0430\u0431\u043B\u0438\u0447\u043D\u044B\u0445 \u0447\u0430\u0441\u0442\u0435\u0439: ${obj.tabular_sections.length}`);
  console.log(`  \u0444\u043E\u0440\u043C: ${obj.forms.length}, \u043A\u043E\u043C\u0430\u043D\u0434: ${obj.commands.length}`);
  const fullName = obj.attributes.find((a) => a.name === "\u041D\u0430\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D\u0438\u0435\u041F\u043E\u043B\u043D\u043E\u0435");
  console.log(`  \u0442\u0438\u043F \u041D\u0430\u0438\u043C\u0435\u043D\u043E\u0432\u0430\u043D\u0438\u0435\u041F\u043E\u043B\u043D\u043E\u0435: ${fullName?.type_repr ?? "\u2014"}`);
  check("\u0440\u0435\u043A\u0432\u0438\u0437\u0438\u0442\u043E\u0432 \u0443 \u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B", obj.attributes.length > 0, true);
  check("\u0442\u0438\u043F \u0441\u0442\u0440\u043E\u043A\u0438 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D", fullName?.type_repr, "\u0421\u0442\u0440\u043E\u043A\u0430(250)");
  check("\u0431\u0430\u0437\u0430: origin \u043D\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0435\u0442\u0441\u044F", obj.origin, null);
  console.log("");
  console.log("=== origin \u0432 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0438 ===");
  const extFiles = await listObjectFiles(ext);
  const bor = extFiles.find((f) => f.kind === "Catalogs" && f.name === "\u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B");
  const own = extFiles.find(
    (f) => f.kind === "Catalogs" && f.name === "\u042E\u0418_\u041E\u0444\u043B\u0430\u0439\u043D\u041E\u0431\u043E\u0440\u0443\u0434\u043E\u0432\u0430\u043D\u0438\u0435\u041D\u0430\u0421\u043A\u043B\u0430\u0434\u0435"
  );
  if (bor) {
    const o = await loadObject(ext, bor.kind, bor.relPath, cache);
    console.log(`  \u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B: origin=${o?.origin} uuid=${o?.extended_object_uuid?.slice(0, 8)}\u2026`);
    check("\u041A\u043E\u043D\u0442\u0440\u0430\u0433\u0435\u043D\u0442\u044B origin", o?.origin, "borrowed");
  }
  if (own) {
    const o = await loadObject(ext, own.kind, own.relPath, cache);
    console.log(`  \u042E\u0418_\u041E\u0444\u043B\u0430\u0439\u043D\u041E\u0431\u043E\u0440\u0443\u0434\u043E\u0432\u0430\u043D\u0438\u0435\u041D\u0430\u0421\u043A\u043B\u0430\u0434\u0435: origin=${o?.origin}`);
    check("\u042E\u0418_\u041E\u0444\u043B\u0430\u0439\u043D origin", o?.origin, "own");
    check("\u0443 \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0433\u043E \u043E\u0431\u044A\u0435\u043A\u0442\u0430 \u0435\u0441\u0442\u044C \u0444\u043E\u0440\u043C\u044B", (o?.forms.length ?? 0) > 0, true);
  }
  console.log("");
  console.log("=== list_procedures: \u043C\u043E\u0434\u0443\u043B\u044C \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F \u0441 &\u0412\u043C\u0435\u0441\u0442\u043E ===");
  const modRel = "CommonModules/\u044E\u0438\u043C\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0421\u0435\u0440\u0432\u0435\u0440/Ext/Module.bsl";
  const modAbs = path5.join(ext.path, modRel.split("/").join(path5.sep));
  if (await isFile(modAbs)) {
    const procs = await listProcedures(modAbs);
    console.log(`  \u043F\u0440\u043E\u0446\u0435\u0434\u0443\u0440 \u043D\u0430\u0439\u0434\u0435\u043D\u043E: ${procs.length}`);
    const withAnn = procs.filter((p) => p.annotation !== null);
    for (const p of withAnn.slice(0, 5)) {
      console.log(
        `    &${p.annotation}("${p.annotation_target}") \u2192 ${p.name} (\u0441\u0442\u0440\u043E\u043A\u0430 ${p.line})`
      );
    }
    check("\u0435\u0441\u0442\u044C \u0430\u043D\u043D\u043E\u0442\u0430\u0446\u0438\u0438", withAnn.length > 0, true);
    const first = withAnn[0];
    check("annotation_target \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D", Boolean(first?.annotation_target), true);
  } else {
    console.log("  \u043C\u043E\u0434\u0443\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D, \u043F\u0440\u043E\u043F\u0443\u0441\u043A");
  }
  console.log("");
  console.log("=== read_module: \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D \u0441\u0442\u0440\u043E\u043A ===");
  const baseModuleRel = "CommonModules/\u044E\u0438\u043C\u041C\u0430\u0440\u043A\u0438\u0440\u043E\u0432\u043A\u0430\u0421\u0435\u0440\u0432\u0435\u0440/Ext/Module.bsl";
  const baseModuleAbs = path5.join(base.path, baseModuleRel.split("/").join(path5.sep));
  if (await isFile(baseModuleAbs)) {
    const m = await readModule(baseModuleAbs, baseModuleRel, {
      fromLine: 920,
      toLine: 924
    });
    console.log(`  \u0432\u0441\u0435\u0433\u043E \u0441\u0442\u0440\u043E\u043A \u0432 \u043C\u043E\u0434\u0443\u043B\u0435: ${m.total_lines}`);
    console.log(`  \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E: ${m.from_line}..${m.to_line}, truncated=${m.truncated}`);
    const firstLine = m.content.split("\n")[0] ?? "";
    console.log(`  \u043F\u0435\u0440\u0432\u0430\u044F \u0441\u0442\u0440\u043E\u043A\u0430: ${firstLine.slice(0, 80)}`);
    check("\u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D \u0432\u0435\u0440\u043D\u044B\u0439", m.from_line, 920);
    check("\u043D\u0443\u043C\u0435\u0440\u0430\u0446\u0438\u044F \u0441\u0442\u0440\u043E\u043A \u0435\u0441\u0442\u044C", firstLine.startsWith("920	"), true);
    check("\u044D\u0442\u043E \u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u0435 \u043C\u0435\u0442\u043E\u0434\u0430", /Функция|Процедура/.test(firstLine), true);
  }
  console.log("");
  console.log("=== read_module: \u043A\u0440\u0443\u043F\u043D\u044B\u0439 \u043C\u043E\u0434\u0443\u043B\u044C \u0431\u0435\u0437 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D\u0430 (\u0443\u0441\u0435\u0447\u0435\u043D\u0438\u0435) ===");
  const bigRel = "CommonModules/\u041C\u0435\u043D\u0435\u0434\u0436\u0435\u0440\u041E\u0431\u043C\u0435\u043D\u0430\u0427\u0435\u0440\u0435\u0437\u0423\u043D\u0438\u0432\u0435\u0440\u0441\u0430\u043B\u044C\u043D\u044B\u0439\u0424\u043E\u0440\u043C\u0430\u0442/Ext/Module.bsl";
  const bigAbs = path5.join(base.path, bigRel.split("/").join(path5.sep));
  if (await isFile(bigAbs)) {
    const t0 = Date.now();
    const m = await readModule(bigAbs, bigRel, {});
    const ms = Date.now() - t0;
    console.log(`  \u0441\u0442\u0440\u043E\u043A \u0432 \u043C\u043E\u0434\u0443\u043B\u0435: ${m.total_lines}`);
    console.log(`  \u043E\u0442\u0434\u0430\u043D\u043E: ${m.from_line}..${m.to_line} \u0437\u0430 ${ms} \u043C\u0441`);
    console.log(`  truncated: ${m.truncated}, next_call_hint: ${JSON.stringify(m.next_call_hint)}`);
    check("\u043C\u043E\u0434\u0443\u043B\u044C \u0431\u043E\u043B\u044C\u0448\u043E\u0439", m.total_lines > 1e5, true);
    check("\u0443\u0441\u0435\u0447\u0435\u043D\u043E", m.truncated, true);
    check("\u0435\u0441\u0442\u044C \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0435\u043D\u0438\u044F", m.next_call_hint !== null, true);
    check("\u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E \u0431\u044B\u0441\u0442\u0440\u043E (<3\u0441)", ms < 3e3, true);
  }
  console.log("");
  console.log("=== \u0417\u0430\u0449\u0438\u0442\u0430 \u043E\u0442 path traversal ===");
  try {
    const { safeJoin: safeJoin2 } = await Promise.resolve().then(() => (init_fsUtils(), fsUtils_exports));
    safeJoin2(base.path, "../../../etc/passwd");
    check("traversal \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D", false, true);
  } catch (e) {
    check("traversal \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D", e.code, "PATH_FORBIDDEN");
  }
  console.log("");
  console.log(failures === 0 ? "*** \u0412\u0421\u0415 \u041F\u0420\u041E\u0412\u0415\u0420\u041A\u0418 \u041F\u0420\u041E\u0419\u0414\u0415\u041D\u042B ***" : `*** \u041E\u0428\u0418\u0411\u041E\u041A: ${failures} ***`);
  return failures === 0 ? 0 : 1;
}
main().then((c) => process.exit(c)).catch((e) => {
  console.error("\u041D\u0435\u043F\u0440\u0435\u0434\u0432\u0438\u0434\u0435\u043D\u043D\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430:", e);
  process.exit(1);
});
