/*
 * Numtax — the catalogued sets in the divisibility category: analysis
 *
 * For every set, four questions about 𝐃 (the positive integers ordered by
 * divisibility); only the positive members of a set count.
 *
 *   divisors   is the set closed under divisors?            (a functor 𝐃^op → 𝟚)
 *   multiples  is it closed under multiples?                (a functor 𝐃 → 𝟚)
 *   largest    does every n have a largest divisor in it?   (coreflective)
 *   smallest   does every n have a smallest multiple in it? (reflective)
 *
 * Each answer is "T" (proved here), "C" (proved with a quoted theorem), "R"
 * (refuted by an explicit counterexample, or by a proof that some number has
 * no multiple in the set), "O" (open) or "U" (not established). The proved
 * claims are declared in js/categories/divisibility.js; this module searches
 * the counterexamples and checks every proved claim and formula on a range:
 * a counterexample to a proved claim is reported as a problem.
 */

import {
  CLOSED_UNDER_DIVISORS, CLOSED_UNDER_MULTIPLES, COMPONENTWISE, CHAINS, LCM_CLOSED, DIVISIBILITY_SEQUENCES, NO_MULTIPLE,
  exponents, applyRule, largestFactorial, kempner, largestPrimorial, apparition,
} from "../../js/categories/divisibility.js";
import { factorize } from "../../js/algorithms/factorization-core.js";
import { table, member } from "./membership.mjs";

export const DIVISOR_RANGE = 5000;
export const MULTIPLE_RANGE = 2000;
export const REFLECT_RANGE = 300;
export const LIMIT = 100000;

const factorialValue = (k) => { let f = 1n; for (let i = 2n; i <= BigInt(k); i++) f *= i; return f; };

/** The largest divisor and the smallest multiple given by a declared formula
    (BigInt; null when there is none; undefined when no formula is declared). */
function formula(id, n) {
  const factors = exponents(factorize, n);
  const c = COMPONENTWISE[id];
  if (c) return { largest: applyRule(factors, c.down), smallest: applyRule(factors, c.up, c.extra) };
  if (id === "factorial-numbers") return { largest: largestFactorial(n).value, smallest: factorialValue(kempner(factors)) };
  if (id === "primorials") return { largest: largestPrimorial(n).value, smallest: undefined };
  if (DIVISIBILITY_SEQUENCES[id]) return { largest: undefined, smallest: apparition(n, DIVISIBILITY_SEQUENCES[id].c).value };
  return { largest: undefined, smallest: undefined };
}

const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

/**
 * ids            the set ids
 * established    (a, b) => true when a ⊆ b is established
 * finite         { id: proof } for the sets proved to be finite
 * possiblyEmpty  { id: proof } for the sets not known to be non-empty
 */
