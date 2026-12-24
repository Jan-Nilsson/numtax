import { SETS, FAMILIES } from "../sets/registry.js";
import { RELATIONS, PARTITIONS } from "../sets/relations.js";
import { PROOFS, STATUSES } from "../proofs/registry.js";

const list = document.getElementById("sets-list");
const count = document.getElementById("sets-count");
const searchInput = document.getElementById("set-search");
const chipBar = document.getElementById("set-families");
const subChipBar = document.getElementById("set-subfamilies");
const clearButton = document.getElementById("sets-clear");

const ALL = "all";

const state = {
  query: "",
  family: ALL,
  subfamily: ALL,
};

/* ───────────── Search index ───────────── */

function normalize(text) {
  return String(text)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase();
}

function tokenize(text) {
  return normalize(text).split(/[\s,;]+/).filter(Boolean);
}

const INDEX = SETS.map((set, order) => ({
  set,
  order,
  name: normalize(set.name),
  keywords: normalize(set.keywords.join(" | ")),
  family: normalize(`${set.familyLabel} ${set.subfamilyLabel}`),
  body: normalize([set.definition, set.note ?? ""].join(" ")),
  terms: new Set(set.terms.map(String)),
}));

const BY_ID = new Map(SETS.map((set) => [set.id, set]));

const PROOFS_BY_SET = new Map();

for (const proof of PROOFS) {
  for (const id of proof.sets ?? []) {
    if (!PROOFS_BY_SET.has(id)) PROOFS_BY_SET.set(id, []);
    PROOFS_BY_SET.get(id).push(proof);
  }
}

/*
 * Every token must match somewhere (AND). The score decides the order:
 * name > keyword/alias > number among the first terms > family > text.
 */
function scoreEntry(entry, tokens) {
  let total = 0;

  for (const token of tokens) {
    let best = 0;

    if (entry.name.includes(token)) {
      const atWordStart = new RegExp(`(^|[^a-z0-9])${escapeRegExp(token)}`).test(entry.name);
      best = atWordStart ? 12 : 8;
    } else if (entry.keywords.includes(token)) {
      best = 6;
    } else if (entry.terms.has(token)) {
      best = 5;
    } else if (entry.family.includes(token)) {
      best = 3;
    } else if (entry.body.includes(token)) {
      best = 2;
    }

    if (best === 0) return 0;
    total += best;
  }

  return total;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function search() {
  const tokens = tokenize(state.query);

  let results = INDEX
    .filter((entry) => state.family === ALL || entry.set.family === state.family)
    .filter((entry) => state.subfamily === ALL || entry.set.subfamily === state.subfamily)
    .map((entry) => ({ entry, score: tokens.length ? scoreEntry(entry, tokens) : 1 }))
    .filter((item) => item.score > 0);

  if (tokens.length) {
    results.sort((a, b) => b.score - a.score || a.entry.order - b.entry.order);
  }

  return results.map((item) => item.entry.set);
}

/* ───────────── Rendering ───────────── */

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;

  return element;
}

/*
 * Renders LaTeX with KaTeX. If KaTeX is unavailable (offline, blocked CDN)
 * the raw LaTeX is shown instead, so the definition is never lost.
 *
 * With 131 cards the formulas alone are more than 20,000 elements, so a
 * formula is typeset when its card comes near the screen (the raw LaTeX is
 * there until then, and for readers without JavaScript layout it is short).
 * Without IntersectionObserver every formula is typeset at once.
 */
function typeset(element) {
  const tex = element.dataset.tex;
  if (tex === undefined) return;
  delete element.dataset.tex;

  if (window.katex) {
    try {
      window.katex.render(tex, element, {
        displayMode: element.dataset.display === "true",
        throwOnError: false,
        strict: "ignore",
      });
    } catch (error) {
      element.textContent = tex;
    }
  }
}

const mathObserver =
  typeof IntersectionObserver === "function"
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            mathObserver.unobserve(entry.target);
            entry.target.querySelectorAll("[data-tex]").forEach(typeset);
          }
        },
        { rootMargin: "600px 0px" }
      )
    : null;

function watchMath(card) {
  if (mathObserver) mathObserver.observe(card);
  else card.querySelectorAll("[data-tex]").forEach(typeset);
}

function createMath(tex, className, label, displayMode = true, tag = "div") {
  const element = createElement(tag, className, tex);

  element.dataset.tex = tex;
  element.dataset.display = String(displayMode);
  if (label) element.dataset.label = label;
  element.title = tex;

  return element;
}

