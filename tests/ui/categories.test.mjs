import { loadPage, ok, done, until } from "./setup.mjs";
import { SETS } from "../../js/sets/registry.js";

const w = await loadPage("categories.html", { hash: "#set=twin-primes", script: "js/interface/categories.js" });
const d = w.document;
await until(() => d.querySelector("#cat-diagram svg"));

ok(d.querySelectorAll("#cat-set option").length === SETS.length, "every set can be chosen");
ok(d.querySelector(".cat-node.is-focus title").textContent === "Twin prime pair starts", "the set in the address is in focus");
const contained = d.querySelector("#cat-detail .cat-block");
ok(contained && /Contained in/.test(contained.textContent) && /Odd numbers/.test(contained.textContent), "twin primes are shown inside the odd numbers");
const odd = [...contained.querySelectorAll(".cat-pair")].find((li) => li.querySelector(":scope > a").textContent === "Odd numbers");
ok(odd.querySelectorAll(".cat-why li").length === 2 && /apart from 2/.test(odd.textContent), "the chain primes ⊆ odd apart from 2 is explained");

const node = [...d.querySelectorAll(".cat-node")].find((g) => g.querySelector("title").textContent === "Prime numbers");
node.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
await until(() => d.querySelector(".cat-node.is-focus title").textContent === "Prime numbers");
ok(d.getElementById("cat-set").value === "prime-numbers", "clicking a node moves the focus");

d.getElementById("cat-family").value = "figurates";
d.getElementById("cat-family").dispatchEvent(new w.Event("change"));
ok([...d.querySelectorAll("#cat-set option")].every((o) => SETS.find((s) => s.id === o.value).family === "figurates"), "the family filter narrows the list");

ok(d.querySelectorAll("#cat-legend li").length === 5, "five statuses are explained");
ok(d.querySelectorAll("#cat-unknown li").length > 0, "the undecided pairs are listed");
ok(d.querySelectorAll("#cat-products tbody tr").length >= 18, "products are listed");
ok(d.querySelectorAll("#cat-maps tbody tr").length >= 10, "correspondences are listed");
ok(d.querySelectorAll(".katex-error").length === 0, "every formula typesets");

done("categories");
