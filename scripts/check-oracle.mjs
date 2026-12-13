/*
 * Checks every property of js/registry.js against an independent definition.
 *
 *   node scripts/check-oracle.mjs
 *
 * check-sets compares the catalogue with the site's own predicates, so it
 * cannot notice a predicate that is wrong. This script does not import any
 * algorithm of the site: each set is rebuilt here from its textbook
 * definition (sieves, divisor sums, generated sequences, digit loops) and
 * must equal, number by number, the members found by the predicate.
 *
 * Range: 0..N for every property (Pillai and Wilson primes, which need a
 * factorial per prime, up to smaller limits), and 0..5000 in bases 2, 3, 7
 * and 16 for the properties that depend on the base.
 */

import { PROPERTY_REGISTRY } from "../js/registry.js";

const N = 100_000;
const PILLAI_LIMIT = 20_000;
const WILSON_LIMIT = 5_000;
const BASE_LIMIT = 5_000;
const BASES = [2, 3, 7, 16];

/* ── sieves ── */

const TOP = 8 * N; // φ(m) ≤ N forces m < 8N for N = 10^5 (Rosser–Schoenfeld bound)
const spf = new Uint32Array(TOP + 1); // smallest prime factor
for (let i = 2; i <= TOP; i++) {
  if (spf[i] === 0) for (let j = i; j <= TOP; j += i) if (spf[j] === 0) spf[j] = i;
}
const isPrime = (n) => n >= 2 && n <= TOP && spf[n] === n;

function factor(n) {
  const f = new Map();
  while (n > 1) { const p = spf[n]; f.set(p, (f.get(p) ?? 0) + 1); n /= p; }
  return f;
}
const omegaBig = (n) => [...factor(n).values()].reduce((a, b) => a + b, 0);

const sigma = new Float64Array(N + 1), tau = new Uint32Array(N + 1);
for (let d = 1; d <= N; d++) for (let m = d; m <= N; m += d) { sigma[m] += d; tau[m]++; }
const sigmaOf = (m) => (m <= N ? sigma[m] : [...factor(m)].reduce((s, [p, e]) => s * (p ** (e + 1) - 1) / (p - 1), 1));

const phi = new Uint32Array(TOP + 1);
for (let i = 0; i <= TOP; i++) phi[i] = i;
for (let p = 2; p <= TOP; p++) if (spf[p] === p) for (let m = p; m <= TOP; m += p) phi[m] -= phi[m] / p;

/* ── helpers ── */

const range = (from = 0) => { const a = []; for (let n = from; n <= N; n++) a.push(n); return a; };
const where = (test, from = 0) => new Set(range(from).filter(test));
const values = (f, from = 0) => { const s = new Set(); for (let k = from; ; k++) { const v = f(k); if (v > N) { if (k > from + 3) break; continue; } s.add(v); } return s; };
function recurrence(start, next) { const a = [...start]; while (Math.max(...a.slice(-start.length)) <= N || a.length < start.length + 4) a.push(next(a)); return new Set(a.filter((v) => v >= 0 && v <= N)); }
const digits = (n, b = 10) => { const d = []; do { d.unshift(n % b); n = Math.floor(n / b); } while (n > 0); return d; };
const fromDigits = (d, b) => d.reduce((v, x) => v * b + x, 0);
const powmod = (a, e, m) => { let r = 1n, x = BigInt(a) % BigInt(m), M = BigInt(m), k = BigInt(e); while (k > 0n) { if (k & 1n) r = r * x % M; x = x * x % M; k >>= 1n; } return r; };
const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const isPerfectPower = (n) => { if (n === 1) return true; let g = 0; for (const e of factor(n).values()) { const gcd = (a, b) => (b ? gcd(b, a % b) : a); g = gcd(g, e); } return g >= 2; };
const powerful = (n) => n >= 1 && [...factor(n).values()].every((e) => e >= 2);

/* ── the definitions ── */

