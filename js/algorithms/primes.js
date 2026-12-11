import { factorize, isPrimeBigInt } from './factorization-core.js';

// Wilson and Pillai primes are defined by a congruence over every k < p, so an
// exact check costs p steps. It is only attempted up to this limit.
const EXACT_SCAN_LIMIT = 10_000_000;

function isSafeIntegerAtLeast(n, minimum = 0) {
  return Number.isSafeInteger(n) && n >= minimum;
}

export function isPrime(n) {
  if (!isSafeIntegerAtLeast(n, 2)) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;

  // Trial division is exact but takes about sqrt(n) steps; above 2^32 use the
  // deterministic Miller-Rabin test instead.
  if (n > 4294967295) return isPrimeBigInt(BigInt(n));

  for (let d = 5; d <= n / d; d += 6) {
    if (n % d === 0 || n % (d + 2) === 0) return false;
  }
  return true;
}

// Primality of n + offset, exact even when the sum exceeds MAX_SAFE_INTEGER.
function isPrimeOffset(n, offset) {
  const value = n + offset;
  return Number.isSafeInteger(value)
    ? isPrime(value)
    : isPrimeBigInt(BigInt(n) + BigInt(offset));
}

// Exactly two prime factors counted with multiplicity (Number or BigInt >= 4).
function isSemiprimeValue(value) {
  const total = factorize(value).reduce((sum, [, exponent]) => sum + exponent, 0);
  return total === 2;
}

function assertExactScanAllowed(p, name) {
  if (p > EXACT_SCAN_LIMIT) {
    throw new RangeError(
      `${name} primes are only checked up to ${EXACT_SCAN_LIMIT.toLocaleString('en-US')}: ` +
      'the exact test needs p steps.'
    );
  }
}

export function isTwinPrime(n) {
  // Store each pair once: n is the lower member of (n, n + 2).
  return isSafeIntegerAtLeast(n, 2) && isPrime(n) && isPrimeOffset(n, 2);
}

export function isPrimeTriplet(n) {
  // Membership means that n is any member of a prime triplet.
  if (!isPrime(n)) return false;
  if (n === 3 || n === 5 || n === 7) return true;

  const starts = [n, n - 2, n - 4, n - 6];
  for (const p of starts) {
    if (p < 2) continue;
    const firstForm = isPrime(p) && isPrimeOffset(p, 2) && isPrimeOffset(p, 6);
    const secondForm = isPrime(p) && isPrimeOffset(p, 4) && isPrimeOffset(p, 6);
    if ((firstForm || secondForm) && n >= p && n <= p + 6) {
      const members = firstForm
        ? [p, p + 2, p + 6]
        : [p, p + 4, p + 6];
      if (members.includes(n)) return true;
    }
  }
  return false;
}

export function isChenPrime(n) {
  if (!isPrime(n)) return false;
  return isPrimeOffset(n, 2) || isSemiprimeValue(BigInt(n) + 2n);
}

export function isSophieGermainPrime(n) {
  if (!isSafeIntegerAtLeast(n, 2) || !isPrime(n)) return false;
  // 2n + 1 leaves the safe-integer range for n > about 4.5e15.
  const successor = 2 * n + 1;
  return Number.isSafeInteger(successor)
    ? isPrime(successor)
    : isPrimeBigInt(2n * BigInt(n) + 1n);
}

export function isSafePrime(n) {
  return isSafeIntegerAtLeast(n, 5) && isPrime(n) && isPrime((n - 1) / 2);
}

export function isCousinPrime(n) {
  // Store each pair once: n is the lower member of (n, n + 4).
  return isSafeIntegerAtLeast(n, 2) && isPrime(n) && isPrimeOffset(n, 4);
}

export function isSexyPrime(n) {
  // Store each pair once: n is the lower member of (n, n + 6).
  return isSafeIntegerAtLeast(n, 2) && isPrime(n) && isPrimeOffset(n, 6);
}

function modPowBigInt(base, exponent, modulus) {
  let result = 1n;
  base %= modulus;
  while (exponent > 0n) {
    if (exponent & 1n) result = result * base % modulus;
    base = base * base % modulus;
    exponent >>= 1n;
  }
  return result;
}

