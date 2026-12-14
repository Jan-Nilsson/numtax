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
  SCAN_LIMIT, GENERATOR_TERMS, POSSIBLY_EMPTY, COMPLETE_FINITE, FINITE,
} from "./lib/categories.mjs";
import { analyseDivisibility, DIVISOR_RANGE, MULTIPLE_RANGE, REFLECT_RANGE, LIMIT as DIVISIBILITY_LIMIT } from "./lib/divisibility.mjs";
import { table } from "./lib/membership.mjs";
import { NOT_OBVIOUS } from "../js/categories/highlights.js";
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

/* The sets in the divisibility category: closure under divisors and
   multiples, largest divisors and smallest multiples. */
const statusAt = (a, b) => status[ids.indexOf(a)][ids.indexOf(b)];
for (const [id, proof] of Object.entries(FINITE))
  if (!PROOF.get(proof) || PROOF.get(proof).status === "open") fail(`${id}: ${proof} does not prove finiteness`);
const { result: divisibility, problems: divisibilityProblems } = analyseDivisibility({
  ids,
  established: (a, b) => a !== b && "TC".includes(statusAt(a, b)),
  finite: FINITE,
  possiblyEmpty: POSSIBLY_EMPTY,
});
for (const problem of divisibilityProblems) fail(`divisibility: ${problem}`);
for (const entry of Object.values(divisibility))
  for (const answer of Object.values(entry))
    if (answer.by && answer.by !== "definition" && !PROOF.get(answer.by)) fail(`divisibility: unknown proof ${answer.by}`);
const divisibilityCounts = {};
for (const entry of Object.values(divisibility))
  for (const [question, answer] of Object.entries(entry)) {
    divisibilityCounts[question] ??= {};
    divisibilityCounts[question][answer.s] = (divisibilityCounts[question][answer.s] || 0) + 1;
  }

/* Overview highlights. The curated inclusions must stay established. The
   "late" counterexamples are the refutations that look like inclusions for
   longest: the most members of A lie in B before the smallest witness, at
   most one per source and one per target set. */
for (const { from, to } of NOT_OBVIOUS) {
  if (!ids.includes(from) || !ids.includes(to)) fail(`highlight: unknown set ${from} or ${to}`);
  else if (!"TC".includes(statusAt(from, to))) fail(`highlight: ${from} ⊆ ${to} is not established`);
}
const lateCandidates = [];
for (let i = 0; i < ids.length; i++) {
  const T = table(ids[i], SCAN_LIMIT);
  const members = [];
  for (let y = 0; y < T.length; y++) if (T[y] === 1) members.push(y);
  const below = (x) => { let lo = 0, hi = members.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (members[mid] < x) lo = mid + 1; else hi = mid; } return lo; };
  let r = 0;
  for (let j = 0; j < ids.length; j++) {
    if (status[i][j] !== "R") continue;
    const x = refutations[i][r++];
    const checked = Math.min(x, SCAN_LIMIT + 1);
    const before = below(checked);
    if (before >= 10) lateCandidates.push({ a: ids[i], b: ids[j], x, before, checked });
  }
}
lateCandidates.sort((p, q) => q.before - p.before || p.x - q.x);
const late = [], usedSource = new Set(), usedTarget = new Set();
for (const item of lateCandidates) {
  if (usedSource.has(item.a) || usedTarget.has(item.b)) continue;
  usedSource.add(item.a);
  usedTarget.add(item.b);
  late.push(item);
  if (late.length === 6) break;
}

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
  divisibility,
  notable: { late },
  divisibilityRanges: { divisors: DIVISOR_RANGE, multiples: MULTIPLE_RANGE, reflect: REFLECT_RANGE, limit: DIVISIBILITY_LIMIT },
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
// Mersenne reflects divisibility; Fibonacci does from index 3 on.
for (let m = 1; m <= FUNCTOR_LIMIT; m++)
  for (let n = 1; n <= FUNCTOR_LIMIT; n++) {
    if (M[n] % M[m] === 0n && n % m) fail(`M${m} | M${n} but ${m} ∤ ${n}`);
    if (m >= 3 && F[n] % F[m] === 0n && n % m) fail(`F${m} | F${n} but ${m} ∤ ${n}`);
  }
// The radical and the squares: functors preserving gcd and lcm; squares reflect divisibility.
const rad = (n) => { let r = 1; for (let p = 2, x = n; x > 1; p++) if (x % p === 0) { r *= p; while (x % p === 0) x /= p; } return r; };
const gcdNum = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const lcmNum = (a, b) => (a / gcdNum(a, b)) * b;
for (let m = 1; m <= 300; m++)
  for (let n = 1; n <= 300; n++) {
    if (n % m === 0 && rad(n) % rad(m)) fail(`rad is not functorial at ${m} | ${n}`);
    if (rad(gcdNum(m, n)) !== gcdNum(rad(m), rad(n)) || rad(lcmNum(m, n)) !== lcmNum(rad(m), rad(n))) fail(`rad at ${m}, ${n}`);
    if ((n * n) % (m * m) === 0 && n % m) fail(`${m}² | ${n}² but ${m} ∤ ${n}`);
  }
// Quoted counterexamples: σ and τ are not functors; n! preserves neither gcd nor lcm.
const sigma = (n) => { let s = 0; for (let d = 1; d <= n; d++) if (n % d === 0) s += d; return s; };
const tau = (n) => { let t = 0; for (let d = 1; d <= n; d++) if (n % d === 0) t++; return t; };
if (sigma(2) !== 3 || sigma(4) !== 7 || tau(2) !== 2 || tau(4) !== 3) fail("σ, τ counterexamples");
if (gcdNum(2, 6) !== 2 || lcmNum(2, 6) !== 6 || phi[3] !== 2 || phi[4] !== 2 || rad(4) !== 2) fail("functor table counterexamples");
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
  `functors checked to ${FUNCTOR_LIMIT}; divisibility ${JSON.stringify(divisibilityCounts)} ` +
  `(${((Date.now() - started) / 1000).toFixed(1)} s)${write ? "; data written" : ""}`,
);