const O = {};
O.isPrime = where(isPrime);
O.isTwinPrime = where((n) => isPrime(n) && isPrime(n + 2));
O.isPrimeTriplet = new Set([3, 5, 7]);
for (let p = 2; p <= N; p++) for (const shape of [[0, 2, 6], [0, 4, 6]]) if (shape.every((d) => isPrime(p + d))) for (const d of shape) if (p + d <= N) O.isPrimeTriplet.add(p + d);
O.isChenPrime = where((n) => isPrime(n) && omegaBig(n + 2) <= 2);
O.isSophieGermainPrime = where((n) => isPrime(n) && isPrime(2 * n + 1));
O.isSafePrime = where((n) => isPrime(n) && n % 2 === 1 && isPrime((n - 1) / 2));
O.isCousinPrime = where((n) => isPrime(n) && isPrime(n + 4));
O.isSexyPrime = where((n) => isPrime(n) && isPrime(n + 6));
O.isFactorialPrime = new Set(); for (let k = 0; fact(k) - 1 <= N; k++) for (const v of [fact(k) - 1, fact(k) + 1]) if (v <= N && isPrime(v)) O.isFactorialPrime.add(v);
O.isPillaiPrime = where((p) => { if (p > PILLAI_LIMIT || !isPrime(p)) return false; let f = 1; for (let k = 1; k < p; k++) { f = (f * k) % p; if (f === p - 1 && p % k !== 1 % k) return true; } return false; });
O.isWilsonPrime = where((p) => { if (p > WILSON_LIMIT || !isPrime(p)) return false; const m = BigInt(p * p); let f = 1n; for (let k = 2n; k < BigInt(p); k++) f = f * k % m; return (f + 1n) % m === 0n; });
O.isWagstaffPrime = new Set(); for (let q = 3; 2 ** q / 3 <= N; q++) { const v = (2 ** q + 1) / 3; if (isPrime(q) && isPrime(v)) O.isWagstaffPrime.add(v); }
O.isWieferichPrime = where((p) => p > 2 && isPrime(p) && powmod(2, p - 1, p * p) === 1n);
O.isPrimeQuadruplet = new Set(); for (let p = 2; p <= N; p++) if ([0, 2, 6, 8].every((d) => isPrime(p + d))) for (const d of [0, 2, 6, 8]) if (p + d <= N) O.isPrimeQuadruplet.add(p + d);
O.isIsolatedPrime = where((p) => isPrime(p) && !isPrime(p - 2) && !isPrime(p + 2));
O.isEmirp = where((p) => { const r = fromDigits(digits(p).reverse(), 10); return isPrime(p) && r !== p && (r <= TOP ? isPrime(r) : false); });
O.isFermatPseudoprime = where((n) => n > 1 && n % 2 === 1 && !isPrime(n) && powmod(2, n - 1, n) === 1n);
O.isCarmichael = where((n) => { if (n < 3 || isPrime(n) || n % 2 === 0) return false; const f = factor(n); return [...f.values()].every((e) => e === 1) && [...f.keys()].every((p) => (n - 1) % (p - 1) === 0); });
O.isSemiPrime = where((n) => n > 1 && omegaBig(n) === 2);
O.isSphenic = where((n) => { const f = factor(n); return f.size === 3 && [...f.values()].every((e) => e === 1); }, 2);
O.isPowerfulSequence = where(powerful, 1);
O.isComposite = where((n) => n > 1 && !isPrime(n));
O.isSquarefree = where((n) => [...factor(n).values()].every((e) => e === 1), 1);
O.isPrimePower = where((n) => n > 1 && factor(n).size === 1);
O.isPerfectPower = where(isPerfectPower, 1);
O.isAchilles = where((n) => n > 1 && powerful(n) && !isPerfectPower(n));
O.isFiveSmooth = where((n) => [...factor(n).keys()].every((p) => p <= 5), 1);

