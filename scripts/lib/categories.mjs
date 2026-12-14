/*
 * Numtax — the category of sets under inclusion
 *
 * Computes, for every ordered pair (A, B) of catalogued sets, whether the
 * inclusion A ⊆ B is
 *
 *   "T"  established, every step proved in this library      (theorem)
 *   "C"  established, some step quoted from the literature    (cited)
 *   "R"  refuted: an integer of A that is not in B is known   (witness)
 *   "O"  open: it depends on an open problem (odd perfect numbers)
 *   "U"  not established either way
 *
 * Established means: obtained from the generating arrows below by
 * composition and by the universal properties of products (intersections)
 * and coproducts (unions). A finite check never establishes an inclusion; it
 * can only refute one, with an explicit witness.
 *
 * Generating arrows
 *   - subset relations of js/sets/relations.js (an arrow with exceptions E can
 *     be used from A only when no element of E is in A, decided exactly);
 *   - A ∩ B ⊆ A for the derived sets and the "equal … intersection" relations;
 *   - parts ⊆ union for the "equal … union" relations and the partitions of a set.
 */

import { SETS } from "../../js/sets/registry.js";
import { RELATIONS, PARTITIONS } from "../../js/sets/relations.js";
import { PROOFS } from "../../js/proofs/registry.js";
import { member, table, GENERATORS, driverOf } from "./membership.mjs";

export const SCAN_LIMIT = 100000;
export const GENERATOR_TERMS = 400;

/*
 * Integers beyond the scan limit that are also tried as counterexamples for
 * every pair, because they are known to break patterns that hold for all
 * smaller numbers: 1093² is the least Fermat pseudoprime to base 2 that is
 * not squarefree.
 */
export const EXTRA_CANDIDATES = [1194649];

/*
 * Finite sets whose complete list of members is proved (or quoted) in the
 * Proofs registry. For them an inclusion A ⊆ B is decided exactly by checking
 * every member: an "exhaustion" arrow.
 */
export const COMPLETE_FINITE = {
  "factorions": { proof: "factorions-finite", members: [1, 2, 145, 40585] },
  "dudeney-numbers": { proof: "dudeney-numbers-finite", members: [1, 512, 4913, 5832, 17576, 19683] },
  "fibonacci-perfect-powers": { proof: "fibonacci-perfect-powers", members: [1, 8, 144] },
  "square-tetrahedral-numbers": { proof: "square-tetrahedral-numbers", members: [1, 4, 19600] },
};

/* Sets proved (or quoted) to be finite, with the statement that says so. */
export const FINITE = {
  "factorions": "factorions-finite",
  "dudeney-numbers": "dudeney-numbers-finite",
  "narcissistic-numbers": "narcissistic-finite",
  "disarium-numbers": "disarium-numbers-finite",
  "fibonacci-perfect-powers": "fibonacci-perfect-powers",
  "square-tetrahedral-numbers": "square-tetrahedral-numbers",
};

/* Sets whose non-emptiness is an open problem, with the statement that says so. */
export const POSSIBLY_EMPTY = { "odd-perfect-numbers": "odd-perfect-numbers-open" };

const PROOF_STATUS = new Map(PROOFS.map((p) => [p.id, p.status]));
const DEFINITION = "definition";

/** Generating arrows: { from, to, proof, exceptions, kind }. */
export function generatingArrows() {
  const arrows = [];
  for (const r of RELATIONS) {
    if (r.type === "subset") arrows.push({ from: r.from, to: r.to, proof: r.proof, exceptions: r.exceptions, kind: "subset" });
    if (r.type === "equal" && r.as.op === "intersection")
      for (const part of r.as.of) arrows.push({ from: r.set, to: part, proof: r.proof, exceptions: [], kind: "product" });
    if (r.type === "equal" && r.as.op === "union")
      for (const part of r.as.of) arrows.push({ from: part, to: r.set, proof: r.proof, exceptions: [], kind: "coproduct" });
    if (r.type === "equal" && r.as.op === "difference")
      arrows.push({ from: r.set, to: r.as.of[0], proof: r.proof, exceptions: [], kind: "difference" });
  }
  for (const s of SETS) {
    if (!s.derived) continue;
    for (const part of s.derived.of)
      if (typeof part === "string") arrows.push({ from: s.id, to: part, proof: DEFINITION, exceptions: [], kind: "definition" });
  }
  for (const p of PARTITIONS) {
    if (p.whole === "naturals" || p.whole === "naturals0") continue;
    for (const part of p.parts) arrows.push({ from: part, to: p.whole, proof: p.proof, exceptions: [], kind: "partition" });
  }
  for (const [id, { proof, members }] of Object.entries(COMPLETE_FINITE))
    for (const s of SETS)
      if (s.id !== id && members.every((x) => member(s.id, x) === true))
        arrows.push({ from: id, to: s.id, proof, exceptions: [], kind: "exhaustion" });
  return arrows;
}

