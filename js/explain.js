/*
 * Numtax — why a number has a property.
 *
 * explain(key, n) returns one short sentence that shows *why* n belongs to
 * the set of the property `key`: a witness (733 is prime, so 727 starts a
 * sexy pair), the computation (1³ + 5³ + 3³ = 153) or the index in a
 * sequence (144 = F₁₂). It is only called for properties that n has, and it
 * returns null when there is nothing to add to the definition.
 *
 * Every value written here is computed, never looked up. The witnesses are
 * found by small searches that stop at fixed budgets, so the call is always
 * fast; scripts/check-explain.mjs checks the sentences against the
 * predicates.
 */

import { factorize, isPrimeBigInt } from "./algorithms/factorization-core.js";
import { isPrime } from "./algorithms/primes.js";

/* ───────────── formatting ───────────── */

const SUPERSCRIPT = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
const SUBSCRIPT = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };

const sup = (k) => String(k).replace(/./g, (c) => SUPERSCRIPT[c] ?? c);
const sub = (k) => String(k).replace(/./g, (c) => SUBSCRIPT[c] ?? c);
const fmt = (x) => (typeof x === "bigint" ? x : BigInt(x)).toLocaleString("en-US");

function factorString(n) {
  if (n === 1 || n === 1n) return "1";
  return factorize(n).map(([p, e]) => (e === 1 ? fmt(p) : `${fmt(p)}${sup(e)}`)).join(" · ");
}

const B = (x) => BigInt(x);
const isPrimeAny = (x) => (typeof x === "bigint" ? isPrimeBigInt(x) : x <= Number.MAX_SAFE_INTEGER ? isPrime(x) : isPrimeBigInt(B(x)));

function isqrt(n) {
  n = B(n);
  if (n < 2n) return n;
  let r = B(Math.floor(Math.sqrt(Number(n))));
  while (r * r > n) r--;
  while ((r + 1n) * (r + 1n) <= n) r++;
  return r;
}

/* The index k ≥ 1 with f(k) = n, for an increasing f (BigInt), or null. */
function indexOf(f, n, high = 1n << 27n) {
  const target = B(n);
  let low = 1n;
  while (low < high) {
    const mid = (low + high) / 2n;
    if (f(mid) < target) low = mid + 1n;
    else high = mid;
  }
  return f(low) === target ? low : null;
}

/* The first index k ≥ 0 of n in a sequence given by its first terms and a
   rule (BigInt), or null. */
function sequenceIndex(n, first, next, limit = 400) {
  const target = B(n);
  const terms = first.map(B);
  for (let i = 0; i < terms.length; i++) if (terms[i] === target) return i;
  for (let k = terms.length; k < limit; k++) {
    const value = next(terms, k);
    if (value === target) return k;
    if (value > target && k > first.length + 2) return null;
    terms.push(value);
  }
  return null;
}

function sigma(n) {
  let total = 1n;
  for (const [p, e] of factorize(n)) total *= (p ** B(e + 1) - 1n) / (p - 1n);
  return total;
}

const properSum = (n) => sigma(n) - B(n);

function divisorList(n, cap) {
  let divisors = [1n];
  for (const [p, e] of factorize(n)) {
    const next = [];
    let power = 1n;
    for (let k = 0; k <= e; k++) {
      for (const d of divisors) next.push(d * power);
      power *= p;
    }
    divisors = next;
    if (divisors.length > cap) return null;
  }
  return divisors.sort((a, b) => (a < b ? -1 : 1));
}

function digitsOf(n, base) {
  return B(n).toString(base).split("").map((c) => parseInt(c, base));
}

const written = (n, base) => (base === 10 ? fmt(n) : `${B(n).toString(base)} in base ${base}`);

/* ───────────── witnesses that need a search ───────────── */

