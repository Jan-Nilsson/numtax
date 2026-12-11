import { factorize, isPrimeBigInt } from './factorization-core.js';

function validPositiveInteger(n) {
  return Number.isSafeInteger(n) && n >= 1;
}

/**
 * Sum of all positive divisors of a positive integer (Number or BigInt),
 * as an exact BigInt. sigma(n) can exceed 2^53 even for a safe input.
 */
export function sigma(n) {
  if (typeof n !== 'bigint' && !validPositiveInteger(n)) return 0n;
  const value = BigInt(n);
  if (value < 1n) return 0n;

  let total = 1n;
  for (const [prime, exponent] of factorize(value)) {
    total *= (prime ** BigInt(exponent + 1) - 1n) / (prime - 1n);
  }
  return total;
}

/** Sum of the proper divisors (divisors smaller than n), as an exact BigInt. */
export function sumProperDivisors(n) {
  if (typeof n !== 'bigint' && !validPositiveInteger(n)) return 0n;
  const value = BigInt(n);
  return value < 1n ? 0n : sigma(value) - value;
}

export function isPerfect(n) {
  return Number.isSafeInteger(n) && n >= 2 && sumProperDivisors(n) === BigInt(n);
}

export function isAbundant(n) {
  return validPositiveInteger(n) && sumProperDivisors(n) > BigInt(n);
}

export function isDeficient(n) {
  return validPositiveInteger(n) && sumProperDivisors(n) < BigInt(n);
}

export function isAmicableNumber(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  const value = BigInt(n);
  const partner = sumProperDivisors(value);
  return partner > 0n && partner !== value && sumProperDivisors(partner) === value;
}

export function isBetrothedNumber(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  const value = BigInt(n);
  const partner = sumProperDivisors(value) - 1n;
  return partner > 0n && partner !== value && sumProperDivisors(partner) === value + 1n;
}

export function isMultiperfectNumber(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const value = BigInt(n);
  const total = sigma(value);
  return total % value === 0n && total / value >= 3n;
}

/* ───────────── Primitive abundant numbers ───────────── */

/*
 * Abundant numbers all of whose proper divisors are deficient. Every divisor
 * of a deficient number is deficient, so it is enough to test the largest
 * proper divisors n / p, one for each prime p dividing n.
 */
export function isPrimitiveAbundant(n) {
  if (!isAbundant(n)) return false;

  return factorize(n).every(([prime]) => {
    const quotient = BigInt(n) / prime;
    return sigma(quotient) < 2n * quotient;
  });
}

/* ───────────── Practical numbers ───────────── */

/*
 * Stewart-Sierpinski criterion. Write n = p1^a1 ... pk^ak with p1 < ... < pk.
 * n is practical (every m <= n is a sum of distinct divisors of n) exactly
 * when p1 = 2 and p_i <= 1 + sigma(p1^a1 ... p_(i-1)^a(i-1)) for every i >= 2.
 * One is practical.
 */
export function isPractical(n) {
  if (!validPositiveInteger(n)) return false;
  if (n === 1) return true;
  if (n % 2 !== 0) return false;

  let partial = 1n;
  for (const [prime, exponent] of factorize(n)) {
    if (prime > partial + 1n) return false;
    partial *= (prime ** BigInt(exponent + 1) - 1n) / (prime - 1n);
  }
  return true;
}

/* ───────────── Records of d(n) and sigma(n)/n ───────────── */

/*
 * A number that sets a record for d(n) or sigma(n)/n has the shape
 * 2^a1 3^a2 5^a3 ... with a1 >= a2 >= ... : moving a larger exponent to a
 * smaller prime gives a smaller number with at least as many divisors and at
 * least as large a ratio sigma(m)/m. So the records can be found among these
 * "canonical" numbers alone. There are only 17,307 of them up to 2^53 - 1, and
 * they are generated once, on first use.
 */
const CANONICAL_PRIMES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n];
const SAFE_LIMIT = BigInt(Number.MAX_SAFE_INTEGER);

let canonicalTable = null;

