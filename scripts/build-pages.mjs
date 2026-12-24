// Writes one static HTML page for every statement in the Proofs library
// (proofs/<id>/index.html) and for every set in the catalogue
// (sets/<id>/index.html).
//
// The pages are not written by hand and not assembled from templates of the
// content: the Proofs and Sets pages themselves are run in a server-side DOM
// (jsdom) with the real KaTeX, and each rendered card is taken out of the
// result. What a reader sees on the list pages and on the individual pages is
// therefore produced by the same code. The formulas are already typeset, so
// the pages are complete without JavaScript and can be indexed.
//
//   npm run build        regenerate the pages (needs jsdom and katex)
//   npm run check        fails when they are out of date (needs nothing)

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { root, MANIFEST, BUNDLE, bundleContent, inputHash, readManifest } from "./lib/pages.mjs";
import { SEARCH_INDEX, buildSearchIndex } from "./lib/search-index.mjs";
import { shareTags } from "./lib/site.mjs";

let JSDOM;
try {
  ({ JSDOM } = await import("jsdom"));
} catch {
  console.error("jsdom and katex are needed to build the pages: run `npm install` first.");
  process.exit(1);
}

const require = createRequire(import.meta.url);
const katex = require("katex");
const renderMathInElement = require("katex/dist/contrib/auto-render.js");

const { PROOFS, PROOF_FAMILIES } = await import(pathToFileURL(path.join(root, "js/proofs/registry.js")).href);
const { SETS } = await import(pathToFileURL(path.join(root, "js/sets/registry.js")).href);
const { ALGORITHMS } = await import(pathToFileURL(path.join(root, "js/methods/registry.js")).href);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ───────────── run a page in a server-side DOM ───────────── */

let runs = 0;
const katexWarnings = [];
const originalWarn = console.warn;

console.warn = (...args) => {
  if (String(args[0]).includes("LaTeX-incompatible") || String(args[0]).includes("KaTeX")) katexWarnings.push(String(args[0]));
  else originalWarn(...args);
};

async function renderPage(file, script, ready) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const dom = new JSDOM(html, { url: `https://numtax.invalid/${file}`, pretendToBeVisual: true });
  const w = dom.window;

  w.katex = katex;
  w.renderMathInElement = renderMathInElement;
  w.fetch = async (url) => {
    const target = path.join(root, decodeURIComponent(new URL(url).pathname));
    return fs.existsSync(target)
      ? { ok: true, status: 200, text: async () => fs.readFileSync(target, "utf8"), json: async () => JSON.parse(fs.readFileSync(target, "utf8")) }
      : { ok: false, status: 404 };
  };

  for (const key of ["window", "document", "history", "location", "requestAnimationFrame", "fetch", "URL", "Node", "Element", "HTMLElement"]) {
    Object.defineProperty(globalThis, key, { value: key === "window" ? w : w[key], configurable: true, writable: true });
  }
  globalThis.katex = katex;

  await import(`${pathToFileURL(path.join(root, script))}?build=${++runs}`);
  w.document.dispatchEvent(new w.Event("DOMContentLoaded"));

  for (let waited = 0; waited < 60000; waited += 100) {
    if (ready(w.document)) return w.document;
    await sleep(100);
  }

  throw new Error(`${file}: the page did not finish rendering`);
}

/* ───────────── page shell ───────────── */

function shell({ title, description, section, stylesheet, main }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="/">
  <script src="js/interface/theme-init.js"></script>

  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)} — Numtax</title>

  ${shareTags({ title, description }).join("\n  ")}

  <link rel="icon" href="favicon.ico">

  <link rel="stylesheet" href="css/fonts.css">

  <link rel="stylesheet" href="css/numtax.css">
  <link rel="stylesheet" href="css/${stylesheet}.css">
  <link rel="stylesheet" href="vendor/katex/katex.min.css">
  <link rel="stylesheet" href="css/page.css">
  <link rel="stylesheet" href="css/footer.css">
  <link rel="stylesheet" href="css/navbar.css">

  <script src="js/interface/navbar.js" defer></script>
  <script src="js/interface/theme.js" defer></script>
  <script src="js/interface/footer.js" defer></script>
</head>

<body data-section="${section}">
  <div id="navbar-container"></div>

${main}

  <div id="footer-container"></div>