/** Sets that are intersections of catalogued sets (products). */
export function products() {
  const out = [];
  for (const s of SETS)
    if (s.derived && s.derived.op === "intersection" && s.derived.of.every((p) => typeof p === "string"))
      out.push({ set: s.id, of: s.derived.of, proof: DEFINITION });
  for (const r of RELATIONS)
    if (r.type === "equal" && r.as.op === "intersection") out.push({ set: r.set, of: r.as.of, proof: r.proof });
  return out;
}

/** Sets that are unions of catalogued sets and finitely many integers (coproducts). */
export function coproducts() {
  const out = [];
  for (const r of RELATIONS)
    if (r.type === "equal" && r.as.op === "union") out.push({ set: r.set, of: r.as.of, extra: [], proof: r.proof });
  for (const p of PARTITIONS)
    if (p.whole !== "naturals" && p.whole !== "naturals0")
      out.push({ set: p.whole, of: p.parts, extra: p.extra, proof: p.proof, partition: p.id });
  return out;
}

const citedProof = (proof) => proof !== DEFINITION && PROOF_STATUS.get(proof) === "proved-external";

/**
 * Closure of the generating arrows. `allow(proof)` selects the usable
 * proofs. Returns reach[i] = Map(j -> reason), where a reason is
 *   { arrow }               A ⊆ arrow.from (already) and the arrow
 *   { product }             every component of the product contains A
 *   { coproduct }           every piece of the coproduct A is inside B
 */
export function closure(ids, arrows, allow) {
  const index = new Map(ids.map((id, i) => [id, i]));
  const reach = ids.map((id, i) => new Map([[i, { self: true }]]));
  const usable = arrows.filter((a) => allow(a.proof));
  const prods = products().filter((p) => allow(p.proof));
  const coprods = coproducts().filter((c) => allow(c.proof));
  // Exceptions decided exactly: an arrow with exceptions E is usable from A when E ∩ A = ∅.
  const blocked = (a, source) => a.exceptions.some((x) => member(source, x) !== false);
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < ids.length; i++) {
      const R = reach[i];
      let grew = true;
      // Breadth first, so that every justification is a shortest chain.
      while (grew) {
        grew = false;
        const layer = new Set(R.keys());
        for (const a of usable) {
          const u = index.get(a.from), v = index.get(a.to);
          if (layer.has(u) && !R.has(v) && !blocked(a, ids[i])) { R.set(v, { arrow: a }); grew = changed = true; }
        }
        for (const p of prods) {
          const s = index.get(p.set);
          if (!R.has(s) && p.of.every((c) => layer.has(index.get(c)))) { R.set(s, { product: p }); grew = changed = true; }
        }
      }
    }
    for (const c of coprods) {
      const s = index.get(c.set);
      const parts = c.of.map((id) => reach[index.get(id)]);
      for (let j = 0; j < ids.length; j++) {
        if (reach[s].has(j)) continue;
        if (parts.every((R) => R.has(j)) && c.extra.every((x) => member(ids[j], x) === true)) {
          reach[s].set(j, { coproduct: c }); changed = true;
        }
      }
    }
  }
  return reach;
}

const memberCache = new Map();
function cachedMember(id, x) {
  const key = `${id}|${x}`;
  if (!memberCache.has(key)) memberCache.set(key, member(id, x));
  return memberCache.get(key);
}

/** A witness x ∈ A \ B, or null. */
export function witness(A, B, tables) {
  const TA = tables.get(A), TB = tables.get(B);
  for (let x = 0; x < TA.length; x++) if (TA[x] === 1 && TB[x] === 0) return x;
  for (const x of EXTRA_CANDIDATES)
    if (x >= TA.length && cachedMember(A, x) === true && cachedMember(B, x) === false) return x;
  const set = SETS.find((s) => s.id === A);
  const gen = GENERATORS[A] ? { id: A, shift: 0 } : driverOf(set);
  if (!gen) return null;
  let count = 0;
  for (const v of GENERATORS[gen.id]()) {
    if (++count > GENERATOR_TERMS) break;
    const x = v + gen.shift;
    if (x < TA.length || !Number.isSafeInteger(x)) continue;
    if (member(A, x) === true && member(B, x) === false) return x;
  }
  return null;
}

