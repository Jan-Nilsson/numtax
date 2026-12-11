/*
 * Exact integer arithmetic shared by the primality, factorization and
 * divisor algorithms.
 *
 * Everything here works on BigInt, so it stays exact beyond
 * Number.MAX_SAFE_INTEGER (2^53 - 1) and does not depend on trial division
 * up to sqrt(n).
 *
 *  - isPrimeBigInt: deterministic Miller-Rabin. The first twelve primes as
 *    bases are a proven witness set for every n < 318,665,857,834,031,151,167,461
 *    (about 3.2e23); every integer handled by Numtax is far below that.
 *  - factorize: trial division by the primes below 1000, then Miller-Rabin
 *    and Pollard-Brent rho for what remains.
 */

const SMALL_PRIME_LIMIT = 1000;
const MILLER_RABIN_BASES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

const SMALL_PRIMES = (() => {
  const composite = new Uint8Array(SMALL_PRIME_LIMIT + 1);
  const primes = [];
  for (let i = 2; i <= SMALL_PRIME_LIMIT; i++) {
    if (composite[i]) continue;
    primes.push(BigInt(i));
    for (let j = i * i; j <= SMALL_PRIME_LIMIT; j += i) composite[j] = 1;
  }
  return primes;
})();

function toBigInt(value) {
  return typeof value === 'bigint' ? value : BigInt(value);
}

export function gcdBigInt(a, b) {
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function modPowBigInt(base, exponent, modulus) {
  let result = 1n;
  base %= modulus;
  while (exponent > 0n) {
    if (exponent & 1n) result = result * base % modulus;
    base = base * base % modulus;
    exponent >>= 1n;
  }
  return result;
}

/** Floor of the square root. Intended for n below about 2^100. */
export function isqrtBigInt(n) {
  if (n < 0n) throw new RangeError('isqrtBigInt: negative input');
  if (n < 2n) return n;
  let root = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (root * root > n) root--;
  while ((root + 1n) * (root + 1n) <= n) root++;
  return root;
}

/** Deterministic primality test, exact for n < 3.18e23. */
export function isPrimeBigInt(value) {
  const n = toBigInt(value);
  if (n < 2n) return false;

  for (const p of MILLER_RABIN_BASES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }

  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }

  for (const a of MILLER_RABIN_BASES) {
    let x = modPowBigInt(a, d, n);
    if (x === 1n || x === n - 1n) continue;

    let composite = true;
    for (let r = 1; r < s; r++) {
      x = x * x % n;
      if (x === n - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

// Pollard-Brent rho: returns a non-trivial factor of an odd composite n.
function pollardRho(n) {
  const absDiff = (a, b) => (a > b ? a - b : b - a);
  const batch = 128;

  for (let c = 1n; ; c++) {
    let y = 2n;
    let x = y;
    let ys = y;
    let q = 1n;
    let g = 1n;
    let r = 1;

    do {
      x = y;
      for (let i = 0; i < r; i++) y = (y * y + c) % n;

      let k = 0;
      do {
        ys = y;
        const steps = Math.min(batch, r - k);
        for (let i = 0; i < steps; i++) {
          y = (y * y + c) % n;
          q = q * absDiff(x, y) % n;
        }
        g = gcdBigInt(q, n);
        k += batch;
      } while (k < r && g === 1n);

      r *= 2;
    } while (g === 1n);

    if (g === n) {
      do {
        ys = (ys * ys + c) % n;
        g = gcdBigInt(absDiff(x, ys), n);
      } while (g === 1n);
    }

    if (g !== n) return g;
  }
}

function addFactor(map, prime, exponent) {
  map.set(prime, (map.get(prime) ?? 0) + exponent);
}

function splitFactors(n, map, multiplicity) {
  if (n === 1n) return;

  if (isPrimeBigInt(n)) {
    addFactor(map, n, multiplicity);
    return;
  }

  const root = isqrtBigInt(n);
  if (root * root === n) {
    splitFactors(root, map, multiplicity * 2);
    return;
  }

  const divisor = pollardRho(n);
  splitFactors(divisor, map, multiplicity);
  splitFactors(n / divisor, map, multiplicity);
}

let cachedInput = null;
let cachedResult = null;

const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);
const SMALL_PRIMES_NUMBER = SMALL_PRIMES.map(Number);

/**
 * Prime factorization of a positive integer (Number or BigInt).
 * Returns [[prime (BigInt), exponent (Number)], ...] sorted by prime.
 * The result is cached for the last input and must not be modified.
 */
export function factorize(value) {
  const input = toBigInt(value);
  if (input < 1n) throw new RangeError('factorize: expected a positive integer');
  if (input === cachedInput) return cachedResult;

  const result = [];
  let remaining = input;
  // True when trial division stopped because p * p > remaining, which means
  // that what is left is 1 or a prime.
  let exhausted = false;

  if (input <= MAX_SAFE_BIGINT) {
    // Plain Number arithmetic is exact here and much faster than BigInt.
    let n = Number(input);
    for (const p of SMALL_PRIMES_NUMBER) {
      if (p * p > n) {
        exhausted = true;
        break;
      }
      if (n % p !== 0) continue;

      let exponent = 0;
      do {
        n /= p;
        exponent++;
      } while (n % p === 0);
      result.push([BigInt(p), exponent]);
    }
    remaining = BigInt(n);
  } else {
    for (const p of SMALL_PRIMES) {
      if (p * p > remaining) {
        exhausted = true;
        break;
      }
      if (remaining % p !== 0n) continue;

      let exponent = 0;
      do {
        remaining /= p;
        exponent++;
      } while (remaining % p === 0n);
      result.push([p, exponent]);
    }
  }

  if (remaining > 1n) {
    if (exhausted) {
      result.push([remaining, 1]);
    } else {
      // Every prime factor left is larger than SMALL_PRIME_LIMIT, so the
      // sorted rest can simply be appended.
      const rest = new Map();
      splitFactors(remaining, rest, 1);
      result.push(...[...rest.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
    }
  }

  cachedInput = input;
  cachedResult = result;
  return result;
}

export default { description: 'Exact primality testing and factorization for large integers' };