const FIGURATE = {
  isTriangular: (k) => k * (k + 1) / 2, isSquare: (k) => k * k, isPentagonal: (k) => k * (3 * k - 1) / 2,
  isHexagonal: (k) => k * (2 * k - 1), isHeptagonal: (k) => k * (5 * k - 3) / 2, isOctagonal: (k) => k * (3 * k - 2),
  isCube: (k) => k ** 3, isTetrahedralNumber: (k) => k * (k + 1) * (k + 2) / 6, isSquarePyramidal: (k) => k * (k + 1) * (2 * k + 1) / 6,
  isCenteredSquare: (k) => 2 * k * (k - 1) + 1, isCenteredTriangular: (k) => 3 * k * (k - 1) / 2 + 1,
  isCenteredPentagonal: (k) => 5 * k * (k - 1) / 2 + 1, isCenteredHexagonal: (k) => 3 * k * (k - 1) + 1,
  isPronic: (k) => k * (k + 1), isCenteredOctagonal: (k) => (2 * k - 1) ** 2, isCenteredNonagonal: (k) => 9 * k * (k - 1) / 2 + 1,
  isStar: (k) => 6 * k * (k - 1) + 1, isOctahedral: (k) => k * (2 * k * k + 1) / 3, isDodecahedral: (k) => k * (3 * k - 1) * (3 * k - 2) / 2,
  isIcosahedral: (k) => k * (5 * k * k - 5 * k + 2) / 2, isCenteredCube: (k) => (k - 1) ** 3 + k ** 3,
  isPentatope: (k) => k * (k + 1) * (k + 2) * (k + 3) / 24,
};
for (const [key, f] of Object.entries(FIGURATE)) O[key] = values(f, 1); // k ≥ 1: the positive members

O.isFibonacci = recurrence([0, 1], (a) => a.at(-1) + a.at(-2));
O.isLucas = recurrence([2, 1], (a) => a.at(-1) + a.at(-2));
O.isPell = recurrence([0, 1], (a) => 2 * a.at(-1) + a.at(-2));
O.isJacobsthal = recurrence([0, 1], (a) => a.at(-1) + 2 * a.at(-2));
O.isTribonacci = recurrence([0, 0, 1], (a) => a.at(-1) + a.at(-2) + a.at(-3));
O.isCatalan = values((n) => binom(2 * n, n) / (n + 1));
O.isBell = (() => { const s = new Set(); let row = [1]; s.add(1); while (row.at(-1) <= N) { const next = [row.at(-1)]; for (const x of row) next.push(next.at(-1) + x); row = next; if (row[0] <= N) s.add(row[0]); } return s; })();
O.isMotzkin = values((n) => { let s = 0; for (let k = 0; 2 * k <= n; k++) s += binom(n, 2 * k) * binom(2 * k, k) / (k + 1); return Math.round(s); });
O.isSchroeder = values((n) => { let s = 0; for (let k = 0; k <= n; k++) s += binom(n + k, n - k) * binom(2 * k, k) / (k + 1); return Math.round(s); });
O.isDelannoy = values((n) => { let s = 0; for (let k = 0; k <= n; k++) s += binom(n, k) * binom(n + k, k); return s; });
O.isFubini = values((n) => { const a = [1]; for (let m = 1; m <= n; m++) { let s = 0; for (let k = 1; k <= m; k++) s += binom(m, k) * a[m - k]; a.push(s); } return a[n]; });
O.isPadovan = recurrence([1, 1, 1], (a) => a.at(-2) + a.at(-3));
O.isPerrin = recurrence([3, 0, 2], (a) => a.at(-2) + a.at(-3));
O.isFactorial = values(fact);
O.isDoubleFactorial = values((n) => { let r = 1; for (let i = n; i > 1; i -= 2) r *= i; return r; });
O.isDerangement = values((n) => { let d0 = 1, d1 = 0; if (n === 0) return 1; for (let m = 2; m <= n; m++) [d0, d1] = [d1, (m - 1) * (d0 + d1)]; return d1; });
O.isPowerOfTwoSequence = values((k) => 2 ** k);
O.isPowerOfThree = values((k) => 3 ** k);
O.isMersenneNumber = values((k) => 2 ** k - 1, 1);
O.isFermatNumber = values((k) => 2 ** (2 ** k) + 1);
O.isLeonardo = recurrence([1, 1], (a) => a.at(-1) + a.at(-2) + 1);
O.isCentralBinomial = values((k) => binom(2 * k, k));
O.isNarayana = recurrence([1, 1, 1], (a) => a.at(-1) + a.at(-3));
O.isPartition = (() => { const p = new Array(200).fill(0); p[0] = 1; for (let part = 1; part < 200; part++) for (let n = part; n < 200; n++) p[n] += p[n - part]; return new Set(p.filter((v) => v <= N)); })();
O.isInvolution = recurrence([1, 1], (a) => a.at(-1) + (a.length - 1) * a.at(-2));
O.isEulerZigzag = (() => { const E = [1, 1]; for (let k = 1; k < 25; k++) { let s = 0; for (let j = 0; j <= k; j++) s += binom(k, j) * E[j] * E[k - j]; E.push(s / 2); } return new Set(E.filter((v) => v <= N)); })();
O.isPrimorial = (() => { const s = new Set([1]); let v = 1; for (let p = 2; v * p <= N; p++) if (isPrime(p)) { v *= p; s.add(v); } return s; })();
O.isCullen = values((k) => k * 2 ** k + 1);
O.isWoodall = values((k) => k * 2 ** k - 1, 1);
O.isThabit = values((k) => 3 * 2 ** k - 1);

