// Shared by build-methods.mjs and check-methods.mjs. Dependency-free.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const CODE_FILE = "js/generated/algorithm-code.json";

/* The files the extracted code is made from: every algorithm module, the
   property registry (which function decides which property) and the
   building blocks of the Methods page (which functions they show). */
export function sourceFiles() {
  const dir = path.join(root, "js/algorithms");
  return [
    ...fs.readdirSync(dir).filter((name) => name.endsWith(".js")).sort().map((name) => `js/algorithms/${name}`),
    "js/registry.js",
    "js/methods/registry.js",
    "scripts/build-methods.mjs",
  ];
}

export function sourceHash() {
  const hash = crypto.createHash("sha256");
  for (const file of sourceFiles()) {
    hash.update(`${file}\n${fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n")}\n`);
  }
  return hash.digest("hex");
}

/* key -> { module: "primes.js", name: "isPrime" }, read from js/registry.js. */
export function predicateNames() {
  const source = fs.readFileSync(path.join(root, "js/registry.js"), "utf8");
  const modules = new Map();
  for (const match of source.matchAll(/import \* as (\w+) from '\.\/algorithms\/([\w-]+\.js)'/g)) {
    modules.set(match[1], match[2]);
  }
  const result = new Map();
  for (const match of source.matchAll(/key: '(\w+)'[\s\S]*?predicate: (\w+)\.(\w+)/g)) {
    result.set(match[1], { module: modules.get(match[2]), name: match[3] });
  }
  return result;
}
