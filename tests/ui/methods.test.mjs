import { loadPage, ok, done, until } from "./setup.mjs";
import { PROPERTY_REGISTRY } from "../../js/registry.js";
import { BLOCKS } from "../../js/methods/registry.js";

const w = await loadPage("methods.html", { hash: "#isTotient", script: "js/interface/methods.js" });
const d = w.document;
await until(() => d.querySelectorAll(".algo-card").length === PROPERTY_REGISTRY.length);

ok(d.querySelectorAll(".algo-card").length === PROPERTY_REGISTRY.length, "one algorithm per property");
ok(d.querySelectorAll(".block-card").length === BLOCKS.length, "every building block");
const totient = d.getElementById("isTotient");
ok(totient.open && totient.querySelector(".algo-code"), "the algorithm in the address is open, with its code");
ok(totient.querySelector(".algo-code").textContent.includes("export function isTotient"), "the code is the real function");
ok([...totient.querySelectorAll(".algo-chip")].some((a) => a.textContent === "Prime factorization"), "it links to the blocks it builds on");

d.getElementById("algo-search").value = "factorization";
d.getElementById("algo-search").dispatchEvent(new w.Event("input"));
const shown = [...d.querySelectorAll(".algo-card")].filter((c) => !c.hidden).length;
ok(shown > 5 && shown < PROPERTY_REGISTRY.length, "search filters the algorithms");
d.getElementById("algo-search").value = "";
d.getElementById("algo-search").dispatchEvent(new w.Event("input"));

d.getElementById("algo-toggle-all").click();
ok([...d.querySelectorAll(".algo-card")].every((c) => c.querySelector(".algo-code")), "Expand all renders every algorithm");
ok(d.querySelectorAll(".katex-error").length === 0, "every formula typesets");

done("methods");