O.isEvil = where((n) => n.toString(2).split("1").length % 2 === 1);
O.isOdious = where((n) => n.toString(2).split("1").length % 2 === 0);
O.isBinaryPalindrome = where((n) => { const s = n.toString(2); return s === [...s].reverse().join(""); });
O.isFibbinary = where((n) => (n & (n >> 1)) === 0);

O.isPerfect = where((n) => sigma[n] === 2 * n, 1);
O.isAbundant = where((n) => sigma[n] > 2 * n, 1);
O.isDeficient = where((n) => sigma[n] < 2 * n, 1);
O.isAmicable = where((n) => { const m = sigma[n] - n; return m !== n && m >= 1 && sigmaOf(m) - m === n; }, 1);
O.isBetrothed = where((n) => { const m = sigma[n] - n - 1; return m > 1 && m !== n && sigmaOf(m) - m - 1 === n; }, 2);
O.isMultiperfect = where((n) => sigma[n] % n === 0 && sigma[n] / n >= 3, 1);
O.isPrimitiveAbundant = where((n) => { if (sigma[n] <= 2 * n) return false; for (let d = 1; d < n; d++) if (n % d === 0 && sigma[d] >= 2 * d) return false; return true; }, 1);
O.isHighlyComposite = (() => { const s = new Set(); let best = 0; for (let n = 1; n <= N; n++) if (tau[n] > best) { best = tau[n]; s.add(n); } return s; })();
O.isSuperabundant = (() => { const s = new Set(); let bn = 1, bd = 0; for (let n = 1; n <= N; n++) if (sigma[n] * bd > bn * n || bd === 0) { bn = sigma[n]; bd = n; s.add(n); } return s; })();
O.isPractical = where((n) => { // Srinivasan's definition, by subset sums of the divisors
  const reach = new Uint8Array(n + 1); reach[0] = 1; let top = 0;
  for (let d = 1; d <= n; d++) if (n % d === 0) { for (let s = Math.min(top, n - d); s >= 0; s--) if (reach[s]) reach[s + d] = 1; top = Math.min(n, top + d); }
  for (let m = 1; m <= n; m++) if (!reach[m]) return false; return true;
}, 1);
O.isTotient = new Set(); for (let m = 1; m <= TOP; m++) if (phi[m] <= N) O.isTotient.add(phi[m]);
O.isNontotient = where((n) => !O.isTotient.has(n), 1);
O.isEven = where((n) => n % 2 === 0, 1);
O.isOdd = where((n) => n % 2 === 1);
O.isOneModFour = where((n) => n % 4 === 1);
O.isThreeModFour = where((n) => n % 4 === 3);
const squaresUpToN = []; for (let a = 0; a * a <= N; a++) squaresUpToN.push(a * a);
const isSquareInt = (n) => Number.isInteger(Math.sqrt(n));
O.isSumOfTwoSquares = where((n) => squaresUpToN.some((s) => s <= n && isSquareInt(n - s)), 1);
O.isSumOfThreeSquares = where((n) => squaresUpToN.some((s) => s <= n && O.isSumOfTwoSquares.has(n - s)) || isSquareInt(n), 1);
O.isThreeSquaresException = where((n) => !O.isSumOfThreeSquares.has(n), 1);