const STATUS_TITLES = {
  proven: "Established in the literature",
  conjectured: "Believed to be true, not proved",
  empirical: "Measured on a finite range only",
  open: "Not known",
};

function formatApprox(value) {
  if (value === 0 || value === 1) return null;

  return `≈ ${value.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
}

function createDensity(density, asymptotic) {
  const block = createElement("div", "set-density");
  const row = createElement("p", "set-density-row");

  row.append(createElement("span", "set-density-label", "Density"));

  const parts = [];

  if (density.kind === "none") {
    parts.push(createElement("span", "set-density-approx", "no limit exists"));
  }

  if (density.value) {
    parts.push(createMath(density.value, "set-density-value", null, false, "span"));
  }

  const approx = density.approx !== null && density.approx !== undefined
    ? formatApprox(density.approx)
    : null;

  if (approx) {
    parts.push(createElement("span", "set-density-approx", approx));
  }

  row.append(...parts);

  const kind = density.kind === "none"
    ? `upper density > ${density.upperAbove}, lower density < ${density.lowerBelow}`
    : "";
  // Density 0 that follows from sparseness is routine, so it is shown quietly.
  const routineZero = density.status === "proven" && density.approx === 0;
  const status = createElement(
    "span",
    `set-status set-status--${density.status}${routineZero ? " set-status--quiet" : ""}`,
    density.status
  );

  status.title = STATUS_TITLES[density.status] ?? "";
  row.append(status);

  if (kind) row.append(createElement("span", "set-density-kind", kind));

  block.append(row);

  if (density.source) {
    block.append(createElement("p", "set-density-source", density.source));
  }

  if (asymptotic) {
    const count = createElement("p", "set-density-row set-asymptotic");

    count.append(createElement("span", "set-density-label", "Members ≤ x"));
    count.append(createMath("\\sim " + asymptotic.tex, "set-density-value", null, false, "span"));

    const proof = proofLink(asymptotic.proof);

    if (proof) count.append(proof);

    block.append(count);
  }

  return block;
}

/* ───────────── Relations between sets ───────────── */

const PROOF_BY_ID = new Map(PROOFS.map((proof) => [proof.id, proof]));
const RELATIONS_BY_SET = new Map();

function relationsOf(id) {
  if (!RELATIONS_BY_SET.has(id)) {
    RELATIONS_BY_SET.set(id, {
      containedIn: [],
      contains: [],
      equalTo: [],
      disjointFrom: [],
      mapsTo: [],
      imageOf: [],
      partitions: [],
    });
  }

  return RELATIONS_BY_SET.get(id);
}

for (const relation of RELATIONS) {
  if (relation.type === "subset") {
    relationsOf(relation.from).containedIn.push({ id: relation.to, relation });
    relationsOf(relation.to).contains.push({ id: relation.from, relation });
  } else if (relation.type === "equal") {
    relationsOf(relation.set).equalTo.push({ relation });
  } else if (relation.type === "disjoint") {
    relationsOf(relation.a).disjointFrom.push({ id: relation.b, relation });
    relationsOf(relation.b).disjointFrom.push({ id: relation.a, relation });
  } else if (relation.type === "map") {
    relationsOf(relation.from).mapsTo.push({ id: relation.to, relation });
    relationsOf(relation.to).imageOf.push({ id: relation.from, relation });
  }
}

for (const partition of PARTITIONS) {
  for (const id of partition.parts) relationsOf(id).partitions.push(partition);
  if (BY_ID.has(partition.whole)) relationsOf(partition.whole).partitions.push(partition);
}

const WHOLE_LABELS = { naturals: "ℕ = {1, 2, 3, …}", naturals0: "ℕ₀ = {0, 1, 2, …}" };
const OPERATION_SYMBOLS = { intersection: " ∩ ", union: " ∪ ", difference: " ∖ " };

function setLink(id, className = "set-related-link") {
  const target = BY_ID.get(id);
  const link = createElement("a", className, target ? target.name : id);

  link.href = `#${id}`;
  return link;
}

function proofLink(proofId) {
  const proof = proofId ? PROOF_BY_ID.get(proofId) : null;
  if (!proof) return null;

  const link = createElement("a", "set-relation-proof", "proof");

  link.href = `proofs.html#${proof.id}`;
  link.title = `${proof.title} (${STATUSES[proof.status]?.label ?? proof.status})`;
  return link;
}

function listNumbers(values) {
  return values.join(", ");
}

function relationRow(label, items) {
  if (!items.length) return null;

  const row = createElement("p", "set-relation-row");

  row.append(createElement("span", "set-related-label", label));
  row.append(...items);
  return row;
}

