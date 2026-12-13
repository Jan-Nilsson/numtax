
import { PROOFS, PROOF_FAMILIES, STATUSES, KINDS, REFERENCE_ROLES } from "../proofs/registry.js";
import { SETS } from "../sets/registry.js";

const list = document.getElementById("proofs-list");
const count = document.getElementById("proofs-count");
const searchInput = document.getElementById("proof-search");
const familySelect = document.getElementById("proof-family");
const statusSelect = document.getElementById("proof-status");
const kindSelect = document.getElementById("proof-kind");
const summaryLine = document.getElementById("proofs-summary");
const toggleAll = document.getElementById("proofs-toggle-all");

const KATEX_BASE =
  "https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/";

const MATH_DELIMITERS = [
  { left: "$$", right: "$$", display: true },
  { left: "\\[", right: "\\]", display: true },
  { left: "\\(", right: "\\)", display: false },
  { left: "$", right: "$", display: false },
];

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      reject(new Error(`Could not load script: ${src}`));
    };

    document.head.appendChild(script);
  });
}

async function ensureMathSupport() {
  try {
    if (!window.katex) {
      await loadScript(`${KATEX_BASE}katex.min.js`);
    }

    if (typeof window.renderMathInElement !== "function") {
      await loadScript(
        `${KATEX_BASE}contrib/auto-render.min.js`
      );
    }

    return typeof window.renderMathInElement === "function";
  } catch (error) {
    console.warn(
      "Numtax Proofs: KaTeX could not be loaded.",
      error
    );

    return false;
  }
}

// Inline math cannot break inside a list of numbers, so a long one (the first
// terms of a sequence) would widen the whole page on a phone. A break is
// allowed after each comma of such a list.
function allowBreaks(segment) {
  const match = /^\\\(([\s\S]*)\\\)$/.exec(segment);

  // Short lists fit on any line.
  if (!match || match[1].length < 30 || !/^(?:[\d.\s]|,|\\,|\\ |\\!|\\dots|\\ldots|\\cdots)+$/.test(match[1])) {
    return segment;
  }

  return `\\(${match[1].replace(/(?<!\\),/g, ",\\allowbreak ")}\\)`;
}

function renderInline(markdown) {
  // Protect LaTeX from Markdown emphasis transformations. The formulas are replaced by
  // placeholders first, so that emphasis may contain a formula (**the set \(A\)**).
  const math = [];

  const text = String(markdown).replace(
    /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$\n]+\$)/g,
    (segment) => `\uE000${math.push(allowBreaks(segment)) - 1}\uE001`
  );

  let html = escapeHTML(text);

  html = html.replace(
    /`([^`]+)`/g,
    "<code>$1</code>"
  );

  html = html.replace(
    /\*\*(.+?)\*\*/g,
    "<strong>$1</strong>"
  );

  html = html.replace(
    /\*(.+?)\*/g,
    "<em>$1</em>"
  );

  return html.replace(
    /\uE000(\d+)\uE001/g,
    (_, index) => escapeHTML(math[Number(index)])
  );
}

function renderMarkdown(markdown) {
  const lines = String(markdown)
    .replace(/\r\n/g, "\n")
    .split("\n");

  const output = [];

  let paragraph = [];
  let listType = null;
  let listItems = [];
  let quoteLines = [];

  let codeLines = [];
  let inCodeBlock = false;

  let mathLines = [];
  let inMathBlock = false;
  let mathClosingDelimiter = null;

  function flushParagraph() {
    if (!paragraph.length) return;

    output.push(
      `<p>${paragraph.map(renderInline).join(" ")}</p>`
    );

    paragraph = [];
  }

  function flushList() {
    if (!listType) return;

    const items = listItems
      .map((item) => `<li>${renderInline(item)}</li>`)
      .join("");

    output.push(`<${listType}>${items}</${listType}>`);

    listType = null;
    listItems = [];
  }

  function flushQuote() {
    if (!quoteLines.length) return;

    output.push(
      `<blockquote>${quoteLines
        .map(renderInline)
        .join("<br>")}</blockquote>`
    );

    quoteLines = [];
  }

  function flushCode() {
    output.push(
      `<pre><code>${escapeHTML(codeLines.join("\n"))}</code></pre>`
    );

    codeLines = [];
  }

  function flushMath() {
    output.push(
      `<div class="proofs-math-block">${escapeHTML(
        mathLines.join("\n")
      )}</div>`
    );

    mathLines = [];
    inMathBlock = false;
    mathClosingDelimiter = null;
  }

  for (const line of lines) {
    const trimmed = line.trim();

    // Fenced code blocks: do not interpret their contents as LaTeX.
    if (/^```/.test(trimmed)) {
      if (inCodeBlock) {
        flushCode();
        inCodeBlock = false;
      } else {
        flushParagraph();
        flushList();
        flushQuote();
        inCodeBlock = true;
      }

      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    // Collect a multi-line display-math expression.
    if (inMathBlock) {
      mathLines.push(line);

      if (
        trimmed === mathClosingDelimiter ||
        trimmed.endsWith(mathClosingDelimiter)
      ) {
        flushMath();
      }

      continue;
    }

    // Display math on one line, e.g. \[a^2+b^2=c^2\].
    const singleLineMath =
      (
        trimmed.startsWith("\\[") &&
        trimmed.endsWith("\\]")
      ) ||
      (
        trimmed.startsWith("$$") &&
        trimmed.endsWith("$$") &&
        trimmed.length > 4
      );

    if (singleLineMath) {
      flushParagraph();
      flushList();
      flushQuote();

      output.push(
        `<div class="proofs-math-block">${escapeHTML(trimmed)}</div>`
      );

      continue;
    }

    // Start a display-math block.
    if (trimmed === "\\[" || trimmed === "$$") {
      flushParagraph();
      flushList();
      flushQuote();

      inMathBlock = true;
      mathClosingDelimiter =
        trimmed === "\\[" ? "\\]" : "$$";

      mathLines = [trimmed];
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      flushList();
      flushQuote();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);

    if (heading) {
      flushParagraph();
      flushList();
      flushQuote();

      // The page title is the h1 and the card title an h2, so the headings
      // of a document start at h3.
      const level = heading[1].length + 1;

      output.push(
        `<h${level}>${renderInline(heading[2])}</h${level}>`
      );

      continue;
    }

    const quote = trimmed.match(/^>\s?(.*)$/);

    if (quote) {
      flushParagraph();
      flushList();

      quoteLines.push(quote[1]);
      continue;
    }

    const ordered = trimmed.match(/^\d+[.)]\s+(.+)$/);
    const unordered = trimmed.match(/^[-*+]\s+(.+)$/);

    if (ordered || unordered) {
      flushParagraph();
      flushQuote();

      const nextType = ordered ? "ol" : "ul";

      if (listType && listType !== nextType) {
        flushList();
      }

      listType = nextType;
      listItems.push((ordered || unordered)[1]);

      continue;
    }

    flushList();
    flushQuote();

    paragraph.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushQuote();

  if (inCodeBlock) flushCode();
  if (inMathBlock) flushMath();

  return output.join("\n");
}

