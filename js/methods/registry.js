/*
 * Numtax — how each property is decided.
 *
 * BLOCKS are the pieces of code that many properties share (the primality
 * test, the factorization, …). A block names the functions it is made of;
 * the Methods page shows their code and every property that relies on them.
 *
 * ALGORITHMS has one entry per property key of js/registry.js:
 *   how     how the predicate decides, in a few sentences, from the code
 *   time    cost of one call for an input n (n < 2^53)
 *   space   memory of one call
 *   limit   (optional) where the test stops being exact or refuses to answer
 *
 * The code itself is not copied here: `npm run build` extracts it from
 * js/algorithms/ into js/generated/algorithm-code.json, and
 * scripts/check-methods.mjs checks that both files cover every property.
 * Text uses `backticks` for code; everything else is plain text.
 */

export const BLOCKS = [
  {
    id: "primality",
    title: "Primality test",
    functions: ["primes.js#isPrime", "factorization-core.js#isPrimeBigInt"],
    time: "O(√n) below 2³², O(log n) multiplications above",
    space: "O(1)",
    summary:
      "Every prime property starts here. Small inputs are decided by trial division, large ones by a deterministic Miller–Rabin test.",
    text: [
      "`isPrime` rejects 0, 1 and the multiples of 2 and 3. Below 2³² it divides by the numbers 6k − 1 and 6k + 1 up to √n: every prime above 3 has that form, so no possible divisor is skipped. That is at most 10,922 rounds.",
      "From 2³² on it calls `isPrimeBigInt`, a Miller–Rabin test with the first twelve primes 2, 3, 5, …, 37 as bases. Write n − 1 = 2ˢ·d with d odd; a base a proves n composite when aᵈ mod n is neither 1 nor n − 1 and none of the next s − 1 squarings gives n − 1.",
    ],
    correctness:
      "A prime always passes Miller–Rabin, because the only square roots of 1 modulo a prime are ±1. For composites, the first twelve primes are a proven set of witnesses for every n below 3.18 × 10²³ (Sorenson and Webster, 2017), far above 2⁵³: the test is deterministic, not probabilistic.",
  },
  {
    id: "roots",
    title: "Exact integer roots",
    functions: ["figurates.js#exactDiscriminantRoot", "figurates.js#isPerfectSquare", "figurates.js#isqrt"],
    time: "O(1) arithmetic operations",
    space: "O(1)",
    summary:
      "Figurate tests solve a quadratic for the index k. That needs an exact integer square root, never a floating-point guess.",
    text: [
      "A polygonal number P(k) = ((s − 2)k² − (s − 4)k)/2 equals n exactly when the discriminant 8(s − 2)n + (s − 4)² is a perfect square r² and k = (r + s − 4)/(2(s − 2)) is a positive integer. `exactDiscriminantRoot` computes a·n + c and returns its square root if it is a perfect square.",
      "`Math.sqrt` only gives a first estimate; `isqrt` corrects it with exact integer comparisons, and when a·n + c leaves the safe range the same is done with BigInt (`isqrtBigInt`).",
    ],
    correctness:
      "The estimate is moved down while root² > m and up while (root + 1)² ≤ m, with exact arithmetic, so the result is ⌊√m⌋ whatever the rounding of `Math.sqrt`.",
  },
  {
    id: "factorization",
    title: "Prime factorization",
    functions: ["factorization-core.js#factorize"],
    time: "O(n^¼) expected",
    space: "O(log n)",
    summary:
      "About thirty properties are one-line tests on the exponents of n = p₁^e₁ ⋯ p_k^e_k. They all start with `factorize`.",
    text: [
      "`factorize` divides by the 168 primes below 1000, stopping as soon as p² exceeds what is left, because the remainder is then 1 or prime.",
      "A remainder above 1000² is split recursively: a prime (Miller–Rabin) is recorded; a perfect square is replaced by its root with doubled multiplicity; anything else goes to Pollard–Brent rho (`pollardRho`), which iterates y ↦ y² + c mod n and takes one gcd per batch of 128 steps until it finds a proper divisor.",
      "The last result is cached, because Classify asks for the factorization of the same n many times in a row.",
    ],
    correctness:
      "Every factor that rho returns is a gcd, so it divides the number; the recursion only stops at values certified prime. The running time of rho (about √p steps for the smallest prime factor p) is a heuristic; the answer never depends on it.",
  },
  {
    id: "divisor-sum",
    title: "Sum of divisors",
    functions: ["divisors.js#sigma", "divisors.js#sumProperDivisors"],
    time: "one factorization",
    space: "O(log n)",
    summary:
      "Perfect, abundant, amicable and the other divisor properties compare σ(n), the sum of the divisors of n. The divisors are never listed.",
    text: [
      "σ is multiplicative and σ(pᵉ) = 1 + p + ⋯ + pᵉ = (pᵉ⁺¹ − 1)/(p − 1), so `sigma` multiplies these factors over the factorization. The sum of the proper divisors is s(n) = σ(n) − n.",
      "The computation is done with BigInt: σ(n) can exceed 2⁵³ even when n does not.",
    ],
    correctness: "The product formula is exact, and BigInt never rounds.",
  },
  {
    id: "records",
    title: "Record table",
    functions: ["divisors.js#canonicalRow"],
    time: "one factorization + O(1) lookup",
    space: "O(T), T = 17,307 rows, built once",
    summary:
      "Highly composite and superabundant numbers are records: no smaller number has as many divisors, or as large a ratio σ(n)/n. A record can only be a “canonical” number, which makes a complete table possible.",
    text: [
      "Moving a larger exponent to a smaller prime gives a smaller number with the same number of divisors and a larger σ(n)/n, so every record has the form 2^a₁ 3^a₂ ⋯ p_k^a_k with a₁ ≥ a₂ ≥ ⋯ ≥ a_k ≥ 1.",
      "`buildCanonicalTable` generates the 17,307 such numbers below 2⁵³ once, sorts them, and stores with each one the best d(m) and σ(m)/m among the smaller ones. `canonicalRow` checks the shape of the factorization of n and looks it up.",
    ],
    correctness:
      "Any m < n can be replaced by a canonical m′ ≤ m with d(m′) = d(m) and σ(m′)/m′ ≥ σ(m)/m, so comparing with the canonical numbers alone decides the record.",
  },
  {
    id: "digits",
    title: "Digits in base b",
    functions: ["digits.js#digitValues", "digits.js#validBase"],
    time: "O(log n)",
    space: "O(log n)",
    summary:
      "Properties of the written form of n depend on the base b (2 to 36, default 10). They all work on the exact list of digits.",
    text: [
      "`digitValues` writes n with `BigInt(n).toString(b)` and reads each character back with `parseInt`. A number below 2⁵³ has at most 16 decimal digits and at most 53 binary ones.",
      "Sums of powers and factorials of digits are computed with BigInt where they could exceed 2⁵³.",
    ],
    correctness: "`toString` on a BigInt is exact in every base, so the digits are exactly those of n.",
  },
  {
    id: "generation",
    title: "Generated sequences and tables",
    functions: [
      "sequences.js#isInIncreasingSequence",
      "sequences.js#lazyTermSet",
      "figurates.js#polynomialValuePredicate",
    ],
    time: "O(log n) terms, or O(1) after a table",
    space: "O(1), or the size of the table",
    summary:
      "A sequence that grows exponentially has only a few dozen terms below 2⁵³. Membership is decided by generating them.",
    text: [
      "`isInIncreasingSequence` runs a recurrence from its first terms until a term equals n (member) or exceeds it (not a member). For exponential growth that is O(log n) terms.",
      "`lazyTermSet` and `polynomialValuePredicate` generate every value below 2⁵³ once, with BigInt, on the first call, and answer later calls with a set lookup.",
    ],
    correctness:
      "The sequences are increasing (after their first terms), so once a term exceeds n no later term can equal it. Terms that could pass 2⁵³ are computed with BigInt.",
  },
];

