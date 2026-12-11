/*
 * Membership tests for the Sets catalogue, shared by the check scripts.
 *
 * A set with a `key` is decided by the real predicate of the property
 * registry; a derived set is decided from its components. Predicates that
 * refuse a number (RangeError) make the test return `null` ("not checked").
 */

import { SETS } from "../../js/sets/registry.js";
import { PROPERTY_BY_KEY } from "../../js/registry.js";

export const SET_BY_ID = new Map(SETS.map((set) => [set.id, set]));

/** Scan limit of a set: the property's maxCount, or the smallest of its components. */
export function maxCountOf(id) {
  const set = SET_BY_ID.get(id);
  if (set.key) return PROPERTY_BY_KEY[set.key].maxCount;
  return Math.min(...set.derived.of.map((part) => maxCountOf(typeof part === "string" ? part : part.set)));
}

/** Is n a member of the set `id`?  Returns true, false, or null when undecided. */
export function member(id, n) {
  const set = SET_BY_ID.get(id);
  if (set.key) {
    try {
      return !!PROPERTY_BY_KEY[set.key].predicate(n);
    } catch (error) {
      if (error instanceof RangeError) return null;
      throw error;
    }
  }
  let result = true;
  for (const part of set.derived.of) {
    const [partId, shift] = typeof part === "string" ? [part, 0] : [part.set, part.shift];
    if (n - shift < 0) return false;
    const inside = member(partId, n - shift);
    if (inside === false) return false;
    if (inside === null) result = null;
  }
  return result;
}

/** 0/1/2 table (2 = undecided) for n = 0 … limit, cached per set. */
const tables = new Map();
export function table(id, limit) {
  const have = tables.get(id);
  if (have && have.length > limit) return have;
  const out = new Uint8Array(limit + 1);
  const set = SET_BY_ID.get(id);
  if (set.key) {
    const predicate = PROPERTY_BY_KEY[set.key].predicate;
    for (let n = 0; n <= limit; n++) {
      try { out[n] = predicate(n) ? 1 : 0; } catch (error) {
        if (error instanceof RangeError) out[n] = 2; else throw error;
      }
    }
  } else {
    out.fill(1);
    for (const part of set.derived.of) {
      const [partId, shift] = typeof part === "string" ? [part, 0] : [part.set, part.shift];
      const inner = table(partId, limit);
      for (let n = 0; n <= limit; n++) {
        if (out[n] === 0) continue;
        const value = n - shift < 0 ? 0 : inner[n - shift];
        if (value === 0) out[n] = 0;
        else if (value === 2) out[n] = 2;
      }
    }
  }
  tables.set(id, out);
  return out;
}

/* ── exact generators of sparse sets, all values up to 2^53 − 1 ── */

export const MAX = Number.MAX_SAFE_INTEGER;

function* recurrence(a, b, next) {
  let [x, y] = [a, b];
  while (x <= MAX) {
    yield x;
    [x, y] = [y, next(x, y)];
  }
}

export const GENERATORS = {
  "mersenne-numbers": function* () { for (let k = 1; 2 ** k - 1 <= MAX; k++) yield 2 ** k - 1; },
  "fermat-numbers": function* () { for (let k = 0; 2 ** (2 ** k) + 1 <= MAX; k++) yield 2 ** (2 ** k) + 1; },
  "fibonacci-numbers": () => recurrence(0, 1, (x, y) => x + y),
  "lucas-numbers": () => recurrence(2, 1, (x, y) => x + y),
  "pell-numbers": () => recurrence(0, 1, (x, y) => x + 2 * y),
  "repunit-numbers": function* () { let r = 1n; while (r <= BigInt(MAX)) { yield Number(r); r = r * 10n + 1n; } },
  "woodall-numbers": function* () { for (let k = 1; k * 2 ** k - 1 <= MAX; k++) yield k * 2 ** k - 1; },
  "thabit-numbers": function* () { for (let k = 0; 3 * 2 ** k - 1 <= MAX; k++) yield 3 * 2 ** k - 1; },
  "square-numbers": function* () { for (let k = 1; k * k <= MAX; k++) yield k * k; },
  "triangular-numbers": function* () { for (let k = 1; (k * (k + 1)) / 2 <= MAX; k++) yield (k * (k + 1)) / 2; },
  "tetrahedral-numbers": function* () {
    for (let k = 1; Number((BigInt(k) * BigInt(k + 1) * BigInt(k + 2)) / 6n) <= MAX; k++) {
      yield Number((BigInt(k) * BigInt(k + 1) * BigInt(k + 2)) / 6n);
    }
  },
  // Euclid–Euler: the even perfect numbers; no odd perfect number is known.
  "perfect-numbers": function* () {
    for (const p of [2, 3, 5, 7, 13, 17, 19, 31]) {
      const value = 2n ** BigInt(p - 1) * (2n ** BigInt(p) - 1n);
      if (value <= BigInt(MAX)) yield Number(value);
    }
  },
};

/** Approximate number of terms of each generator up to 2^53 − 1 (to pick the sparsest). */
const SIZE = {
  "mersenne-numbers": 53, "fermat-numbers": 5, "fibonacci-numbers": 78, "lucas-numbers": 77,
  "pell-numbers": 37, "repunit-numbers": 16, "woodall-numbers": 47, "thabit-numbers": 51,
  "square-numbers": 9.5e7, "triangular-numbers": 1.3e8, "tetrahedral-numbers": 3.5e5, "perfect-numbers": 8,
};

/** The sparsest component of a derived set that has a generator, with its shift. */
export function driverOf(set) {
  let best = null;
  for (const part of set.derived?.of ?? []) {
    const [partId, shift] = typeof part === "string" ? [part, 0] : [part.set, part.shift];
    if (GENERATORS[partId] && (!best || SIZE[partId] < SIZE[best.id])) best = { id: partId, shift };
  }
  return best;
}
