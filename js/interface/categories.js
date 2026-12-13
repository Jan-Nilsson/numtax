/*
 * Numtax — Categories page
 *
 * Reads js/categories/data.json, generated and checked by
 * scripts/check-categories.mjs, and the registries of sets, relations and
 * proofs. Nothing on this page is computed from a finite check in the
 * browser: every status comes from the generated data.
 */

import { SETS } from "../sets/registry.js";
import { RELATIONS } from "../sets/relations.js";
import { PROOFS } from "../proofs/registry.js";
import { FAMILIES, FAMILY_ORDER } from "../families.js";
import { initMap } from "./categories-map.js";

const SET = new Map(SETS.map((s) => [s.id, s]));
const PROOF = new Map(PROOFS.map((p) => [p.id, p]));
const SVG_NS = "http://www.w3.org/2000/svg";

const STATUS = {
  T: { label: "Proved", long: "Established, every step proved in this library." },
  C: { label: "Cited", long: "Established using a theorem quoted from the literature." },
  R: { label: "Refuted", long: "False: an integer of A that is not in B is shown." },
  O: { label: "Open", long: "Depends on an open problem (whether an odd perfect number exists)." },
  U: { label: "Not established", long: "No proof and no counterexample are known here." },
};

const KIND_TEXT = {
  definition: "by definition",
  product: "intersection",
  coproduct: "union",
  partition: "partition",
  difference: "difference",
  exhaustion: "checked member by member",
};

let data = null;
let index = null;

/* ── small DOM helpers ── */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity)) if (child !== null && child !== undefined && child !== false)
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  return node;
}
const setName = (id) => SET.get(id)?.name ?? id;
const setLink = (id) => el("a", { href: `sets/${id}/` }, setName(id));
const proofHref = (id) => `proofs/${id}/`;
function proofLink(id, text) {
  if (id === "definition") return el("span", { class: "cat-muted" }, text ?? "by definition");
  const proof = PROOF.get(id);
  return el("a", { href: proofHref(id), title: proof?.title }, text ?? proof?.title ?? id);
}
const fmt = (n) => Number(n).toLocaleString("en-US");
const badge = (code) => el("span", { class: `cat-badge cat-${code}`, title: STATUS[code].long }, STATUS[code].label);

function typeset(root) {
  const render = () => root.querySelectorAll("[data-tex]").forEach((node) => {
    if (node.dataset.done) return;
    try {
      window.katex.render(node.dataset.tex, node, { throwOnError: false, displayMode: false });
      node.dataset.done = "1";
    } catch { node.textContent = node.dataset.tex; }
  });
  if (window.katex) render();
  else window.addEventListener("load", () => window.katex && render(), { once: true });
}

/* ── status lookup ── */
const statusOf = (a, b) => data.status[index.get(a)][index.get(b)];
function witnessOf(a, b) {
  const i = index.get(a), j = index.get(b);
  const row = data.status[i];
  let k = 0;
  for (let c = 0; c < j; c++) if (row[c] === "R") k++;
  return data.refutations[i][k];
}

/* ── 01 stats ── */
function renderStats() {
  const c = data.counts;
  const items = [
    ["Objects", data.sets.length],
    ["Inclusions established", (c.T || 0) + (c.C || 0)],
    ["Refuted", c.R || 0],
    ["Open", c.O || 0],
    ["Not established", c.U || 0],
    ["Hasse edges", data.hasse.covers.length],
  ];
  document.getElementById("cat-stats").replaceChildren(
    ...items.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, fmt(v)))),
  );
  document.getElementById("cat-scan-limit").textContent = fmt(data.scanLimit);
  document.getElementById("cat-generator-terms").textContent = fmt(data.generatorTerms);
  document.getElementById("cat-functor-limit").textContent = fmt(data.functorLimit);
}

/* ── 02 explorer ── */
const familySelect = () => document.getElementById("cat-family");
const setSelect = () => document.getElementById("cat-set");

function fillSelectors() {
  for (const key of FAMILY_ORDER)
    familySelect().append(el("option", { value: key }, FAMILIES[key].label));
  familySelect().addEventListener("change", () => fillSets(null, true));
  setSelect().addEventListener("change", () => focus(setSelect().value, true));
  fillSets(focusId);
}