/* ── helpers for the many similar entries ── */

const PRIME_COST = "one primality test: O(√n) below 2³², O(log n) above";
const tests = (k) => `${k} primality tests: O(√n) below 2³², O(log n) above`;
const FACT = "one factorization, O(n^¼) expected";
const LOG = "O(log n)";

const exponents = (rule) => ({
  how: `Factorizes n and checks the exponents: ${rule}`,
  time: FACT,
  space: "O(log n)",
});

const polygonal = (discriminant, condition) => ({
  how: `n is the k-th number of the family for an integer k ≥ 1 exactly when ${discriminant} is a perfect square r² and ${condition}. The square root is computed exactly.`,
  time: "O(1)",
  space: "O(1)",
});

const centered = (c) => ({
  how: `A centered number is 1 + ${c}·k(k − 1)/2. So 8(n − 1) must be divisible by ${c} and 1 + 8(n − 1)/${c} must be the square of an odd integer 2k − 1, computed exactly.`,
  time: "O(1)",
  space: "O(1)",
});

const table = (what, size) => ({
  how: `Every ${what} below 2⁵³ is generated once, with BigInt, the first time the test runs (${size} values); then n is looked up in that set.`,
  time: "O(1) after the table",
  space: `O(${size})`,
});

const recurrence = (rule, arithmetic = "Number arithmetic, exact below 2⁵³") => ({
  how: `Generates the terms of ${rule} from the first ones until a term equals n or exceeds it (${arithmetic}).`,
  time: "O(log n) terms",
  space: "O(1)",
});