function relationItem(node, relation, note) {
  const item = createElement("span", "set-relation-item");

  item.append(node);

  if (note) item.append(createElement("span", "set-relation-note", note));

  const proof = proofLink(relation.proof);
  if (proof) item.append(proof);

  return item;
}

function createDerived(set) {
  const block = createElement("p", "set-derived");

  block.append(createElement("span", "set-terms-label", "Construction"));

  const parts = set.derived.of.map((part) => {
    const id = typeof part === "string" ? part : part.set;
    const shift = typeof part === "string" ? 0 : part.shift;
    const item = createElement("span", "set-relation-item");

    item.append(setLink(id));

    if (shift) item.append(createElement("span", "set-relation-note", shift > 0 ? `+ ${shift}` : `− ${-shift}`));

    return item;
  });

  parts.forEach((part, index) => {
    if (index) block.append(createElement("span", "set-relation-op", " ∩ "));
    block.append(part);
  });

  return block;
}

function createRelations(set) {
  const relations = relationsOf(set.id);
  const container = createElement("div", "set-relations");

  const rows = [
    relationRow("Contained in", relations.containedIn.map(({ id, relation }) =>
      relationItem(setLink(id), relation,
        relation.exceptions.length ? `except ${listNumbers(relation.exceptions)}` : ""))),

    relationRow("Contains", relations.contains.map(({ id, relation }) =>
      relationItem(setLink(id), relation,
        relation.exceptions.length ? `except ${listNumbers(relation.exceptions)}` : ""))),

    relationRow("Equal to", relations.equalTo.map(({ relation }) => {
      const node = createElement("span", "set-relation-expression");

      relation.as.of.forEach((id, index) => {
        if (index) node.append(OPERATION_SYMBOLS[relation.as.op]);
        node.append(setLink(id));
      });

      return relationItem(node, relation, "");
    })),

    relationRow("Disjoint from", relations.disjointFrom.map(({ id, relation }) =>
      relationItem(setLink(id), relation,
        relation.overlap.length ? `except ${listNumbers(relation.overlap)}` : ""))),

    relationRow("Maps to", relations.mapsTo.map(({ id, relation }) => {
      const node = createElement("span", "set-relation-expression");

      node.append(createMath(relation.via.tex, "set-relation-map", null, false, "span"), " → ", setLink(id));
      return relationItem(node, relation, "");
    })),

    relationRow("Image of", relations.imageOf.map(({ id, relation }) => {
      const node = createElement("span", "set-relation-expression");

      node.append(setLink(id), " via ", createMath(relation.via.tex, "set-relation-map", null, false, "span"));
      return relationItem(node, relation, "");
    })),

    relationRow("Partition", relations.partitions.map((partition) => {
      const node = createElement("span", "set-relation-expression");
      const whole = BY_ID.has(partition.whole)
        ? setLink(partition.whole)
        : createElement("span", "set-relation-note", WHOLE_LABELS[partition.whole] ?? partition.whole);

      node.append(whole, " = ");

      partition.parts.forEach((id, index) => {
        if (index) node.append(" ⊔ ");
        node.append(setLink(id));
      });

      if (partition.extra.length) node.append(` ⊔ {${listNumbers(partition.extra)}}`);

      return relationItem(node, partition, "");
    })),
  ].filter(Boolean);

  if (!rows.length) return null;

  container.append(...rows);
  return container;
}

