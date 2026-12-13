// Extracts, for every property of js/registry.js, the exact source of the
// function that decides it and of every function and constant it uses (in
// the same file or imported from another algorithm file). The Methods page
// shows this code, so it is always the code that runs.
//
// Run by `npm run build`; needs acorn (a development dependency).
// Output: js/generated/algorithm-code.json
//
//   declarations: { "primes.js#isPrime": { file, name, line, code, deps: [ids] } }
//   properties:   { isPrime: "primes.js#isPrime" }

import fs from "node:fs";
import path from "node:path";
import { root, CODE_FILE, sourceHash, predicateNames } from "./lib/algorithms.mjs";
import { BLOCKS } from "../js/methods/registry.js";

let acorn;
try {
  acorn = await import("acorn");
} catch {
  console.error("acorn is needed to extract the algorithm code: run `npm install` first.");
  process.exit(1);
}

const DIR = "js/algorithms";
const modules = new Map(); // file -> { declarations: Map(name -> info), imports: Map(local -> {file, name}) }

function identifiersIn(node, out = new Set()) {
  if (!node || typeof node.type !== "string") return out;
  if (node.type === "Identifier") out.add(node.name);
  for (const [key, value] of Object.entries(node)) {
    if (key === "type" || key === "start" || key === "end" || key === "loc") continue;
    // A property name (obj.name) or an object key is not a reference.
    if (node.type === "MemberExpression" && key === "property" && !node.computed) continue;
    if (node.type === "Property" && key === "key" && !node.computed) continue;
    if (Array.isArray(value)) value.forEach((child) => identifiersIn(child, out));
    else if (value && typeof value === "object") identifiersIn(value, out);
  }
  return out;
}

for (const name of fs.readdirSync(path.join(root, DIR)).filter((n) => n.endsWith(".js")).sort()) {
  const source = fs.readFileSync(path.join(root, DIR, name), "utf8").replace(/\r\n/g, "\n");
  const comments = [];
  const program = acorn.parse(source, { ecmaVersion: "latest", sourceType: "module", locations: true, onComment: comments });
  const declarations = new Map();
  const imports = new Map();

  for (const statement of program.body) {
    if (statement.type === "ImportDeclaration") {
      const file = path.basename(statement.source.value);
      for (const spec of statement.specifiers) {
        if (spec.type === "ImportSpecifier") imports.set(spec.local.name, { file, name: spec.imported.name });
      }
      continue;
    }

    const declaration =
      statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (!declaration) continue;

    let names = [];
    if (declaration.type === "FunctionDeclaration") names = [declaration.id.name];
    else if (declaration.type === "VariableDeclaration") names = declaration.declarations.map((d) => d.id.name).filter(Boolean);
    if (!names.length) continue;

    // The comment block right above the declaration documents it: keep it.
    let start = statement.start;
    for (let i = comments.length - 1; i >= 0; i--) {
      const comment = comments[i];
      if (comment.end > start) continue;
      if (source.slice(comment.end, start).trim() !== "") break;
      start = comment.start;
    }

    const info = {
      file: name,
      line: source.slice(0, start).split("\n").length,
      code: source.slice(start, statement.end),
      refs: identifiersIn(declaration),
    };
    for (const n of names) declarations.set(n, info);
  }

  modules.set(name, { declarations, imports });
}

const declarations = {};
const idOf = (file, name) => `${file}#${name}`;

function resolve(file, name) {
  const module = modules.get(file);
  if (module.declarations.has(name)) return { file, name };
  if (module.imports.has(name)) return resolve(module.imports.get(name).file, module.imports.get(name).name);
  return null;
}

// Records a declaration and, recursively, everything it uses. Each entry
// keeps its direct dependencies, so the page can show the whole chain.
function record(file, name) {
  const id = idOf(file, name);
  if (declarations[id]) return id;

  const info = modules.get(file).declarations.get(name);
  const entry = { file, name, line: info.line, code: info.code, deps: [] };
  declarations[id] = entry;

  for (const ref of info.refs) {
    if (ref === name) continue;
    const target = resolve(file, ref);
    if (!target) continue;
    const dep = idOf(target.file, target.name);
    if (dep !== id && !entry.deps.includes(dep)) entry.deps.push(dep);
    record(target.file, target.name);
  }
  return id;
}

const properties = {};
for (const [key, { module, name }] of predicateNames()) {
  if (!modules.get(module)?.declarations.has(name)) throw new Error(`${key}: ${module}#${name} not found`);
  properties[key] = record(module, name);
}

// The building blocks of the Methods page name the functions they are made of.
for (const block of BLOCKS) {
  for (const id of block.functions) {
    const [file, name] = id.split("#");
    if (!modules.get(file)?.declarations.has(name)) throw new Error(`block ${block.id}: ${id} not found`);
    record(file, name);
  }
}

fs.mkdirSync(path.dirname(path.join(root, CODE_FILE)), { recursive: true });
fs.writeFileSync(
  path.join(root, CODE_FILE),
  `${JSON.stringify({ hash: sourceHash(), declarations, properties })}\n`
);

console.log(`Wrote ${CODE_FILE}: ${Object.keys(properties).length} properties, ${Object.keys(declarations).length} functions and constants.`);