function fillSets(selected, autofocus = false) {
  const family = familySelect().value;
  const groups = FAMILY_ORDER.filter((key) => family === "all" || key === family);
  const select = setSelect();
  select.replaceChildren();
  for (const key of groups) {
    const group = el("optgroup", { label: FAMILIES[key].label });
    for (const id of data.sets) if (SET.get(id)?.family === key) group.append(el("option", { value: id }, setName(id)));
    if (group.children.length) select.append(group);
  }
  const current = selected && [...select.options].some((o) => o.value === selected) ? selected : select.options[0]?.value;
  if (current) { select.value = current; if (autofocus) focus(current, true); }
}

/* Layers of the up-set (above) and down-set (below) of a set. */
function neighbourhood(id) {
  const i = index.get(id);
  const n = data.sets.length;
  const inc = (a, b) => "TC".includes(data.status[a][b]);
  const up = [], down = [];
  for (let j = 0; j < n; j++) if (j !== i) { if (inc(i, j)) up.push(j); else if (inc(j, i)) down.push(j); }
  // Level = length of the longest chain from the focus.
  const level = new Map([[i, 0]]);
  const depth = (j, dir) => {
    if (level.has(j)) return level.get(j);
    let best = 1;
    const pool = dir > 0 ? up : down;
    for (const k of pool)
      if (k !== j && (dir > 0 ? inc(k, j) : inc(j, k))) best = Math.max(best, depth(k, dir) + 1);
    level.set(j, best);
    return best;
  };
  up.forEach((j) => depth(j, 1));
  down.forEach((j) => depth(j, -1));
  const covers = data.hasse.covers
    .map(([a, b]) => [index.get(data.hasse.classes[a][0]), index.get(data.hasse.classes[b][0])])
    .filter(([a, b]) => {
      const shown = (x) => x === i || up.includes(x) || down.includes(x);
      return shown(a) && shown(b);
    });
  return { i, up, down, level, covers };
}