function renderMath(root) {
  if (typeof window.renderMathInElement !== "function") {
    return;
  }

  window.renderMathInElement(root, {
    delimiters: MATH_DELIMITERS,

    ignoredTags: [
      "script",
      "noscript",
      "style",
      "textarea",
      "pre",
      "code",
      "option",
    ],

    throwOnError: false,
    strict: "warn",
  });
}

function makeReferences(references) {
  if (!references.length) return null;

  const section = document.createElement("section");
  section.className = "proofs-references";
  section.setAttribute("aria-label", "References");

  const title = document.createElement("h3");
  title.textContent = "References";
  section.append(title);

  for (const role of Object.keys(REFERENCE_ROLES)) {
    const group = references.filter((ref) => ref.role === role);
    if (!group.length) continue;

    const label = document.createElement("p");
    label.className = "proofs-references-role";
    label.textContent = REFERENCE_ROLES[role];
    section.append(label);

    const ul = document.createElement("ul");

    for (const ref of group) {
      const li = document.createElement("li");

      if (ref.url) {
        const a = document.createElement("a");
        a.href = ref.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = ref.cite;
        li.append(a);
      } else {
        li.textContent = ref.cite;
      }

      ul.append(li);
    }

    section.append(ul);
  }

  return section;
}

// A document opens with its own title ("# ..."), which the card already
// shows as its heading.
function stripTitle(markdown) {
  return String(markdown).replace(/^\s*#[ \t]+[^\n]*\n?/, "");
}

// The body of a card (Markdown and formulas) is built the first time the
// card is opened: with 100 statements, rendering every formula up front
// produced more than 100,000 elements.
function renderCardBody(article) {
  if (article.dataset.rendered) return;

  const content = article.querySelector(".proofs-markdown");
  if (!content) return;

  article.dataset.rendered = "true";
  content.innerHTML = renderMarkdown(stripTitle(content.__markdown ?? ""));
  delete content.__markdown;

  // Crucial: render the LaTeX after the Markdown HTML exists.
  renderMath(content);
}

function makeCard(proof, markdown, open) {
  const article = document.createElement("details");
  article.className = "proofs-card";
  article.id = proof.id;
  article.dataset.family = proof.family;
  article.open = open;

  const header = document.createElement("summary");
  header.className = "proofs-card-header";

  const headingWrap = document.createElement("div");
  headingWrap.className = "proofs-card-heading";

  const heading = document.createElement("h2");
  heading.textContent = proof.title;

  const meta = document.createElement("div");
  meta.className = "proofs-card-meta";
  meta.textContent =
    `${proof.familyLabel} · ${proof.property} · ${KINDS[proof.kind] ?? proof.kind}`;

  headingWrap.append(heading, meta);

  if (proof.summary) {
    const summary = document.createElement("p");
    summary.className = "proofs-card-summary";
    summary.textContent = proof.summary;
    headingWrap.append(summary);
  }

  const status = STATUSES[proof.status];

  const badge = document.createElement("span");
  badge.className = `proofs-badge proofs-badge--${proof.status}`;
  badge.textContent = status ? status.label : proof.status;
  if (status) badge.title = status.description;

  header.append(headingWrap, badge);

  const content = document.createElement("div");
  content.className = "proofs-markdown";
  content.__markdown = markdown;

  article.append(header);

  if (proof.expected) {
    const expected = document.createElement("p");
    expected.className = "proofs-expected";
    expected.textContent = proof.expected;
    article.append(expected);
  }

  article.append(content);

  const references = makeReferences(proof.references ?? []);
  if (references) article.append(references);

  const related = (proof.sets ?? [])
    .map((id) => SETS.find((set) => set.id === id))
    .filter(Boolean);

  if (related.length) {
    const nav = document.createElement("nav");
    nav.className = "proofs-related";
    nav.setAttribute("aria-label", "Related sets");

    const label = document.createElement("span");
    label.className = "proofs-related-label";
    label.textContent = "Sets";
    nav.append(label);

    for (const set of related) {
      const link = document.createElement("a");
      link.className = "proofs-related-link";
      link.href = `sets.html#${set.id}`;
      link.textContent = set.name;
      nav.append(link);
    }

    article.append(nav);
  }

  const pageLink = document.createElement("a");
  pageLink.className = "proofs-page-link";
  pageLink.href = `proofs/${proof.id}/`;
  pageLink.textContent = "Open this statement as its own page →";
  article.append(pageLink);

  return article;
}

function showMessage(
  message,
  className = "proofs-empty"
) {
  if (!list) return;

  list.replaceChildren();

  const element = document.createElement("p");
  element.className = className;
  element.textContent = message;

  list.appendChild(element);
}

// All the documents in one file, written by `npm run build`. If it cannot be
// read, each document is fetched on its own.
const BUNDLE = "js/generated/proof-documents.json";

async function loadBundle() {
  try {
    const response = await fetch(new URL(BUNDLE, document.baseURI).href);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn("Numtax Proofs: the bundle of documents could not be loaded.", error);
    return null;
  }
}

async function loadProofDocument(proof) {
  try {
    const url = new URL(proof.path, document.baseURI);
    const response = await fetch(url.href);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return {
      ...proof,
      markdown: await response.text(),
      loadError: false,
    };
  } catch (error) {
    console.error(
      `Could not load proof document: ${proof.path}`,
      error
    );

    return {
      ...proof,
      markdown: "",
      loadError: true,
    };
  }
}

function renderProofList(proofs) {
  const query = searchInput.value
    .trim()
    .toLocaleLowerCase();

  const family = familySelect.value;
  const status = statusSelect ? statusSelect.value : "all";
  const kind = kindSelect ? kindSelect.value : "all";

  syncUrl(query, family, status, kind);

  const filtered = proofs.filter((proof) => {
    const matchesFamily =
      family === "all" ||
      proof.family === family;

    const matchesStatus = status === "all" || proof.status === status;
    const matchesKind = kind === "all" || proof.kind === kind;

    const searchable = [
      proof.title,
      proof.familyLabel,
      proof.property,
      KINDS[proof.kind] ?? "",
      STATUSES[proof.status]?.label ?? "",
      proof.expected ?? "",
      proof.summary ?? "",
      (proof.references ?? []).map((ref) => ref.cite).join(" "),
      proof.markdown,
    ].join(" ").toLocaleLowerCase();

    return (
      matchesFamily && matchesStatus && matchesKind &&
      searchable.includes(query)
    );
  });

  const tally = (key) => filtered.filter((p) => p.status === key).length;

  count.textContent =
    `${filtered.length} ${filtered.length === 1 ? "statement" : "statements"}`;

  if (summaryLine) {
    summaryLine.textContent = filtered.length
      ? `${tally("proved")} proved here · ` +
        `${tally("proved-external")} proved in the literature · ` +
        `${tally("open")} open`
      : "";
  }

  list.replaceChildren();
  updateToggleAll();

  if (!filtered.length) {
    showMessage("No proof entries match your filters.");
    return;
  }

  for (const proof of filtered) {
    if (proof.loadError) {
      const article = document.createElement("article");
      article.className = "proofs-card";

      const heading = document.createElement("h2");
      heading.textContent = proof.title;

      const error = document.createElement("p");
      error.className = "proofs-error";
      error.textContent =
        `Could not load "${proof.path}". Check that the Markdown ` +
        "file exists at the project root and has been published to Netlify.";

      article.append(heading, error);
      list.appendChild(article);

      continue;
    }

    // A short list opens by itself; a long one stays collapsed.
    const card = makeCard(proof, proof.markdown, filtered.length <= 2);
    list.appendChild(card);
    if (card.open) renderCardBody(card);
  }

  updateToggleAll();
}

function syncUrl(query, family, status, kind) {
  const params = new URLSearchParams();

  if (query) params.set("q", query);
  if (family !== "all") params.set("family", family);
  if (status !== "all") params.set("status", status);
  if (kind !== "all") params.set("kind", kind);

  const search = params.toString();
  const next = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;

  try {
    window.history.replaceState(null, "", next);
  } catch {
    /* ignore (e.g. sandboxed previews) */
  }
}

function applyUrlState() {
  const params = new URLSearchParams(window.location.search);

  const setSelect = (select, value) => {
    if (!select || !value) return;
    if ([...select.options].some((o) => o.value === value)) select.value = value;
  };

  if (params.get("q")) searchInput.value = params.get("q");
  // "cat" is the name that older links used for the family.
  setSelect(familySelect, params.get("family") ?? params.get("cat"));
  setSelect(statusSelect, params.get("status"));
  setSelect(kindSelect, params.get("kind"));
}

function updateToggleAll() {
  if (!toggleAll) return;

  const cards = [...list.querySelectorAll("details.proofs-card")];
  const allOpen = cards.length > 0 && cards.every((card) => card.open);

  toggleAll.hidden = cards.length === 0;
  toggleAll.textContent = allOpen ? "Collapse all" : "Expand all";
  toggleAll.dataset.state = allOpen ? "open" : "closed";
}

function showProofFromHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;

  const card = document.getElementById(id);
  if (!card || !card.matches("details.proofs-card")) return;

  card.open = true;
  renderCardBody(card);
  card.scrollIntoView({ block: "start" });
  updateToggleAll();
}

