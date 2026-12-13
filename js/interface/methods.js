/*
 * Numtax — Methods page.
 *
 * Renders the catalogue of algorithms (one per property) and the building
 * blocks they share. The descriptions come from js/methods/registry.js; the
 * code is the real code, extracted from js/algorithms/ by `npm run build`
 * into js/generated/algorithm-code.json.
 */

import { PROPERTY_REGISTRY, FAMILY_REGISTRY } from "../registry.js";
import { FAMILY_ORDER } from "../families.js";
import { SETS } from "../sets/registry.js";
import { BLOCKS, ALGORITHMS } from "../methods/registry.js";

const CODE_URL = "js/generated/algorithm-code.json";

const list = document.getElementById("algo-list");
const blockList = document.getElementById("block-list");
const search = document.getElementById("algo-search");
const familySelect = document.getElementById("algo-family");
const blockSelect = document.getElementById("algo-block");
const count = document.getElementById("algo-count");
const toggleAll = document.getElementById("algo-toggle-all");

const SET_BY_KEY = new Map(SETS.filter((set) => set.key).map((set) => [set.key, set]));
const BLOCK_BY_ID = new Map(BLOCKS.map((block) => [block.id, block]));

/* ───────────── text helpers ───────────── */

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// `code` spans in the descriptions; everything else is plain text.
function prose(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");
}

function formula(tex) {
  if (window.katex) {
    try {
      return window.katex.renderToString(tex, { throwOnError: false, displayMode: false });
    } catch {
      /* shown as text below */
    }
  }
  return `<code>${escapeHtml(tex)}</code>`;
}

/* A small highlighter for the code of js/algorithms/: comments, strings,
   numbers (BigInt included) and keywords. */
const KEYWORDS = new Set(
  "break case catch const continue default do else export for function if import in let new of return switch throw try typeof while".split(" ")
);

function highlight(code) {
  const pattern = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(\d[\d_]*n?|0x[\da-f]+n?)\b|\b([A-Za-z_$][\w$]*)\b/gi;
  let html = "";
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    html += escapeHtml(code.slice(last, match.index));
    const [text, comment, string, number, word] = match;
    if (comment) html += `<span class="tok-comment">${escapeHtml(text)}</span>`;
    else if (string) html += `<span class="tok-string">${escapeHtml(text)}</span>`;
    else if (number) html += `<span class="tok-number">${escapeHtml(text)}</span>`;
    else if (word && KEYWORDS.has(word)) html += `<span class="tok-keyword">${text}</span>`;
    else if (word && /^(true|false|null|undefined|Infinity|NaN)$/.test(word)) html += `<span class="tok-number">${text}</span>`;
    else html += escapeHtml(text);
    last = match.index + text.length;
  }
  return html + escapeHtml(code.slice(last));
}

/* ───────────── code graph ───────────── */

let CODE = null;

// The functions a building block is made of -> its id. Reaching one of them
// means relying on that block; the helpers behind them belong to the block.
const owner = new Map();
for (const block of BLOCKS) for (const id of block.functions) owner.set(id, block.id);

// What a piece of code needs: its own helpers (shown with it) and the
// building blocks it relies on (linked, not repeated).
function dependencies(rootIds, ownBlock = null) {
  const helpers = [];
  const blocks = new Set();
  const seen = new Set(rootIds);
  const queue = [...rootIds];

  while (queue.length) {
    const id = queue.shift();
    for (const dep of CODE.declarations[id]?.deps ?? []) {
      if (seen.has(dep)) continue;
      seen.add(dep);
      const block = owner.get(dep);
      if (block && block !== ownBlock) {
        blocks.add(block);
        continue;
      }
      helpers.push(dep);
      queue.push(dep);
    }
  }
  return { helpers, blocks: [...blocks] };
}

function blocksOf(key) {
  const main = CODE.properties[key];
  const own = owner.get(main);
  const { blocks } = dependencies([main], own ?? null);
  return own ? [own, ...blocks.filter((b) => b !== own)] : blocks;
}

function sourceLink(declaration) {
  return `js/algorithms/${declaration.file}`;
}