function createSetCard(set) {
  const article = createElement("article", "set-card");

  article.id = set.id;
  article.tabIndex = -1;
  article.dataset.family = set.family;
  article.dataset.subfamily = set.subfamily;

  const header = createElement("header", "set-card-header");
  const title = createElement("h2", "set-card-title");

  title.append(set.name);

  const permalink = createElement("a", "set-permalink", "↗");
  permalink.href = `sets/${set.id}/`;
  permalink.title = "Open the page of this set";
  permalink.setAttribute("aria-label", `Open the page of ${set.name}`);
  title.append(" ", permalink);

  header.append(title, createElement("span", "set-category", `${set.familyLabel} · ${set.subfamilyLabel}`));
  article.append(header);

  article.append(createElement("p", "set-definition", set.definition));

  if (set.notation) {
    article.append(createMath(set.notation, "set-notation"));
  }

  if (set.formula) {
    article.append(createMath(set.formula, "set-formula", "Generated by"));
  }

  if (set.derived) {
    article.append(createDerived(set));
  }

  {
    const terms = createElement("p", "set-terms");

    terms.append(createElement("span", "set-terms-label", "Members"));
    terms.append(
      createElement(
        "span",
        "set-terms-values",
        set.terms.length ? set.terms.join(", ") + ", …" : "none known"
      )
    );
    article.append(terms);
  }

  if (set.density) {
    article.append(createDensity(set.density, set.asymptotic));
  }

  if (set.note) {
    article.append(createElement("p", "set-note", set.note));
  }

  const relations = createRelations(set);

  if (relations) article.append(relations);

  if (set.related.length) {
    const related = createElement("nav", "set-related");

    related.setAttribute("aria-label", `Sets related to ${set.name}`);
    related.append(createElement("span", "set-related-label", "See also"));

    for (const id of set.related) {
      const target = BY_ID.get(id);
      if (!target) continue;

      const link = createElement("a", "set-related-link", target.name);
      link.href = `#${id}`;
      related.append(link);
    }

    article.append(related);
  }

  const proofs = PROOFS_BY_SET.get(set.id) ?? [];

  if (proofs.length) {
    const nav = createElement("nav", "set-related set-proofs");

    nav.setAttribute("aria-label", `Proofs about ${set.name}`);
    nav.append(createElement("span", "set-related-label", "Proofs"));

    for (const proof of proofs) {
      const tag = { "proved-external": " (cited)", open: " (open)" }[proof.status] ?? "";
      const link = createElement("a", "set-related-link", proof.title + tag);
      link.href = `proofs.html#${proof.id}`;
      link.title = STATUSES[proof.status]?.label ?? "";
      nav.append(link);
    }

    article.append(nav);
  }

  if (set.oeis) {
    const oeis = createElement("p", "set-related set-oeis");
    const link = createElement("a", "set-related-link", set.oeis);

    oeis.append(createElement("span", "set-related-label", "OEIS"));
    link.href = `https://oeis.org/${set.oeis}`;
    link.rel = "external";
    link.title = `${set.name} in the On-Line Encyclopedia of Integer Sequences`;
    oeis.append(link);
    if (set.oeisNote) oeis.append(createElement("span", "set-oeis-note", set.oeisNote));
    article.append(oeis);
  }

  if (set.keywords.length) {
    const keywords = createElement("div", "set-keywords");

    keywords.setAttribute("aria-label", "Also known as and related keywords");

    for (const keyword of set.keywords) {
      keywords.append(createElement("span", "set-keyword", keyword));
    }

    article.append(keywords);
  }

  watchMath(article);
  return article;
}

function createGroupHeading(familyKey, total) {
  const heading = createElement("h2", "sets-group-title");

  heading.append(FAMILIES[familyKey].label, createElement("span", "sets-group-count", String(total)));

  return heading;
}

function createSubgroupHeading(label, total) {
  const heading = createElement("h3", "sets-subgroup-title");

  heading.append(label, createElement("span", "sets-group-count", String(total)));

  return heading;
}

function makeChip(key, label, total) {
  const button = createElement("button", "sets-chip");

  button.type = "button";
  button.dataset.key = key;
  button.append(label, createElement("span", "sets-chip-count", String(total)));

  return button;
}

function renderChips() {
  const totals = new Map();

  for (const set of SETS) {
    totals.set(set.family, (totals.get(set.family) ?? 0) + 1);
  }

  chipBar.replaceChildren(
    makeChip(ALL, "All", SETS.length),
    ...Object.entries(FAMILIES).map(([key, family]) => makeChip(key, family.label, totals.get(key) ?? 0))
  );
}

function renderSubChips() {
  if (state.family === ALL) {
    subChipBar.hidden = true;
    subChipBar.replaceChildren();
    return;
  }

  const totals = new Map();
  let inFamily = 0;

  for (const set of SETS) {
    if (set.family !== state.family) continue;

    inFamily++;
    totals.set(set.subfamily, (totals.get(set.subfamily) ?? 0) + 1);
  }

  subChipBar.hidden = false;
  subChipBar.replaceChildren(
    makeChip(ALL, "All " + FAMILIES[state.family].label.toLocaleLowerCase(), inFamily),
    ...Object.entries(FAMILIES[state.family].subfamilies).map(([key, label]) =>
      makeChip(key, label, totals.get(key) ?? 0))
  );
}

function updateChips() {
  for (const button of chipBar.children) {
    button.setAttribute("aria-pressed", String(button.dataset.key === state.family));
  }

  for (const button of subChipBar.children) {
    button.setAttribute("aria-pressed", String(button.dataset.key === state.subfamily));
  }
}

