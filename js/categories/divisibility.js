/*
 * Numtax — the catalogued sets inside the divisibility category 𝐃
 *
 * 𝐃 has the positive integers as objects and one arrow m → n when m divides
 * n. This module declares what is PROVED about the catalogued sets in 𝐃, each
 * claim with the statement of js/proofs/registry.js that proves it.
 * scripts/check-categories.mjs adds the refutations (each an explicit
 * counterexample) and checks every formula below on a range of integers.
 * Only the positive members of a set count: 𝐃 has no 0.
 *
 * The rules are also used by the Categories page to compute, for a number n,
 * its largest divisor and its smallest multiple in each set.
 */

const CLOSURE = "closure-under-divisibility";
const ADJUNCTIONS = "reflective-coreflective-sets";

/* Sets closed under divisors: functors 𝐃^op → 𝟚 (sieves). */
export const CLOSED_UNDER_DIVISORS = {
  "squarefree-numbers": CLOSURE,
  "odd-numbers": CLOSURE,
  "deficient-numbers": CLOSURE,
  "powers-of-two": CLOSURE,
  "powers-of-three": CLOSURE,
  "five-smooth-numbers": CLOSURE,
};

/* Sets closed under multiples: functors 𝐃 → 𝟚. */
export const CLOSED_UNDER_MULTIPLES = {
  "even-numbers": CLOSURE,
  "composite-numbers": CLOSURE,
  "abundant-numbers": CLOSURE,
};

/*
 * Sets defined by a condition on each exponent separately: n is in the set
 * when every v_p(n) lies in an allowed set E_p. `down(p, a)` is the largest
 * allowed exponent ≤ a and `up(p, a)` the smallest allowed exponent ≥ a, or
 * null when there is none. `extra` lists primes whose exponent must be
 * raised even when they do not divide n.
 *
 * `largest` / `smallest`: the name of the largest divisor and of the smallest
 * multiple in the set, when every n has one (the set is then coreflective,
 * respectively reflective, in 𝐃). `noMultiple`: a number with no multiple in
 * the set at all. `noDivisor`: a number with no divisor in the set.
 */
export const COMPONENTWISE = {
  "squarefree-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => Math.min(a, 1),
    up: (p, a) => (a <= 1 ? a : null),
    largest: { text: "the radical, the product of the distinct primes of n", tex: "\\operatorname{rad}(n)" },
    noMultiple: 4,
  },
  "odd-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => (p === 2 ? 0 : a),
    up: (p, a) => (p === 2 ? (a === 0 ? 0 : null) : a),
    largest: { text: "the odd part of n", tex: "n/2^{v_2(n)}" },
    noMultiple: 2,
  },
  "even-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => (p === 2 ? (a >= 1 ? a : null) : a),
    up: (p, a) => (p === 2 ? Math.max(a, 1) : a),
    extra: [2],
    smallest: { text: "the least common multiple of n and 2", tex: "\\operatorname{lcm}(n,2)" },
    noDivisor: 1,
  },
  "powers-of-two": {
    proof: ADJUNCTIONS,
    down: (p, a) => (p === 2 ? a : 0),
    up: (p, a) => (p === 2 ? a : a === 0 ? 0 : null),
    largest: { text: "the largest power of 2 dividing n", tex: "2^{v_2(n)}" },
    noMultiple: 3,
  },
  "powers-of-three": {
    proof: ADJUNCTIONS,
    down: (p, a) => (p === 3 ? a : 0),
    up: (p, a) => (p === 3 ? a : a === 0 ? 0 : null),
    largest: { text: "the largest power of 3 dividing n", tex: "3^{v_3(n)}" },
    noMultiple: 2,
  },
  "five-smooth-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => (p <= 5 ? a : 0),
    up: (p, a) => (p <= 5 ? a : a === 0 ? 0 : null),
    largest: { text: "the part of n made of the primes 2, 3 and 5", tex: "2^{v_2(n)}3^{v_3(n)}5^{v_5(n)}" },
    noMultiple: 7,
  },
  "square-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => 2 * Math.floor(a / 2),
    up: (p, a) => 2 * Math.ceil(a / 2),
    largest: { text: "the largest square dividing n", tex: "\\prod p^{2\\lfloor v_p(n)/2\\rfloor}" },
    smallest: { text: "the smallest square divisible by n", tex: "\\prod p^{2\\lceil v_p(n)/2\\rceil}" },
  },
  "cube-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => 3 * Math.floor(a / 3),
    up: (p, a) => 3 * Math.ceil(a / 3),
    largest: { text: "the largest cube dividing n", tex: "\\prod p^{3\\lfloor v_p(n)/3\\rfloor}" },
    smallest: { text: "the smallest cube divisible by n", tex: "\\prod p^{3\\lceil v_p(n)/3\\rceil}" },
  },
  "centered-octagonal-numbers": {
    // The centered octagonal numbers are the odd squares.
    proof: ADJUNCTIONS,
    down: (p, a) => (p === 2 ? 0 : 2 * Math.floor(a / 2)),
    up: (p, a) => (p === 2 ? (a === 0 ? 0 : null) : 2 * Math.ceil(a / 2)),
    largest: { text: "the largest odd square dividing n", tex: "\\prod_{p>2} p^{2\\lfloor v_p(n)/2\\rfloor}" },
    noMultiple: 2,
  },
  "powerful-numbers": {
    proof: ADJUNCTIONS,
    down: (p, a) => (a >= 2 ? a : 0),
    up: (p, a) => (a === 0 ? 0 : Math.max(a, 2)),
    largest: { text: "the product of the prime powers of n with exponent at least 2", tex: "\\prod_{v_p(n)\\ge2} p^{v_p(n)}" },
    smallest: { text: "every exponent of n raised to at least 2", tex: "\\prod_{p\\mid n} p^{\\max(v_p(n),2)}" },
  },
  "sums-of-two-squares": {
    // Uses the theorem of Fermat and Euler, quoted rather than proved here.
    proof: ADJUNCTIONS,
    cited: true,
    down: (p, a) => (p % 4 === 3 ? 2 * Math.floor(a / 2) : a),
    up: (p, a) => (p % 4 === 3 ? 2 * Math.ceil(a / 2) : a),
    largest: { text: "the exponents of the primes ≡ 3 (mod 4) lowered to even", tex: "\\prod_{p\\equiv3\\,(4)} p^{2\\lfloor v_p/2\\rfloor}\\prod_{p\\not\\equiv3\\,(4)} p^{v_p}" },
    smallest: { text: "the exponents of the primes ≡ 3 (mod 4) raised to even", tex: "\\prod_{p\\equiv3\\,(4)} p^{2\\lceil v_p/2\\rceil}\\prod_{p\\not\\equiv3\\,(4)} p^{v_p}" },
  },
};

