// The Methods page: every property has a description of its algorithm, every
// building block names functions that exist, and the extracted code
// (js/generated/algorithm-code.json, written by `npm run build`) matches the
// current algorithm files. Needs no dependencies.

import fs from "node:fs";
import path from "node:path";
import { PROPERTY_REGISTRY } from "../js/registry.js";
import { BLOCKS, ALGORITHMS } from "../js/methods/registry.js";
import { root, CODE_FILE, sourceHash, predicateNames } from "./lib/algorithms.mjs";

const problems = [];
const fail = (message) => problems.push(message);

const file = path.join(root, CODE_FILE);
const code = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;

if (!code) fail(`${CODE_FILE} is missing: run \`npm run build\``);
else if (code.hash !== sourceHash()) fail(`${CODE_FILE} is out of date (js/algorithms/ or js/registry.js changed): run \`npm run build\``);

const names = predicateNames();

for (const property of PROPERTY_REGISTRY) {
  const entry = ALGORITHMS[property.key];
  if (!entry) { fail(`${property.key}: no entry in js/methods/registry.js`); continue; }
  for (const field of ["how", "time", "space"]) {
    if (typeof entry[field] !== "string" || !entry[field].trim()) fail(`${property.key}: missing ${field}`);
  }
  const name = names.get(property.key);
  if (!name) fail(`${property.key}: its predicate could not be read from js/registry.js`);
  else if (code && code.properties[property.key] !== `${name.module}#${name.name}`) {
    fail(`${property.key}: the extracted code is not that of ${name.module}#${name.name}: run \`npm run build\``);
  }
}

for (const key of Object.keys(ALGORITHMS)) {
  if (!PROPERTY_REGISTRY.some((p) => p.key === key)) fail(`js/methods/registry.js: ${key} is not a property`);
}

const ids = new Set();
for (const block of BLOCKS) {
  if (ids.has(block.id)) fail(`block ${block.id}: duplicate id`);
  ids.add(block.id);
  for (const field of ["title", "time", "space", "summary", "correctness"]) {
    if (typeof block[field] !== "string" || !block[field].trim()) fail(`block ${block.id}: missing ${field}`);
  }
  for (const fn of block.functions) {
    if (code && !code.declarations[fn]) fail(`block ${block.id}: ${fn} is not in ${CODE_FILE}`);
  }
}

if (problems.length) {
  console.error(`check-methods: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`OK methods: ${PROPERTY_REGISTRY.length} algorithms described, ${BLOCKS.length} building blocks, code up to date`);
