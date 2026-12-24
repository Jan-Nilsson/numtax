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
import { SITE, shareTags, siteFiles } from "./lib/site.mjs";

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
const { numberPages, SMALL_NUMBER_PAGES } = await import(pathToFileURL(path.join(root, "js/number-pages.js")).href);
const NUMBER_PAGES = numberPages(SETS);
const { NOTABLE_NUMBERS, NOTABLE_MIN_PROPERTIES } = await import(pathToFileURL(path.join(root, "js/notable.js")).href);
const { PROPERTY_REGISTRY } = await import(pathToFileURL(path.join(root, "js/registry.js")).href);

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

/* The trail of a page for search engines (schema.org BreadcrumbList): pairs
   of [name, path from the site root]. */
function breadcrumbs(crumbs) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, where], i) => ({
      "@type": "ListItem", position: i + 1, name, item: `${SITE}/${where}`,
    })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function shell({ title, description, section, stylesheet, main, where, crumbs = [] }) {
  const stylesheets = [stylesheet].flat();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="/">
  <script src="js/interface/theme-init.js"></script>

  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)} — Numtax</title>

  <link rel="canonical" href="${SITE}/${where}">
  ${shareTags({ title, description }).join("\n  ")}
  ${crumbs.length ? breadcrumbs(crumbs) : ""}

  <link rel="icon" href="favicon.ico">

  <!-- The fonts of the first screen load with the styles, so the text does
       not move when they arrive. -->
  <link rel="preload" href="fonts/ibm-plex-sans-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/ibm-plex-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="css/fonts.css">

  <link rel="stylesheet" href="css/numtax.css">
${stylesheets.map((name) => `  <link rel="stylesheet" href="css/${name}.css">\n`).join("")}  <link rel="stylesheet" href="vendor/katex/katex.min.css">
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

// What a statement page is: said in its description, and in its title when
// the title is also the name of a set ("Fermat primes"), whose page has it.
const SET_NAMES = new Set(SETS.map((set) => set.name));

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
    // Only a title that is also the name of a set says what kind of page it is.
    title: SET_NAMES.has(proof.title) ? `${proof.title} (${(PROOF_KIND[proof.status] ?? ["statement"])[0]})` : proof.title,
    description: describe(proof.summary || proof.title, PROOF_KIND[proof.status]?.[1]),
    section: "proofs",
    stylesheet: "proofs",
    main,
    where: `proofs/${proof.id}/`,
    crumbs: [["Proofs", "proofs.html"], [proof.title, `proofs/${proof.id}/`]],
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
    where: `sets/${set.id}/`,
    crumbs: [["Sets", "sets.html"], [set.name, `sets/${set.id}/`]],
  });
}

/* ───────────── numbers ───────────── */

const format = (n) => n.toLocaleString("en-US");
const NOTABLE_COUNT = new Map(NOTABLE_NUMBERS);

// The page of a number, from the classifier's results for it: the properties
// it has, each with its formula and the reason it holds, and its profile.
const PROPERTY_COUNT = new Map(); // number -> how many properties it has

function numberPage(n, results, neighbours) {
  const items = [...results.querySelectorAll(".match-tag")].map((tag) => {
    const family = tag.querySelector(".match-category").textContent.trim();
    const name = tag.querySelector(".match-name").textContent.trim();
    const description = tag.querySelector(".popover-desc")?.textContent.trim() ?? "";
    const why = tag.querySelector(".popover-why")?.cloneNode(true);
    why?.querySelector(".popover-why-label")?.remove();
    const href = tag.querySelector(".popover-link")?.getAttribute("href");
    const title = href ? `<a href="${href}">${escapeHtml(name)}</a>` : escapeHtml(name);
    return {
      name,
      html: `
        <li class="number-property">
          <p class="number-property-head"><span class="match-category">${escapeHtml(family)}</span><span class="number-property-name">${title}</span></p>
          <p class="number-property-text">${why ? escapeHtml(why.textContent.trim()) : escapeHtml(description)}</p>
        </li>`,
    };
  });

  const profile = results.querySelector(".profile");
  profile?.querySelector("#profile-heading")?.setAttribute("id", "number-profile-heading");
  profile?.setAttribute("aria-labelledby", "number-profile-heading");
  const total = PROPERTY_REGISTRY.length;
  const count = items.length;
  PROPERTY_COUNT.set(n, count);
  const shown = format(n);
  const lead = count
    ? `${shown} has ${count} of the ${total} properties that Numtax tests. Each one is listed below with the reason it holds.`
    : `${shown} has none of the ${total} properties that Numtax tests.`;
  const link = (m, text) => (m === null ? "" : `<a href="numbers/${m}/">${text}</a>`);

  const main = `  <main class="numbers-page page-single">
    <nav class="page-crumbs" aria-label="Breadcrumb">
      <a href="numbers/">Numbers</a>
      <span aria-hidden="true">/</span>
      <span>${shown}</span>
    </nav>

    <article class="number-card">
      <h1 class="number-title">${shown}</h1>
      <p class="number-lead">${lead}</p>

      ${count ? `<section class="number-properties" aria-labelledby="number-properties-heading">
        <h2 class="results-heading" id="number-properties-heading">Properties</h2>
        <ul class="number-property-list">${items.map((item) => item.html).join("")}
        </ul>
      </section>` : ""}

      ${profile ? profile.outerHTML : ""}
    </article>

    <nav class="number-nav" aria-label="Other numbers">
      <span>${link(neighbours[0], `← ${neighbours[0] === null ? "" : format(neighbours[0])}`)}</span>
      <span>${link(neighbours[1], `${neighbours[1] === null ? "" : format(neighbours[1])} →`)}</span>
    </nav>

    <p class="page-more"><a href="index.html?n=${n}">Open ${shown} in the classifier, with the table of every property →</a></p>
  </main>`;

  const names = items.slice(0, 4).map((item) => item.name.toLowerCase());
  const factorization = profile?.querySelector(".profile-item dd")?.textContent.replace(/\s+/g, " ").trim();
  return shell({
    title: `${shown}: its properties`,
    description: describe(
      count ? `${shown} has ${count} properties in Numtax${names.length ? `, among them: ${names.join(", ")}` : ""}.` : `${shown} has none of the properties in Numtax.`,
      n > 1 && factorization ? `Factorization: ${factorization}.` : "",
      "Each property with the reason it holds."
    ),
    section: "classify",
    stylesheet: ["classify", "numbers"],
    main,
    where: `numbers/${n}/`,
    crumbs: [["Numbers", "numbers/"], [shown, `numbers/${n}/`]],
  });
}