export function analyseDivisibility({ ids, established, finite, possiblyEmpty }) {
  const problems = [];
  const divisors = Array.from({ length: DIVISOR_RANGE + 1 }, () => []);
  for (let d = 1; d <= DIVISOR_RANGE; d++) for (let m = d; m <= DIVISOR_RANGE; m += d) divisors[m].push(d);

  const result = {};
  for (const id of ids) {
    const T = table(id, LIMIT);
    let members = 0;
    for (let x = 1; x <= LIMIT; x++) if (T[x] === 1) members++;
    const entry = {};

    /* Closed under divisors: a member with a divisor outside the set refutes it. */
    let witness = null;
    search: for (let n = 1; n <= DIVISOR_RANGE; n++) {
      if (T[n] !== 1) continue;
      for (const d of divisors[n]) if (T[d] === 0) { witness = [n, d]; break search; }
    }
    if (CLOSED_UNDER_DIVISORS[id]) {
      if (witness) problems.push(`${id}: claimed closed under divisors, but ${witness[1]} | ${witness[0]}`);
      entry.divisors = { s: "T", by: CLOSED_UNDER_DIVISORS[id] };
    } else if (witness) entry.divisors = { s: "R", w: witness };
    else if (possiblyEmpty[id] && !members) entry.divisors = { s: "O", by: possiblyEmpty[id] };
    else entry.divisors = { s: "U" };

    /* Closed under multiples: a member with a multiple outside the set refutes it. */
    witness = null;
    search: for (let n = 1; n <= MULTIPLE_RANGE; n++) {
      if (T[n] !== 1) continue;
      for (let m = 2 * n; m <= LIMIT; m += n) if (T[m] === 0) { witness = [n, m]; break search; }
    }
    if (CLOSED_UNDER_MULTIPLES[id]) {
      if (witness) problems.push(`${id}: claimed closed under multiples, but ${witness[0]} | ${witness[1]}`);
      entry.multiples = { s: "T", by: CLOSED_UNDER_MULTIPLES[id] };
    } else if (witness) entry.multiples = { s: "R", w: witness };
    else if (possiblyEmpty[id] && !members) entry.multiples = { s: "O", by: possiblyEmpty[id] };
    else entry.multiples = { s: "U" };

    const declared = COMPONENTWISE[id] ?? CHAINS[id] ?? LCM_CLOSED[id] ?? DIVISIBILITY_SEQUENCES[id];

    /* Largest divisor: a number whose divisors in the set have no largest refutes it. */
    witness = null;
    for (let n = 1; n <= DIVISOR_RANGE && !witness; n++) {
      if (divisors[n].some((d) => T[d] === 2)) continue;
      const own = divisors[n].filter((d) => T[d] === 1);
      if (!own.length) { witness = [n]; break; }
      const maximal = own.filter((d) => !own.some((e) => e !== d && e % d === 0));
      if (maximal.length > 1) witness = [n, maximal[0], maximal[1]];
      else if (declared?.largest) {
        const value = formula(id, n).largest;
        if (value !== undefined && value !== BigInt(maximal[0])) problems.push(`${id}: largest divisor of ${n} is ${maximal[0]}, formula gives ${value}`);
      }
    }
    // Beyond the range: two members that do not divide each other, whose lcm is
    // not in the set, leave lcm(a, b) without a largest divisor in the set.
    if (!witness && !declared?.largest) {
      const list = [];
      for (let x = 1; x <= LIMIT && list.length < 60; x++) if (T[x] === 1) list.push(x);
      search: for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i], b = list[j];
          if (b % a === 0) continue;
          const l = (a / gcd(a, b)) * b;
          if (!Number.isSafeInteger(l)) continue;
          if (member(id, l) === false) { witness = [l, a, b]; break search; }
        }
    }
    if (declared?.largest) {
      if (witness) problems.push(`${id}: claimed coreflective, but ${witness.join(", ")}`);
      entry.largest = { s: declared.cited ? "C" : "T", by: declared.proof };
    } else if (witness) entry.largest = { s: "R", w: witness };
    else entry.largest = { s: "U" };

    /* Smallest multiple: a number with two multiples in the set, the smallest one
       not dividing the other, refutes it. */
    witness = null;
    for (let n = 1; n <= REFLECT_RANGE && !witness; n++) {
      let first = 0;
      for (let m = n; m <= LIMIT; m += n) {
        const t = T[m];
        if (t === 2 && !first) break;          // the smallest multiple is not certain
        if (t !== 1) continue;
        if (!first) { first = m; continue; }
        if (m % first !== 0) { witness = [n, first, m]; break; }
      }
      if (declared?.smallest && !witness) {
        const value = formula(id, n).smallest;
        if (value === undefined) continue;
        if (value === null) problems.push(`${id}: no smallest multiple of ${n} from the formula`);
        else if (value <= BigInt(LIMIT)) {
          const L = Number(value);
          if (T[L] !== 1 || first !== L) problems.push(`${id}: smallest multiple of ${n} is ${first}, formula gives ${L}`);
        } else if (first) problems.push(`${id}: ${first} is a multiple of ${n} below the formula's ${value}`);
      }
    }
    if (declared?.smallest) {
      if (witness) problems.push(`${id}: claimed reflective, but ${witness.join(", ")}`);
      entry.smallest = { s: declared.cited ? "C" : "T", by: declared.proof };
    } else if (witness) entry.smallest = { s: "R", w: witness };
    else {
      const own = NO_MULTIPLE[id];
      const via = own ? null : Object.keys(NO_MULTIPLE).find((other) => other !== id && established(id, other));
      const reason = own ?? (via ? NO_MULTIPLE[via] : null);
      if (reason) {
        for (let m = reason.n; m <= LIMIT; m += reason.n)
          if (T[m] === 1) { problems.push(`${id}: ${m} is a multiple of ${reason.n} in the set`); break; }
        entry.smallest = via
          ? { s: "R", none: reason.n, via, by: reason.proof }
          : { s: "R", none: reason.n, by: reason.proof };
      } else if (finite[id]) entry.smallest = { s: "R", finite: finite[id] };
      else entry.smallest = { s: "U" };
    }

    result[id] = entry;
  }
  return { result, problems };
}
