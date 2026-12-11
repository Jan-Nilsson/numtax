import { SETS, CATEGORIES } from "../sets/registry.js";
import { PROOFS, STATUSES } from "../proofs/registry.js";

const list = document.getElementById("sets-list");
const count = document.getElementById("sets-count");
const searchInput = document.getElementById("set-search");
const chipBar = document.getElementById("set-categories");
const clearButton = document.getElementById("sets-clear");

const ALL = "all";

const state = {
  query: "",
  category: ALL,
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
  category: normalize(set.categoryLabel),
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
 * name > keyword/alias > number among the first terms > category > text.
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
    } else if (entry.category.includes(token)) {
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
    .filter((entry) => state.category === ALL || entry.set.category === state.category)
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
 */
function createMath(tex, className, label, displayMode = true, tag = "div") {
  const element = createElement(tag, className);

  if (window.katex) {
    try {
      window.katex.render(tex, element, {
        displayMode,
        throwOnError: false,
        strict: "ignore",
      });
    } catch (error) {
      element.textContent = tex;
    }
  } else {
    element.textContent = tex;
  }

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
    count.append(createMath("\\sim " + asymptotic, "set-density-value", null, false, "span"));
    block.append(count);
  }

  return block;
}

function createSetCard(set) {
  const article = createElement("article", "set-card");

  article.id = set.id;
  article.tabIndex = -1;
  article.dataset.category = set.category;

  const header = createElement("header", "set-card-header");
  const title = createElement("h2", "set-card-title");

  title.append(set.name);

  const permalink = createElement("a", "set-permalink", "#");
  permalink.href = `#${set.id}`;
  permalink.setAttribute("aria-label", `Link to ${set.name}`);
  title.append(" ", permalink);

  header.append(title, createElement("span", "set-category", set.categoryLabel));
  article.append(header);

  article.append(createElement("p", "set-definition", set.definition));

  if (set.notation) {
    article.append(createMath(set.notation, "set-notation"));
  }

  if (set.formula) {
    article.append(createMath(set.formula, "set-formula", "Generated by"));
  }

  if (set.terms.length) {
    const terms = createElement("p", "set-terms");

    terms.append(createElement("span", "set-terms-label", "Members"));
    terms.append(createElement("span", "set-terms-values", set.terms.join(", ") + ", …"));
    article.append(terms);
  }

  if (set.density) {
    article.append(createDensity(set.density, set.asymptotic));
  }

  if (set.note) {
    article.append(createElement("p", "set-note", set.note));
  }

  if (set.related.length) {
    const related = createElement("nav", "set-related");

    related.setAttribute("aria-label", `Sets related to ${set.name}`);
    related.append(createElement("span", "set-related-label", "Related"));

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

  if (set.keywords.length) {
    const keywords = createElement("div", "set-keywords");

    keywords.setAttribute("aria-label", "Also known as and related keywords");

    for (const keyword of set.keywords) {
      keywords.append(createElement("span", "set-keyword", keyword));
    }

    article.append(keywords);
  }

  return article;
}

function createGroupHeading(category, total) {
  const heading = createElement("h2", "sets-group-title");

  heading.append(CATEGORIES[category], createElement("span", "sets-group-count", String(total)));

  return heading;
}

function renderChips() {
  const totals = new Map();

  for (const set of SETS) {
    totals.set(set.category, (totals.get(set.category) ?? 0) + 1);
  }

  const options = [[ALL, "All", SETS.length]];

  for (const [key, label] of Object.entries(CATEGORIES)) {
    options.push([key, label, totals.get(key) ?? 0]);
  }

  chipBar.replaceChildren(
    ...options.map(([key, label, total]) => {
      const button = createElement("button", "sets-chip");

      button.type = "button";
      button.dataset.category = key;
      button.append(label, createElement("span", "sets-chip-count", String(total)));

      return button;
    })
  );
}

function updateChips() {
  for (const button of chipBar.children) {
    button.setAttribute("aria-pressed", String(button.dataset.category === state.category));
  }
}

function render() {
  const results = search();
  const filtering = state.query.trim() !== "" || state.category !== ALL;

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
  const grouped = state.query.trim() === "" && state.category === ALL;

  if (grouped) {
    let currentCategory = null;

    for (const set of results) {
      if (set.category !== currentCategory) {
        currentCategory = set.category;

        fragment.append(
          createGroupHeading(
            currentCategory,
            results.filter((item) => item.category === currentCategory).length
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
  const category = params.get("cat");

  state.query = params.get("q") ?? "";
  state.category = category && category in CATEGORIES ? category : ALL;
  searchInput.value = state.query;
}

function writeUrl() {
  const params = new URLSearchParams();

  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.category !== ALL) params.set("cat", state.category);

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
    state.category = ALL;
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
  state.category = ALL;
  searchInput.value = "";

  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname);
  }

  update();
  searchInput.focus();
}

function initializeSets() {
  if (!list || !count || !searchInput || !chipBar || !clearButton) {
    console.error(
      "Numtax Sets: required HTML elements are missing. " +
      "Check sets.html for sets-list, sets-count, set-search, " +
      "set-categories and sets-clear."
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

    state.category = button.dataset.category;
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
