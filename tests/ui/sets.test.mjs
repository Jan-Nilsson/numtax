import { loadPage, ok, done, until } from "./setup.mjs";
import { SETS } from "../../js/sets/registry.js";

// A stand-in for IntersectionObserver: nothing is on screen until the test says so.
const observed = [];
globalThis.IntersectionObserver = class {
  constructor(callback) { this.callback = callback; }
  observe(target) { observed.push({ target, observer: this }); }
  unobserve() {}
};

const w = await loadPage("sets.html", { script: "js/interface/sets.js" });
const d = w.document;
await until(() => d.querySelectorAll(".set-card").length === SETS.length);

ok(d.querySelectorAll(".set-card").length === SETS.length, "one card per set");
ok([...d.querySelectorAll(".set-permalink")].every((a) => /^sets\/[a-z0-9-]+\/$/.test(a.getAttribute("href"))), "every set links to its page");
const rows = d.querySelectorAll(".set-asymptotic");
ok(rows.length > 50 && [...rows].every((r) => r.querySelector("a.set-relation-proof")), "every asymptotic count has its proof");
ok(d.querySelectorAll(".katex").length === 0, "formulas wait until their card is near the screen");
const prime = observed.find((entry) => entry.target.id === "prime-numbers");
prime.observer.callback([{ isIntersecting: true, target: prime.target }]);
ok(prime.target.querySelectorAll(".katex").length >= 3, "a card near the screen gets its formulas typeset");
for (const { target, observer } of observed) observer.callback([{ isIntersecting: true, target }]);
ok(d.querySelectorAll("[data-tex]").length === 0 && d.querySelectorAll(".katex-error").length === 0, "every formula typesets");
const oeis = d.querySelector("#prime-numbers .set-oeis a");
ok(oeis?.href === "https://oeis.org/A000040" && oeis.textContent === "A000040", "a set links to its OEIS entry");
ok(d.querySelector("#prime-triplets .set-oeis-note")?.textContent.includes("(3, 5, 7)"), "a difference from the OEIS entry is noted");
ok(!d.querySelector("#odd-perfect-numbers .set-oeis"), "a set without an OEIS entry shows none");


d.getElementById("set-search").value = "fibonacci";
d.getElementById("set-search").dispatchEvent(new w.Event("input"));
await until(() => d.querySelectorAll(".set-card").length < SETS.length);
ok(d.querySelector("#fibonacci-numbers"), "search finds the Fibonacci numbers");

done("sets");
