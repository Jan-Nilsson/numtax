import { factorize } from './factorization-core.js';

function isPositiveSafeInteger(n) {
  return Number.isSafeInteger(n) && n >= 1;
}

export function isEven(n) {
  return isPositiveSafeInteger(n) && n % 2 === 0;
}

export function isOdd(n) {
  return isPositiveSafeInteger(n) && n % 2 === 1;
}

export function isOneModFour(n) {
  return isPositiveSafeInteger(n) && n % 4 === 1;
}

export function isThreeModFour(n) {
  return isPositiveSafeInteger(n) && n % 4 === 3;
}

// gcd(n, 6) = 1, i.e. n is congruent to 1 or 5 modulo 6.
export function isCoprimeToSix(n) {
  return isPositiveSafeInteger(n) && n % 2 !== 0 && n % 3 !== 0;
}

/*
 * Fermat-Euler theorem: n is a sum of two squares (zero allowed) exactly when
 * every prime p = 3 (mod 4) divides n to an even power.
 */
export function isSumOfTwoSquares(n) {
  if (!isPositiveSafeInteger(n)) return false;
  return factorize(n).every(([prime, exponent]) => prime % 4n !== 3n || exponent % 2 === 0);
}

/*
 * Legendre-Gauss three-square theorem: n is a sum of three squares (zero
 * allowed) exactly when n is not of the form 4^a (8b + 7).
 */
export function isSumOfThreeSquares(n) {
  if (!isPositiveSafeInteger(n)) return false;

  let remaining = n;
  while (remaining % 4 === 0) remaining /= 4;
  return remaining % 8 !== 7;
}

// The integers of the form 4^a (8b + 7): exactly those that are not sums of three squares.
export function isThreeSquaresException(n) {
  return isPositiveSafeInteger(n) && !isSumOfThreeSquares(n);
}

export default { description: 'Parity, residue classes and sums of squares' };