async function initializeProofs() {
  if (!list || !count || !searchInput || !familySelect) {
    console.error(
      "Numtax Proofs: required HTML elements are missing."
    );

    return;
  }

  count.textContent = "Loading proofs…";

  // One option per family, with the number of statements in it.
  const makeOption = (value, text) => {
    const option = document.createElement("option");

    option.value = value;
    option.textContent = text;

    return option;
  };

  familySelect.replaceChildren(
    makeOption("all", "All families"),
    ...Object.entries(PROOF_FAMILIES).map(([key, label]) => {
      const total = PROOFS.filter((proof) => proof.family === key).length;

      return makeOption(key, `${label} (${total})`);
    })
  );

  // Load KaTeX before rendering the Markdown documents.
  await ensureMathSupport();

  const bundle = await loadBundle();

  const proofs = await Promise.all(
    PROOFS.map((proof) =>
      typeof bundle?.[proof.id] === "string"
        ? { ...proof, markdown: bundle[proof.id], loadError: false }
        : loadProofDocument(proof)
    )
  );

  searchInput.addEventListener("input", () => {
    renderProofList(proofs);
  });

  for (const select of [familySelect, statusSelect, kindSelect]) {
    if (select) {
      select.addEventListener("change", () => {
        renderProofList(proofs);
      });
    }
  }

  applyUrlState();

  if (toggleAll) {
    toggleAll.addEventListener("click", () => {
      const open = toggleAll.dataset.state !== "open";

      for (const card of list.querySelectorAll("details.proofs-card")) {
        card.open = open;
        if (open) renderCardBody(card);
      }

      updateToggleAll();
    });
  }

  list.addEventListener("toggle", (event) => {
    if (event.target.open) renderCardBody(event.target);
    updateToggleAll();
  }, true);
  window.addEventListener("hashchange", showProofFromHash);

  renderProofList(proofs);
  showProofFromHash();
}

initializeProofs().catch((error) => {
  console.error(
    "Could not initialize the Proofs page.",
    error
  );

  if (count) count.textContent = "Could not load proofs";

  showMessage(
    "An unexpected error occurred while loading the proof catalogue.",
    "proofs-error"
  );
});