/*
 * Chains: sets totally ordered by divisibility and containing 1. Every n has
 * a largest divisor in a chain; it has a smallest multiple when it has any.
 */
export const CHAINS = {
  "factorial-numbers": {
    proof: ADJUNCTIONS,
    largest: { text: "the largest factorial dividing n", tex: "\\max\\{k! : k! \\mid n\\}" },
    smallest: { text: "S(n)!, where S(n) is the least k with n | k! (the Kempner function)", tex: "S(n)!" },
  },
  "primorials": {
    proof: ADJUNCTIONS,
    largest: { text: "the product of the first primes, as long as they divide n", tex: "\\max\\{p_k\\# : p_k\\# \\mid n\\}" },
    noMultiple: 4,
  },
  // Finite chains whose complete list of members is quoted from the literature.
  "square-tetrahedral-numbers": {
    proof: ADJUNCTIONS,
    cited: true,
    largest: { text: "the largest of 1, 4 and 19600 dividing n", tex: "\\max\\{s \\in \\{1, 4, 19600\\} : s \\mid n\\}" },
  },
  "fibonacci-perfect-powers": {
    proof: ADJUNCTIONS,
    cited: true,
    largest: { text: "the largest of 1, 8 and 144 dividing n", tex: "\\max\\{s \\in \\{1, 8, 144\\} : s \\mid n\\}" },
  },
};

/* Sets containing 1 and closed under lcm: the divisors of n in the set have a largest. */
export const LCM_CLOSED = {
  "practical-numbers": {
    // Uses the characterization of Stewart and Sierpiński, quoted.
    proof: ADJUNCTIONS,
    cited: true,
    largest: { text: "the least common multiple of the practical divisors of n", tex: "\\operatorname{lcm}\\{d \\mid n : d \\text{ practical}\\}" },
  },
};

/*
 * Strong divisibility sequences U with U_0 = 0, U_1 = 1 and U_{k+1} = U_{k-1} + c·U_k:
 * the smallest multiple of n among their positive terms is U_α(n), where α(n)
 * is the first index k ≥ 1 with n | U_k.
 */
