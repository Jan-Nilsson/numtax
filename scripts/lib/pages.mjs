// Shared by build-pages.mjs and check-pages.mjs. Dependency-free on purpose:
// the check must run where jsdom and KaTeX are not installed.
//
// The generated pages are a function of a small set of files (the two
// registries, the Markdown documents, the scripts that render the Proofs and
// Sets pages and the build script itself). A hash of those files is stored in
// the manifest, so the check can tell that the pages need rebuilding.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const MANIFEST = "scripts/generated-pages.json";

const ENTRY_POINTS = ["js/interface/proofs.js", "js/interface/sets.js"];
const EXTRA_INPUTS = ["proofs.html", "sets.html", "scripts/build-pages.mjs", "scripts/lib/pages.mjs"];

const normalise = (text) => text.replace(/\r\n/g, "\n");
const readText = (relative) => normalise(fs.readFileSync(path.join(root, relative), "utf8"));

function walk(dir, extension, out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(relative, extension, out);
    else if (entry.name.endsWith(extension)) out.push(relative);
  }
  return out;
}

// The JavaScript files that an entry point loads, found by following its imports.
function importClosure(entries) {
  const seen = new Set();
  const queue = [...entries];

  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);

    const source = readText(file);
    const specifiers = [
      ...source.matchAll(/(?:^|[\s;])(?:import|export)\s[^'"`;]*?\sfrom\s*["'](\.[^"']*)["']/g),
      ...source.matchAll(/(?:^|[\s;])import\s*["'](\.[^"']*)["']/g),
      ...source.matchAll(/import\(\s*["'](\.[^"']*)["']\s*\)/g),
    ].map((match) => match[1]);

    for (const specifier of specifiers) {
      queue.push(path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier)));
    }
  }

  return [...seen];
}

export function inputFiles() {
  // Generated pages are not inputs: they live in proofs/<id>/ next to the family folders.
  const documents = walk("proofs", ".md");
  return [...new Set([...importClosure(ENTRY_POINTS), ...documents, ...EXTRA_INPUTS])].sort();
}

export function inputHash() {
  const hash = crypto.createHash("sha256");

  for (const file of inputFiles()) {
    hash.update(`${file}\n${readText(file)}\n`);
  }

  return hash.digest("hex");
}

export function readManifest() {
  const file = path.join(root, MANIFEST);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}