/* base-dependent: defined for any base b, checked in base 10 on 0..N and other bases on 0..BASE_LIMIT */
const BASED = {
  isEmirp: null,
  isHappy: (n, b) => { if (n < 1) return false; const seen = new Set(); while (!seen.has(n)) { seen.add(n); n = digits(n, b).reduce((s, x) => s + x * x, 0); } return seen.has(1); },
  isNarcissistic: (n, b) => { const d = digits(n, b); return n === d.reduce((s, x) => s + x ** d.length, 0); },
  isKaprekar: (n, b) => { if (n < 1) return false; if (n === 1) return true; const s = n * n; for (let p = b; p <= s; p *= b) { const a = Math.floor(s / p), c = s % p; if (c > 0 && a + c === n) return true; } return false; },
  isKaprekarConstant: (n, b) => { if (n < 1) return false; const d = digits(n, b); if (new Set(d).size === 1) return false; const asc = [...d].sort((x, y) => x - y); return fromDigits([...asc].reverse(), b) - fromDigits(asc, b) === n; },
  isAutomorphic: (n, b) => (n * n) % b ** digits(n, b).length === n,
  isRepunit: (n, b) => n >= 1 && digits(n, b).every((x) => x === 1),
  isPalindrome: (n, b) => { const d = digits(n, b); return d.join(",") === [...d].reverse().join(","); },
  isDisarium: (n, b) => n === digits(n, b).reduce((s, x, i) => s + x ** (i + 1), 0),
  isDudeney: (n, b) => { if (n < 1) return false; const r = Math.round(Math.cbrt(n)); return r ** 3 === n && digits(n, b).reduce((s, x) => s + x, 0) === r; },
  isFactorion: (n, b) => n >= 1 && n === digits(n, b).reduce((s, x) => s + fact(x), 0),
  isHarshad: (n, b) => n >= 1 && n % digits(n, b).reduce((s, x) => s + x, 0) === 0,
};
for (const [key, test] of Object.entries(BASED)) if (test) O[key] = where((n) => test(n, 10));

/* ── compare ── */

const problems = [];
const LIMITS = { isPillaiPrime: PILLAI_LIMIT, isWilsonPrime: WILSON_LIMIT };

function compare(label, expected, predicate, limit) {
  const site = [], oracle = [];
  for (let n = 0; n <= limit; n++) {
    const a = Boolean(predicate(n)), b = expected(n);
    if (a && !b) site.push(n); else if (b && !a) oracle.push(n);
  }
  if (site.length || oracle.length) {
    problems.push(`${label}: only the site has ${site.slice(0, 8).join(", ") || "—"}${site.length > 8 ? ", …" : ""}; ` +
      `only the definition has ${oracle.slice(0, 8).join(", ") || "—"}${oracle.length > 8 ? ", …" : ""}`);
  }
}

for (const property of PROPERTY_REGISTRY) {
  const set = O[property.key];
  if (!set) { problems.push(`${property.key}: no independent definition in check-oracle.mjs`); continue; }
  compare(property.key, (n) => set.has(n), property.predicate, LIMITS[property.key] ?? N);

  if (property.baseDependent && BASED[property.key]) {
    for (const b of BASES) {
      compare(`${property.key} (base ${b})`, (n) => BASED[property.key](n, b), (n) => property.predicate(n, b), BASE_LIMIT);
    }
  }
}

if (problems.length) {
  console.error(`check-oracle: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`OK oracle: ${PROPERTY_REGISTRY.length} properties equal their independent definitions on 0..${N.toLocaleString("en")} (bases ${BASES.join(", ")} up to ${BASE_LIMIT.toLocaleString("en")})`);