// The list of the numbers that have a page, with how many properties each has.
function numbersIndex() {
  const small = NUMBER_PAGES.filter((n) => n <= SMALL_NUMBER_PAGES);
  const larger = NUMBER_PAGES.filter((n) => n > SMALL_NUMBER_PAGES);
  const list = (numbers) => `<ul class="numbers-grid">${numbers.map((n) => {
    const count = PROPERTY_COUNT.get(n) ?? 0;
    return `<li><a href="numbers/${n}/">${format(n)}</a><span class="numbers-count" title="${count} ${count === 1 ? "property" : "properties"}">${count}</span></li>`;
  }).join("")}</ul>`;

  const main = `  <main class="numbers-page page-single">
    <header class="numbers-header">
      <h1 class="number-title">Numbers</h1>
      <p class="number-lead">Any integer can be classified on the <a href="index.html">classifier</a>. These ${format(NUMBER_PAGES.length)} have a page of their own, with every property they have and the reason it holds: the numbers up to ${SMALL_NUMBER_PAGES}, the numbers up to ${format(100000)} with ${NOTABLE_MIN_PROPERTIES} or more properties, and the first members of every set in the catalogue. Beside each number, how many properties it has.</p>
    </header>

    <section class="numbers-section" aria-labelledby="numbers-small">
      <h2 class="results-heading" id="numbers-small">From 0 to ${SMALL_NUMBER_PAGES}</h2>
      ${list(small)}
    </section>

    <section class="numbers-section" aria-labelledby="numbers-larger">
      <h2 class="results-heading" id="numbers-larger">Above ${SMALL_NUMBER_PAGES}</h2>
      ${list(larger)}
    </section>
  </main>`;

  return shell({
    title: "Numbers with a page",
    description: `${format(NUMBER_PAGES.length)} integers, each on a page that explains every property it has: the numbers up to ${SMALL_NUMBER_PAGES}, those with the most properties and the first members of every set.`,
    section: "classify",
    stylesheet: ["classify", "numbers"],
    main,
    where: "numbers/",
    crumbs: [["Numbers", "numbers/"]],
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


{
  const doc = await renderPage("index.html", "js/interface/main.js", (d) => d.getElementById("num-form"));
  const w = doc.defaultView;
  const input = doc.getElementById("number");
  const results = doc.getElementById("results");

  // The list goes first (its folder holds the folders of the numbers); it is
  // filled in once every number has been counted.
  outputs.set("numbers/index.html", "");

  for (const [i, n] of NUMBER_PAGES.entries()) {
    input.value = String(n);
    doc.getElementById("num-form").dispatchEvent(new w.Event("submit", { cancelable: true }));
    let done = false;
    for (let waited = 0; waited < 20000 && !done; waited += 20) {
      await sleep(20);
      done = results.querySelector(".results-number")?.textContent === String(n) && Boolean(results.querySelector(".profile"));
    }
    if (!done) throw new Error(`number ${n}: the classifier did not finish`);
    const neighbours = [NUMBER_PAGES[i - 1] ?? null, NUMBER_PAGES[i + 1] ?? null];
    outputs.set(`numbers/${n}/index.html`, numberPage(n, results, neighbours));
  }
  outputs.set("numbers/index.html", numbersIndex());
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

// The map of the site for search engines, and robots.txt that points to it.
for (const [file, content] of Object.entries(siteFiles({ proofs: PROOFS, sets: SETS, numbers: NUMBER_PAGES }))) {
  fs.writeFileSync(path.join(root, file), content);
}

fs.writeFileSync(
  path.join(root, MANIFEST),
  `${JSON.stringify({ hash: inputHash(), files: [...outputs.keys()].sort() }, null, 2)}\n`
);

console.log(`Wrote ${outputs.size} pages (${PROOFS.length} proofs, ${SETS.length} sets, ${NUMBER_PAGES.length} numbers and their list), sitemap.xml and robots.txt; ${katexWarnings.length} KaTeX warnings.`);
process.exit(0);