export const DIVISIBILITY_SEQUENCES = {
  "fibonacci-numbers": {
    proof: ADJUNCTIONS,
    c: 1,
    smallest: { text: "F_α(n), where α(n) is the first index with n | F_k", tex: "F_{\\alpha(n)}" },
  },
  "pell-numbers": {
    // Strong divisibility of the Pell numbers is Lucas's theorem, quoted.
    proof: ADJUNCTIONS,
    cited: true,
    c: 2,
    smallest: { text: "P_α(n), where α(n) is the first index with n | P_k", tex: "P_{\\alpha(n)}" },
  },
};

/** α(n) and U_α(n) for a divisibility sequence (exact, by iteration modulo n). */
export function apparition(n, c) {
  let a = 0, b = 1 % n, k = 1;
  let A = 0n, B = 1n;
  while (b !== 0) {
    [a, b] = [b, (a + c * b) % n];
    [A, B] = [B, A + BigInt(c) * B];
    k++;
  }
  return { k, value: B };
}

/* Sets proved to have no member that is a multiple of a given number. */
export const NO_MULTIPLE = {
  "deficient-numbers": { n: 6, proof: CLOSURE, why: "6 is perfect, so each of its multiples is perfect or abundant" },
  "lucas-numbers": { n: 5, proof: ADJUNCTIONS, why: "modulo 5 the Lucas numbers run 2, 1, 3, 4 and never reach 0" },
  "jacobsthal-numbers": { n: 2, proof: ADJUNCTIONS, why: "every positive Jacobsthal number is odd" },
};
for (const [id, entry] of Object.entries({ ...COMPONENTWISE, ...CHAINS }))
  if (entry.noMultiple) NO_MULTIPLE[id] = { n: entry.noMultiple, proof: entry.proof };

/* ── arithmetic shared by the page and the checks ── */

/** Prime factorization as [[p (Number), exponent], …]; `factorize` returns BigInt primes. */
export const exponents = (factorize, n) => factorize(n).map(([p, a]) => [Number(p), a]);

/** Apply an exponent rule; null when some exponent has no allowed value. */
export function applyRule(factors, rule, extra = []) {
  const map = new Map(factors);
  for (const p of extra) if (!map.has(p)) map.set(p, 0);
  let result = 1n;
  for (const [p, a] of map) {
    const e = rule(p, a);
    if (e === null) return null;
    result *= BigInt(p) ** BigInt(e);
  }
  return result;
}

const factorialOf = (k) => { let f = 1n; for (let i = 2n; i <= BigInt(k); i++) f *= i; return f; };

/** Largest k with k! | n. */
export function largestFactorial(n) {
  const N = BigInt(n);
  let k = 1, f = 1n;
  while (N % (f * BigInt(k + 1)) === 0n) { k++; f *= BigInt(k); }
  return { k, value: f };
}

/** Kempner function S(n): the least k with n | k!, from the factorization. */
export function kempner(factors) {
  let s = 1;
  for (const [p, a] of factors) {
    let k = 0, v = 0;
    while (v < a) {
      k += p;
      for (let q = k; q % p === 0; q /= p) v++;
    }
    s = Math.max(s, k);
  }
  return s;
}

/** Largest primorial dividing n, and the smallest primorial multiple (squarefree n only). */
const SMALL_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
export function largestPrimorial(n) {
  const N = BigInt(n);
  let value = 1n, k = 0;
  for (const p of SMALL_PRIMES) {
    if (N % (value * BigInt(p)) !== 0n) break;
    value *= BigInt(p);
    k++;
  }
  return { k, value };
}

/** Largest divisor and smallest multiple of n in a declared set: { value, label } or null. */
export function adjoints(id, n, factorize) {
  const factors = exponents(factorize, n);
  const componentwise = COMPONENTWISE[id];
  if (componentwise) {
    return {
      largest: applyRule(factors, componentwise.down),
      smallest: applyRule(factors, componentwise.up, componentwise.extra),
    };
  }
  if (id === "factorial-numbers") {
    const s = kempner(factors);
    return { largest: largestFactorial(n).value, smallest: s <= 25 ? factorialOf(s) : null, smallestLabel: `${s}!` };
  }
  if (id === "primorials") {
    const squarefree = factors.every(([, a]) => a === 1);
    let multiple = null, label = null;
    if (squarefree) {
      const top = factors.length ? factors[factors.length - 1][0] : 1;
      label = `${top}#`;
      if (top <= SMALL_PRIMES[SMALL_PRIMES.length - 1]) {
        multiple = 1n;
        for (const p of SMALL_PRIMES) { if (p > top) break; multiple *= BigInt(p); }
      }
    }
    return { largest: largestPrimorial(n).value, smallest: multiple, smallestLabel: label };
  }
  return null;
}
