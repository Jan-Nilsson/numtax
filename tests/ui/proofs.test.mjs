import { loadPage, ok, done, until, requests } from "./setup.mjs";
import { PROOFS } from "../../js/proofs/registry.js";

const w = await loadPage("proofs.html", { hash: "#prime-number-theorem", script: "js/interface/proofs.js" });
const d = w.document;
await until(() => d.querySelectorAll("details.proofs-card").length === PROOFS.length);

ok(d.querySelectorAll("details.proofs-card").length === PROOFS.length, "one card per statement");
ok(requests.filter((r) => r.endsWith(".md") || r.endsWith(".json")).length === 1, "the documents come in one request");
ok(d.querySelectorAll("h1").length === 1, "one h1");
ok(d.getElementsByTagName("*").length < 5000, "collapsed cards are not rendered");
const target = d.getElementById("prime-number-theorem");
ok(target.open && target.querySelector(".proofs-markdown .katex"), "the card in the address is open, with its formulas");
ok(target.querySelector(".proofs-markdown").firstElementChild.tagName === "H3", "the document title is not repeated");

const closed = d.querySelector("details.proofs-card:not([open])");
closed.open = true;
closed.dispatchEvent(new w.Event("toggle"));
ok(closed.querySelector(".proofs-markdown").children.length > 0, "opening a card renders it");

d.getElementById("proofs-toggle-all").click();
ok([...d.querySelectorAll("details.proofs-card")].every((c) => c.querySelector(".proofs-markdown").children.length), "Expand all renders every card");
ok(d.querySelectorAll(".katex-error").length === 0, "every formula typesets");
const text = d.getElementById("proofs-list").textContent.replace(/\S*katex\S*/g, "");
ok(!/\*\*|\\\(|\\\[/.test(text), "no Markdown or LaTeX is left as text");

done("proofs");
