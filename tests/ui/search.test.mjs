import { loadPage, ok, done, until } from "./setup.mjs";

const w = await loadPage("about.html", { script: "js/interface/navbar.js" });
const d = w.document;
w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
w.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new w.Event("close")); };

const button = d.querySelector("[data-search-open]");
ok(button && button.getAttribute("aria-label") === "Search Numtax", "the navigation bar has a search button");

const { openSearch } = await import("../../js/interface/search.js");
await openSearch(button);
const dialog = d.querySelector("dialog.site-search");
ok(dialog?.hasAttribute("open"), "the search opens");
const input = dialog.querySelector("input");

async function search(query) {
  input.value = query;
  input.dispatchEvent(new w.Event("input"));
  return [...dialog.querySelectorAll(".site-search__result")].map((a) => ({
    kind: a.querySelector(".site-search__kind").textContent,
    title: a.querySelector(".site-search__title").textContent,
    href: a.getAttribute("href"),
  }));
}

let found = await search("prime numbers");
ok(found[0]?.href === "sets/prime-numbers/", `"prime numbers" finds the set first (${found[0]?.title})`);
found = await search("727");
ok(found[0]?.kind === "Classify" && found[0].href === "index.html?n=727", "a number is offered to Classify");
found = await search("korselt");
ok(found.some((r) => r.href === "proofs/carmichael-korselt-structure/"), "a word of a proof summary finds the proof");
found = await search("isTotient");
ok(found.some((r) => r.href === "methods.html#isTotient"), "a function name finds its algorithm");
found = await search("schröder");
ok(found.some((r) => r.href === "sets/schroeder-numbers/"), "accents do not matter");
found = await search("qwertyuiop");
ok(found.length === 0 && dialog.querySelector(".site-search__status").textContent.startsWith("Nothing"), "no results is said");

dialog.querySelector(".site-search__close").click();
ok(!dialog.hasAttribute("open") && d.activeElement === button, "closing returns the focus to the button");

done("search");
