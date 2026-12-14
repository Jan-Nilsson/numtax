import fs from "node:fs";
import { loadPage, ok, done, until, junk, sleep } from "./setup.mjs";
import { SETS } from "../../js/sets/registry.js";

const w = await loadPage("categories.html", { hash: "#set=twin-primes", script: "js/interface/categories.js" });
const d = w.document;
await until(() => d.querySelector("#cat-diagram svg") && d.querySelector(".cat-map-svg"));

/* Overview */
const cards = [...d.querySelectorAll("#cat-notable .cat-notable-card")];
ok(cards.length === 4, "the overview has four groups of highlights");
ok(cards[0].querySelectorAll("li").length === 6 && /Jacobsthal/.test(cards[0].textContent), "proved but not obvious inclusions are listed");
ok(/Odd numbers ⊆ Deficient numbers\?Holds for the first 472 members, then fails at 945/.test(cards[1].textContent.replace(/\s+/g, " ").replace(/\? /g, "?")),
  "the late counterexamples say how long the inclusion held");
ok(/1,194,649/.test(cards[1].textContent), "including 1093², beyond the scanned range");
ok(/Are all perfect numbers even\?/.test(cards[2].textContent), "the one open problem is named");
ok(d.querySelectorAll("#cat-stats > div").length === 5, "the overview counts the answers");
ok([...d.querySelectorAll(".categories-toc-group")].map((g) => g.textContent).join() === "Atlas,Theory", "the contents are split into the atlas and the theory");

/* Explorer */
ok(d.querySelectorAll("#cat-set option").length === SETS.length, "every set can be chosen");
ok(d.querySelector(".cat-node.is-focus title").textContent === "Twin prime pair starts", "the set in the address is in focus");
const contained = [...d.querySelectorAll("#cat-detail details.cat-block")].find((b) => /^Contained in/.test(b.querySelector("summary").textContent));
ok(contained && /Contained in/.test(contained.textContent), "the sets containing it are listed first");
const odd = [...contained.querySelectorAll(".cat-pair")].find((li) => li.querySelector(":scope > a").textContent === "Odd numbers");
ok(odd && odd.querySelectorAll(".cat-why li").length === 2 && /apart from 2/.test(odd.textContent), "the chain primes ⊆ odd apart from 2 is explained");

const node = [...d.querySelectorAll(".cat-node")].find((g) => g.querySelector("title").textContent === "Prime numbers");
node.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
await until(() => d.querySelector(".cat-node.is-focus title").textContent === "Prime numbers");
ok(d.getElementById("cat-set").value === "prime-numbers", "clicking a node moves the focus");

// Every set: nothing missing is printed, and undecided pairs say which way they go.
const select = d.getElementById("cat-set");
const pick = (id) => { select.value = id; select.dispatchEvent(new w.Event("change")); };
let clean = 0, directed = true;
for (const set of SETS) {
  pick(set.id);
  if (!junk(d.getElementById("cat-detail")).length) clean++;
  for (const li of d.querySelectorAll("#cat-detail .cat-block:nth-last-of-type(n) .cat-pair"))
    if (/\?$/.test(li.textContent.trim()) && !/⊆/.test(li.textContent)) directed = false;
}
ok(clean === SETS.length, `the explorer prints no missing value for any set (${clean}/${SETS.length})`);
ok(directed, "open and undecided pairs are written as statements");
pick("perfect-numbers");
const open = [...d.querySelectorAll("#cat-detail details.cat-block")].find((b) => /^Open/.test(b.querySelector("summary").textContent));
ok(open && /Perfect numbers ⊆ Even perfect numbers\?/.test(open.textContent), "an open pair shows both sets in order");

d.getElementById("cat-family").value = "figurates";
d.getElementById("cat-family").dispatchEvent(new w.Event("change"));
ok([...d.querySelectorAll("#cat-set option")].every((o) => SETS.find((s) => s.id === o.value).family === "figurates"), "the family filter narrows the list");