function codeFigure(id, { open = true } = {}) {
  const d = CODE.declarations[id];
  if (!d) return "";
  const body = `<pre class="algo-code"><code>${highlight(d.code)}</code></pre>`;
  const caption = `<span class="algo-code-name">${escapeHtml(d.name)}</span>` +
    `<a class="algo-code-file" href="${sourceLink(d)}" target="_blank" rel="noopener">${escapeHtml(d.file)}, line ${d.line}</a>`;

  return open
    ? `<figure class="algo-code-figure"><figcaption>${caption}</figcaption>${body}</figure>`
    : `<details class="algo-helper"><summary>${caption}</summary>${body}</details>`;
}

/* ───────────── algorithm cards ───────────── */

// The headline cost shown on a closed card: the first clause of the time.
function shortTime(time) {
  return time.split(/[,:]/)[0].replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function costList(entry) {
  return `
    <dl class="algo-cost">
      <div><dt>Time</dt><dd>${prose(entry.time)}</dd></div>
      <div><dt>Memory</dt><dd>${prose(entry.space)}</dd></div>
      ${entry.limit ? `<div><dt>Limit</dt><dd>${prose(entry.limit)}</dd></div>` : ""}
    </dl>`;
}

function blockLinks(ids) {
  if (!ids.length) return "";
  return `<p class="algo-builds"><span class="algo-builds-label">Builds on</span>${ids
    .map((id) => `<a class="algo-chip" href="#block-${id}">${escapeHtml(BLOCK_BY_ID.get(id).title)}</a>`)
    .join("")}</p>`;
}

function exampleOf(set) {
  const terms = set?.terms ?? [];
  return terms.find((t) => t > 1) ?? terms[0];
}

function cardBody(property) {
  const entry = ALGORITHMS[property.key];
  const main = CODE.properties[property.key];
  const own = owner.get(main) ?? null;
  const { helpers } = dependencies([main], own);
  const set = SET_BY_KEY.get(property.key);
  const example = exampleOf(set);

  const links = [
    set ? `<a href="sets/${set.id}/">The set: ${escapeHtml(set.name)} →</a>` : "",
    example !== undefined ? `<a href="index.html?n=${example}">Classify ${example.toLocaleString("en-US")} →</a>` : "",
  ].filter(Boolean).join("");

  return `
    <div class="algo-definition">
      <p>${escapeHtml(property.description)}</p>
      <p class="algo-formula">${formula(property.formula)}</p>
    </div>
    <h4>How it is decided</h4>
    <p>${prose(entry.how)}</p>
    ${costList(entry)}
    ${blockLinks(blocksOf(property.key))}
    <h4>Code</h4>
    ${codeFigure(main)}
    ${helpers.length ? `<p class="algo-helpers-label">Helpers it uses</p>${helpers.map((id) => codeFigure(id, { open: false })).join("")}` : ""}
    <p class="algo-links">${links}</p>`;
}

function makeCard(property) {
  const entry = ALGORITHMS[property.key];
  const family = FAMILY_REGISTRY[property.family];
  const card = document.createElement("details");
  card.className = "algo-card";
  card.id = property.key;

  card.innerHTML = `
    <summary class="algo-summary">
      <span class="algo-title">
        <span class="algo-name">${escapeHtml(property.label)}</span>
        <code class="algo-fn">${escapeHtml(CODE.declarations[CODE.properties[property.key]].name)}</code>
      </span>
      <span class="algo-time">${prose(shortTime(entry.time))}</span>
    </summary>
    <div class="algo-body"></div>`;

  card.dataset.family = property.family;
  card.dataset.blocks = blocksOf(property.key).join(" ");
  card.dataset.search = [
    property.label, property.key, family.label, property.description, entry.how,
    CODE.declarations[CODE.properties[property.key]].name,
    ...blocksOf(property.key).map((id) => BLOCK_BY_ID.get(id).title),
  ].join(" ").toLowerCase();

  return card;
}

function renderBody(card) {
  if (card.dataset.rendered) return;
  const property = PROPERTY_REGISTRY.find((p) => p.key === card.id);
  card.querySelector(".algo-body").innerHTML = cardBody(property);
  card.dataset.rendered = "true";
}

/* ───────────── building blocks ───────────── */

function makeBlock(block, users) {
  const { helpers, blocks } = dependencies(block.functions, block.id);
  const section = document.createElement("article");
  section.className = "block-card";
  section.id = `block-${block.id}`;

  section.innerHTML = `
    <header class="block-header">
      <h3>${escapeHtml(block.title)}</h3>
      <p class="block-summary">${prose(block.summary)}</p>
    </header>
    ${block.text.map((p) => `<p>${prose(p)}</p>`).join("")}
    <p class="block-correct"><strong>Why it is exact.</strong> ${prose(block.correctness)}</p>
    ${costList(block)}
    ${blockLinks(blocks)}
    <details class="block-code">
      <summary>Code (${block.functions.length + helpers.length} ${block.functions.length + helpers.length === 1 ? "function" : "functions and constants"})</summary>
      ${block.functions.map((id) => codeFigure(id)).join("")}
      ${helpers.map((id) => codeFigure(id, { open: false })).join("")}
    </details>
    <details class="block-users">
      <summary>Used by ${users.length} ${users.length === 1 ? "property" : "properties"}</summary>
      <p>${users.map((p) => `<a href="#${p.key}">${escapeHtml(p.label)}</a>`).join(", ")}</p>
    </details>`;

  return section;
}

/* ───────────── list, filters, address ───────────── */

let cards = [];

function familyOrder(property) {
  return FAMILY_ORDER.indexOf(property.family);
}

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  const family = familySelect.value;
  const block = blockSelect.value;
  let shown = 0;

  for (const card of cards) {
    const visible =
      (family === "all" || card.dataset.family === family) &&
      (block === "all" || card.dataset.blocks.split(" ").includes(block)) &&
      query.split(/\s+/).every((word) => card.dataset.search.includes(word));
    card.hidden = !visible;
    if (visible) shown++;
  }

  for (const heading of list.querySelectorAll(".algo-group")) {
    const group = heading.dataset.family;
    heading.hidden = !cards.some((card) => !card.hidden && card.dataset.family === group);
  }

  count.textContent = shown === cards.length
    ? `${cards.length} algorithms`
    : `${shown} of ${cards.length} algorithms`;

  updateToggle();
}

