/*
 * Numtax — check and generate the Categories page data
 *
 *   node scripts/check-categories.mjs           check js/categories/data.json is current
 *   node scripts/check-categories.mjs --write   regenerate it
 *
 * Checks
 *   - every generating arrow names a statement of the Proofs registry that is
 *     proved here or proved in the literature (never an open one);
 *   - no established inclusion has a counterexample on 0 … SCAN_LIMIT or among
 *     the generated terms of a sparse set (zero contradictions);
 *   - every established inclusion has a justification chain;
 *   - the divisibility functors: m | n ⇒ f(m) | f(n), and gcd preservation
 *     where it is claimed, for 1 ≤ m, n ≤ FUNCTOR_LIMIT with exact arithmetic,
 *     plus the counterexamples quoted on the page.
 * A check on a finite range never proves an inclusion; it can only refute one.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SETS } from "../js/sets/registry.js";
import { RELATIONS, PARTITIONS } from "../js/sets/relations.js";
import { PROOFS } from "../js/proofs/registry.js";
import {
  computeCategory, justify, hasse, products, coproducts,
  SCAN_LIMIT, GENERATOR_TERMS, POSSIBLY_EMPTY, COMPLETE_FINITE,
} from "./lib/categories.mjs";
import { layoutMap, checkLayout } from "./lib/categories-map.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "js/categories/data.json");
const FUNCTOR_LIMIT = 200;
const write = process.argv.includes("--write");

let failures = 0;
const fail = (message) => { failures++; console.error(`FAIL: ${message}`); };

/* ── the category ── */
const started = Date.now();
const cat = computeCategory();
const { ids, arrows, status, witnesses, all } = cat;
const PROOF = new Map(PROOFS.map((p) => [p.id, p]));

for (const a of arrows) {
  if (a.proof === "definition") continue;
  const p = PROOF.get(a.proof);
  if (!p) fail(`arrow ${a.from} → ${a.to}: unknown proof ${a.proof}`);
  else if (p.status === "open") fail(`arrow ${a.from} → ${a.to}: proof ${a.proof} is open`);
}
for (const [a, b, x] of cat.contradictions) fail(`${a} ⊆ ${b} is established but ${x} is a counterexample`);
for (const [id, proof] of Object.entries(POSSIBLY_EMPTY))
  if (PROOF.get(proof)?.status !== "open") fail(`${id}: ${proof} should be an open statement`);

const justifications = {};
for (let i = 0; i < ids.length; i++)
  for (let j = 0; j < ids.length; j++) {
    if (i === j || !all[i].has(j)) continue;
    // Prefer the chain that uses only proofs written here.
    const reach = status[i][j] === "T" ? cat.proved : all;
    const steps = justify(reach, ids, i, j);
    if (!steps.length) fail(`${ids[i]} ⊆ ${ids[j]}: no justification`);
    justifications[`${ids[i]}|${ids[j]}`] = steps.map(compactStep);
  }

function compactStep(s) {
  if (s.product) return { p: s.product, of: s.of, by: s.proof };
  if (s.coproduct) return { c: s.coproduct, of: s.of, by: s.proof };
  return { f: s.from, t: s.to, by: s.proof, k: s.kind };
}

/* Witnesses, aligned with the "R" entries of each row. */
const refutations = status.map((row, i) => [...row].flatMap((ch, j) => (ch === "R" ? [witnesses[i][ids[j]]] : [])));

const diagram = hasse(ids, all);

/* The map: a layered drawing of the Hasse diagram. Equal sets would share a
   class; none are known, and the map assumes so. */
for (const members of diagram.classes)
  if (members.length > 1) fail(`equal sets ${members.join(" = ")}: the map draws one box per set`);
const coverIds = diagram.covers.map(([a, b]) => [diagram.classes[a][0], diagram.classes[b][0]]);
const map = layoutMap(ids, coverIds);
const FAMILY = new Map(SETS.map((s) => [s.id, s.family]));
for (const problem of checkLayout(map, ids, coverIds, (id) => FAMILY.get(id))) fail(`map: ${problem}`);
const counts = {};
for (const row of status) for (const ch of row) if (ch !== "=") counts[ch] = (counts[ch] || 0) + 1;

/* Inclusions with exceptions that the closure could not turn into arrows. */
const notes = RELATIONS
  .filter((r) => r.type === "subset" && r.exceptions.length)
  .map((r) => ({ from: r.from, to: r.to, except: r.exceptions, by: r.proof }));

