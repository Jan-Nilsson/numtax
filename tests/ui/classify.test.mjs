import { loadPage, ok, done, until, sleep } from "./setup.mjs";

const w = await loadPage("index.html", { search: "?n=00727", script: "js/interface/main.js" });
const d = w.document;
const settle = () => until(() => d.getElementById("results").childElementCount && !d.querySelector("#results .loading"));

await settle();
ok(d.querySelector(".results-number")?.textContent === "727", "the number in the address is classified");
ok(w.location.search === "?n=727", "leading zeros are removed from the address");

/* popovers: a real disclosure, with the reason */
const tag = [...d.querySelectorAll(".match-tag")].find((t) => t.querySelector(".match-name").textContent === "Sexy Prime Pair Starts");
ok(tag, "727 starts a sexy pair");
const button = tag.querySelector("button.popover-trigger");
const panel = tag.querySelector(".popover");
ok(button.getAttribute("aria-controls") === panel.id && button.nextElementSibling === panel, "button controls the popover that follows it");
ok(panel.querySelector(".popover-why")?.textContent.includes("727 + 6 = 733"), "the popover says why");
ok(panel.querySelector(".popover-link")?.getAttribute("href") === "sets/sexy-primes/", "the popover links to the set page");
button.click();
ok(tag.classList.contains("open") && button.getAttribute("aria-expanded") === "true", "a click opens it");
panel.querySelector(".popover-link").focus();
d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
ok(!tag.classList.contains("open") && d.activeElement === button, "Escape closes it and returns the focus");

/* the full table is built when it is opened */
const full = d.querySelector(".results-full");
ok(full && !full.querySelector("table"), "the full table starts empty");
full.open = true;
full.dispatchEvent(new w.Event("toggle"));
ok(full.querySelectorAll("tbody tr").length > 100, "opening it builds the table");

/* a number with a page of its own links to it; 727 has none */
ok(!d.querySelector(".results-page"), "a number without a page has no link to one");
d.getElementById("number").value = "28";
d.getElementById("num-form").dispatchEvent(new w.Event("submit", { cancelable: true }));
await sleep(30);
await settle();
ok(d.querySelector(".results-page a")?.getAttribute("href") === "numbers/28/", "a number with a page links to it");
ok(d.title === "28: its properties — Numtax", "the title names the number");

/* input */
const cases = { "1 000 000": "1,000,000", "+5": "5", " 12 ": "12", "9007199254740991": "9,007,199,254,740,991" };
for (const [typed, shown] of Object.entries(cases)) {
  d.getElementById("number").value = typed;
  d.getElementById("num-form").dispatchEvent(new w.Event("submit", { cancelable: true }));
  await sleep(30);
  await settle();
  ok(d.querySelector(".results-number")?.textContent.replace(/\D/g, "") === shown.replace(/\D/g, ""), `"${typed}" is read as ${shown}`);
}
for (const [typed, message] of Object.entries({ "1e3": "digits only", "12.0": "digits only", "-3": "between 0", "9007199254740992": "between 0" })) {
  d.getElementById("number").value = typed;
  d.getElementById("num-form").dispatchEvent(new w.Event("submit", { cancelable: true }));
  await sleep(30);
  await settle();
  ok(d.getElementById("results").textContent.includes(message), `"${typed}" is refused`);
}

done("classify");