function drawDiagram(id) {
  const figure = document.getElementById("cat-diagram");
  const { i, up, down, level, covers } = neighbourhood(id);
  const rows = new Map();
  const put = (j, r) => { if (!rows.has(r)) rows.set(r, []); rows.get(r).push(j); };
  put(i, 0);
  up.forEach((j) => put(j, -level.get(j)));
  down.forEach((j) => put(j, level.get(j)));
  const keys = [...rows.keys()].sort((a, b) => a - b);
  for (const k of keys) rows.get(k).sort((a, b) => setName(data.sets[a]).localeCompare(setName(data.sets[b])));

  const NODE_W = 168, NODE_H = 34, GAP_X = 18, GAP_Y = 58, WRAP_Y = 14;
  // A long level wraps onto several lines, as many nodes per line as fit.
  const room = Math.max((figure.clientWidth || 960) - 36, NODE_W);
  const perLine = Math.max(2, Math.min(8, Math.floor((room + GAP_X) / (NODE_W + GAP_X))));
  const lines = [];
  for (const k of keys) {
    const row = rows.get(k);
    for (let c = 0; c < row.length; c += perLine) lines.push({ nodes: row.slice(c, c + perLine), first: c === 0 });
  }
  const widest = Math.max(...lines.map((l) => l.nodes.length));
  const width = Math.max(widest * (NODE_W + GAP_X) - GAP_X, NODE_W) + 24;
  const pos = new Map();
  let y = 12;
  lines.forEach((line, r) => {
    if (r) y += line.first ? GAP_Y : WRAP_Y;
    const total = line.nodes.length * (NODE_W + GAP_X) - GAP_X;
    line.nodes.forEach((j, c) => pos.set(j, { x: (width - total) / 2 + c * (NODE_W + GAP_X), y }));
    y += NODE_H;
  });
  const height = y + 12;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Hasse diagram around ${setName(id)}: ${up.length} sets contain it, it contains ${down.length}.`);

  for (const [a, b] of covers) {
    const p = pos.get(a), q = pos.get(b);
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", p.x + NODE_W / 2); line.setAttribute("y1", p.y);
    line.setAttribute("x2", q.x + NODE_W / 2); line.setAttribute("y2", q.y + NODE_H);
    line.setAttribute("class", `cat-edge cat-edge-${data.status[a][b]}`);
    const title = document.createElementNS(SVG_NS, "title");
    title.textContent = `${setName(data.sets[a])} ⊆ ${setName(data.sets[b])} (${STATUS[data.status[a][b]].label.toLowerCase()})`;
    line.append(title);
    svg.append(line);
  }
  for (const [j, p] of pos) {
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", `cat-node${j === i ? " is-focus" : ""}`);
    g.setAttribute("transform", `translate(${p.x} ${p.y})`);
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    const name = setName(data.sets[j]);
    g.setAttribute("aria-label", j === i ? `${name} (selected)` : `Go to ${name}`);
    const rect = document.createElementNS(SVG_NS, "rect");
    rect.setAttribute("width", NODE_W); rect.setAttribute("height", NODE_H); rect.setAttribute("rx", 7);
    const text = document.createElementNS(SVG_NS, "text");
    text.setAttribute("x", NODE_W / 2); text.setAttribute("y", NODE_H / 2);
    text.textContent = name.length > 24 ? `${name.slice(0, 23)}…` : name;
    const title = document.createElementNS(SVG_NS, "title");
    title.textContent = name;
    g.append(title, rect, text);
    const go = () => { if (j !== i) focus(data.sets[j], true); };
    g.addEventListener("click", go);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    svg.append(g);
  }

  const caption = el("figcaption", {},
    up.length || down.length
      ? `${setName(id)}: contained in ${up.length} ${up.length === 1 ? "set" : "sets"}, contains ${down.length}.`
      : `${setName(id)}: no established inclusion with another set of the catalogue.`);
  figure.replaceChildren(el("div", { class: "cat-diagram-scroll" }, svg), caption);
}

function describeStep(step) {
  if (step.p) return el("li", {}, setLink(step.p), " = ", ...joinSets(step.of, " ∩ "), " (", proofLink(step.by, "product"), ")");
  if (step.c) return el("li", {}, setLink(step.c), " = ", ...joinSets(step.of, " ∪ "), " (", proofLink(step.by, "union"), ")");
  const kind = KIND_TEXT[step.k];
  const exc = RELATIONS.find((r) => r.type === "subset" && r.from === step.f && r.to === step.t && r.exceptions.length);
  return el("li", {},
    setLink(step.f), " ⊆ ", setLink(step.t),
    exc ? ` apart from ${exc.exceptions.join(", ")}` : "",
    " · ",
    step.by === "definition" ? el("span", { class: "cat-muted" }, kind) : proofLink(step.by, kind && step.k !== "subset" ? `${kind}: ${PROOF.get(step.by)?.title}` : undefined),
  );
}
function joinSets(ids, sep) {
  const out = [];
  ids.forEach((id, k) => { if (k) out.push(sep); out.push(setLink(id)); });
  return out;
}

function pairRow(a, b, code) {
  const li = el("li", { class: "cat-pair" }, badge(code), " ", setLink(b === focusId ? a : b));
  if (code === "T" || code === "C") {
    const steps = data.justifications[`${a}|${b}`] || [];
    const why = el("details", { class: "cat-why" }, el("summary", {}, steps.length === 1 ? "Why" : `Why (${steps.length} steps)`),
      el("ol", {}, steps.map(describeStep)));
    li.append(" ", why);
  }
  if (code === "R") {
    const x = witnessOf(a, b);
    li.append(" ", el("span", { class: "cat-muted" }, `${fmt(x)} is in ${setName(a)}, not in ${setName(b)}`));
  }
  return li;
}

/* A pair shown as a full statement, for lists that mix both directions. */
function statementRow(a, b, code) {
  const side = (id) => (id === focusId ? el("strong", {}, setName(id)) : setLink(id));
  return el("li", { class: "cat-pair" }, badge(code), " ", side(a), " ⊆ ", side(b), "?");
}

let focusId = null;
function focus(id, updateHash) {
  focusId = id;
  if (setSelect().value !== id) {
    if (![...setSelect().options].some((o) => o.value === id)) { familySelect().value = "all"; fillSets(id); }
    setSelect().value = id;
  }
  drawDiagram(id);

  const n = data.sets.length, i = index.get(id);
  const above = [], below = [], openUp = [], openDown = [], unknownUp = [], unknownDown = [], refuted = [];
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    const b = data.sets[j];
    const out = data.status[i][j], inn = data.status[j][i];
    if ("TC".includes(out)) above.push([id, b, out]);
    if ("TC".includes(inn)) below.push([b, id, inn]);
    if (out === "O") openUp.push([id, b, out]);
    if (inn === "O") openDown.push([b, id, inn]);
    if (out === "U") unknownUp.push([id, b, out]);
    if (inn === "U") unknownDown.push([b, id, inn]);
    if (out === "R") refuted.push([id, b, out]);
  }
  const byName = (list, other) => list.sort((p, q) => setName(p[other]).localeCompare(setName(q[other])));
  const block = (title, list, note, open = true, row = pairRow) => list.length
    ? el("details", { class: "cat-block", open: open ? "" : null },
        el("summary", {}, `${title} `, el("span", { class: "cat-count" }, String(list.length))),
        note ? el("p", { class: "cat-note" }, note) : null,
        el("ul", { class: "cat-pairs" }, list.map(([a, b, c]) => row(a, b, c))))
    : null;

  const set = SET.get(id);
  const notes = data.notes.filter((r) => r.from === id || r.to === id)
    .filter((r) => !"TC".includes(statusOf(r.from, r.to)));
  const header = el("header", { class: "cat-detail-head" },
    el("h3", {}, setName(id)),
    el("p", {}, set?.definition ?? ""),
    el("p", { class: "cat-detail-links" }, el("a", { href: `sets/${id}/` }, "Set page"),
      data.possiblyEmpty[id] ? [" · ", proofLink(data.possiblyEmpty[id], "Not known to be non-empty")] : null,
      data.completeFinite[id] ? [" · ", proofLink(data.completeFinite[id].proof, `Complete list: ${data.completeFinite[id].members.map(fmt).join(", ")}`)] : null));

  // replaceChildren(null) would print "null": empty blocks are dropped.
  document.getElementById("cat-detail").replaceChildren(...[
    header,
    block(`Contained in`, byName(above, 1)),
    block(`Contains`, byName(below, 0)),
    block(`Open`, byName(openUp, 1).concat(byName(openDown, 0)),
      "Each of these inclusions depends on whether an odd perfect number exists.", false, statementRow),
    block(`Not established`, byName(unknownUp, 1).concat(byName(unknownDown, 0)),
      "Neither a proof nor a counterexample is known here.", false, statementRow),
    notes.length ? el("div", { class: "cat-block cat-footnotes" },
      el("p", { class: "cat-note" }, "Inclusions with exceptions, which are not arrows:"),
      el("ul", {}, notes.map((r) => el("li", {}, setLink(r.from), " ⊆ ", setLink(r.to), ` apart from ${r.except.join(", ")} · `, proofLink(r.by, "proof"))))) : null,
    block(`Not contained in`, byName(refuted, 1), "Each line shows a counterexample.", false),
  ].filter(Boolean));
  if (updateHash) history.replaceState(null, "", `#set=${id}`);
}

