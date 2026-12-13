import { loadPage, ok, done, until } from "./setup.mjs";
import { SETS } from "../../js/sets/registry.js";

const w = await loadPage("sets.html", { script: "js/interface/sets.js" });
const d = w.document;
await until(() => d.querySelectorAll(".set-card").length === SETS.length);

ok(d.querySelectorAll(".set-card").length === SETS.length, "one card per set");
ok([...d.querySelectorAll(".set-permalink")].every((a) => /^sets\/[a-z0-9-]+\/$/.test(a.getAttribute("href"))), "every set links to its page");
const rows = d.querySelectorAll(".set-asymptotic");
ok(rows.length > 50 && [...rows].every((r) => r.querySelector("a.set-relation-proof")), "every asymptotic count has its proof");
ok(d.querySelectorAll(".katex-error").length === 0, "every formula typesets");

d.getElementById("set-search").value = "fibonacci";
d.getElementById("set-search").dispatchEvent(new w.Event("input"));
await until(() => d.querySelectorAll(".set-card").length < SETS.length);
ok(d.querySelector("#fibonacci-numbers"), "search finds the Fibonacci numbers");

done("sets");