/* Map */
const svg = d.querySelector(".cat-map-svg");
ok(d.querySelectorAll(".cat-mnode").length === SETS.length, "the map draws every set");
ok(d.querySelectorAll(".cat-medge").length > 100, "the map draws the Hasse arrows");
ok(d.querySelectorAll(".cat-map-lanelabel").length === 7, "one labelled lane per family");
const stage = d.querySelector(".cat-map-stage");
const twin = [...d.querySelectorAll(".cat-mnode")].find((g) => g.dataset.id === "twin-primes");
twin.querySelector("rect").dispatchEvent(new w.MouseEvent("pointerdown", { bubbles: true, clientX: 10, clientY: 10 }));
stage.dispatchEvent(new w.MouseEvent("pointerup", { bubbles: true, clientX: 10, clientY: 10 }));
const panel = d.querySelector(".cat-map-panel");
ok(!panel.hidden && /Twin prime pair starts/.test(panel.querySelector("h3").textContent), "clicking a set opens its panel");
ok(svg.classList.contains("has-selection") && d.querySelector('.cat-mnode[data-id="odd-numbers"]').classList.contains("is-up"), "the sets containing it light up");
ok(d.querySelectorAll(".cat-medge.is-on").length >= 2, "and so do the arrows on its chains");
ok(["chen-primes", "odd-numbers", "nontotient-numbers"].every((id) => panel.querySelector(`.cat-map-jump[data-id="${id}"]`)), "the panel lists its arrows");
panel.querySelector('.cat-map-jump[data-id="chen-primes"]').click();
ok(/Chen primes/.test(panel.querySelector("h3").textContent), "an arrow in the panel moves the selection");

const find = d.getElementById("cat-map-find");
find.value = "fermat numbers";
find.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
ok(d.querySelector('.cat-mnode[data-id="fermat-numbers"]').classList.contains("is-selected"), "the search box finds a set");

const before = d.querySelector(".cat-map-world").getAttribute("transform");
d.querySelector('[data-zoom="in"]').click();
await until(() => d.querySelector(".cat-map-world").getAttribute("transform") !== before, 2000);
ok(d.querySelector(".cat-map-world").getAttribute("transform") !== before, "the zoom buttons change the view");

// The map cannot be dragged away: its edges stop at the edges of the stage.
const transform = () => d.querySelector(".cat-map-world").getAttribute("transform").match(/[-\d.]+/g).map(Number);
const drag = (dx, dy) => {
  stage.dispatchEvent(new w.MouseEvent("pointerdown", { bubbles: true, clientX: 300, clientY: 300 }));
  stage.dispatchEvent(new w.MouseEvent("pointermove", { bubbles: true, clientX: 300 + dx, clientY: 300 + dy }));
  stage.dispatchEvent(new w.MouseEvent("pointerup", { bubbles: true, clientX: 300 + dx, clientY: 300 + dy }));
};
const { map: layout } = JSON.parse(fs.readFileSync(new URL("../../js/categories/data.json", import.meta.url), "utf8"));
for (let i = 0; i < 8 && transform()[2] < 0.9; i++) { d.querySelector('[data-zoom="in"]').click(); await sleep(450); }
drag(5000, 5000);
await until(() => { const [x, y] = transform(); return x <= 41 && y <= 41; }, 2000);
let [tx, ty, tk] = transform();
ok(tx <= 41 && ty <= 41, `dragging right and down stops at the top-left corner of the map (${tx}, ${ty}, ${tk})`);
drag(-20000, -20000);
await until(() => { const [x, y, k] = transform(); return x + layout.width * k >= 500; }, 2000);
[tx, ty, tk] = transform();
ok(tx + layout.width * tk >= 500 && ty + layout.height * tk >= 300, "dragging left and up stops at the bottom-right corner");
for (let i = 0; i < 12; i++) d.querySelector('[data-zoom="out"]').click();
await until(() => d.querySelector('[data-zoom="out"]').disabled, 3000);
ok(d.querySelector('[data-zoom="out"]').disabled, "zooming out stops when the whole map is in view");

