import { isqrtBigInt } from './factorization-core.js';

function isqrt(n) {
  if (!Number.isSafeInteger(n) || n < 0) return -1;
  let root = Math.floor(Math.sqrt(n));
  while (root > 0 && root > n / root) root--;
  while (root + 1 <= n / (root + 1)) root++;
  return root;
}

function isPerfectSquare(n) {
  if (!Number.isSafeInteger(n) || n < 0) return false;
  const root = isqrt(n);
  return root >= 0 && root * root === n;
}

/*
 * Square root of a * n + c when that value is a perfect square, otherwise -1.
 * The discriminant of most figurate formulas exceeds 2^53 well before n does,
 * so it is computed with exact Number arithmetic while it is a safe integer
 * and with BigInt beyond that.
 */
function exactDiscriminantRoot(n, a, c) {
  const value = a * n + c;
  if (Number.isSafeInteger(value)) {
    return isPerfectSquare(value) ? isqrt(value) : -1;
  }

  const exact = BigInt(a) * BigInt(n) + BigInt(c);
  const root = isqrtBigInt(exact);
  return root * root === exact ? Number(root) : -1;
}

export function isTriangular(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  return exactDiscriminantRoot(n, 8, 1) >= 0;
}

export function isSquare(n) {
  return Number.isSafeInteger(n) && n >= 1 && isPerfectSquare(n);
}

export function isPentagonal(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const root = exactDiscriminantRoot(n, 24, 1);
  return root >= 0 && (1 + root) % 6 === 0;
}

export function isHexagonal(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const root = exactDiscriminantRoot(n, 8, 1);
  return root >= 0 && (1 + root) % 4 === 0;
}

export function isHeptagonal(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const root = exactDiscriminantRoot(n, 40, 9);
  return root >= 0 && (3 + root) % 10 === 0;
}

export function isOctagonal(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const root = exactDiscriminantRoot(n, 3, 1);
  return root >= 0 && (1 + root) % 3 === 0;
}

export function isCube(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const root = Math.round(Math.cbrt(n));
  const target = BigInt(n);
  for (let candidate = Math.max(1, root - 1); candidate <= root + 1; candidate++) {
    const value = BigInt(candidate);
    if (value * value * value === target) return true;
  }
  return false;
}

export function isTetrahedralNumber(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;

  // k(k+1)(k+2)/6 = n has its root close to cbrt(6n); k(k+1)(k+2) can exceed
  // 2^53, so the candidates are checked with BigInt.
  const estimate = Math.round(Math.cbrt(6 * n));
  const target = BigInt(n);

  for (let k = Math.max(1, estimate - 2); k <= estimate + 2; k++) {
    const candidate = BigInt(k);
    if (candidate * (candidate + 1n) * (candidate + 2n) / 6n === target) return true;
  }
  return false;
}

export function isSquarePyramidal(n) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  let sum = 0;
  for (let k = 1; ; k++) {
    sum += k * k;
    if (!Number.isSafeInteger(sum)) return false;
    if (sum === n) return true;
    if (sum > n) return false;
  }
}

function isPolygonal(n, sides) {
  if (!Number.isSafeInteger(n) || n < 1) return false;
  const root = exactDiscriminantRoot(n, 8 * (sides - 2), (sides - 4) ** 2);
  if (root < 0) return false;
  const numerator = sides - 4 + root;
  const denominator = 2 * (sides - 2);
  return numerator % denominator === 0 && numerator / denominator >= 1;
}

function isCenteredPolygonal(n, sides) {
  if (!Number.isSafeInteger(n) || n < 1) return false;

  let root;
  const numerator = 8 * (n - 1);

  if (Number.isSafeInteger(numerator)) {
    if (numerator % sides !== 0) return false;
    const discriminant = 1 + numerator / sides;
    if (!isPerfectSquare(discriminant)) return false;
    root = isqrt(discriminant);
  } else {
    const exactNumerator = 8n * (BigInt(n) - 1n);
    if (exactNumerator % BigInt(sides) !== 0n) return false;
    const discriminant = 1n + exactNumerator / BigInt(sides);
    const bigRoot = isqrtBigInt(discriminant);
    if (bigRoot * bigRoot !== discriminant) return false;
    root = Number(bigRoot);
  }

  return root % 2 === 1 && (1 + root) / 2 >= 1;
}