/* ── 03 legend and undecided pairs ── */
function renderPairs() {
  const c = data.counts;
  document.getElementById("cat-legend").replaceChildren(...Object.keys(STATUS).map((code) =>
    el("li", {}, badge(code), " ", el("span", {}, STATUS[code].long), " ", el("span", { class: "cat-count" }, fmt(c[code] || 0)))));
  const list = [];
  data.sets.forEach((a, i) => data.sets.forEach((b, j) => { if (data.status[i][j] === "U") list.push([a, b]); }));
  list.sort((p, q) => setName(p[0]).localeCompare(setName(q[0])) || setName(p[1]).localeCompare(setName(q[1])));
  const box = document.querySelector("#cat-unknown .cat-disclosure-body");
  box.replaceChildren(el("ul", { class: "cat-pairs cat-columns" }, list.map(([a, b]) =>
    el("li", {}, el("a", { href: `#set=${a}`, "data-set": a }, setName(a)), " ⊆ ", setLink(b), "?"))));
  document.querySelector("#cat-unknown summary").textContent = `Inclusions not established (${fmt(list.length)})`;
  box.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-set]");
    if (!link) return;
    e.preventDefault();
    focus(link.dataset.set, true);
    document.getElementById("explorer").scrollIntoView({ behavior: "smooth" });
  });
}

