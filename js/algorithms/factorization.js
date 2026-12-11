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

export default { description: 'Integer factorization properties' };