const data = {
  universe: "N0",
  scanLimit: SCAN_LIMIT,
  generatorTerms: GENERATOR_TERMS,
  functorLimit: FUNCTOR_LIMIT,
  sets: ids,
  status,
  refutations,
  justifications,
  hasse: diagram,
  map,
  counts,
  arrows: arrows.length,
  products: products(),
  coproducts: coproducts(),
  partitionsOfN: PARTITIONS.filter((p) => p.whole === "naturals" || p.whole === "naturals0"),
  notes,
  possiblyEmpty: POSSIBLY_EMPTY,
  completeFinite: COMPLETE_FINITE,
};

/* ── divisibility functors ── */
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };
const gcdN = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
function lucas(P, Q, count) {
  const U = [0n, 1n];
  for (let n = 2; n <= count; n++) U.push(P * U[n - 1] - Q * U[n - 2]);
  return U;
}
const SEQUENCES = {
  mersenne: lucas(3n, 2n, FUNCTOR_LIMIT),
  fibonacci: lucas(1n, -1n, FUNCTOR_LIMIT),
  pell: lucas(2n, -1n, FUNCTOR_LIMIT),
  jacobsthal: lucas(1n, -2n, FUNCTOR_LIMIT),
};
for (let n = 0; n <= FUNCTOR_LIMIT; n++)
  if (SEQUENCES.mersenne[n] !== (1n << BigInt(n)) - 1n) fail(`Lucas(3, 2) is not 2^n − 1 at ${n}`);
for (const [name, U] of Object.entries(SEQUENCES))
  for (let m = 1; m <= FUNCTOR_LIMIT; m++)
    for (let n = m; n <= FUNCTOR_LIMIT; n++) {
      const d = gcdN(m, n);
      if (gcd(U[m], U[n]) !== U[d]) { fail(`${name}: gcd(U${m}, U${n}) ≠ U${d}`); break; }
    }

// Euler's totient: functorial on 1 … 20000, and the quoted counterexamples.
const PHI_LIMIT = 20000;
const phi = Array.from({ length: PHI_LIMIT + 1 }, (_, i) => i);
for (let p = 2; p <= PHI_LIMIT; p++) if (phi[p] === p) for (let k = p; k <= PHI_LIMIT; k += p) phi[k] -= phi[k] / p;
for (let m = 1; m <= PHI_LIMIT; m++)
  for (let n = 2 * m; n <= PHI_LIMIT; n += m) if (phi[n] % phi[m]) { fail(`φ(${m}) ∤ φ(${n})`); break; }
const lcm = (a, b) => (a / gcd(a, b)) * b;
const F = SEQUENCES.fibonacci, M = SEQUENCES.mersenne;
if (phi[gcdN(4, 6)] !== 1 || gcdN(phi[4], phi[6]) !== 2) fail("totient gcd counterexample");
if (phi[12] !== 4 || Number(lcm(BigInt(phi[3]), BigInt(phi[4]))) !== 2) fail("totient lcm counterexample");
if (M[6] !== 63n || lcm(M[2], M[3]) !== 21n) fail("Mersenne lcm counterexample");
if (F[12] !== 144n || lcm(F[3], F[4]) !== 6n) fail("Fibonacci lcm counterexample");

/* ── write or compare ── */
const text = JSON.stringify(data) + "\n";
if (write) fs.writeFileSync(OUT, text);
else if (!fs.existsSync(OUT) || fs.readFileSync(OUT, "utf8") !== text)
  fail("js/categories/data.json is stale: run node scripts/check-categories.mjs --write");

if (failures) process.exit(1);
console.log(
  `OK: ${ids.length} objects, ${arrows.length} generating arrows, ` +
  `${(counts.T || 0) + (counts.C || 0)} inclusions established (${counts.C || 0} via cited results), ` +
  `${counts.R || 0} refuted, ${counts.O || 0} open, ${counts.U || 0} not established; ` +
  `${diagram.covers.length} Hasse edges (map ${map.width}×${map.height}, ${map.crossings} crossings); ` +
  `functors checked to ${FUNCTOR_LIMIT} ` +
  `(${((Date.now() - started) / 1000).toFixed(1)} s)${write ? "; data written" : ""}`,
);