function updateToggle() {
  const visible = cards.filter((card) => !card.hidden);
  const allOpen = visible.length > 0 && visible.every((card) => card.open);
  toggleAll.hidden = visible.length === 0;
  toggleAll.textContent = allOpen ? "Collapse all" : "Expand all";
  toggleAll.dataset.state = allOpen ? "open" : "closed";
}

function openFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const card = id && document.getElementById(id);
  if (!card || !card.classList.contains("algo-card")) return;
  card.hidden = false;
  card.open = true;
  renderBody(card);
  card.scrollIntoView({ block: "start" });
  updateToggle();
}

async function initialize() {
  const response = await fetch(new URL(CODE_URL, document.baseURI).href);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  CODE = await response.json();

  // Filters.
  for (const key of FAMILY_ORDER) {
    familySelect.append(new Option(FAMILY_REGISTRY[key].label, key));
  }
  for (const block of BLOCKS) blockSelect.append(new Option(block.title, block.id));

  // Cards, grouped by family.
  const properties = [...PROPERTY_REGISTRY].sort((a, b) => familyOrder(a) - familyOrder(b));
  const fragment = document.createDocumentFragment();
  let current = null;

  for (const property of properties) {
    if (property.family !== current) {
      current = property.family;
      const heading = document.createElement("h3");
      heading.className = "algo-group";
      heading.dataset.family = current;
      heading.textContent = FAMILY_REGISTRY[current].label;
      fragment.append(heading);
    }
    const card = makeCard(property);
    cards.push(card);
    fragment.append(card);
  }
  list.replaceChildren(fragment);

  // Building blocks, with the properties that use them.
  blockList.replaceChildren(
    ...BLOCKS.map((block) =>
      makeBlock(block, properties.filter((p) => blocksOf(p.key).includes(block.id)))
    )
  );

  list.addEventListener("toggle", (event) => {
    if (event.target.classList?.contains("algo-card")) {
      if (event.target.open) renderBody(event.target);
      updateToggle();
    }
  }, true);

  toggleAll.addEventListener("click", () => {
    const open = toggleAll.dataset.state !== "open";
    for (const card of cards) {
      if (card.hidden) continue;
      card.open = open;
      if (open) renderBody(card);
    }
    updateToggle();
  });

  search.addEventListener("input", applyFilters);
  familySelect.addEventListener("change", applyFilters);
  blockSelect.addEventListener("change", applyFilters);
  window.addEventListener("hashchange", openFromHash);

  applyFilters();
  openFromHash();
}

initialize().catch((error) => {
  console.error("Numtax Methods: could not load the algorithms.", error);
  count.textContent = "The algorithms could not be loaded.";
});