const digitTest = (how, time = LOG) => ({ how, time, space: LOG });

export const ALGORITHMS = {
  /* primes */
  isPrime: {
    how: "Rejects 0, 1 and the multiples of 2 and 3. Below 2³² it divides by 6k ± 1 up to √n; from 2³² on it runs the deterministic Miller–Rabin test.",
    time: "O(√n) below 2³², O(log n) multiplications above",
    space: "O(1)",
  },
  isTwinPrime: { how: "n and n + 2 must both be prime. When n + 2 leaves the safe range it is tested with BigInt.", time: tests(2), space: "O(1)" },
  isCousinPrime: { how: "n and n + 4 must both be prime.", time: tests(2), space: "O(1)" },
  isSexyPrime: { how: "n and n + 6 must both be prime.", time: tests(2), space: "O(1)" },
  isPrimeTriplet: {
    how: "n must be prime. 3, 5 and 7 are accepted directly; otherwise each possible first member p = n, n − 2, n − 4, n − 6 is tried against the two shapes (p, p + 2, p + 6) and (p, p + 4, p + 6).",
    time: "a bounded number of primality tests (at most 24)",
    space: "O(1)",
  },
  isPrimeQuadruplet: {
    how: "n must be prime and one of n, n − 2, n − 6, n − 8 must start a quadruplet (p, p + 2, p + 6, p + 8) of primes.",
    time: "at most 17 primality tests",
    space: "O(1)",
  },
  isChenPrime: {
    how: "n must be prime, and n + 2 either prime or a product of exactly two primes; the second case factorizes n + 2.",
    time: `${tests(2)}, plus one factorization`,
    space: "O(log n)",
  },
  isSophieGermainPrime: { how: "n and 2n + 1 must both be prime (2n + 1 with BigInt when it leaves the safe range).", time: tests(2), space: "O(1)" },
  isSafePrime: { how: "n ≥ 5 and both n and (n − 1)/2 must be prime.", time: tests(2), space: "O(1)" },
  isIsolatedPrime: { how: "n must be prime and neither n − 2 nor n + 2 prime.", time: tests(3), space: "O(1)" },
  isFactorialPrime: {
    how: "n must be prime; then it is compared with k! − 1 and k! + 1 for k = 1, 2, … until k! exceeds n + 1 (at most 19 factorials below 2⁵³).",
    time: `${PRIME_COST}, plus O(log n / log log n) products`,
    space: "O(1)",
  },
  isPillaiPrime: {
    how: "n must be prime; then k! mod n is computed for k = 1, 2, …, n − 1, stopping at the first k with k! ≡ −1 (mod n) and n ≢ 1 (mod k).",
    time: "O(n)",
    space: "O(1)",
    limit: "Refused above 10,000,000 (the table shows “Not checked”): the test needs n steps.",
  },
  isWilsonPrime: {
    how: "n must be prime; then (n − 1)! is computed modulo n² step by step with BigInt and compared with −1.",
    time: "O(n) multiplications",
    space: "O(1)",
    limit: "Refused above 10,000,000 (the table shows “Not checked”).",
  },
  isWagstaffPrime: {
    how: "n must be prime and 3n − 1 a power of two 2^q with q prime, so that n = (2^q + 1)/3. The exponent q is at most 55 and is tested by trial division.",
    time: PRIME_COST,
    space: "O(1)",
  },
  isWieferichPrime: {
    how: "n must be an odd prime with 2^(n−1) ≡ 1 (mod n²): one modular exponentiation with BigInt.",
    time: `${PRIME_COST}, plus O(log n) multiplications`,
    space: "O(1)",
  },
  isEmirp: {
    how: "n must be prime; its digits in base b are reversed, and the reversal must differ from n and be prime (Miller–Rabin, since it may exceed 2⁵³).",
    time: tests(2),
    space: LOG,
  },
  isFermatPseudoprime: {
    how: "n must be odd, at least 9 and not prime, and 2^(n−1) ≡ 1 (mod n): one modular exponentiation.",
    time: `${PRIME_COST}, plus O(log n) multiplications`,
    space: "O(1)",
  },
  isCarmichael: {
    how: "Korselt's criterion on the factorization: n odd, at least two prime factors, every exponent 1, and p − 1 dividing n − 1 for every prime p | n.",
    time: FACT,
    space: "O(log n)",
  },

  /* factorization */
  isSemiPrime: exponents("they add up to 2 (n = pq or n = p²)."),
  isSphenic: exponents("three primes, each with exponent 1."),
  isPowerfulSequence: exponents("every exponent is at least 2."),
  isComposite: exponents("n ≥ 4 and there is more than one prime, or an exponent above 1."),
  isSquarefree: exponents("every exponent is 1."),
  isPrimePower: exponents("there is exactly one prime."),
  isPerfectPower: exponents("their greatest common divisor is at least 2, so n = (∏ p^(e/g))^g. The number 1 is accepted by convention."),
  isAchilles: exponents("every exponent is at least 2 (powerful) and their greatest common divisor is 1 (not a perfect power)."),
  isFiveSmooth: {
    how: "Divides n by 2, 3 and 5 as long as possible and checks that 1 remains. No factorization is needed.",
    time: "O(log n) divisions",
    space: "O(1)",
  },

  /* figurates */
  isTriangular: polygonal("8n + 1", "then k = (r − 1)/2"),
  isSquare: { how: "n must be a perfect square; the integer square root is computed exactly.", time: "O(1)", space: "O(1)" },
  isPentagonal: polygonal("24n + 1", "r + 1 is divisible by 6"),
  isHexagonal: polygonal("8n + 1", "r + 1 is divisible by 4"),
  isHeptagonal: polygonal("40n + 9", "r + 3 is divisible by 10"),
  isOctagonal: polygonal("3n + 1", "r + 1 is divisible by 3"),
  isPronic: polygonal("4n + 1", "r is odd and at least 3, so that n = k(k + 1) with k = (r − 1)/2 ≥ 1"),
  isCube: { how: "Rounds the cube root of n and checks the three nearest integers k with k³ = n exactly in BigInt.", time: "O(1)", space: "O(1)" },
  isTetrahedralNumber: {
    how: "Estimates k ≈ ∛(6n) and checks k(k + 1)(k + 2)/6 = n exactly for the five nearest values of k.",
    time: "O(1)",
    space: "O(1)",
  },
  isSquarePyramidal: {
    how: "Adds 1², 2², 3², … until the sum reaches n (member) or passes it.",
    time: "O(n^⅓): about 300,000 additions at most",
    space: "O(1)",
  },
  isCenteredTriangular: centered(3),
  isCenteredSquare: centered(4),
  isCenteredPentagonal: centered(5),
  isCenteredHexagonal: centered(6),
  isCenteredOctagonal: centered(8),
  isCenteredNonagonal: centered(9),
  isStar: centered(12),
  isOctahedral: table("octahedral number k(2k² + 1)/3", "238,173"),
  isDodecahedral: table("dodecahedral number k(3k − 1)(3k − 2)/2", "126,026"),
  isIcosahedral: table("icosahedral number k(5k² − 5k + 2)/2", "153,303"),
  isCenteredCube: table("centered cube number (k − 1)³ + k³", "165,140"),
  isPentatope: table("pentatope number k(k + 1)(k + 2)(k + 3)/24", "21,561"),

  /* sequences */
  isFibonacci: recurrence("F(k) = F(k − 1) + F(k − 2), from 0, 1"),
  isLucas: recurrence("L(k) = L(k − 1) + L(k − 2), from 2, 1"),
  isPell: recurrence("P(k) = 2P(k − 1) + P(k − 2), from 0, 1"),
  isJacobsthal: recurrence("J(k) = J(k − 1) + 2J(k − 2), from 0, 1"),
  isTribonacci: recurrence("T(k) = T(k − 1) + T(k − 2) + T(k − 3), from 0, 0, 1"),
  isPadovan: recurrence("P(k) = P(k − 2) + P(k − 3), from 1, 1, 1"),
  isPerrin: recurrence("R(k) = R(k − 2) + R(k − 3), from 3, 0, 2", "BigInt arithmetic"),
  isCatalan: recurrence("C(k + 1) = C(k)·2(2k + 1)/(k + 2)", "BigInt arithmetic; the division is always exact"),
  isMotzkin: recurrence("M(k) = ((2k + 1)M(k − 1) + 3(k − 1)M(k − 2))/(k + 2)", "BigInt arithmetic; the division is always exact"),
  isSchroeder: recurrence("S(k) = ((6k − 3)S(k − 1) − (k − 2)S(k − 2))/(k + 1)", "BigInt arithmetic; the division is always exact"),
  isDelannoy: recurrence("D(k) = (3(2k − 1)D(k − 1) − (k − 1)D(k − 2))/k", "BigInt arithmetic; the division is always exact"),
  isBell: {
    how: "Builds the Bell triangle row by row (each row starts with the last entry of the previous one, and each entry adds the one above it); the first entries of the rows are the Bell numbers. It stops when one equals or exceeds n.",
    time: "O(m²) additions, m ≤ 23 the index of the first Bell number ≥ n",
    space: "O(m)",
  },
  isFubini: {
    how: "Computes F(k) = Σ C(k, j)·F(k − j) for j = 1, …, k with BigInt, until a value equals or exceeds n.",
    time: "O(m³) operations, m ≤ 17 the index reached",
    space: "O(m)",
  },
  isFactorial: recurrence("k! = (k − 1)!·k", "BigInt arithmetic"),
  isDoubleFactorial: {
    how: "Generates the odd double factorials 1·3·5⋯ and the even ones 2·4·6⋯ separately until each reaches or passes n.",
    time: "O(log n / log log n) products",
    space: "O(1)",
  },
  isDerangement: recurrence("!k = (k − 1)(!(k − 1) + !(k − 2)), from 1, 0", "BigInt arithmetic"),
  isPowerOfTwoSequence: { how: "n ≥ 1 is a power of two exactly when n AND (n − 1) = 0.", time: "O(1)", space: "O(1)" },
  isPowerOfThree: { how: "Divides n by 3 as long as possible and checks that 1 remains.", time: "O(log n) divisions", space: "O(1)" },
  isMersenneNumber: { how: "n is 2^k − 1 exactly when n + 1 is a power of two: (n + 1) AND n = 0.", time: "O(1)", space: "O(1)" },
  isFermatNumber: {
    how: "Compares n with 2^(2^k) + 1 for k = 0, 1, 2, …, squaring the power each time; at most six values are below 2⁵³.",
    time: "O(1)",
    space: "O(1)",
  },
  isLeonardo: {
    how: "Keeps a list of Leonardo numbers L(k) = L(k − 1) + L(k − 2) + 1, extends it until it reaches n, and checks whether n is in it.",
    time: "O(log n)",
    space: "O(log n), shared between calls",
  },
  isCentralBinomial: {
    how: "Keeps a list of the values C(2k, k), extended with C(2k + 2, k + 1) = C(2k, k)·2(2k + 1)/(k + 1) until it reaches n.",
    time: "O(log n)",
    space: "O(log n), shared between calls",
  },
  isNarayana: table("term of N(k) = N(k − 1) + N(k − 3)", "99"),
  isInvolution: table("involution number I(k) = I(k − 1) + (k − 1)I(k − 2)", "29"),
  isEulerZigzag: table("Euler zigzag number 2E(k + 1) = Σ C(k, j)E(j)E(k − j)", "23"),
  isPartition: table("partition number p(k), by Euler's pentagonal number recurrence p(k) = Σ ±p(k − j(3j ∓ 1)/2)", "301"),
  isPrimorial: table("primorial (the products 2, 2·3, 2·3·5, …, with 1)", "15"),
  isCullen: table("Cullen number k·2^k + 1", "48"),
  isWoodall: table("Woodall number k·2^k − 1", "47"),
  isThabit: table("Thabit number 3·2^k − 1", "52"),

  /* digits */
  isHappy: digitTest(
    "Replaces n by the sum of the squares of its base-b digits, remembering every value, until it reaches 1 (happy) or repeats a value (not happy). In base 10 the first step already brings any n < 2⁵³ below 1,300.",
    "O(log n) per step",
  ),
  isNarcissistic: digitTest("With k digits in base b, compares n with the sum of the k-th powers of its digits."),
  isKaprekar: digitTest(
    "Writes n² in base b and splits it at every position into a left and a right part; n is a Kaprekar number when for some split the right part is not 0 and the two parts add up to n. The number 1 is accepted by convention.",
    "O(log² n)",
  ),
  isKaprekarConstant: digitTest("Sorts the digits of n in descending and in ascending order and checks that the difference of the two numbers is n.", "O(log n · log log n)"),
  isAutomorphic: digitTest("Checks that n² written in base b ends with the digits of n."),
  isRepunit: digitTest("Checks that every base-b digit of n is 1."),
  isPalindrome: digitTest("Compares the base-b digits of n with their reverse."),
  isDisarium: digitTest("Adds the digits raised to the powers 1, 2, 3, … from the left (with BigInt) and compares the sum with n."),
  isDudeney: digitTest("Checks that the cube of the digit sum is n."),
  isFactorion: digitTest("Adds the factorials of the digits, from a table of 0!, 1!, …, 35!, and compares the sum with n."),
  isHarshad: digitTest("Checks that n is divisible by the sum of its base-b digits."),
  isEvil: digitTest("Counts the ones in the binary expansion of n; evil when the count is even."),
  isOdious: digitTest("Counts the ones in the binary expansion of n; odious when the count is odd."),
  isBinaryPalindrome: digitTest("Compares the binary digits of n with their reverse."),
  isFibbinary: { how: "n has no two adjacent ones in binary exactly when n AND (n shifted right by one) is 0.", time: "O(1)", space: "O(1)" },

  /* divisors */
  isPerfect: { how: "Computes s(n) = σ(n) − n from the factorization and checks s(n) = n.", time: FACT, space: "O(log n)" },
  isAbundant: { how: "Computes s(n) = σ(n) − n from the factorization and checks s(n) > n.", time: FACT, space: "O(log n)" },
  isDeficient: { how: "Computes s(n) = σ(n) − n from the factorization and checks s(n) < n.", time: FACT, space: "O(log n)" },
  isAmicable: {
    how: "Computes the partner m = s(n) and checks m ≠ n and s(m) = n.",
    time: "two factorizations (of n and of its partner)",
    space: "O(log n)",
  },
  isBetrothed: {
    how: "Computes the partner m = s(n) − 1 and checks m ≠ n and s(m) = n + 1.",
    time: "two factorizations",
    space: "O(log n)",
  },
  isMultiperfect: { how: "Checks that n divides σ(n) and that the quotient is at least 3.", time: FACT, space: "O(log n)" },
  isPrimitiveAbundant: {
    how: "n must be abundant, and n/p deficient for every prime p | n. That is enough: every proper divisor divides some n/p, and a multiple of a perfect or abundant number is abundant.",
    time: "ω(n) + 1 factorizations, at most 14 below 2⁵³",
    space: "O(log n)",
  },
  isHighlyComposite: {
    how: "Checks that the factorization has the canonical shape and looks n up in the record table: highly composite when d(n) exceeds the best d(m) of every smaller m.",
    time: "one factorization + O(1) lookup (the first call builds the table)",
    space: "the table, 17,307 rows",
  },
  isSuperabundant: {
    how: "Checks that the factorization has the canonical shape and looks n up in the record table: superabundant when σ(n)/n exceeds the best σ(m)/m of every smaller m.",
    time: "one factorization + O(1) lookup (the first call builds the table)",
    space: "the table, 17,307 rows",
  },
  isPractical: {
    how: "Stewart–Sierpiński criterion: with the primes of n in increasing order, the first must be 2 and each must be at most 1 + σ of the product of the earlier prime powers. The number 1 is practical; other odd numbers are not.",
    time: FACT,
    space: "O(log n)",
  },
  isTotient: {
    how: "Odd numbers above 1 are never totients. For even n, the candidate primes are the p with p − 1 | n; a search tries to write n as a product of factors (p − 1)p^(k−1) over distinct p, remembering the states that already failed.",
    time: "one factorization + a bounded search, exponential in the worst case",
    space: "O(d(n))",
    limit: "Refused for numbers with more than 20,000 divisors, or when the search needs more than 2,000,000 steps.",
  },
  isNontotient: {
    how: "The negation of the totient test, for n ≥ 1.",
    time: "as for totients",
    space: "O(d(n))",
    limit: "Refused in the same cases as the totient test.",
  },

  /* congruences */
  isEven: { how: "n ≥ 1 and n mod 2 = 0.", time: "O(1)", space: "O(1)" },
  isOdd: { how: "n ≥ 1 and n mod 2 = 1.", time: "O(1)", space: "O(1)" },
  isOneModFour: { how: "n ≥ 1 and n mod 4 = 1.", time: "O(1)", space: "O(1)" },
  isThreeModFour: { how: "n ≥ 1 and n mod 4 = 3.", time: "O(1)", space: "O(1)" },
  isSumOfTwoSquares: {
    how: "Fermat–Euler criterion on the factorization: every prime p ≡ 3 (mod 4) has an even exponent.",
    time: FACT,
    space: "O(log n)",
  },
  isSumOfThreeSquares: {
    how: "Legendre's three-square theorem: divides n by 4 as long as possible and checks that the result is not 7 modulo 8.",
    time: "O(log n) divisions",
    space: "O(1)",
  },
  isThreeSquaresException: { how: "The negation of the three-square test, for n ≥ 1: n = 4^a(8b + 7).", time: "O(log n) divisions", space: "O(1)" },
};
