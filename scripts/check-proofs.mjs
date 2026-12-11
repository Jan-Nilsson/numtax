// Consistency check for the Proofs registry. Run: node scripts/check-proofs.mjs
import fs from "node:fs";
import { PROOFS, STATUSES, KINDS, REFERENCE_ROLES, CATEGORIES } from "../js/proofs/registry.js";
import { SETS } from "../js/sets/registry.js";

const errors = [];
const fail = (m) => errors.push(m);
const setIds = new Set(SETS.map((s) => s.id));
const ids = new Set();
const paths = new Set();

for (const p of PROOFS) {
  if (ids.has(p.id)) fail(`duplicate id ${p.id}`);
  ids.add(p.id);
  if (paths.has(p.path)) fail(`duplicate path ${p.path}`);
  paths.add(p.path);
  if (!CATEGORIES[p.category]) fail(`${p.id}: unknown category`);
  if (p.categoryLabel !== CATEGORIES[p.category]) fail(`${p.id}: categoryLabel mismatch`);
  if (!STATUSES[p.status]) fail(`${p.id}: unknown status ${p.status}`);
  if (!KINDS[p.kind]) fail(`${p.id}: unknown kind ${p.kind}`);
  if (!p.summary) fail(`${p.id}: missing summary`);
  if (!fs.existsSync(new URL(`../${p.path}`, import.meta.url))) fail(`${p.id}: missing file ${p.path}`);
  else if (/^## References/m.test(fs.readFileSync(new URL(`../${p.path}`, import.meta.url), "utf8"))) {
    fail(`${p.id}: references belong in the registry, not in the document`);
  }
  for (const s of p.sets ?? []) if (!setIds.has(s)) fail(`${p.id}: unknown set ${s}`);
  for (const r of p.references ?? []) {
    if (!r.cite) fail(`${p.id}: reference without cite`);
    if (!REFERENCE_ROLES[r.role]) fail(`${p.id}: bad reference role ${r.role}`);
  }
  if (p.status === "proved-external" && !(p.references ?? []).some((r) => r.role === "result")) {
    fail(`${p.id}: a theorem proved in the literature needs a "result" reference`);
  }
  if (p.status === "open" && !p.expected) fail(`${p.id}: open statements need an "expected" line`);
}

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
const n = (s) => PROOFS.filter((p) => p.status === s).length;
console.log(`OK: ${PROOFS.length} statements (${n("proved")} proved, ${n("proved-external")} cited, ${n("open")} open)`);
