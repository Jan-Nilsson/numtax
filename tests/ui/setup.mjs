// Shared set-up for the interface tests: loads a page of the site in jsdom,
// with the real KaTeX and a fetch that reads the files of the repository.
// Each test file runs in its own Node process (tests/ui/run.mjs), because
// the page scripts use global variables.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(path.join(root, "package.json"));
const { JSDOM } = require("jsdom");
const katex = require("katex");
const renderMathInElement = require("katex/dist/contrib/auto-render.js");

let passed = 0;
let failed = 0;

export function ok(condition, message) {
  if (condition) passed++;
  else {
    failed++;
    console.log(`  FAIL ${message}`);
  }
}

/* Text that a page should never show: a value that went missing on the way. */
export function junk(rootNode) {
  const found = [];
  const walker = rootNode.ownerDocument.createTreeWalker(rootNode, 4 /* NodeFilter.SHOW_TEXT */);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest("pre, code, script, style, .katex-mathml")) continue;
    if (/\b(null|undefined|NaN)\b|\[object /.test(node.textContent)) found.push(node.textContent.trim().slice(0, 60));
  }
  return found;
}

let current = null;

export function done(name) {
  if (current) {
    const found = junk(current.document.body);
    ok(!found.length, `no missing values printed in the page${found.length ? `: ${found.slice(0, 3).join(" | ")}` : ""}`);
  }
  console.log(`${failed ? "FAIL" : "ok  "} ${name}: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function until(test, ms = 10000) {
  for (let waited = 0; waited < ms; waited += 50) {
    if (test()) return true;
    await sleep(50);
  }
  return false;
}

export const requests = [];

export async function loadPage(file, { search = "", hash = "", script } = {}) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const dom = new JSDOM(html, { url: `https://numtax.test/${file}${search}${hash}`, pretendToBeVisual: true });
  const w = dom.window;
  current = w;

  w.katex = katex;
  w.renderMathInElement = renderMathInElement;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = async (url) => {
    const target = path.join(root, decodeURIComponent(new URL(url).pathname));
    requests.push(new URL(url).pathname);
    if (!fs.existsSync(target)) return { ok: false, status: 404 };
    const text = fs.readFileSync(target, "utf8");
    return { ok: true, status: 200, text: async () => text, json: async () => JSON.parse(text) };
  };

  for (const key of ["window", "document", "history", "location", "requestAnimationFrame", "fetch", "URL", "Node", "Element", "HTMLElement", "Event", "Option"]) {
    Object.defineProperty(globalThis, key, { value: key === "window" ? w : w[key], configurable: true, writable: true });
  }
  globalThis.katex = katex;

  await import(pathToFileURL(path.join(root, script)).href);
  w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
  return w;
}
