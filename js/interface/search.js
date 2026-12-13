/*
 * Numtax — site-wide search.
 *
 * Opened from the search button of the navigation bar or with Ctrl+K (⌘K).
 * Finds pages, sets, proofs and algorithms in js/generated/search-index.json
 * (written by `npm run build`), and offers to classify a number when the
 * query is one. Loaded by navbar.js the first time it is needed.
 */

const INDEX_URL = "js/generated/search-index.json";
const LIMIT = 12;
const KIND_LABELS = { page: "Page", set: "Set", proof: "Proof", algorithm: "Algorithm", number: "Classify" };

let dialog = null;
let input = null;
let list = null;
let status = null;
let entries = null;
let opener = null;

const normalize = (text) =>
  String(text).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function loadIndex() {
  if (entries) return entries;
  const response = await fetch(new URL(INDEX_URL, document.baseURI).href);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  entries = (await response.json()).map((entry) => ({
    ...entry,
    title: normalize(entry.t),
    text: normalize(`${entry.s} ${entry.x}`),
    numbers: ` ${entry.n ?? ""} `,
  }));
  return entries;
}

// Every word must appear somewhere; words in the title count most, and a
// title that starts with the query counts most of all.
function score(entry, words, query) {
  let total = 0;
  for (const word of words) {
    if (entry.title.includes(word)) total += entry.title.startsWith(word) || entry.title.includes(` ${word}`) ? 6 : 4;
    else if (entry.text.includes(word)) total += 1;
    else if (/^\d+$/.test(word) && entry.numbers.includes(` ${word} `)) total += 2;
    else return 0;
  }
  if (entry.title === query) total += 20;
  else if (entry.title.startsWith(query)) total += 8;
  if (entry.k === "page") total += 1;
  return total;
}

function results(query) {
  const clean = normalize(query.trim());
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const found = entries
    .map((entry) => ({ entry, score: score(entry, words, clean) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.t.length - b.entry.t.length)
    .slice(0, LIMIT)
    .map((item) => item.entry);

  // A number is first of all something to classify.
  const digits = query.trim().replace(/[\s_]/g, "");
  if (/^\d{1,16}$/.test(digits) && Number(digits) <= Number.MAX_SAFE_INTEGER) {
    const n = Number(digits);
    found.unshift({ k: "number", t: `Classify ${n.toLocaleString("en-US")}`, u: `index.html?n=${n}`, s: "Every property of this number" });
  }
  return found;
}

function render() {
  const found = results(input.value);
  list.innerHTML = found
    .map((entry, i) => `
      <li>
        <a class="site-search__result" href="${escapeHtml(entry.u)}" id="site-search-result-${i}">
          <span class="site-search__kind" data-kind="${entry.k}">${KIND_LABELS[entry.k]}</span>
          <span class="site-search__title">${escapeHtml(entry.t)}</span>
          <span class="site-search__sub">${escapeHtml(entry.s)}</span>
        </a>
      </li>`)
    .join("");

  status.textContent = input.value.trim()
    ? found.length
      ? `${found.length} ${found.length === 1 ? "result" : "results"}`
      : "Nothing found. Try another word, or a number to classify it."
    : "Search sets, proofs, algorithms and pages, or type a number.";
}

function move(step) {
  const links = [...list.querySelectorAll("a")];
  if (!links.length) return;
  const index = links.indexOf(document.activeElement);
  const next = index === -1 ? (step > 0 ? 0 : links.length - 1) : (index + step + links.length) % links.length;
  links[next].focus();
}

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "site-search";
  dialog.setAttribute("aria-labelledby", "site-search-title");
  dialog.innerHTML = `
    <div class="site-search__panel">
      <h2 class="site-search__heading" id="site-search-title">Search Numtax</h2>
      <div class="site-search__field">
        <input class="site-search__input" type="search" autocomplete="off" spellcheck="false"
          placeholder="Primes, Fermat, φ(n), Kaprekar, 727…" aria-label="Search Numtax" aria-describedby="site-search-status">
        <button class="site-search__close" type="button" aria-label="Close search">Esc</button>
      </div>
      <p class="site-search__status" id="site-search-status" aria-live="polite"></p>
      <ul class="site-search__list"></ul>
    </div>`;

  input = dialog.querySelector(".site-search__input");
  list = dialog.querySelector(".site-search__list");
  status = dialog.querySelector(".site-search__status");

  input.addEventListener("input", render);
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    if (event.key === "Enter") {
      const first = list.querySelector("a");
      if (first) { event.preventDefault(); first.click(); }
    }
  });
  list.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (document.activeElement === list.querySelector("a")) input.focus();
      else move(-1);
    }
  });
  // Following a link to this same page (#hash) must close the dialog.
  list.addEventListener("click", () => dialog.close());
  dialog.querySelector(".site-search__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("site-search-open");
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });

  document.body.append(dialog);
}

export async function openSearch(from = document.activeElement) {
  if (!dialog) build();
  opener = from;
  if (!dialog.open) {
    document.documentElement.classList.add("site-search-open");
    dialog.showModal();
  }
  input.select();
  status.textContent = "Loading…";
  try {
    await loadIndex();
    render();
  } catch (error) {
    console.error("Numtax search: the index could not be loaded.", error);
    status.textContent = "The search index could not be loaded.";
  }
}
