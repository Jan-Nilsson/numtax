import { factorize, isPrimeBigInt, modPowBigInt } from './factorization-core.js';

// Fermat pseudoprimes to base 2 (Poulet numbers): odd composite n with 2^(n-1) = 1 (mod n).
export function isFermatPseudoprimeBase2(n) {
  if (!Number.isSafeInteger(n) || n < 9 || n % 2 === 0) return false;

  const value = BigInt(n);
  if (isPrimeBigInt(value)) return false;
  return modPowBigInt(2n, value - 1n, value) === 1n;
}

/*
 * Carmichael numbers, through Korselt's criterion: n is squarefree, has at
 * least two prime factors, and p - 1 divides n - 1 for every prime p | n.
 * (Two factors cannot occur, and a Carmichael number is always odd.)
 */
export function isCarmichaelNumber(n) {
  if (!Number.isSafeInteger(n) || n < 561 || n % 2 === 0) return false;

  const factors = factorize(n);
  if (factors.length < 2) return false;

  const predecessor = BigInt(n) - 1n;
  return factors.every(([prime, exponent]) => exponent === 1 && predecessor % (prime - 1n) === 0n);
}

export default { description: 'Pseudoprimes: composite numbers that pass a primality criterion' };
