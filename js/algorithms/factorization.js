import { factorize } from './factorization-core.js';

export function isSemiPrime(n) {
  if (!Number.isSafeInteger(n) || n < 4) return false;
  const total = factorize(n).reduce((sum, [, exponent]) => sum + exponent, 0);
  return total === 2;
}

export function isSphenicNumber(n) {
  if (!Number.isSafeInteger(n) || n < 30) return false;
  const factors = factorize(n);
  return factors.length === 3 && factors.every(([, exponent]) => exponent === 1);
}

export function isPowerfulNumber(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  // Every prime factor must occur with exponent at least two; 1 qualifies vacuously.
  return factorize(n).every(([, exponent]) => exponent >= 2);
}

function gcdNumber(a, b) {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

// Composite: at least two prime factors counted with multiplicity (so 4 is the first).
export function isComposite(n) {
  if (!Number.isSafeInteger(n) || n < 4) return false;
  const factors = factorize(n);
  return factors.length > 1 || factors[0][1] > 1;
}

// Squarefree: no prime square divides n. One is included.
export function isSquarefree(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  return factorize(n).every(([, exponent]) => exponent === 1);
}

// Prime power p^k with k >= 1. One is not included.
export function isPrimePower(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  return factorize(n).length === 1;
}

// Perfect power a^k with k >= 2: the exponents of the factorization have a common divisor
// greater than one. One is included by convention.
export function isPerfectPower(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  if (n === 1) return true;
  return factorize(n).map(([, exponent]) => exponent).reduce(gcdNumber) >= 2;
}

// Achilles numbers: powerful but not a perfect power.
export function isAchillesNumber(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  const exponents = factorize(n).map(([, exponent]) => exponent);
  return Math.min(...exponents) >= 2 && exponents.reduce(gcdNumber) === 1;
}

// Smooth numbers are checked by dividing out the allowed primes only, which
// stays fast even when n has a huge prime factor.
function isSmooth(n, allowedPrimes) {
  if (!Number.isSafeInteger(n) || n < 1) return false;

  let remaining = n;
  for (const prime of allowedPrimes) {
    while (remaining % prime === 0) remaining /= prime;
  }
  return remaining === 1;
}

export function isFiveSmooth(n) {
  return isSmooth(n, [2, 3, 5]);
}

export function isSevenSmooth(n) {
  return isSmooth(n, [2, 3, 5, 7]);
}

export default { description: 'Integer factorization properties' };