export function isNonagonalNumber(n) {
  return isPolygonal(n, 9);
}

export function isDecagonalNumber(n) {
  return isPolygonal(n, 10);
}

export function isDodecagonalNumber(n) {
  return isPolygonal(n, 12);
}

export function isCenteredPentagonalNumber(n) {
  return isCenteredPolygonal(n, 5);
}

export function isCenteredHexagonalNumber(n) {
  return isCenteredPolygonal(n, 6);
}

export function isPronicNumber(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  const root = exactDiscriminantRoot(n, 4, 1);
  return root >= 0 && root % 2 === 1 && (root - 1) / 2 >= 1;
}

export function isCenteredSquare(n) {
  return isCenteredPolygonal(n, 4);
}

export function isCenteredTriangular(n) {
  return isCenteredPolygonal(n, 3);
}

export function isCenteredHeptagonalNumber(n) {
  return isCenteredPolygonal(n, 7);
}

export function isCenteredOctagonalNumber(n) {
  return isCenteredPolygonal(n, 8);
}

export function isCenteredNonagonalNumber(n) {
  return isCenteredPolygonal(n, 9);
}

export function isCenteredDecagonalNumber(n) {
  return isCenteredPolygonal(n, 10);
}

// Star numbers are the centered dodecagonal numbers 6m(m - 1) + 1.
export function isStarNumber(n) {
  return isCenteredPolygonal(n, 12);
}

// Membership test for the values of an increasing integer polynomial. The
// values below 2^53 are computed once, with exact BigInt arithmetic, the first
// time the predicate is used; afterwards a lookup is constant time.
function polynomialValuePredicate(valueAt) {
  let values = null;
  const limit = BigInt(Number.MAX_SAFE_INTEGER);

  return function isValue(n) {
    if (!Number.isSafeInteger(n) || n < 1) return false;
    if (values === null) {
      values = new Set();
      for (let m = 1n; ; m++) {
        const value = valueAt(m);
        if (value > limit) break;
        values.add(Number(value));
      }
    }
    return values.has(n);
  };
}

const isOctahedral = polynomialValuePredicate(m => m * (2n * m * m + 1n) / 3n);
const isDodecahedral = polynomialValuePredicate(m => m * (3n * m - 1n) * (3n * m - 2n) / 2n);
const isIcosahedral = polynomialValuePredicate(m => m * (5n * m * m - 5n * m + 2n) / 2n);
const isPentatope = polynomialValuePredicate(m => m * (m + 1n) * (m + 2n) * (m + 3n) / 24n);
const isPentagonalPyramidal = polynomialValuePredicate(m => m * m * (m + 1n) / 2n);
const isHexagonalPyramidal = polynomialValuePredicate(m => m * (m + 1n) * (4n * m - 1n) / 6n);
const isCenteredCube = polynomialValuePredicate(m => (m - 1n) ** 3n + m ** 3n);

// m(2m^2 + 1) / 3
export function isOctahedralNumber(n) {
  return isOctahedral(n);
}

// m(3m - 1)(3m - 2) / 2
export function isDodecahedralNumber(n) {
  return isDodecahedral(n);
}

// m(5m^2 - 5m + 2) / 2
export function isIcosahedralNumber(n) {
  return isIcosahedral(n);
}

// m(m + 1)(m + 2)(m + 3) / 24: the four-dimensional simplex numbers.
export function isPentatopeNumber(n) {
  return isPentatope(n);
}

// m^2 (m + 1) / 2
export function isPentagonalPyramidalNumber(n) {
  return isPentagonalPyramidal(n);
}

// m(m + 1)(4m - 1) / 6
export function isHexagonalPyramidalNumber(n) {
  return isHexagonalPyramidal(n);
}

// (m - 1)^3 + m^3
export function isCenteredCubeNumber(n) {
  return isCenteredCube(n);
}

export default { description: 'Figurate number functions' };