/** Full computation: statuses, witnesses, justifications, Hasse diagram. */
export function computeCategory({ limit = SCAN_LIMIT } = {}) {
  const ids = SETS.map((s) => s.id);
  const index = new Map(ids.map((id, i) => [id, i]));
  const arrows = generatingArrows();
  const proved = closure(ids, arrows, (p) => !citedProof(p));
  const all = closure(ids, arrows, () => true);
  const tables = new Map(ids.map((id) => [id, table(id, limit)]));
  // The declared complete lists must be exactly what the predicates find.
  for (const [id, { members }] of Object.entries(COMPLETE_FINITE)) {
    const found = [];
    tables.get(id).forEach((v, x) => { if (v !== 0) found.push(v === 1 ? x : -x); });
    if (found.join() !== members.join()) throw new Error(`${id}: members ${found} differ from the declared list ${members}`);
  }

  const status = [], witnesses = [], contradictions = [];
  for (let i = 0; i < ids.length; i++) {
    let row = "";
    const w = {};
    for (let j = 0; j < ids.length; j++) {
      if (i === j) { row += "="; continue; }
      const x = witness(ids[i], ids[j], tables);
      if (all[i].has(j)) {
        if (x !== null) contradictions.push([ids[i], ids[j], x]);
        row += proved[i].has(j) ? "T" : "C";
      } else if (x !== null) { row += "R"; w[ids[j]] = x; }
      else row += isOpen(i, j) ? "O" : "U";
    }
    status.push(row);
    witnesses.push(w);
  }

  // An inclusion is open when it would follow if the possibly-empty sets were empty.
  function isOpen(i, j) {
    if (POSSIBLY_EMPTY[ids[i]]) return true;
    for (const c of coproducts()) {
      if (index.get(c.set) !== i) continue;
      const rest = c.of.filter((p) => !all[index.get(p)].has(j));
      if (rest.length && rest.every((p) => POSSIBLY_EMPTY[p]) && c.extra.every((x) => member(ids[j], x) === true)) return true;
    }
    return false;
  }

  return { ids, index, arrows, proved, all, status, witnesses, contradictions };
}

/** The chain of generating steps that justifies A ⊆ B (reach map of A). */
export function justify(reach, ids, i, j) {
  const index = new Map(ids.map((id, k) => [id, k]));
  const steps = [];
  let k = j;
  const guard = new Set();
  while (k !== i) {
    if (guard.has(k)) throw new Error(`cycle in justification ${ids[i]} -> ${ids[j]}`);
    guard.add(k);
    const r = reach[i].get(k);
    if (r.arrow) { steps.unshift({ from: r.arrow.from, to: r.arrow.to, proof: r.arrow.proof, kind: r.arrow.kind }); k = index.get(r.arrow.from); }
    else if (r.product) { steps.unshift({ product: r.product.set, of: r.product.of, proof: r.product.proof }); break; }
    else if (r.coproduct) { steps.unshift({ coproduct: r.coproduct.set, of: r.coproduct.of, proof: r.coproduct.proof }); break; }
    else break;
  }
  return steps;
}

/** Equivalence classes (A ⊆ B ⊆ A established) and the Hasse cover relation between classes. */
export function hasse(ids, all) {
  const n = ids.length;
  const cls = new Array(n).fill(-1), classes = [];
  for (let i = 0; i < n; i++) {
    if (cls[i] >= 0) continue;
    const members = [i];
    for (let j = i + 1; j < n; j++) if (all[i].has(j) && all[j].has(i)) members.push(j);
    for (const m of members) cls[m] = classes.length;
    classes.push(members);
  }
  const le = (a, b) => all[classes[a][0]].has(classes[b][0]);
  const covers = [];
  for (let a = 0; a < classes.length; a++)
    for (let b = 0; b < classes.length; b++) {
      if (a === b || !le(a, b)) continue;
      let direct = true;
      for (let c = 0; c < classes.length && direct; c++)
        if (c !== a && c !== b && le(a, c) && le(c, b)) direct = false;
      if (direct) covers.push([a, b]);
    }
  return { classes: classes.map((m) => m.map((i) => ids[i])), covers };
}