function buildCanonicalTable() {
  const rows = [];

  const extend = (index, value, divisorCount, divisorSum, maxExponent) => {
    rows.push({ value, divisorCount, divisorSum });
    if (index >= CANONICAL_PRIMES.length) return;

    const prime = CANONICAL_PRIMES[index];
    let power = 1n;
    let powerSum = 1n;

    for (let exponent = 1; exponent <= maxExponent; exponent++) {
      power *= prime;
      powerSum += power;
      if (value * power > SAFE_LIMIT) break;
      extend(index + 1, value * power, divisorCount * (exponent + 1), divisorSum * powerSum, exponent);
    }
  };

  extend(0, 1n, 1, 1n, 64);
  rows.sort((a, b) => (a.value < b.value ? -1 : 1));

  // For each row, the best d(m) and the best sigma(m)/m among all SMALLER rows.
  let bestCount = 0;
  let bestSum = 0n;
  let bestValue = 1n;

  for (const row of rows) {
    row.recordCountBefore = bestCount;
    row.recordSumBefore = bestSum;
    row.recordValueBefore = bestValue;

    if (row.divisorCount > bestCount) bestCount = row.divisorCount;
    // sigma(m)/m > bestSum/bestValue  <=>  sigma(m) * bestValue > bestSum * m
    if (row.divisorSum * bestValue > bestSum * row.value) {
      bestSum = row.divisorSum;
      bestValue = row.value;
    }
  }

  return new Map(rows.map(row => [row.value, row]));
}

function canonicalRow(n) {
  if (!validPositiveInteger(n)) return null;

  // Quick exit: the first prime must be 2 and the primes must be consecutive.
  const factors = factorize(n);
  let previousExponent = Infinity;

  for (let i = 0; i < factors.length; i++) {
    const [prime, exponent] = factors[i];
    if (prime !== CANONICAL_PRIMES[i] || exponent > previousExponent) return null;
    previousExponent = exponent;
  }

  canonicalTable ??= buildCanonicalTable();
  return canonicalTable.get(BigInt(n)) ?? null;
}

// Highly composite numbers: more divisors than any smaller positive integer.
export function isHighlyComposite(n) {
  const row = canonicalRow(n);
  return row !== null && row.divisorCount > row.recordCountBefore;
}

// Superabundant numbers: a larger sigma(n)/n than any smaller positive integer.
export function isSuperabundant(n) {
  const row = canonicalRow(n);
  if (row === null) return false;
  if (row.recordSumBefore === 0n) return true; // n = 1

  // sigma(n)/n > recordSum/recordValue
  return row.divisorSum * row.recordValueBefore > row.recordSumBefore * row.value;
}

/* ───────────── Euler's totient function ───────────── */

const TOTIENT_MAX_DIVISORS = 20000;
const TOTIENT_STEP_BUDGET = 2_000_000;

function divisorsOf(value) {
  let divisors = [1n];

  for (const [prime, exponent] of factorize(value)) {
    const extended = [];
    let power = 1n;

    for (let k = 0; k <= exponent; k++) {
      for (const divisor of divisors) extended.push(divisor * power);
      power *= prime;
    }
    divisors = extended;
  }
  return divisors.sort((a, b) => (a < b ? -1 : 1));
}

/*
 * Is n = phi(m) for some m? A search over the primes p with (p - 1) | n: write
 * m as a product of prime powers p^k, so phi(m) is the product of
 * (p - 1) p^(k-1). Odd values above one are never totients, which prunes the
 * search. If n has too many divisors the search is not attempted and a
 * RangeError says so, in the same way as for Wilson and Pillai primes.
 */
export function isTotient(n) {
  if (!validPositiveInteger(n)) return false;
  if (n === 1) return true;
  if (n % 2 === 1) return false;

  const divisors = divisorsOf(BigInt(n));
  if (divisors.length > TOTIENT_MAX_DIVISORS) {
    throw new RangeError(
      `Totient values are only decided for numbers with at most ${TOTIENT_MAX_DIVISORS.toLocaleString('en-US')} divisors.`
    );
  }

  const primes = divisors.map(divisor => divisor + 1n).filter(isPrimeBigInt);
  const failed = new Set();
  let steps = 0;

  const search = (remaining, first) => {
    if (remaining === 1n) return true;
    if (remaining % 2n === 1n) return false;

    const key = `${remaining}:${first}`;
    if (failed.has(key)) return false;

    if (++steps > TOTIENT_STEP_BUDGET) {
      throw new RangeError('Totient search stopped: it needs too many steps for this number.');
    }

    for (let i = first; i < primes.length; i++) {
      const prime = primes[i];
      if (prime - 1n > remaining) break;
      if (remaining % (prime - 1n) !== 0n) continue;

      let rest = remaining / (prime - 1n);

      // phi(p) = p - 1; the prime 2 only matters through phi(2^k) = 2^(k-1) with k >= 2.
      if (prime !== 2n && search(rest, i + 1)) return true;

      while (rest % prime === 0n) {
        rest /= prime;
        if (search(rest, i + 1)) return true;
      }
    }

    failed.add(key);
    return false;
  };

  return search(BigInt(n), 0);
}

// Nontotients: positive integers that are not values of phi.
export function isNontotient(n) {
  return validPositiveInteger(n) && !isTotient(n);
}

export default { description: 'Divisor-sum arithmetic functions and properties' };