// m with φ(m) = n, by the same search as the totient test (small budget).
function totientWitness(n) {
  const target = B(n);
  if (target === 1n) return 1n;
  const divisors = divisorList(target, 4000);
  if (!divisors) return null;
  const primes = divisors.map((d) => d + 1n).filter((p) => isPrimeBigInt(p));
  let steps = 0;

  const search = (remaining, first) => {
    if (remaining === 1n) return 1n;
    if (remaining % 2n === 1n || ++steps > 200000) return null;
    for (let i = first; i < primes.length; i++) {
      const p = primes[i];
      if (p - 1n > remaining) break;
      if (remaining % (p - 1n) !== 0n) continue;
      let rest = remaining / (p - 1n);
      let power = p;
      if (p !== 2n) {
        const m = search(rest, i + 1);
        if (m !== null) return m * p;
      }
      while (rest % p === 0n) {
        rest /= p;
        power *= p;
        const m = search(rest, i + 1);
        if (m !== null) return m * power;
      }
    }
    return null;
  };
  return search(target, 0);
}

function twoSquares(n) {
  const target = B(n);
  if (target > 10n ** 12n) return null;
  for (let a = isqrt(target); a * a * 2n >= target; a--) {
    const rest = target - a * a;
    const b = isqrt(rest);
    if (b * b === rest) return [b, a];
  }
  return null;
}

function threeSquares(n) {
  const target = B(n);
  if (target > 10n ** 9n) return null;
  for (let a = isqrt(target); a >= 0n && 3n * a * a >= target; a--) {
    const pair = twoSquaresAny(target - a * a);
    if (pair) return [...pair, a];
  }
  return null;
}

function twoSquaresAny(m) {
  if (m === 0n) return [0n, 0n];
  for (let a = isqrt(m); 2n * a * a >= m; a--) {
    const rest = m - a * a;
    const b = isqrt(rest);
    if (b * b === rest) return [b, a];
  }
  return null;
}

/* ───────────── the explanations ───────────── */

const pairWith = (n, offset) => `${fmt(n)} and ${fmt(n)} + ${offset} = ${fmt(B(n) + B(offset))} are both prime.`;

// "1 + 2 + 3" for short sums, "1 + 2 + ⋯ + k" for long ones.
function sumOf(k, term = (i) => fmt(i)) {
  const n = Number(k);
  return n <= 4
    ? Array.from({ length: n }, (_, i) => term(B(i + 1))).join(" + ")
    : `${term(1n)} + ${term(2n)} + ⋯ + ${term(B(k))}`;
}

// The s-gonal numbers k((s − 2)k − (s − 4))/2; `shape` writes the formula for k.
const polygonal = (s, name, shape) => (n) => {
  const k = indexOf((k) => ((B(s) - 2n) * k * k - (B(s) - 4n) * k) / 2n, n);
  return k && `${fmt(n)} = ${shape(fmt(k))}, the ${ordinal(k)} ${name} number.`;
};

const centered = (c) => (n) => {
  const k = indexOf((k) => 1n + B(c) * k * (k - 1n) / 2n, n);
  return k && `${fmt(n)} = 1 + ${c}·${fmt(k)}·${fmt(k - 1n)}/2: a centre with ${fmt(k - 1n)} ${k === 2n ? "ring" : "rings"} around it.`;
};

const polynomial = (label, formula, f) => (n) => {
  const k = indexOf(f, n);
  return k && `${fmt(n)} = ${label ? `${label}${sub(k)} = ` : ""}${formula(k)}.`;
};

const sequence = (symbol, first, next) => (n) => {
  const k = sequenceIndex(n, first, next);
  return k === null ? null : `${fmt(n)} = ${symbol}${sub(k)}.`;
};