export function isWieferichPrime(n) {
  if (!isSafeIntegerAtLeast(n, 3) || n % 2 === 0 || !isPrime(n)) return false;
  const p = BigInt(n);
  return modPowBigInt(2n, p - 1n, p * p) === 1n;
}

export function isWilsonPrime(n) {
  if (!isSafeIntegerAtLeast(n, 2) || !isPrime(n)) return false;
  assertExactScanAllowed(n, 'Wilson');
  const p = BigInt(n);
  const modulus = p * p;
  let factorial = 1n;
  for (let k = 2n; k < p; k++) factorial = factorial * k % modulus;
  return (factorial + 1n) % modulus === 0n;
}

export function isWagstaffPrime(n) {
  if (!isSafeIntegerAtLeast(n, 3) || !isPrime(n)) return false;
  const value = 3n * BigInt(n) - 1n;
  if (value <= 0n || (value & (value - 1n)) !== 0n) return false;
  const exponent = BigInt(value.toString(2).length - 1);
  return isBigIntPrime(exponent);
}

function isBigIntPrime(n) {
  if (n < 2n) return false;
  if (n === 2n) return true;
  if (n % 2n === 0n) return false;
  for (let d = 3n; d * d <= n; d += 2n) {
    if (n % d === 0n) return false;
  }
  return true;
}

export function isFactorialPrime(n) {
  if (!isSafeIntegerAtLeast(n, 2) || !isPrime(n)) return false;
  const target = BigInt(n);
  let factorial = 1n;

  for (let k = 1n; k <= 100n; k++) {
    factorial *= k;
    if (factorial - 1n === target || factorial + 1n === target) return true;
    if (factorial > target + 1n) return false;
  }
  return false;
}

export function isPillaiPrime(n) {
  // p is a Pillai prime when some 0 < k < p satisfies k! = -1 (mod p) and
  // p is not congruent to 1 (mod k).
  if (!isSafeIntegerAtLeast(n, 2) || !isPrime(n)) return false;
  assertExactScanAllowed(n, 'Pillai');

  // factorial < n and k < n, so every product stays below 1e14: exact in Number.
  let factorial = 1;
  for (let k = 1; k < n; k++) {
    factorial = factorial * k % n;
    if (factorial === n - 1 && n % k !== 1 % k) return true;
  }
  return false;
}

// Members of a prime quadruplet (p, p+2, p+6, p+8): the tightest admissible pattern of four primes.
export function isPrimeQuadruplet(n) {
  if (!isSafeIntegerAtLeast(n, 5) || !isPrime(n)) return false;

  for (const start of [n, n - 2, n - 6, n - 8]) {
    if (
      start >= 5 &&
      isPrime(start) &&
      isPrimeOffset(start, 2) &&
      isPrimeOffset(start, 6) &&
      isPrimeOffset(start, 8)
    ) {
      return true;
    }
  }
  return false;
}

// Isolated primes: neither p - 2 nor p + 2 is prime.
export function isIsolatedPrime(n) {
  if (!isSafeIntegerAtLeast(n, 2) || !isPrime(n)) return false;
  if (n >= 4 && isPrime(n - 2)) return false;
  return !isPrimeOffset(n, 2);
}

function parseBigIntInBase(text, base) {
  let value = 0n;
  for (const char of text) value = value * BigInt(base) + BigInt(parseInt(char, base));
  return value;
}

// Emirps: primes whose digit reversal is a different prime. The reversal of a
// 16-digit number can exceed 2^53, so it is tested with BigInt.
export function isEmirp(n, base = 10) {
  if (!isSafeIntegerAtLeast(n, 2) || !Number.isInteger(base) || base < 2 || base > 36) return false;
  if (!isPrime(n)) return false;

  const digits = BigInt(n).toString(base);
  const reversed = [...digits].reverse().join('');
  if (reversed === digits) return false;
  return isPrimeBigInt(parseBigIntInBase(reversed, base));
}

export default { description: 'Prime and primality-related functions' };