function render() {
  const results = search();
  const filtering = state.query.trim() !== "" || state.family !== ALL;

  renderSubChips();
  updateChips();
  clearButton.hidden = !filtering;

  count.textContent =
    results.length === SETS.length
      ? `${SETS.length} sets`
      : `${results.length} of ${SETS.length} ${SETS.length === 1 ? "set" : "sets"}`;

  list.replaceChildren();

  if (results.length === 0) {
    const empty = createElement("div", "sets-state");

    empty.append(createElement("p", "sets-state-text", "No sets match your search."));
    empty.append(
      createElement(
        "p",
        "sets-state-hint",
        "Try fewer words, a different spelling, or one of the first members of the set."
      )
    );
    list.append(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  const grouped = state.query.trim() === "" && state.subfamily === ALL;

  if (grouped) {
    let currentFamily = null;
    let currentSubfamily = null;

    for (const set of results) {
      if (state.family === ALL && set.family !== currentFamily) {
        currentFamily = set.family;
        currentSubfamily = null;

        fragment.append(
          createGroupHeading(
            currentFamily,
            results.filter((item) => item.family === currentFamily).length
          )
        );
      }

      if (set.subfamily !== currentSubfamily) {
        currentSubfamily = set.subfamily;

        fragment.append(
          createSubgroupHeading(
            set.subfamilyLabel,
            results.filter(
              (item) => item.family === set.family && item.subfamily === currentSubfamily
            ).length
          )
        );
      }

      fragment.append(createSetCard(set));
    }
  } else {
    for (const set of results) fragment.append(createSetCard(set));
  }

  list.append(fragment);
}

/* ───────────── URL state ───────────── */

function readUrl() {
  const params = new URLSearchParams(window.location.search);
  // "cat" is the name that older links used for the family.
  const family = params.get("family") ?? params.get("cat");
  const subfamily = params.get("sub");

  state.query = params.get("q") ?? "";
  state.family = family && family in FAMILIES ? family : ALL;
  state.subfamily =
    state.family !== ALL && subfamily && subfamily in FAMILIES[state.family].subfamilies
      ? subfamily
      : ALL;
  searchInput.value = state.query;
}

function writeUrl() {
  const params = new URLSearchParams();

  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.family !== ALL) params.set("family", state.family);
  if (state.subfamily !== ALL) params.set("sub", state.subfamily);

  const query = params.toString();
  const url = window.location.pathname + (query ? `?${query}` : "");

  window.history.replaceState(null, "", url);
}

function update() {
  writeUrl();
  render();
}

/* ───────────── Navigation to one set ───────────── */

let highlightTimer = null;

function showSetFromHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));

  if (!id || !BY_ID.has(id)) return;

  // A linked set must be visible, so drop any filter that would hide it.
  if (!document.getElementById(id)) {
    state.query = "";
    state.family = ALL;
    state.subfamily = ALL;
    searchInput.value = "";
    render();
  }

  const card = document.getElementById(id);
  if (!card) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  card.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  card.focus({ preventScroll: true });

  document.querySelectorAll(".set-card.is-target").forEach((element) => {
    element.classList.remove("is-target");
  });

  card.classList.add("is-target");

  window.clearTimeout(highlightTimer);
  highlightTimer = window.setTimeout(() => card.classList.remove("is-target"), 2200);
}

/* ───────────── Events ───────────── */

function clearFilters() {
  state.query = "";
  state.family = ALL;
  state.subfamily = ALL;
  searchInput.value = "";

  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname);
  }

  update();
  searchInput.focus();
}

function initializeSets() {
  if (!list || !count || !searchInput || !chipBar || !subChipBar || !clearButton) {
    console.error(
      "Numtax Sets: required HTML elements are missing. " +
      "Check sets.html for sets-list, sets-count, set-search, " +
      "set-families, set-subfamilies and sets-clear."
    );

    return;
  }

  renderChips();
  readUrl();
  render();

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    update();
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && searchInput.value) {
      event.preventDefault();
      state.query = "";
      searchInput.value = "";
      update();
    }
  });

  chipBar.addEventListener("click", (event) => {
    const button = event.target.closest(".sets-chip");
    if (!button) return;

    state.family = button.dataset.key;
    state.subfamily = ALL;
    update();
  });

  subChipBar.addEventListener("click", (event) => {
    const button = event.target.closest(".sets-chip");
    if (!button) return;

    state.subfamily = button.dataset.key;
    update();
  });

  clearButton.addEventListener("click", clearFilters);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;

    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

    if (typing) return;

    event.preventDefault();
    searchInput.focus();
    searchInput.select();
  });

  window.addEventListener("hashchange", showSetFromHash);

  if (window.location.hash) showSetFromHash();
}

initializeSets();
