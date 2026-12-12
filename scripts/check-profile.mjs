// Checks js/profile.js (the "profile" shown by Classify).
// Run: node scripts/check-profile.mjs
//
//  1. 1 <= n <= 200,000: every field against sieves and brute-force loops;
//  2. 325 numbers up to 2^53 - 1 against values computed with SymPy
//     (scripts/lib/profile-reference.json, made by make-profile-reference.py).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { numberProfile, MAX_LISTED_DIVISORS } from "../js/profile.js";
import { isPrimeBigInt } from "../js/algorithms/factorization-core.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const errors = [];
const fail = (message) => {
  if (errors.length < 30) errors.push(message);
};
const same = (label, got, expected) => {
  if (String(got) !== String(expected)) fail(`${label}: got ${got}, expected ${expected}`);
};

/* 1. Small numbers, by brute force */
const LIMIT = 200_000;
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const isPrimeSieve = new Uint8Array(LIMIT + 200).fill(1);
isPrimeSieve[0] = isPrimeSieve[1] = 0;
for (let i = 2; i * i < isPrimeSieve.length; i++) {
  if (isPrimeSieve[i]) for (let j = i * i; j < isPrimeSieve.length; j += i) isPrimeSieve[j] = 0;
}

// phi by the sieve phi[m] = m * prod (1 - 1/p)
const phiSieve = Array.from({ length: LIMIT + 1 }, (_, i) => i);
for (let p = 2; p <= LIMIT; p++) {
  if (phiSieve[p] === p) for (let m = p; m <= LIMIT; m += p) phiSieve[m] -= phiSieve[m] / p;
}

for (let n = 0; n <= LIMIT; n++) {
  const profile = numberProfile(n);
  const label = `n=${n}`;

  let previous = null;
  for (let m = n - 1; m >= 2; m--) if (isPrimeSieve[m]) { previous = m; break; }
  let next = n + 1;
  while (!isPrimeSieve[next]) next++;
  same(`${label} previousPrime`, profile.previousPrime, previous);
  same(`${label} nextPrime`, profile.nextPrime, next);

  let digitSum = 0, reversed = 0, rest = n, count = 0;
  for (; rest > 0; rest = Math.floor(rest / 10)) { digitSum += rest % 10; reversed = reversed * 10 + (rest % 10); count++; }
  let root = digitSum;
  while (root >= 10) { let s = 0; for (let r = root; r > 0; r = Math.floor(r / 10)) s += r % 10; root = s; }
  same(`${label} digits.count`, profile.digits.count, Math.max(count, 1));
  same(`${label} digits.sum`, profile.digits.sum, digitSum);
  same(`${label} digits.root`, profile.digits.root, root);
  same(`${label} digits.reversed`, profile.digits.reversed, reversed);

  let ones = 0;
  for (let m = n; m > 0; m = Math.floor(m / 2)) ones += m % 2;
  same(`${label} ones`, profile.ones, ones);
  same(`${label} binary`, parseInt(profile.binary, 2), n);
  same(`${label} hex`, parseInt(profile.hex, 16), n);

  if (n === 0) {
    same(`${label} kind`, profile.kind, "zero");
    continue;
  }

  // Divisors by trial up to sqrt(n); phi by counting for small n.
  const divisors = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) { divisors.push(d); if (d * d !== n) divisors.push(n / d); }
  divisors.sort((a, b) => a - b);
  const sigma = divisors.reduce((sum, d) => sum + d, 0);

  same(`${label} tau`, profile.tau, divisors.length);
  same(`${label} sigma`, profile.sigma, sigma);
  same(`${label} aliquot`, profile.aliquot, sigma - n);
  same(`${label} phi`, profile.phi, phiSieve[n]);
  if (n <= 2000) {
    let coprime = 0;
    for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) coprime++;
    same(`${label} phi (count)`, profile.phi, coprime);
  }

  const primeFactors = new Set(divisors.filter((d) => d > 1 && isPrimeSieve[d]));
  same(`${label} omega`, profile.omega, primeFactors.size);
  same(`${label} radical`, profile.radical, [...primeFactors].reduce((a, b) => a * b, 1));
  let product = 1n, bigOmega = 0;
  for (const [p, e] of profile.factors) { product *= p ** BigInt(e); bigOmega += e; if (!isPrimeSieve[Number(p)]) fail(`${label}: factor ${p} is not prime`); }
  same(`${label} factors multiply back`, product, n);
  same(`${label} bigOmega`, profile.bigOmega, bigOmega);
  same(`${label} kind`, profile.kind, n === 1 ? "unit" : isPrimeSieve[n] ? "prime" : "composite");

  if (divisors.length > MAX_LISTED_DIVISORS) {
    if (profile.divisors !== null) fail(`${label}: divisors should not be listed`);
  } else {
    same(`${label} divisors`, profile.divisors?.join(","), divisors.join(","));
  }
}

/* 2. Large numbers, against SymPy */
const reference = JSON.parse(fs.readFileSync(path.join(here, "lib", "profile-reference.json"), "utf8"));
let largest = 0n;
for (const row of reference.numbers) {
  const profile = numberProfile(BigInt(row.n));
  const label = `n=${row.n}`;
  if (BigInt(row.n) > largest) largest = BigInt(row.n);

  same(`${label} factors`, profile.factors.map(([p, e]) => `${p}^${e}`), row.factors.map(([p, e]) => `${p}^${e}`));
  same(`${label} tau`, profile.tau, row.tau);
  same(`${label} sigma`, profile.sigma, row.sigma);
  same(`${label} phi`, profile.phi, row.phi);
  same(`${label} previousPrime`, profile.previousPrime, row.previousPrime);
  same(`${label} nextPrime`, profile.nextPrime, row.nextPrime);
  if (row.divisors) same(`${label} divisors`, profile.divisors?.join(","), row.divisors.join(","));
  else if (profile.divisors !== null) fail(`${label}: divisors should not be listed`);
  if (!isPrimeBigInt(profile.nextPrime)) fail(`${label}: nextPrime is not prime`);
}

// The two ends of the range.
for (const bad of [-1, 2 ** 53, 1.5]) {
  try { numberProfile(bad); fail(`numberProfile(${bad}) should throw`); } catch (error) {
    if (!(error instanceof RangeError)) fail(`numberProfile(${bad}): expected a RangeError, got ${error}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`OK profile: n = 0..${LIMIT.toLocaleString("en-US")} by brute force, ${reference.numbers.length} reference numbers up to ${largest} (${reference.generatedWith})`);
