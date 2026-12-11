import { factorize } from './factorization-core.js';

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

export default { description: 'Divisor-sum arithmetic functions and properties' };
