/*
 * Numtax — number profile
 *
 * Plain facts about one integer 0 <= n <= 2^53 - 1: its prime factorization,
 * the divisor functions, its digits in a few bases and the neighbouring
 * primes. It has no DOM code, so the same functions are checked against
 * independent computations in scripts/check-profile.mjs.
 *
 * All arithmetic is BigInt: sigma(n) and the next prime can exceed 2^53 even
 * though n itself does not.
 */

import { factorize, isPrimeBigInt } from './algorithms/factorization-core.js';

/** Divisors are listed only when there are at most this many of them. */
export const MAX_LISTED_DIVISORS = 64;

const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

/** Smallest prime greater than n. */
export function nextPrime(n) {
  let candidate = n + 1n;
  if (candidate <= 2n) return 2n;
  if (candidate % 2n === 0n) candidate += 1n;
  while (!isPrimeBigInt(candidate)) candidate += 2n;
  return candidate;
}

/** Largest prime smaller than n, or null when there is none (n <= 2). */
export function previousPrime(n) {
  if (n <= 2n) return null;
  if (n === 3n) return 2n;
  let candidate = n - 1n;
  if (candidate % 2n === 0n) candidate -= 1n;
  // candidate is odd and at least 3, and 3 is prime, so this stops.
  while (!isPrimeBigInt(candidate)) candidate -= 2n;
  return candidate;
}

/** All divisors of n in increasing order, from its factorization. */
export function divisorsFromFactors(factors) {
  let divisors = [1n];
  for (const [prime, exponent] of factors) {
    const next = [];
    let power = 1n;
    for (let k = 0; k <= exponent; k++) {
      for (const d of divisors) next.push(d * power);
      power *= prime;
    }
    divisors = next;
  }
  return divisors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function digitalRoot(n) {
  return n === 0n ? 0n : 1n + ((n - 1n) % 9n);
}

function popcount(binary) {
  let ones = 0;
  for (const character of binary) if (character === '1') ones++;
  return ones;
}

/**
 * Profile of an integer 0 <= n <= 2^53 - 1 (Number or BigInt).
 *
 * Every number has: binary, hex, ones, digits {count, sum, root, reversed},
 * previousPrime and nextPrime. For n >= 1 it also has kind ('unit', 'prime'
 * or 'composite'), factors, omega, bigOmega, radical, tau, sigma, phi,
 * aliquot and divisors (null when there are more than MAX_LISTED_DIVISORS).
 */
export function numberProfile(value) {
  const n = typeof value === 'bigint' ? value : BigInt(value);
  if (n < 0n || n > MAX_SAFE) {
    throw new RangeError('numberProfile: expected an integer from 0 to 2^53 - 1');
  }

  const decimal = n.toString();
  const binary = n.toString(2);

  const profile = {
    n,
    binary,
    hex: n.toString(16).toUpperCase(),
    ones: popcount(binary),
    digits: {
      count: decimal.length,
      sum: [...decimal].reduce((sum, digit) => sum + Number(digit), 0),
      root: digitalRoot(n),
      reversed: BigInt([...decimal].reverse().join(''))
    },
    previousPrime: previousPrime(n),
    nextPrime: nextPrime(n)
  };

  if (n === 0n) return { ...profile, kind: 'zero' };

  const factors = factorize(n);
  let tau = 1n;
  let sigma = 1n;
  let phi = 1n;
  let radical = 1n;
  let bigOmega = 0;

  for (const [prime, exponent] of factors) {
    const e = BigInt(exponent);
    tau *= e + 1n;
    sigma *= (prime ** (e + 1n) - 1n) / (prime - 1n);
    phi *= prime ** (e - 1n) * (prime - 1n);
    radical *= prime;
    bigOmega += exponent;
  }

  return {
    ...profile,
    kind: n === 1n ? 'unit' : factors.length === 1 && factors[0][1] === 1 ? 'prime' : 'composite',
    factors,
    omega: factors.length,
    bigOmega,
    radical,
    tau,
    sigma,
    phi,
    aliquot: sigma - n,
    divisors: tau <= BigInt(MAX_LISTED_DIVISORS) ? divisorsFromFactors(factors) : null
  };
}

export default { description: 'Facts about a single integer: factorization, divisor functions, digits and neighbouring primes' };