d.querySelector(".cat-map-maps").click();
ok(!d.querySelector(".cat-mmaps").classList.contains("is-hidden") && d.querySelectorAll(".cat-mmap").length >= 10, "correspondences can be shown");
d.querySelector('.cat-map-fam[data-family="divisors"]').click();
ok(svg.classList.contains("has-family") && d.querySelector('.cat-mnode[data-id="abundant-numbers"]').classList.contains("is-family"), "a family can be highlighted");
const expand = d.querySelector(".cat-map-expand");
ok(expand.querySelector(".cat-icon-expand") && expand.querySelector(".cat-icon-collapse") && !expand.textContent.trim(),
  "expanding and collapsing are shown by icons");
ok(/^Expand/.test(expand.getAttribute("aria-label")), "the expand button is named for screen readers");
expand.click();
ok(d.getElementById("cat-map").classList.contains("is-expanded"), "the map can fill the window");
ok(/^Leave/.test(expand.getAttribute("aria-label")) && expand.title === expand.getAttribute("aria-label"), "the button then says it leaves the full window");
d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
ok(!d.getElementById("cat-map").classList.contains("is-expanded") && /^Expand/.test(expand.getAttribute("aria-label")), "Escape closes it");

/* Divisibility: the explorer block, the closure lists, the adjunctions and the calculator */
d.getElementById("cat-family").value = "all";
d.getElementById("cat-family").dispatchEvent(new w.Event("change"));
pick("deficient-numbers");
const block = d.querySelector("#cat-detail .cat-divisibility");
ok(block && /Closed under divisors\s*Yes/.test(block.textContent) && /two maximal ones, 2 and 3/.test(block.textContent),
  "a set's card says how it sits in the divisibility category");
pick("twin-primes");
const quiet = d.querySelector("#cat-detail .cat-divisibility");
ok(quiet && quiet.tagName === "DETAILS" && !quiet.open && /none of the four/.test(quiet.textContent), "four plain counterexamples are folded away");
pick("deficient-numbers");
const closure = d.getElementById("cat-closure").textContent;
ok(/Deficient numbers/.test(closure) && /Composite numbers/.test(closure) && /other \d+ sets are neither/.test(closure), "sets closed under divisors or multiples are listed");
const adjointRows = [...d.querySelectorAll("#cat-adjoints tbody tr")];
const row = (name) => adjointRows.find((r) => r.querySelector("th").textContent === name);
ok(row("Squarefree numbers") && /radical/.test(row("Squarefree numbers").textContent) && /4 has no multiple/.test(row("Squarefree numbers").textContent),
  "the squarefree numbers have a largest divisor of each number and no smallest multiple of 4");
ok(row("Factorial numbers") && row("Square numbers") && row("Perfect powers"), "the adjunction table lists examples and non-examples");
const calc = () => Object.fromEntries([...d.querySelectorAll("#cat-calc-table tbody tr")].map((r) => [r.querySelector("th").textContent, [...r.querySelectorAll("td")].map((c) => c.textContent)]));
let values = calc();
ok(values["Square numbers"]?.join() === "36,144" && values["Squarefree numbers"]?.join() === "6,none" && values["Factorial numbers"]?.join() === "24,720",
  "the calculator gives the adjoints of 72");
d.getElementById("cat-calc-n").value = "1000000007";
d.getElementById("cat-calc").dispatchEvent(new w.Event("submit", { cancelable: true }));
values = calc();
ok(values["Factorial numbers"]?.[1] === "1000000007!" && values["Primorials"]?.[1] === "1000000007#", "very large adjoints are written as k! and p#");
d.getElementById("cat-calc-n").value = "abc";
d.getElementById("cat-calc").dispatchEvent(new w.Event("submit", { cancelable: true }));
ok(/whole number/.test(d.getElementById("cat-calc-status").textContent), "the calculator refuses what is not a whole number");

/* The rest of the page */
ok(d.querySelectorAll("#cat-legend li").length === 5, "five statuses are explained");
ok(d.querySelectorAll("#cat-unknown li").length > 0, "the undecided pairs are listed");
ok(d.querySelectorAll("#cat-products tbody tr").length >= 18, "products are listed");
ok(d.querySelectorAll("#cat-maps tbody tr").length >= 10, "correspondences are listed");
ok(d.querySelectorAll(".katex-error").length === 0, "every formula typesets");

done("categories");
