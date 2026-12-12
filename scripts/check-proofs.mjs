// Consistency check for the Proofs registry. Run: node scripts/check-proofs.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROOFS, STATUSES, KINDS, REFERENCE_ROLES, PROOF_FAMILIES } from "../js/proofs/registry.js";
import { SETS } from "../js/sets/registry.js";
import { RELATIONS, PARTITIONS } from "../js/sets/relations.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (m) => errors.push(m);
const setIds = new Set(SETS.map((s) => s.id));
const setById = new Map(SETS.map((s) => [s.id, s]));
const proofById = new Map();
const paths = new Set();

for (const p of PROOFS) {
  if (proofById.has(p.id)) fail(`duplicate id ${p.id}`);
  proofById.set(p.id, p);
  if (paths.has(p.path)) fail(`duplicate path ${p.path}`);
  paths.add(p.path);
  if (!PROOF_FAMILIES[p.family]) fail(`${p.id}: unknown family ${p.family}`);
  if (p.familyLabel !== PROOF_FAMILIES[p.family]) fail(`${p.id}: familyLabel mismatch`);
  if (p.path !== `proofs/${p.family}/${p.id}.md`) fail(`${p.id}: path should be proofs/${p.family}/${p.id}.md`);
  if (!STATUSES[p.status]) fail(`${p.id}: unknown status ${p.status}`);
  if (!KINDS[p.kind]) fail(`${p.id}: unknown kind ${p.kind}`);
  if (!p.summary) fail(`${p.id}: missing summary`);
  const file = path.join(root, p.path);
  if (!fs.existsSync(file)) fail(`${p.id}: missing file ${p.path}`);
  else if (/^## References/m.test(fs.readFileSync(file, "utf8"))) {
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
  if (p.status !== "open" && p.expected) fail(`${p.id}: only open statements have an "expected" line`);
}

// Every document in proofs/ is registered.
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".md")) {
      const rel = path.relative(root, full).split(path.sep).join("/");
      if (!paths.has(rel)) fail(`${rel}: not in the registry`);
    }
  }
})(path.join(root, "proofs"));

// Every relation and partition names a proof that exists and is about the sets it justifies.
function involved(relation) {
  switch (relation.type) {
    case "subset": return [relation.from, relation.to];
    case "equal": return [relation.set, ...relation.as.of];
    case "disjoint": return [relation.a, relation.b];
    case "map": return [relation.from, relation.to];
    default: return [relation.whole, ...relation.parts];
  }
}

for (const relation of [...RELATIONS, ...PARTITIONS]) {
  const label = relation.id ?? `${relation.type} ${involved(relation).join(" / ")}`;

  // A check on a finite range is not a proof: every relation names the statement that proves it.
  if (!relation.proof) { fail(`relation ${label}: no proof`); continue; }

  const proof = proofById.get(relation.proof);

  if (!proof) { fail(`relation ${label}: unknown proof ${relation.proof}`); continue; }

  if (!involved(relation).some((id) => (proof.sets ?? []).includes(id))) {
    fail(`relation ${label}: proof ${proof.id} does not list any of its sets`);
  }
}

// Every asymptotic estimate shown on the Sets page ("Members ≤ x ~ ...") names the statement
// that backs it: a proved or quoted statement about counting, listing the set, not an open one.
for (const set of SETS) {
  if (!set.asymptotic) continue;

  const proof = proofById.get(set.asymptotic.proof);

  if (!set.asymptotic.tex) fail(`set ${set.id}: asymptotic without a formula`);
  else if (!proof) fail(`set ${set.id}: asymptotic backed by unknown proof ${set.asymptotic.proof}`);
  else if (proof.status === "open") fail(`set ${set.id}: asymptotic backed by an open statement`);
  else if (!["count", "density"].includes(proof.kind)) fail(`set ${set.id}: asymptotic backed by ${proof.id}, which is not about counting`);
  else if (!(proof.sets ?? []).includes(set.id)) fail(`set ${set.id}: proof ${proof.id} does not list the set`);
}

// A density marked "proven" must be backed by the Proofs library: a statement about the set
// (density, count, finiteness, equal cardinality or structure), or a chain of inclusions
// and intersections down to a set of density 0 that has one.
const BACKING_KINDS = new Set(["density", "count", "finite", "equinumerous", "structure"]);
const backed = new Set();

for (const p of PROOFS) {
  if (p.status !== "open" && BACKING_KINDS.has(p.kind)) for (const id of p.sets ?? []) backed.add(id);
}

const componentsOf = (set) => set.derived.of.map((part) => (typeof part === "string" ? part : part.set));
let changed = true;

while (changed) {
  changed = false;

  for (const r of RELATIONS) {
    if (r.type !== "subset" || backed.has(r.from)) continue;

    if (backed.has(r.to) && setById.get(r.to).density.value === "0" && setById.get(r.from).density.value === "0") {
      backed.add(r.from);
      changed = true;
    }
  }

  for (const set of SETS) {
    if (!set.derived || backed.has(set.id) || set.density.value !== "0") continue;

    if (componentsOf(set).some((id) => backed.has(id) && setById.get(id).density.value === "0")) {
      backed.add(set.id);
      changed = true;
    }
  }
}

for (const set of SETS) {
  if (set.density.status === "proven" && !backed.has(set.id)) {
    fail(`set ${set.id}: its density is marked proven but no proof in the library backs it`);
  }
}

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
const n = (s) => PROOFS.filter((p) => p.status === s).length;
console.log(`OK: ${PROOFS.length} statements (${n("proved")} proved, ${n("proved-external")} cited, ${n("open")} open); ${backed.size} set densities backed`);