</body>
</html>
`;
}

/* A description of about the length search engines show: the text, then
   further sentences while they fit. */
function describe(text, ...more) {
  let description = String(text).replace(/\s+/g, " ").trim();
  for (const sentence of more) {
    if (sentence && description.length + sentence.length + 1 <= 158) description += ` ${sentence}`;
  }
  return shorten(description);
}

// What a statement page is, in its title: the title of a statement can be the
// name of a set ("Fermat primes"), whose own page has the same name.
const PROOF_KIND = {
  proved: ["proof", "A complete proof on Numtax."],
  "proved-external": ["theorem", "Statement and references to the literature where it is proved."],
  open: ["open problem", "An open problem: what is known, and what is not."],
};

function shorten(text, limit = 158) {
  const flat = String(text).replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  const cut = flat.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

// Links of the list pages point into the page ("#id", "sets.html#id"); on the
// individual pages they point at the page of that item.
function retarget(root_) {
  for (const a of root_.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    let match;

    if ((match = /^sets\.html#([a-z0-9-]+)$/.exec(href))) a.setAttribute("href", `sets/${match[1]}/`);
    else if ((match = /^proofs\.html#([a-z0-9-]+)$/.exec(href))) a.setAttribute("href", `proofs/${match[1]}/`);
  }
}

/* ───────────── proofs ───────────── */

function promoteHeadings(html) {
  // In the list the card title is an h2 and the document starts at h3; here
  // the title is the h1, so the document starts at h2.
  return html
    .replace(/<(\/?)h3>/g, "<$1h2>")
    .replace(/<(\/?)h4>/g, "<$1h3>");
}

function proofPage(proof, card) {
  const pick = (selector) => card.querySelector(selector);
  const status = pick(".proofs-badge").outerHTML;
  const expected = pick(".proofs-expected")?.outerHTML ?? "";
  const references = pick(".proofs-references")?.outerHTML ?? "";
  const related = pick(".proofs-related")?.cloneNode(true);
  if (related) retarget(related);

  const body = promoteHeadings(pick(".proofs-markdown").innerHTML);

  const main = `  <main class="proofs-page page-single">
    <nav class="page-crumbs" aria-label="Breadcrumb">
      <a href="proofs.html">Proofs</a>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(proof.familyLabel)}</span>
    </nav>

    <article class="proofs-card" data-family="${escapeHtml(proof.family)}">
      <div class="proofs-card-header">
        <div class="proofs-card-heading">
          <h1>${escapeHtml(proof.title)}</h1>
          ${pick(".proofs-card-meta").outerHTML}
          ${pick(".proofs-card-summary")?.outerHTML ?? ""}
        </div>
        ${status}
      </div>
      ${expected}
      <div class="proofs-markdown">${body}</div>
      ${references}
      ${related ? related.outerHTML : ""}
    </article>

    <p class="page-more"><a href="proofs.html#${escapeHtml(proof.id)}">Show it in the list of all proofs →</a></p>
  </main>`;

  return shell({
    title: `${proof.title} (${(PROOF_KIND[proof.status] ?? ["statement"])[0]})`,
    description: describe(proof.summary || proof.title, PROOF_KIND[proof.status]?.[1]),
    section: "proofs",
    stylesheet: "proofs",
    main,
  });
}

/* ───────────── sets ───────────── */

function setPage(set, card) {
  const clone = card.cloneNode(true);
  const doc = clone.ownerDocument;

  const h2 = clone.querySelector("h2.set-card-title");
  const h1 = doc.createElement("h1");

  h1.className = h2.className;
  h1.append(...[...h2.childNodes].filter((node) => !(node.nodeType === 1 && node.classList.contains("set-permalink"))));
  h2.replaceWith(h1);
  h1.innerHTML = h1.innerHTML.trim();

  clone.removeAttribute("tabindex");
  clone.querySelectorAll("[data-display]").forEach((element) => element.removeAttribute("data-display"));

  // "#id" links of the list page: the set itself is this page, the others have pages.
  for (const a of clone.querySelectorAll('a[href^="#"]')) {
    const id = a.getAttribute("href").slice(1);
    a.setAttribute("href", `sets/${id}/`);
  }
  retarget(clone);

  // How the site decides membership, from the Methods page.
  const algorithm = set.key ? ALGORITHMS[set.key] : null;
  if (algorithm) {
    const text = (value) => escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");
    const section = doc.createElement("section");
    section.className = "set-method";
    section.setAttribute("aria-labelledby", `method-${set.id}`);
    section.innerHTML =
      `<h2 class="set-method-title" id="method-${set.id}">How Numtax decides membership</h2>` +
      `<p>${text(algorithm.how)}</p>` +
      `<p class="set-method-cost"><span>Time: ${text(algorithm.time)}</span><span>Memory: ${text(algorithm.space)}</span></p>` +
      (algorithm.limit ? `<p class="set-method-limit">${text(algorithm.limit)}</p>` : "") +
      `<p class="set-method-link"><a href="methods.html#${set.key}">The algorithm and its code →</a></p>`;
    const before = clone.querySelector(".set-related, .set-keywords");
    if (before) before.before(section); else clone.append(section);
  }

  const main = `  <main class="sets-page page-single">
    <nav class="page-crumbs" aria-label="Breadcrumb">
      <a href="sets.html">Sets</a>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(set.familyLabel)}</span>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(set.subfamilyLabel)}</span>
    </nav>

    ${clone.outerHTML}

    <p class="page-more"><a href="sets.html#${escapeHtml(set.id)}">Show it in the list of all sets →</a></p>
  </main>`;

  return shell({
    title: set.name,
    description: describe(
      set.definition,
      set.terms.length ? `First members: ${set.terms.slice(0, 6).map((n) => n.toLocaleString("en-US")).join(", ")}, …` : "",
      "Definition, members, density and proofs."
    ),
    section: "sets",
    stylesheet: "sets",
    main,
  });
}

/* ───────────── build ───────────── */

// The Proofs page reads this bundle, so it is written before the page runs.
fs.mkdirSync(path.dirname(path.join(root, BUNDLE)), { recursive: true });
fs.writeFileSync(path.join(root, BUNDLE), bundleContent(PROOFS));
fs.writeFileSync(path.join(root, SEARCH_INDEX), await buildSearchIndex());

const outputs = new Map(); // path (relative, forward slashes) -> html

for (const proof of PROOFS) {
  if (PROOF_FAMILIES[proof.id]) throw new Error(`proof id "${proof.id}" is also a family name`);
}

{
  const doc = await renderPage("proofs.html", "js/interface/proofs.js", (d) =>
    d.querySelectorAll("#proofs-list details.proofs-card").length === PROOFS.length || d.querySelector(".proofs-error"));

  // The list renders a card's body when it is opened: open them all.
  doc.getElementById("proofs-toggle-all").click();

  for (const proof of PROOFS) {
    const card = doc.getElementById(proof.id);
    if (!card || card.querySelector(".proofs-error") || !card.querySelector(".proofs-markdown")?.children.length) {
      throw new Error(`proof ${proof.id}: the card could not be rendered`);
    }
    outputs.set(`proofs/${proof.id}/index.html`, proofPage(proof, card));
  }
}

{
  const doc = await renderPage("sets.html", "js/interface/sets.js", (d) =>
    d.querySelectorAll("#sets-list article.set-card").length === SETS.length);

  for (const set of SETS) {
    const card = doc.getElementById(set.id);
    if (!card) throw new Error(`set ${set.id}: the card could not be rendered`);
    outputs.set(`sets/${set.id}/index.html`, setPage(set, card));
  }
}

console.warn = originalWarn;

for (const [file, html] of outputs) {
  if (/katex-error/.test(html)) throw new Error(`${file}: a formula could not be typeset`);
}

/* ───────────── write ───────────── */

const previous = readManifest()?.files ?? [];

for (const file of previous) {
  if (!outputs.has(file)) {
    fs.rmSync(path.join(root, file), { force: true });
    const dir = path.dirname(path.join(root, file));
    if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
  }
}

for (const [file, html] of outputs) {
  const target = path.join(root, file);
  const dir = path.dirname(target);

  // A folder that this script did not create is never overwritten.
  if (fs.existsSync(dir) && !previous.includes(file) && fs.readdirSync(dir).length > 0) {
    throw new Error(`${path.dirname(file)} exists and was not generated`);
  }

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(target, html);
}

fs.writeFileSync(
  path.join(root, MANIFEST),
  `${JSON.stringify({ hash: inputHash(), files: [...outputs.keys()].sort() }, null, 2)}\n`
);

console.log(`Wrote ${outputs.size} pages (${PROOFS.length} proofs, ${SETS.length} sets); ${katexWarnings.length} KaTeX warnings.`);
process.exit(0);
