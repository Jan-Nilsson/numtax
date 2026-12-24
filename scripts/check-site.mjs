// Static checks for the whole site, with no dependencies.
// Run: node scripts/check-site.mjs
//
//  1. every JS file parses (as an ES module);
//  2. every relative import resolves to a file;
//  3. every local href/src in the HTML pages exists, and every #anchor
//     (same page or another page) points at an existing id;
//  4. every CSS file has balanced braces and every var(--name) is defined;
//  5. js/generated/algorithms-index.json lists exactly the algorithm files.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const fail = (message) => problems.push(message);
const rel = (file) => path.relative(root, file).split(path.sep).join("/");

function walk(dir, extensions, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, extensions, out);
    else if (extensions.some((extension) => entry.name.endsWith(extension))) out.push(full);
  }
  return out;
}

const read = (file) => fs.readFileSync(file, "utf8");

/* 1 + 2. JavaScript syntax and imports */
const jsFiles = [...walk(path.join(root, "js"), [".js"]), ...walk(path.join(root, "scripts"), [".mjs"])];

for (const file of jsFiles) {
  const source = read(file);
  const parsed = spawnSync(process.execPath, ["--input-type=module", "--check"], {
    input: source,
    encoding: "utf8"
  });
  if (parsed.status !== 0) {
    fail(`${rel(file)}: syntax error\n${(parsed.stderr || "").trim().split("\n").slice(0, 6).join("\n")}`);
  }

  const specifiers = [
    ...source.matchAll(/(?:^|[\s;])(?:import|export)\s[^'"`;]*?\sfrom\s*["'](\.[^"']*)["']/g),
    ...source.matchAll(/(?:^|[\s;])import\s*["'](\.[^"']*)["']/g),
    ...source.matchAll(/import\(\s*["'](\.[^"']*)["']\s*\)/g)
  ].map((match) => match[1]);

  for (const specifier of specifiers) {
    if (!fs.existsSync(path.resolve(path.dirname(file), specifier))) {
      fail(`${rel(file)}: import "${specifier}" does not exist`);
    }
  }
}

/* 3. HTML references */
const htmlFiles = fs.readdirSync(root).filter((name) => name.endsWith(".html")).map((name) => path.join(root, name));
const idsOf = new Map();

// Every page has a title, a description and, unless it is not to be indexed,
// the picture shown when it is shared, at the address in scripts/lib/site.mjs.
{
  const { SITE, SHARE_IMAGE } = await import("./lib/site.mjs");
  const generated = ["proofs", "sets", "numbers"].flatMap((dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, dir, entry.name, "index.html")))
    .map((entry) => path.join(root, dir, entry.name, "index.html")));
  if (!fs.existsSync(path.join(root, SHARE_IMAGE.path))) fail(`missing ${SHARE_IMAGE.path}`);
  const titles = new Map();
  for (const file of [...htmlFiles, ...generated]) {
    const page = path.relative(root, file);
    const source = read(file);
    const title = source.match(/<title>([^<]*)<\/title>/)?.[1];
    if (!title) fail(`${page}: no title`);
    else if (titles.has(title)) fail(`${page}: same title as ${titles.get(title)} (${title})`);
    else titles.set(title, page);
    if (!/<meta name="description" content="[^"]{20,}">/.test(source)) fail(`${page}: no description`);
    if (/<meta name="robots" content="noindex">/.test(source)) continue;
    if (!source.includes(`<meta property="og:image" content="${SITE}/${SHARE_IMAGE.path}">`)) fail(`${page}: no share picture at ${SITE}`);
    const canonical = source.match(/<link rel="canonical" href="([^"]*)">/)?.[1];
    if (!canonical?.startsWith(`${SITE}/`)) fail(`${page}: no canonical address at ${SITE}`);
    for (const match of source.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) {
      try { JSON.parse(match[1]); } catch { fail(`${page}: structured data that is not JSON`); }
    }
    for (const match of source.matchAll(/content="(https?:\/\/[^"\/]+)\/[^"]*"/g)) {
      if (match[1] !== SITE) fail(`${page}: absolute link to ${match[1]}, not ${SITE}`);
    }
  }
}

for (const file of htmlFiles) {
  idsOf.set(path.basename(file), new Set([...read(file).matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
}

for (const file of htmlFiles) {
  const name = path.basename(file);
  const source = read(file);

  for (const match of source.matchAll(/(?:href|src)="([^"]*)"/g)) {
    const value = match[1];
    if (/^(https?:|mailto:|data:|\/\/|javascript:)/.test(value) || value === "") continue;

    const [target, hash] = value.split("#");
    const [targetPath] = target.split("?");
    const page = targetPath === "" ? name : targetPath;

    if (!fs.existsSync(path.join(root, page))) {
      fail(`${name}: "${value}" does not exist`);
      continue;
    }
    if (hash && page.endsWith(".html") && !idsOf.get(page)?.has(hash)) {
      fail(`${name}: "${value}" points at a missing anchor`);
    }
  }
}

/* 4. CSS */
const cssFiles = walk(path.join(root, "css"), [".css"]);
const defined = new Set();
for (const file of [...cssFiles, ...jsFiles, ...htmlFiles]) {
  for (const match of read(file).matchAll(/(--[\w-]+)\s*[:'"]/g)) defined.add(match[1]);
}

for (const file of cssFiles) {
  const source = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  let parens = 0;
  let line = 1;
  for (const character of source) {
    if (character === "\n") line++;
    else if (character === "{") depth++;
    else if (character === "}") depth--;
    else if (character === "(") parens++;
    else if (character === ")") parens--;
    if (depth < 0 || parens < 0) {
      fail(`${rel(file)}:${line}: unbalanced "${depth < 0 ? "}" : ")"}"`);
      break;
    }
  }
  if (depth !== 0) fail(`${rel(file)}: ${depth} unclosed "{"`);
  if (parens !== 0) fail(`${rel(file)}: ${parens} unclosed "("`);

  for (const match of source.matchAll(/var\(\s*(--[\w-]+)/g)) {
    if (!defined.has(match[1])) fail(`${rel(file)}: var(${match[1]}) is never defined`);
  }
}

/* 5. Algorithm index */
const indexFile = path.join(root, "js", "generated", "algorithms-index.json");
const indexed = new Set(JSON.parse(read(indexFile)).algorithms.map((entry) => entry.path));
const actual = new Set(
  fs.readdirSync(path.join(root, "js", "algorithms")).filter((name) => name.endsWith(".js")).map((name) => `js/algorithms/${name}`)
);
for (const file of actual) if (!indexed.has(file)) fail(`algorithms-index.json is missing ${file} (run node scripts/generate-algorithm-index.mjs)`);
for (const file of indexed) if (!actual.has(file)) fail(`algorithms-index.json lists ${file}, which does not exist`);

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s)`);
  process.exit(1);
}

console.log(
  `OK ${jsFiles.length} JS files, ${htmlFiles.length} HTML pages, ${cssFiles.length} CSS files, ${actual.size} algorithm modules`
);