/* ── 04 products and coproducts ── */
function renderLimits() {
  const head = (...cols) => el("thead", {}, el("tr", {}, cols.map((c) => el("th", { scope: "col" }, c))));
  const products = [...data.products].sort((p, q) => setName(p.set).localeCompare(setName(q.set)));
  document.getElementById("cat-products").replaceChildren(
    head("Set", "Product of", "Justification"),
    el("tbody", {}, products.map((p) => el("tr", {},
      el("th", { scope: "row" }, setLink(p.set)),
      el("td", {}, ...joinSets(p.of, " ∩ ")),
      el("td", {}, proofLink(p.proof, p.proof === "definition" ? "definition" : "proof"))))));
  const rows = [
    ...data.coproducts.map((c) => ({ whole: setLink(c.set), parts: c.of, extra: c.extra, proof: c.proof, partition: !!c.partition })),
    ...data.partitionsOfN.map((p) => ({ whole: p.whole === "naturals0" ? "ℕ₀ = {0, 1, 2, …}" : "ℕ = {1, 2, 3, …}", parts: p.parts, extra: p.extra, proof: p.proof, partition: true })),
  ];
  document.getElementById("cat-coproducts").replaceChildren(
    head("Whole", "Pieces", "Kind", "Proof"),
    el("tbody", {}, rows.map((r) => el("tr", {},
      el("th", { scope: "row" }, r.whole),
      el("td", {}, ...joinSets(r.parts, r.partition ? " ⊔ " : " ∪ "), r.extra.length ? ` ⊔ {${r.extra.join(", ")}}` : ""),
      el("td", {}, r.partition ? "Partition" : "Union"),
      el("td", {}, proofLink(r.proof, "proof"))))));
}

/* ── 05 correspondences ── */
function renderMaps() {
  const maps = RELATIONS.filter((r) => r.type === "map");
  const table = document.getElementById("cat-maps");
  table.replaceChildren(
    el("thead", {}, el("tr", {}, ["From", "To", "Map", "Notes", "Proof"].map((c) => el("th", { scope: "col" }, c)))),
    el("tbody", {}, maps.map((m) => el("tr", {},
      el("th", { scope: "row" }, setLink(m.from)),
      el("td", {}, setLink(m.to)),
      el("td", {}, el("span", { class: "cat-tex", "data-tex": m.via.tex }, m.via.tex)),
      el("td", { class: "cat-muted" },
        [m.skip.length ? `defined on all but ${m.skip.join(", ")}` : "", m.missing.length ? `misses ${m.missing.join(", ")}` : "onto"]
          .filter(Boolean).join("; ")),
      el("td", {}, proofLink(m.proof, "proof"))))));
  typeset(table);
}

/* ── start ── */
async function start() {
  try {
    const response = await fetch(new URL("js/categories/data.json", document.baseURI).href);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
  } catch (error) {
    document.getElementById("cat-diagram").replaceChildren(el("p", { class: "cat-empty" }, "The category data could not be loaded."));
    console.error("Numtax Categories:", error);
    return;
  }
  index = new Map(data.sets.map((id, i) => [id, i]));
  const fromHash = decodeURIComponent(location.hash.match(/^#set=([\w-]+)/)?.[1] ?? "");
  focusId = index.has(fromHash) ? fromHash : "twin-primes";
  renderStats();
  fillSelectors();
  focus(focusId, false);
  renderPairs();
  renderLimits();
  renderMaps();
  initMap(document.getElementById("cat-map"), {
    data, SET, FAMILIES, FAMILY_ORDER, RELATIONS, typeset,
    onExplore: (id) => {
      focus(id, true);
      document.getElementById("explorer").scrollIntoView({ behavior: "smooth", block: "start" });
    },
  });
  typeset(document.getElementById("functors"));
  window.addEventListener("hashchange", () => {
    const id = location.hash.match(/^#set=([\w-]+)/)?.[1];
    if (id && index.has(id) && id !== focusId) focus(id, false);
  });
}

start();