function ordinal(k) {
  const n = Number(k);
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${fmt(k)}${suffix}`;
}

function binary(n) {
  return B(n).toString(2);
}

function ones(n) {
  const count = binary(n).replaceAll("0", "").length;
  return `${count} ${count === 1 ? "one" : "ones"}`;
}

const EXPLAIN = {
  /* primes */
  isPrime: (n) => n < 4
    ? `${n} has no divisors other than 1 and itself.`
    : n < 2 ** 32
    ? `No integer from 2 to ⌊√${fmt(n)}⌋ = ${fmt(isqrt(n))} divides ${fmt(n)}.`
    : `${fmt(n)} passes the Miller–Rabin test for the first twelve prime bases, which is a proof of primality below 3.2 × 10²³.`,
  isTwinPrime: (n) => pairWith(n, 2),
  isCousinPrime: (n) => pairWith(n, 4),
  isSexyPrime: (n) => pairWith(n, 6),
  isSophieGermainPrime: (n) => `${fmt(n)} and 2·${fmt(n)} + 1 = ${fmt(2n * B(n) + 1n)} are both prime.`,
  isSafePrime: (n) => `${fmt(n)} and (${fmt(n)} − 1)/2 = ${fmt((B(n) - 1n) / 2n)} are both prime.`,
  isChenPrime: (n) => {
    const m = B(n) + 2n;
    return isPrimeAny(m)
      ? `${fmt(n)} + 2 = ${fmt(m)} is prime.`
      : `${fmt(n)} + 2 = ${fmt(m)} = ${factorString(m)}, a product of two primes.`;
  },
  isPrimeTriplet: (n) => {
    if (n === 3 || n === 5 || n === 7) return "3, 5 and 7 are all prime (the one triple p, p + 2, p + 4).";
    for (const p of [n, n - 2, n - 4, n - 6]) {
      for (const shape of [[0, 2, 6], [0, 4, 6]]) {
        const members = shape.map((d) => B(p) + B(d));
        if (p >= 2 && members.includes(B(n)) && members.every(isPrimeAny)) {
          return `(${members.map(fmt).join(", ")}) are all prime.`;
        }
      }
    }
    return null;
  },
  isPrimeQuadruplet: (n) => {
    for (const p of [n, n - 2, n - 6, n - 8]) {
      const members = [0, 2, 6, 8].map((d) => B(p) + B(d));
      if (p >= 5 && members.every(isPrimeAny)) return `(${members.map(fmt).join(", ")}) are all prime.`;
    }
    return null;
  },
  isIsolatedPrime: (n) => `Neither ${fmt(n - 2)} nor ${fmt(B(n) + 2n)} is prime.`,
  isFactorialPrime: (n) => {
    let f = 1n;
    for (let k = 1n; k <= 30n; k++) {
      f *= k;
      if (f - 1n === B(n)) return `${fmt(n)} = ${k}! − 1 is prime.`;
      if (f + 1n === B(n)) return `${fmt(n)} = ${k}! + 1 is prime.`;
    }
    return null;
  },
  isPillaiPrime: (n) => {
    let f = 1;
    for (let k = 1; k < n; k++) {
      f = (f * k) % n;
      if (f === n - 1 && n % k !== 1 % k) return `${k}! ≡ −1 (mod ${fmt(n)}), and ${fmt(n)} ≢ 1 (mod ${k}).`;
    }
    return null;
  },
  isWilsonPrime: (n) => `(${fmt(n)} − 1)! + 1 is divisible by ${fmt(n)}² = ${fmt(B(n) * B(n))}, not only by ${fmt(n)}.`,
  isWagstaffPrime: (n) => {
    const q = (3n * B(n) - 1n).toString(2).length - 1;
    return `${fmt(n)} = (2${sup(q)} + 1)/3, with ${q} prime.`;
  },
  isWieferichPrime: (n) => `2${sup(fmt(n - 1).replace(/,/g, ""))} ≡ 1 modulo ${fmt(n)}² = ${fmt(B(n) * B(n))}.`,
  isEmirp: (n, base = 10) => {
    const reversed = B(n).toString(base).split("").reverse().join("");
    const value = [...reversed].reduce((v, c) => v * B(base) + B(parseInt(c, base)), 0n);
    return `Reversed, ${written(n, base)} becomes ${written(value, base)}, a different prime.`;
  },
  isFermatPseudoprime: (n) => `${fmt(n)} = ${factorString(n)} is composite, yet 2${sup(fmt(n - 1).replace(/,/g, ""))} ≡ 1 (mod ${fmt(n)}).`,
  isCarmichael: (n) => {
    const primes = factorize(n).map(([p]) => p);
    return `${fmt(n)} = ${primes.map(fmt).join(" · ")} is squarefree, and n − 1 = ${fmt(n - 1)} is divisible by ${primes.map((p) => fmt(p - 1n)).join(", ")} (each p − 1).`;
  },

  /* factorization */
  isSemiPrime: (n) => `${fmt(n)} = ${factorString(n)}: two prime factors.`,
  isSphenic: (n) => `${fmt(n)} = ${factorString(n)}: three distinct primes.`,
  isPowerfulSequence: (n) => (n === 1 ? "1 has no prime factor, so the condition holds." : `${fmt(n)} = ${factorString(n)}: every exponent is at least 2.`),
  isComposite: (n) => `${fmt(n)} = ${factorString(n)}.`,
  isSquarefree: (n) => (n === 1
    ? "1 has no prime factor."
    : factorize(n).length === 1
      ? `${fmt(n)} is prime, so no prime appears twice.`
      : `${fmt(n)} = ${factorString(n)}: no prime appears twice.`),
  isPrimePower: (n) => (factorize(n)[0][1] === 1 ? `${fmt(n)} is prime, a prime to the first power.` : `${fmt(n)} = ${factorString(n)}.`),
  isPerfectPower: (n) => {
    if (n === 1) return "1 = 1ᵏ for every k.";
    const factors = factorize(n);
    const g = factors.reduce((a, [, e]) => { let x = a, y = e; while (y) [x, y] = [y, x % y]; return x; }, 0);
    const base = factors.reduce((b, [p, e]) => b * p ** B(e / g), 1n);
    return `${fmt(n)} = ${fmt(base)}${sup(g)}.`;
  },
  isAchilles: (n) => `${fmt(n)} = ${factorString(n)}: every exponent is at least 2, but they have no common factor, so it is not a perfect power.`,
  isFiveSmooth: (n) => (n === 1 ? "1 has no prime factor." : `${fmt(n)} = ${factorString(n)}: no prime above 5.`),

  /* figurates */
  isTriangular: (n) => {
    const k = indexOf((k) => k * (k + 1n) / 2n, n);
    if (k === 1n) return "1 is the first triangular number: one dot.";
    return k && `${fmt(n)} = ${sumOf(k)} = ${fmt(k)}·${fmt(k + 1n)}/2.`;
  },
  isSquare: (n) => `${fmt(n)} = ${fmt(isqrt(n))}².`,
  isPentagonal: polygonal(5, "pentagonal", (k) => `${k}·(3·${k} − 1)/2`),
  isHexagonal: polygonal(6, "hexagonal", (k) => `${k}·(2·${k} − 1)`),
  isHeptagonal: polygonal(7, "heptagonal", (k) => `${k}·(5·${k} − 3)/2`),
  isOctagonal: polygonal(8, "octagonal", (k) => `${k}·(3·${k} − 2)`),
  isPronic: (n) => {
    const k = indexOf((k) => k * (k + 1n), n);
    return k && `${fmt(n)} = ${fmt(k)} · ${fmt(k + 1n)}.`;
  },
  isCube: (n) => {
    const k = indexOf((k) => k * k * k, n, 1n << 19n);
    return k && `${fmt(n)} = ${fmt(k)}³.`;
  },
  isTetrahedralNumber: polynomial("Te", (k) => `${fmt(k)}·${fmt(k + 1n)}·${fmt(k + 2n)}/6`, (k) => k * (k + 1n) * (k + 2n) / 6n),
  isSquarePyramidal: (n) => {
    const k = indexOf((k) => k * (k + 1n) * (2n * k + 1n) / 6n, n, 1n << 20n);
    return k && `${fmt(n)} = ${sumOf(k, (i) => `${fmt(i)}²`)}.`;
  },
  isCenteredTriangular: centered(3),
  isCenteredSquare: centered(4),
  isCenteredPentagonal: centered(5),
  isCenteredHexagonal: centered(6),
  isCenteredOctagonal: (n) => `${fmt(n)} = ${fmt(isqrt(n))}², an odd square.`,
  isCenteredNonagonal: centered(9),
  isStar: centered(12),
  isOctahedral: polynomial("O", (k) => `${fmt(k)}(2·${fmt(k)}² + 1)/3`, (k) => k * (2n * k * k + 1n) / 3n),
  isDodecahedral: polynomial("D", (k) => `${fmt(k)}(3·${fmt(k)} − 1)(3·${fmt(k)} − 2)/2`, (k) => k * (3n * k - 1n) * (3n * k - 2n) / 2n),
  isIcosahedral: polynomial("I", (k) => `${fmt(k)}(5·${fmt(k)}² − 5·${fmt(k)} + 2)/2`, (k) => k * (5n * k * k - 5n * k + 2n) / 2n),
  isCenteredCube: polynomial("", (k) => `${fmt(k - 1n)}³ + ${fmt(k)}³`, (k) => (k - 1n) ** 3n + k ** 3n),
  isPentatope: polynomial("P", (k) => `${fmt(k)}·${fmt(k + 1n)}·${fmt(k + 2n)}·${fmt(k + 3n)}/24`, (k) => k * (k + 1n) * (k + 2n) * (k + 3n) / 24n),

  /* sequences */
  isFibonacci: sequence("F", [0, 1], (t) => t.at(-1) + t.at(-2)),
  isLucas: sequence("L", [2, 1], (t) => t.at(-1) + t.at(-2)),
  isPell: sequence("P", [0, 1], (t) => 2n * t.at(-1) + t.at(-2)),
  isJacobsthal: sequence("J", [0, 1], (t) => t.at(-1) + 2n * t.at(-2)),
  isTribonacci: sequence("T", [0, 0, 1], (t) => t.at(-1) + t.at(-2) + t.at(-3)),
  isPadovan: sequence("P", [1, 1, 1], (t) => t.at(-2) + t.at(-3)),
  isPerrin: sequence("P", [3, 0, 2], (t) => t.at(-2) + t.at(-3)),
  isCatalan: sequence("C", [1], (t, k) => t.at(-1) * 2n * (2n * B(k) - 1n) / (B(k) + 1n)),
  isBell: (n) => {
    let row = [1n];
    if (B(n) === 1n) return "1 = B₀ = B₁.";
    for (let k = 1; k < 40; k++) {
      const next = [row.at(-1)];
      for (const x of row) next.push(next.at(-1) + x);
      row = next;
      if (row[0] === B(n)) return `${fmt(n)} = B${sub(k)}: the number of ways to split a set of ${k} elements into blocks.`;
      if (row[0] > B(n)) return null;
    }
    return null;
  },
  isMotzkin: sequence("M", [1, 1], (t, k) => ((2n * B(k) + 1n) * t.at(-1) + 3n * (B(k) - 1n) * t.at(-2)) / (B(k) + 2n)),
  isSchroeder: sequence("S", [1, 2], (t, k) => ((6n * B(k) - 3n) * t.at(-1) - (B(k) - 2n) * t.at(-2)) / (B(k) + 1n)),
  isDelannoy: sequence("D", [1, 3], (t, k) => (3n * (2n * B(k) - 1n) * t.at(-1) - (B(k) - 1n) * t.at(-2)) / B(k)),
  isFubini: (n) => {
    const F = [1n];
    for (let m = 1; m < 30; m++) {
      let s = 0n, c = 1n;
      for (let k = 1; k <= m; k++) { c = c * B(m - k + 1) / B(k); s += c * F[m - k]; }
      F.push(s);
    }
    const k = F.indexOf(B(n));
    return k < 0 ? null : `${fmt(n)} = F${sub(k)}: the number of ways to rank ${k} competitors, ties allowed.`;
  },
  isFactorial: (n) => {
    let f = 1n;
    if (B(n) === 1n) return "1 = 0! = 1!.";
    for (let k = 2n; k < 30n; k++) { f *= k; if (f === B(n)) return `${fmt(n)} = ${k}! = ${Array.from({ length: Number(k) }, (_, i) => i + 1).join(" · ")}.`; }
    return null;
  },
  isDoubleFactorial: (n) => {
    for (const start of [1n, 2n]) {
      let f = start;
      for (let k = start; f <= B(n); k += 2n, f *= k) {
        if (f === B(n)) {
          const factors = [];
          for (let i = k; i >= start && i >= 1n; i -= 2n) factors.push(String(i));
          return `${fmt(n)} = ${k}!!${factors.length > 1 ? ` = ${factors.join(" · ")}` : ""}.`;
        }
      }
    }
    return null;
  },
  isDerangement: (n) => {
    const k = sequenceIndex(n, [1, 0], (t, k) => B(k - 1) * (t.at(-1) + t.at(-2)));
    return k === null ? null : `${fmt(n)} = !${k}: the number of ways to reorder ${k} items so that none stays in place.`;
  },
  isPowerOfTwoSequence: (n) => `${fmt(n)} = 2${sup(binary(n).length - 1)}.`,
  isPowerOfThree: (n) => `${fmt(n)} = 3${sup(B(n).toString(3).length - 1)}.`,
  isMersenneNumber: (n) => `${fmt(n)} = 2${sup(binary(B(n) + 1n).length - 1)} − 1.`,
  isFermatNumber: (n) => {
    const e = binary(B(n) - 1n).length - 1;
    return `${fmt(n)} = 2${sup(e)} + 1, and ${e} = 2${sup(Math.log2(e))}.`;
  },
  isLeonardo: sequence("L", [1, 1], (t) => t.at(-1) + t.at(-2) + 1n),
  isCentralBinomial: (n) => {
    let c = 1n;
    for (let k = 0n; k < 40n; k++) {
      if (c === B(n)) return `${fmt(n)} = C(${2n * k}, ${k}).`;
      c = c * 2n * (2n * k + 1n) / (k + 1n);
    }
    return null;
  },
  isNarayana: sequence("N", [1, 1, 1], (t) => t.at(-1) + t.at(-3)),
  isPartition: (n) => {
    const p = [1n];
    for (let k = 1; k < 320; k++) {
      let s = 0n;
      for (let j = 1; ; j++) {
        const a = k - (j * (3 * j - 1)) / 2;
        if (a < 0) break;
        const b = k - (j * (3 * j + 1)) / 2;
        const sign = j % 2 ? 1n : -1n;
        s += sign * p[a] + (b >= 0 ? sign * p[b] : 0n);
      }
      p.push(s);
      if (s > B(n)) break;
    }
    const k = p.indexOf(B(n));
    if (k === 0) return "1 = p(0) = p(1): there is one way to write 0 (the empty sum) and 1.";
    return k < 0 ? null : `${fmt(n)} = p(${k}): ${k} can be written as a sum of positive integers in ${fmt(n)} ways.`;
  },
  isInvolution: sequence("I", [1, 1], (t, k) => t.at(-1) + B(k - 1) * t.at(-2)),
  isEulerZigzag: (n) => {
    const E = [1n, 1n];
    for (let k = 1; k < 30; k++) {
      let s = 0n, c = 1n;
      for (let j = 0; j <= k; j++) { if (j > 0) c = c * B(k - j + 1) / B(j); s += c * E[j] * E[k - j]; }
      E.push(s / 2n);
    }
    const k = E.indexOf(B(n));
    return k < 0 ? null : `${fmt(n)} = E${sub(k)}: the number of up-down arrangements of ${k} items.`;
  },
  isPrimorial: (n) => {
    if (n === 1) return "1 is the empty product.";
    const primes = factorize(n).map(([p]) => p);
    return primes.length === 1
      ? "2 is the first prime."
      : `${fmt(n)} = ${primes.map(fmt).join(" · ")}, the product of the first ${primes.length} primes.`;
  },
  isCullen: (n) => { const k = sequenceIndex(n, [], (t, k) => B(k) * 2n ** B(k) + 1n); return k === null ? null : `${fmt(n)} = ${k} · 2${sup(k)} + 1.`; },
  isWoodall: (n) => { const k = sequenceIndex(n, [], (t, k) => B(k) * 2n ** B(k) - 1n); return k === null ? null : `${fmt(n)} = ${k} · 2${sup(k)} − 1.`; },
  isThabit: (n) => { const k = sequenceIndex(n, [], (t, k) => 3n * 2n ** B(k) - 1n); return k === null ? null : `${fmt(n)} = 3 · 2${sup(k)} − 1.`; },

  /* digits */
  isHappy: (n, base = 10) => {
    const path = [B(n)];
    while (path.at(-1) !== 1n && path.length < 40) {
      path.push(digitsOf(path.at(-1), base).reduce((s, d) => s + B(d * d), 0n));
    }
    return `Summing the squares of the digits: ${path.map(fmt).join(" → ")}.`;
  },
  isNarcissistic: (n, base = 10) => {
    const d = digitsOf(n, base);
    return `${d.map((x) => `${x}${sup(d.length)}`).join(" + ")} = ${written(n, base)}.`;
  },
  isKaprekar: (n, base = 10) => {
    if (n === 1) return "1² = 1, accepted by convention.";
    const square = (B(n) * B(n)).toString(base);
    const parse = (text) => [...text].reduce((v, c) => v * B(base) + B(parseInt(c, base)), 0n);
    for (let i = 1; i < square.length; i++) {
      const left = parse(square.slice(0, i)), right = parse(square.slice(i));
      if (right > 0n && left + right === B(n)) {
        return `${written(n, base)}² = ${square}${base === 10 ? "" : ` (base ${base})`}, and ${square.slice(0, i)} + ${square.slice(i)} = ${B(n).toString(base)}.`;
      }
    }
    return null;
  },
  isKaprekarConstant: (n, base = 10) => {
    const digits = B(n).toString(base).split("");
    const asc = [...digits].sort((a, b) => parseInt(a, base) - parseInt(b, base)).join("");
    const desc = [...asc].reverse().join("");
    return `${desc} − ${asc} = ${B(n).toString(base)}${base === 10 ? "" : ` in base ${base}`}.`;
  },
  isAutomorphic: (n, base = 10) => `${B(n).toString(base)}² = ${(B(n) * B(n)).toString(base)}${base === 10 ? "" : ` in base ${base}`}, which ends in ${B(n).toString(base)}.`,
  isRepunit: (n, base = 10) => `${fmt(n)} is written ${B(n).toString(base)}${base === 10 ? "" : ` in base ${base}`}.`,
  isPalindrome: (n, base = 10) => `${B(n).toString(base)}${base === 10 ? "" : ` (base ${base})`} reads the same in both directions.`,
  isDisarium: (n, base = 10) => {
    const d = digitsOf(n, base);
    return `${d.map((x, i) => `${x}${sup(i + 1)}`).join(" + ")} = ${written(n, base)}.`;
  },
  isDudeney: (n, base = 10) => {
    const d = digitsOf(n, base);
    const s = d.reduce((a, b) => a + b, 0);
    return d.length === 1 ? `${s}³ = ${fmt(n)}.` : `(${d.join(" + ")})³ = ${s}³ = ${fmt(n)}.`;
  },
  isFactorion: (n, base = 10) => `${digitsOf(n, base).map((x) => `${x}!`).join(" + ")} = ${written(n, base)}.`,
  isHarshad: (n, base = 10) => {
    const s = digitsOf(n, base).reduce((a, b) => a + b, 0);
    return `The digit sum is ${s}, and ${fmt(n)} = ${s} · ${fmt(B(n) / B(s))}.`;
  },
  isEvil: (n) => `${fmt(n)} is ${binary(n)} in binary: ${ones(n)}, an even number.`,
  isOdious: (n) => `${fmt(n)} is ${binary(n)} in binary: ${ones(n)}, an odd number.`,
  isBinaryPalindrome: (n) => `${fmt(n)} is ${binary(n)} in binary, the same in both directions.`,
  isFibbinary: (n) => `${fmt(n)} is ${binary(n)} in binary: no two ones are adjacent.`,

  /* divisors */
  isPerfect: (n) => {
    const d = divisorList(n, 24);
    return d
      ? `${d.slice(0, -1).map(fmt).join(" + ")} = ${fmt(n)}.`
      : `The proper divisors add up to σ(n) − n = ${fmt(n)}.`;
  },
  isAbundant: (n) => {
    const d = divisorList(n, 16);
    const s = properSum(n);
    return d
      ? `${d.slice(0, -1).map(fmt).join(" + ")} = ${fmt(s)} > ${fmt(n)}.`
      : `The proper divisors add up to ${fmt(s)} > ${fmt(n)}.`;
  },
  isDeficient: (n) => {
    if (n === 1) return "1 has no proper divisor: their sum, 0, is less than 1.";
    const d = divisorList(n, 16);
    const s = properSum(n);
    if (d && d.length === 2) return `${fmt(n)} is prime: its only proper divisor is 1 < ${fmt(n)}.`;
    return d
      ? `${d.slice(0, -1).map(fmt).join(" + ")} = ${fmt(s)} < ${fmt(n)}.`
      : `The proper divisors add up to ${fmt(s)} < ${fmt(n)}.`;
  },
  isAmicable: (n) => {
    const m = properSum(n);
    return `The proper divisors of ${fmt(n)} add up to ${fmt(m)}, and those of ${fmt(m)} add up to ${fmt(n)}.`;
  },
  isBetrothed: (n) => {
    const m = properSum(n) - 1n;
    return `The proper divisors of ${fmt(n)} add up to ${fmt(m + 1n)} = ${fmt(m)} + 1, and those of ${fmt(m)} to ${fmt(B(n) + 1n)} = ${fmt(n)} + 1.`;
  },
  isMultiperfect: (n) => `σ(${fmt(n)}) = ${fmt(sigma(n))} = ${fmt(sigma(n) / B(n))} · ${fmt(n)}.`,
  isPrimitiveAbundant: (n) => {
    const parts = factorize(n).map(([p]) => B(n) / p);
    return `Its proper divisors add up to ${fmt(properSum(n))} > ${fmt(n)}, while ${parts.map(fmt).join(", ")} (n divided by each prime) are deficient.`;
  },
  isHighlyComposite: (n) => {
    if (n === 1) return "1 has one divisor, and there is no smaller positive number.";
    const count = factorize(n).reduce((c, [, e]) => c * (e + 1), 1);
    return `${fmt(n)} = ${factorString(n)} has ${count} ${count === 1 ? "divisor" : "divisors"}, more than any smaller number.`;
  },
  isSuperabundant: (n) => n === 1 ? "σ(1)/1 = 1, and there is no smaller positive number." : `σ(${fmt(n)})/${fmt(n)} = ${(Number(sigma(n)) / n).toFixed(4)}, more than for any smaller number.`,
  isPractical: (n) => {
    if (n === 1) return "1 is practical: the only number to reach is 1 itself.";
    const steps = [];
    let product = 1n;
    for (const [p, e] of factorize(n)) {
      if (product > 1n) steps.push(`${fmt(p)} ≤ 1 + σ(${fmt(product)}) = ${fmt(sigma(product) + 1n)}`);
      product *= p ** B(e);
    }
    return steps.length
      ? `${fmt(n)} = ${factorString(n)}, and each prime is small enough: ${steps.join("; ")}.`
      : `${fmt(n)} is a power of 2, and its divisors 1, 2, 4, … reach every number up to ${fmt(n)} in binary.`;
  },
  isTotient: (n) => {
    const m = totientWitness(n);
    return m === null ? null : `φ(${fmt(m)}) = ${fmt(n)}.`;
  },
  isNontotient: (n) => (n % 2 === 1 ? `${fmt(n)} is odd, and φ(m) is even for every m ≥ 3.` : `No m has φ(m) = ${fmt(n)}: the search over the primes p with p − 1 dividing ${fmt(n)} finds none.`),

  /* congruences */
  isEven: (n) => `${fmt(n)} = 2 · ${fmt(n / 2)}.`,
  isOdd: (n) => `${fmt(n)} = 2 · ${fmt((n - 1) / 2)} + 1.`,
  isOneModFour: (n) => `${fmt(n)} = 4 · ${fmt((n - 1) / 4)} + 1.`,
  isThreeModFour: (n) => `${fmt(n)} = 4 · ${fmt((n - 3) / 4)} + 3.`,
  isSumOfTwoSquares: (n) => {
    const pair = twoSquares(n);
    return pair
      ? `${fmt(n)} = ${fmt(pair[0])}² + ${fmt(pair[1])}².`
      : `${fmt(n)} = ${factorString(n)}: every prime ≡ 3 (mod 4) has an even exponent.`;
  },
  isSumOfThreeSquares: (n) => {
    const t = threeSquares(n);
    return t
      ? `${fmt(n)} = ${t.map((x) => `${fmt(x)}²`).join(" + ")}.`
      : `${fmt(n)} is not of the form 4ᵃ(8b + 7).`;
  },
  isThreeSquaresException: (n) => {
    let a = 0, m = n;
    while (m % 4 === 0) { m /= 4; a++; }
    return a
      ? `${fmt(n)} = 4${sup(a)} · (8 · ${fmt((m - 7) / 8)} + 7).`
      : `${fmt(n)} = 8 · ${fmt((m - 7) / 8)} + 7.`;
  },
};

export function explain(key, n, base = 10) {
  const f = EXPLAIN[key];
  if (!f) return null;
  try {
    const text = f(n, base);
    return typeof text === "string" && text ? text : null;
  } catch {
    return null;
  }
}

export const EXPLAINED_KEYS = Object.keys(EXPLAIN);
