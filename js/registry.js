import * as primes from './algorithms/primes.js';
import * as factorization from './algorithms/factorization.js';
import * as figurates from './algorithms/figurates.js';
import * as sequences from './algorithms/sequences.js';
import * as digits from './algorithms/digits.js';
import * as divisors from './algorithms/divisors.js';
import * as congruences from './algorithms/congruences.js';
import * as pseudoprimes from './algorithms/pseudoprimes.js';
import { FAMILIES } from './families.js';

export const FAST = 'fast';
export const MEDIUM = 'medium';
export const SLOW = 'slow';

const N_250 = 250;
const N_500 = 500;
const N_1200 = 1200;
const N_1600 = 1600;
const N_10K = 10000;
const N_30K = 30000;
const N_50K = 50000;
const N_60K = 60000;
const N_75K = 75000;
const N_100K = 100000;
const N_150K = 150000;
const N_250K = 250000;
const N_2M = 2000000;
const N_500K = 500000;
const N_1M = 1000000;
const N_5M = 5000000;
const N_10M = 10000000;

/*
 * Bounds for the custom scan range in the Visualizations views. Every property has a
 * maximum (maxCount) chosen so that scanning 1..maxCount takes only a few
 * seconds; the standard default and exhaustive counts are always inside it.
 */
export const MIN_CUSTOM_COUNT = 10;

/*
 * Families and subfamilies live in js/families.js, shared with the Sets and
 * Proofs registries. (The Categories page of the site is about category
 * theory, which is a different thing: "family" keeps the two apart.)
 */
export const FAMILY_REGISTRY = FAMILIES;

function property({
  key,
  label,
  family,
  subfamily,
  predicate,
  formula,
  description,
  baseDependent = false,
  defaultBase = 10,
  cost = MEDIUM,
  defaultCount = N_10K,
  exhaustiveCount = N_50K,
  maxCount = N_10M,
  visualizations = ['polar']
}) {
  return {
    key,
    label,
    family,
    subfamily,
    predicate,
    formula,
    description,
    baseDependent,
    ...(baseDependent ? { defaultBase } : {}),
    visualizations,
    cost,
    defaultCount,
    exhaustiveCount,
    maxCount: Math.max(maxCount, exhaustiveCount)
  };
}

/*
 * Taxonomic rule: every registered property has one family and one subfamily.
 * Hybrid intersections such as prime repunits, Mersenne primes, and Fermat
 * primes are intentionally not separate registry entries: an integer may
 * naturally satisfy several independently registered properties. The Sets
 * catalogue still describes them, as derived sets (intersections of registered
 * sets), without adding a property to classify.
 */

export const PROPERTY_REGISTRY = [
  // PRIMES
  property({
    key: 'isPrime', label: 'Primes', family: 'primes', subfamily: 'basic', predicate: primes.isPrime,
    formula: 'p \\in \\mathbb{P}',
    description: 'Integers greater than one whose only positive divisors are one and themselves.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isTwinPrime', label: 'Twin Prime Pair Starts', family: 'primes', subfamily: 'constellations', predicate: primes.isTwinPrime,
    formula: 'p, p+2 \\in \\mathbb{P}',
    description: 'The lower member p of a pair of primes differing by two.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isPrimeTriplet', label: 'Prime Triplets', family: 'primes', subfamily: 'constellations', predicate: primes.isPrimeTriplet,
    formula: '(p,p+2,p+6) \\text{ or } (p,p+4,p+6)',
    description: 'Prime numbers belonging to a prime triplet of one of the two standard forms, including (3,5,7).',
    cost: MEDIUM, defaultCount: N_250, exhaustiveCount: N_250, maxCount: N_5M
  }),
  property({
    key: 'isChenPrime', label: 'Chen Primes', family: 'primes', subfamily: 'neighbours', predicate: primes.isChenPrime,
    formula: 'p \\in \\mathbb{P},\\quad p+2 \\text{ is prime or semiprime}',
    description: 'A prime p such that p+2 is prime or has exactly two prime factors counted with multiplicity.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isSophieGermainPrime', label: 'Sophie Germain Primes', family: 'primes', subfamily: 'neighbours', predicate: primes.isSophieGermainPrime,
    formula: 'p, 2p+1 \\in \\mathbb{P}',
    description: 'A prime p for which 2p+1 is also prime.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isSafePrime', label: 'Safe Primes', family: 'primes', subfamily: 'neighbours', predicate: primes.isSafePrime,
    formula: 'p \\in \\mathbb{P},\\quad (p-1)/2 \\in \\mathbb{P}',
    description: 'A prime p whose half predecessor (p−1)/2 is also prime.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isCousinPrime', label: 'Cousin Prime Pair Starts', family: 'primes', subfamily: 'constellations', predicate: primes.isCousinPrime,
    formula: 'p, p+4 \\in \\mathbb{P}',
    description: 'The lower member p of a prime pair differing by four.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isSexyPrime', label: 'Sexy Prime Pair Starts', family: 'primes', subfamily: 'constellations', predicate: primes.isSexyPrime,
    formula: 'p, p+6 \\in \\mathbb{P}',
    description: 'The lower member p of a prime pair differing by six.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isFactorialPrime', label: 'Factorial Primes', family: 'primes', subfamily: 'special-forms', predicate: primes.isFactorialPrime,
    formula: 'p = k! \\pm 1,\\quad p \\in \\mathbb{P}',
    description: 'Primes one above or one below a factorial value.',
    cost: FAST, defaultCount: N_500, exhaustiveCount: N_500
  }),
  property({
    key: 'isPillaiPrime', label: 'Pillai Primes', family: 'primes', subfamily: 'congruence', predicate: primes.isPillaiPrime,
    formula: '\\exists\\, 0<k<p:\\ k! \\equiv -1 \\pmod p,\\ p \\not\\equiv 1 \\pmod k',
    description: 'Primes p for which some 0 < k < p satisfies k! ≡ −1 (mod p) while p is not congruent to 1 modulo k.',
    cost: SLOW, defaultCount: N_500, exhaustiveCount: N_1600, maxCount: N_75K
  }),
  property({
    key: 'isWilsonPrime', label: 'Wilson Primes', family: 'primes', subfamily: 'congruence', predicate: primes.isWilsonPrime,
    formula: '(p-1)! \\equiv -1 \\pmod{p^2}',
    description: 'Primes satisfying the Wilson congruence modulo the square of the prime.',
    cost: SLOW, defaultCount: N_1200, exhaustiveCount: N_1200, maxCount: N_30K
  }),
  property({
    key: 'isWagstaffPrime', label: 'Wagstaff Primes', family: 'primes', subfamily: 'special-forms', predicate: primes.isWagstaffPrime,
    formula: 'p=(2^q+1)/3,\\quad p,q \\in \\mathbb{P},\\ q>2',
    description: 'Primes of Wagstaff form, generated from an odd prime exponent q.',
    cost: FAST, defaultCount: N_1200, exhaustiveCount: N_1200
  }),
  property({
    key: 'isWieferichPrime', label: 'Wieferich Primes', family: 'primes', subfamily: 'congruence', predicate: primes.isWieferichPrime,
    formula: '2^{p-1} \\equiv 1 \\pmod{p^2}',
    description: 'Odd primes satisfying the Wieferich congruence to base two.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),

  property({
    key: 'isPrimeQuadruplet', label: 'Prime Quadruplets', family: 'primes', subfamily: 'constellations', predicate: primes.isPrimeQuadruplet,
    formula: '(p,p+2,p+6,p+8) \\in \\mathbb{P}^4',
    description: 'Primes belonging to a prime quadruplet (p, p+2, p+6, p+8), the densest pattern of four primes. All four members are listed.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_100K, maxCount: N_5M
  }),
  property({
    key: 'isIsolatedPrime', label: 'Isolated Primes', family: 'primes', subfamily: 'neighbours', predicate: primes.isIsolatedPrime,
    formula: 'p \\in \\mathbb{P},\\quad p-2,\\ p+2 \\notin \\mathbb{P}',
    description: 'Primes with no prime at distance two: neither p−2 nor p+2 is prime. Two is included.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K
  }),
  property({
    key: 'isEmirp', label: 'Emirps', family: 'primes', subfamily: 'digits', predicate: primes.isEmirp,
    formula: 'p \\in \\mathbb{P},\\quad \\operatorname{rev}_b(p) \\in \\mathbb{P},\\quad \\operatorname{rev}_b(p) \\ne p',
    description: 'Primes whose base-b digit reversal is a different prime.',
    baseDependent: true, defaultBase: 10, cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_2M
  }),
  property({
    key: 'isFermatPseudoprime', label: 'Fermat Pseudoprimes (Base 2)', family: 'primes', subfamily: 'pseudoprimes', predicate: pseudoprimes.isFermatPseudoprimeBase2,
    formula: 'n \\text{ odd composite},\\quad 2^{n-1} \\equiv 1 \\pmod n',
    description: 'Odd composite numbers n with 2^(n−1) ≡ 1 (mod n): composites that pass Fermat’s primality test to base 2 (Poulet numbers).',
    cost: MEDIUM, defaultCount: N_100K, exhaustiveCount: N_1M, maxCount: N_5M
  }),
  property({
    key: 'isCarmichael', label: 'Carmichael Numbers', family: 'primes', subfamily: 'pseudoprimes', predicate: pseudoprimes.isCarmichaelNumber,
    formula: 'n \\text{ composite},\\quad a^{n-1} \\equiv 1 \\pmod n \\ \\ \\forall\\, a \\text{ coprime to } n',
    description: 'Composite numbers that pass Fermat’s test for every coprime base. By Korselt’s criterion they are the squarefree n with p−1 dividing n−1 for every prime p dividing n.',
    cost: MEDIUM, defaultCount: N_100K, exhaustiveCount: N_1M, maxCount: N_2M
  }),

  // FACTORIZATION
  property({
    key: 'isSemiPrime', label: 'Semiprimes', family: 'factorization', subfamily: 'count', predicate: factorization.isSemiPrime,
    formula: 'n=pq,\\quad p,q \\in \\mathbb{P}',
    description: 'Integers with exactly two prime factors counted with multiplicity.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_2M
  }),
  property({
    key: 'isSphenic', label: 'Sphenic Numbers', family: 'factorization', subfamily: 'count', predicate: factorization.isSphenicNumber,
    formula: 'n=pqr,\\quad p<q<r \\text{ prime}',
    description: 'Products of exactly three distinct primes.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_2M
  }),
  property({
    key: 'isPowerfulSequence', label: 'Powerful Numbers', family: 'factorization', subfamily: 'exponents', predicate: factorization.isPowerfulNumber,
    formula: 'p^a \\mid n \\Rightarrow a \\geq 2',
    description: 'Positive integers for which every prime factor occurs with exponent at least two; one is included by convention.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_150K, maxCount: N_2M
  }),

  property({
    key: 'isComposite', label: 'Composite Numbers', family: 'factorization', subfamily: 'count', predicate: factorization.isComposite,
    formula: 'n>1,\\quad n \\notin \\mathbb{P}',
    description: 'Integers greater than one that are not prime.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_1M
  }),
  property({
    key: 'isSquarefree', label: 'Squarefree Numbers', family: 'factorization', subfamily: 'exponents', predicate: factorization.isSquarefree,
    formula: 'p^2 \\nmid n \\ \\text{ for every prime } p',
    description: 'Integers divisible by no square greater than one; one is included.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_1M
  }),
  property({
    key: 'isPrimePower', label: 'Prime Powers', family: 'factorization', subfamily: 'exponents', predicate: factorization.isPrimePower,
    formula: 'n=p^k,\\quad p \\in \\mathbb{P},\\ k \\geq 1',
    description: 'Positive powers of a single prime, the primes themselves included; one is not.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_2M
  }),
  property({
    key: 'isPerfectPower', label: 'Perfect Powers', family: 'factorization', subfamily: 'exponents', predicate: factorization.isPerfectPower,
    formula: 'n=a^k,\\quad a \\geq 2,\\ k \\geq 2',
    description: 'Integers of the form a^k with k at least two; one is included by convention.',
    cost: MEDIUM, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_2M
  }),
  property({
    key: 'isAchilles', label: 'Achilles Numbers', family: 'factorization', subfamily: 'exponents', predicate: factorization.isAchillesNumber,
    formula: 'n \\text{ powerful},\\quad n \\ne a^k \\ (k \\geq 2)',
    description: 'Powerful numbers that are not perfect powers.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isFiveSmooth', label: '5-Smooth Numbers (Hamming)', family: 'factorization', subfamily: 'smooth', predicate: factorization.isFiveSmooth,
    formula: 'n=2^a\\,3^b\\,5^c',
    description: 'Integers whose prime factors are all at most five (regular numbers); one is included.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isSevenSmooth', label: '7-Smooth Numbers (Humble)', family: 'factorization', subfamily: 'smooth', predicate: factorization.isSevenSmooth,
    formula: 'n=2^a\\,3^b\\,5^c\\,7^d',
    description: 'Integers whose prime factors are all at most seven (humble numbers); one is included.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),

  // FIGURATES
  property({
    key: 'isTriangular', label: 'Triangular Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isTriangular,
    formula: 'T_k = k(k+1)/2',
    description: 'Numbers forming triangular point arrangements.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isSquare', label: 'Square Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isSquare,
    formula: 'S_k = k^2',
    description: 'Squares of positive integers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isPentagonal', label: 'Pentagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isPentagonal,
    formula: 'P_5(k)=k(3k-1)/2',
    description: 'Five-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isHexagonal', label: 'Hexagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isHexagonal,
    formula: 'P_6(k)=k(2k-1)',
    description: 'Six-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isHeptagonal', label: 'Heptagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isHeptagonal,
    formula: 'P_7(k)=k(5k-3)/2',
    description: 'Seven-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isOctagonal', label: 'Octagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isOctagonal,
    formula: 'P_8(k)=k(3k-2)',
    description: 'Eight-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isNonagonal', label: 'Nonagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isNonagonalNumber,
    formula: 'P_9(k)=k(7k-5)/2',
    description: 'Nine-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isDecagonal', label: 'Decagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isDecagonalNumber,
    formula: 'P_{10}(k)=k(4k-3)',
    description: 'Ten-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isDodecagonal', label: 'Dodecagonal Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isDodecagonalNumber,
    formula: 'P_{12}(k)=k(5k-4)',
    description: 'Twelve-sided polygonal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isCube', label: 'Cube Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isCube,
    formula: 'C_k=k^3',
    description: 'Cubes of positive integers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isTetrahedralNumber', label: 'Tetrahedral Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isTetrahedralNumber,
    formula: 'Te_k=k(k+1)(k+2)/6',
    description: 'Three-dimensional figurate numbers made by stacking triangular layers.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K
  }),
  property({
    key: 'isSquarePyramidal', label: 'Square Pyramidal Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isSquarePyramidal,
    formula: 'Sp_k=k(k+1)(2k+1)/6',
    description: 'Sums of the first k square numbers.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K
  }),
  property({
    key: 'isCenteredSquare', label: 'Centered Square Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredSquare,
    formula: 'C_4(k)=2k(k-1)+1',
    description: 'Centered square arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isCenteredTriangular', label: 'Centered Triangular Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredTriangular,
    formula: 'C_3(k)=3k(k-1)/2+1',
    description: 'Centered triangular arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isCenteredPentagonal', label: 'Centered Pentagonal Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredPentagonalNumber,
    formula: 'C_5(k)=5k(k-1)/2+1',
    description: 'Centered pentagonal arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isCenteredHexagonal', label: 'Centered Hexagonal Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredHexagonalNumber,
    formula: 'C_6(k)=3k(k-1)+1',
    description: 'Centered hexagonal arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isPronic', label: 'Pronic (Oblong) Numbers', family: 'figurates', subfamily: 'polygonal', predicate: figurates.isPronicNumber,
    formula: 'n=k(k+1),\\quad k\\geq1',
    description: 'Products of consecutive positive integers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),

  property({
    key: 'isCenteredHeptagonal', label: 'Centered Heptagonal Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredHeptagonalNumber,
    formula: 'C_7(k)=7k(k-1)/2+1',
    description: 'Centered heptagonal arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isCenteredOctagonal', label: 'Centered Octagonal Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredOctagonalNumber,
    formula: 'C_8(k)=4k(k-1)+1=(2k-1)^2',
    description: 'Centered octagonal arrangements with a central point; they are exactly the odd squares.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isCenteredNonagonal', label: 'Centered Nonagonal Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredNonagonalNumber,
    formula: 'C_9(k)=9k(k-1)/2+1',
    description: 'Centered nonagonal arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isCenteredDecagonal', label: 'Centered Decagonal Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isCenteredDecagonalNumber,
    formula: 'C_{10}(k)=5k(k-1)+1',
    description: 'Centered decagonal arrangements with a central point.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isStar', label: 'Star Numbers', family: 'figurates', subfamily: 'centered', predicate: figurates.isStarNumber,
    formula: 'S_k=6k(k-1)+1',
    description: 'Centered hexagram arrangements (the centered dodecagonal numbers).',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isOctahedral', label: 'Octahedral Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isOctahedralNumber,
    formula: 'O_k=k(2k^2+1)/3',
    description: 'Points in an octahedron with k points along each edge.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),
  property({
    key: 'isDodecahedral', label: 'Dodecahedral Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isDodecahedralNumber,
    formula: 'D_k=k(3k-1)(3k-2)/2',
    description: 'Points in a dodecahedron with k points along each edge.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),
  property({
    key: 'isIcosahedral', label: 'Icosahedral Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isIcosahedralNumber,
    formula: 'I_k=k(5k^2-5k+2)/2',
    description: 'Points in an icosahedron with k points along each edge.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),
  property({
    key: 'isPentagonalPyramidal', label: 'Pentagonal Pyramidal Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isPentagonalPyramidalNumber,
    formula: 'k^2(k+1)/2',
    description: 'Sums of the first k pentagonal numbers.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),
  property({
    key: 'isHexagonalPyramidal', label: 'Hexagonal Pyramidal Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isHexagonalPyramidalNumber,
    formula: 'k(k+1)(4k-1)/6',
    description: 'Sums of the first k hexagonal numbers.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),
  property({
    key: 'isCenteredCube', label: 'Centered Cube Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isCenteredCubeNumber,
    formula: '(k-1)^3+k^3',
    description: 'Centered cubic arrangements: the sum of two consecutive cubes.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),
  property({
    key: 'isPentatope', label: 'Pentatope Numbers', family: 'figurates', subfamily: 'solids', predicate: figurates.isPentatopeNumber,
    formula: '\\binom{k+3}{4}=\\frac{k(k+1)(k+2)(k+3)}{24}',
    description: 'Four-dimensional simplex numbers, built by stacking tetrahedral layers.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_75K, maxCount: N_10M
  }),

  // SEQUENCES
  property({
    key: 'isFibonacci', label: 'Fibonacci Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isFibonacci,
    formula: 'F_0=0, F_1=1, F_n=F_{n-1}+F_{n-2}',
    description: 'Values of the Fibonacci recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isLucas', label: 'Lucas Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isLucas,
    formula: 'L_0=2, L_1=1, L_n=L_{n-1}+L_{n-2}',
    description: 'Values of the Lucas recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isPell', label: 'Pell Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isPell,
    formula: 'P_0=0, P_1=1, P_n=2P_{n-1}+P_{n-2}',
    description: 'Values of the Pell recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isPellLucas', label: 'Pell-Lucas Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isPellLucas,
    formula: 'Q_0=Q_1=2, Q_n=2Q_{n-1}+Q_{n-2}',
    description: 'Companion sequence to Pell numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isJacobsthal', label: 'Jacobsthal Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isJacobsthal,
    formula: 'J_0=0, J_1=1, J_n=J_{n-1}+2J_{n-2}',
    description: 'Values of the Jacobsthal recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isJacobsthalLucas', label: 'Jacobsthal-Lucas Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isJacobsthalLucas,
    formula: 'j_0=2, j_1=1, j_n=j_{n-1}+2j_{n-2}',
    description: 'Companion sequence associated with the Jacobsthal numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isTribonacci', label: 'Tribonacci Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isTribonacci,
    formula: 'T_n=T_{n-1}+T_{n-2}+T_{n-3}',
    description: 'Each term is the sum of the three preceding terms.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isTetranacci', label: 'Tetranacci Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isTetranacci,
    formula: 'T_n=T_{n-1}+T_{n-2}+T_{n-3}+T_{n-4}',
    description: 'Each term is the sum of the four preceding terms.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isPentavonacci', label: 'Pentavonacci Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isPentavonacci,
    formula: 'P_n=\\sum_{i=1}^{5}P_{n-i}',
    description: 'Each term is the sum of the five preceding terms.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isCatalan', label: 'Catalan Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isCatalan,
    formula: 'C_n=\\frac{1}{n+1}\\binom{2n}{n}',
    description: 'Counts many recursively defined combinatorial structures.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_5M
  }),
  property({
    key: 'isBell', label: 'Bell Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isBell,
    formula: 'B_{n+1}=\\sum_{k=0}^{n}\\binom{n}{k}B_k',
    description: 'Counts set partitions.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isMotzkin', label: 'Motzkin Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isMotzkin,
    formula: 'M_n=\\frac{(2n+1)M_{n-1}+3(n-1)M_{n-2}}{n+2}',
    description: 'Counts Motzkin paths and related combinatorial objects.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_5M
  }),
  property({
    key: 'isSchroeder', label: 'Large Schröder Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isSchroeder,
    formula: 'S_n=\\frac{(6n-3)S_{n-1}-(n-2)S_{n-2}}{n+1}',
    description: 'The large Schröder sequence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isDelannoy', label: 'Central Delannoy Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isDelannoy,
    formula: 'D_n=\\frac{3(2n-1)D_{n-1}-(n-1)D_{n-2}}{n}',
    description: 'Central Delannoy numbers: 1, 3, 13, 63, 321, …',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isFubini', label: 'Fubini Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isFubini,
    formula: 'F_n=\\sum_{k=0}^{n}k!S(n,k)',
    description: 'Counts ordered set partitions (ordered Bell numbers).',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_500K
  }),
  property({
    key: 'isPadovan', label: 'Padovan Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isPadovan,
    formula: 'P_n=P_{n-2}+P_{n-3}',
    description: 'Values of the Padovan recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isPerrin', label: 'Perrin Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isPerrin,
    formula: 'R_n=R_{n-2}+R_{n-3}',
    description: 'Values of the Perrin recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_2M
  }),
  property({
    key: 'isFactorial', label: 'Factorial Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isFactorial,
    formula: 'n!=1\\cdot2\\cdots n',
    description: 'Factorials of non-negative integers, with duplicate values represented once.',
    cost: FAST, defaultCount: N_100K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isDoubleFactorial', label: 'Double Factorial Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isDoubleFactorial,
    formula: 'n!!=n(n-2)(n-4)\\cdots',
    description: 'Products stepping down by two, for even and odd starting integers.',
    cost: FAST, defaultCount: N_100K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isDerangement', label: 'Derangement Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isDerangement,
    formula: '!n=n!\\sum_{k=0}^{n}\\frac{(-1)^k}{k!}',
    description: 'Counts permutations with no fixed points.',
    cost: FAST, defaultCount: N_100K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isPowerOfTwoSequence', label: 'Powers of 2', family: 'sequences', subfamily: 'powers', predicate: sequences.isPowerOfTwoSequence,
    formula: '2^k',
    description: 'Positive integral powers of two, including 2⁰ = 1.',
    cost: FAST, defaultCount: N_75K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isPowerOfThree', label: 'Powers of 3', family: 'sequences', subfamily: 'powers', predicate: sequences.isPowerOfThree,
    formula: '3^k',
    description: 'Positive integral powers of three, including 3⁰ = 1.',
    cost: FAST, defaultCount: N_75K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isPowerOfFive', label: 'Powers of 5', family: 'sequences', subfamily: 'powers', predicate: sequences.isPowerOfFive,
    formula: '5^k',
    description: 'Positive integral powers of five, including 5⁰ = 1.',
    cost: FAST, defaultCount: N_75K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isPowerOfTen', label: 'Powers of 10', family: 'sequences', subfamily: 'powers', predicate: sequences.isPowerOfTen,
    formula: '10^k',
    description: 'Positive integral powers of ten, including 10⁰ = 1.',
    cost: FAST, defaultCount: N_100K, exhaustiveCount: N_2M
  }),
  property({
    key: 'isMersenneNumber', label: 'Mersenne Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isMersenneNumber,
    formula: 'M_k=2^k-1,\\quad k\\geq1',
    description: 'Numbers one less than a positive integral power of two.',
    cost: FAST, defaultCount: N_75K, exhaustiveCount: N_250K
  }),
  property({
    key: 'isFermatNumber', label: 'Fermat Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isFermatNumber,
    formula: 'F_k=2^{2^k}+1,\\quad k\\geq0',
    description: 'Numbers one greater than a power of two whose exponent is a power of two.',
    cost: FAST, defaultCount: N_250K, exhaustiveCount: N_2M
  }),
  property({
    key: 'isLeonardo', label: 'Leonardo Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isLeonardoNumber,
    formula: 'L_0=L_1=1,\\quad L_n=L_{n-1}+L_{n-2}+1',
    description: 'Values of the Leonardo recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isCentralBinomial', label: 'Central Binomial Coefficients', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isCentralBinomialCoefficient,
    formula: '\\binom{2k}{k}',
    description: 'Values of the central binomial coefficient.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K
  }),

  property({
    key: 'isNarayana', label: 'Narayana’s Cows Numbers', family: 'sequences', subfamily: 'recurrences', predicate: sequences.isNarayanaCow,
    formula: 'N_0=N_1=N_2=1,\\quad N_k=N_{k-1}+N_{k-3}',
    description: 'Values of Narayana’s cows recurrence.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isPartition', label: 'Partition Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isPartitionNumber,
    formula: 'p(k)=\\#\\{\\text{partitions of } k\\}',
    description: 'The number of ways to write k as an unordered sum of positive integers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isInvolution', label: 'Involution Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isInvolutionNumber,
    formula: 'I_k=I_{k-1}+(k-1)\\,I_{k-2}',
    description: 'Count the permutations that are their own inverse (telephone numbers).',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isEulerZigzag', label: 'Euler Zigzag Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isEulerZigzagNumber,
    formula: 'E_0=E_1=1,\\quad 2E_{k+1}=\\sum_{j=0}^{k}\\binom{k}{j}E_j\\,E_{k-j}\\ (k \\ge 1)',
    description: 'Count alternating (up-down) permutations; they interleave the secant and tangent numbers.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isRiordan', label: 'Riordan Numbers', family: 'sequences', subfamily: 'combinatorial', predicate: sequences.isRiordanNumber,
    formula: '(k+1)R_k=(k-1)\\bigl(2R_{k-1}+3R_{k-2}\\bigr)',
    description: 'Count Motzkin paths with no horizontal step at height zero.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isPrimorial', label: 'Primorials', family: 'sequences', subfamily: 'powers', predicate: sequences.isPrimorial,
    formula: 'p_k\\#=p_1p_2\\cdots p_k',
    description: 'Products of the first k primes, with the empty product 1 included.',
    cost: FAST, defaultCount: N_100K, exhaustiveCount: N_250K, maxCount: N_10M
  }),
  property({
    key: 'isCullen', label: 'Cullen Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isCullenNumber,
    formula: 'C_k=k\\,2^k+1,\\quad k \\geq 0',
    description: 'Numbers of the form k·2^k + 1.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isWoodall', label: 'Woodall Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isWoodallNumber,
    formula: 'W_k=k\\,2^k-1,\\quad k \\geq 1',
    description: 'Numbers of the form k·2^k − 1.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),
  property({
    key: 'isThabit', label: 'Thabit Numbers', family: 'sequences', subfamily: 'powers', predicate: sequences.isThabitNumber,
    formula: 'T_k=3\\cdot 2^k-1,\\quad k \\geq 0',
    description: 'Numbers of the form 3·2^k − 1, which appear in Thabit ibn Qurra’s rule for amicable pairs.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_10M
  }),

  // DIGIT REPRESENTATION
  property({
    key: 'isHappy', label: 'Happy Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isHappy,
    formula: 's_b(n)=\\sum_i d_i^2',
    description: 'Repeatedly replacing n by the sum of the squares of its base-b digits eventually reaches one.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isNarcissistic', label: 'Narcissistic Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isNarcissistic,
    formula: 'n=\\sum_{i=1}^{k}d_i^k',
    description: 'Equal to the sum of its base-b digits raised to the number of digits.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_2M
  }),
  property({
    key: 'isKaprekar', label: 'Kaprekar Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isKaprekar,
    formula: 'n^2=A\\,b^k+B,\\quad A+B=n',
    description: 'The square can be split in base b into two parts whose sum is n.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_500K
  }),
  property({
    key: 'isKaprekarConstant', label: 'Kaprekar Constants', family: 'digits', subfamily: 'arithmetic', predicate: digits.isKaprekarConstant,
    formula: 'K_b(n)=n',
    description: 'Fixed points of the digit-descending minus digit-ascending Kaprekar step in base b.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_30K, maxCount: N_1M
  }),
  property({
    key: 'isAutomorphic', label: 'Automorphic Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isAutomorphic,
    formula: 'n^2\\equiv n\\pmod{b^k}',
    description: 'The base-b representation of n² ends with the base-b digits of n.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K
  }),
  property({
    key: 'isRepunit', label: 'Repunit Numbers', family: 'digits', subfamily: 'patterns', predicate: digits.isRepunit,
    formula: 'R_k=\\frac{b^k-1}{b-1}',
    description: 'Numbers whose base-b representation consists entirely of ones.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_150K
  }),
  property({
    key: 'isRepdigit', label: 'Repdigit Numbers', family: 'digits', subfamily: 'patterns', predicate: digits.isRepdigit,
    formula: 'n=\\overline{ddd\\cdots d}_b',
    description: 'Numbers whose base-b representation repeats a single digit.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_150K
  }),

  property({
    key: 'isPalindrome', label: 'Palindromic Numbers', family: 'digits', subfamily: 'patterns', predicate: digits.isPalindrome,
    formula: 'n=\\operatorname{rev}_b(n)',
    description: 'Numbers whose base-b digits read the same from left to right and from right to left.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isZeroless', label: 'Zeroless Numbers', family: 'digits', subfamily: 'patterns', predicate: digits.isZeroless,
    formula: 'd_i \\ne 0 \\ \\text{ for every base-}b\\text{ digit } d_i',
    description: 'Numbers with no zero among their base-b digits.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isDistinctDigits', label: 'Numbers with Distinct Digits', family: 'digits', subfamily: 'patterns', predicate: digits.isDistinctDigits,
    formula: 'd_i \\ne d_j \\ \\text{ for } i \\ne j',
    description: 'Numbers whose base-b digits are pairwise different.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isDisarium', label: 'Disarium Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isDisarium,
    formula: 'n=\\sum_{i=1}^{k}d_i^{\\,i}',
    description: 'The base-b digits, raised to the powers 1, 2, 3, … from the left, add up to n.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isDudeney', label: 'Dudeney Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isDudeney,
    formula: 'n=s_b(n)^3',
    description: 'Cubes whose cube root is the sum of their base-b digits.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isFactorion', label: 'Factorions', family: 'digits', subfamily: 'arithmetic', predicate: digits.isFactorion,
    formula: 'n=\\sum_i d_i!',
    description: 'Numbers equal to the sum of the factorials of their base-b digits.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_5M
  }),
  property({
    key: 'isHarshad', label: 'Harshad (Niven) Numbers', family: 'digits', subfamily: 'arithmetic', predicate: digits.isHarshad,
    formula: 's_b(n) \\mid n',
    description: 'Numbers divisible by the sum of their base-b digits.',
    baseDependent: true, defaultBase: 10, cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isEvil', label: 'Evil Numbers', family: 'digits', subfamily: 'binary', predicate: digits.isEvil,
    formula: 's_2(n) \\equiv 0 \\pmod 2',
    description: 'Numbers with an even number of ones in binary.',
    cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isOdious', label: 'Odious Numbers', family: 'digits', subfamily: 'binary', predicate: digits.isOdious,
    formula: 's_2(n) \\equiv 1 \\pmod 2',
    description: 'Numbers with an odd number of ones in binary.',
    cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isBinaryPalindrome', label: 'Binary Palindromes', family: 'digits', subfamily: 'binary', predicate: digits.isBinaryPalindrome,
    formula: 'n=\\operatorname{rev}_2(n)',
    description: 'Numbers whose binary digits read the same in both directions.',
    cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),
  property({
    key: 'isFibbinary', label: 'Fibbinary Numbers', family: 'digits', subfamily: 'binary', predicate: digits.isFibbinary,
    formula: 'n=\\sum_i \\varepsilon_i 2^i,\\quad \\varepsilon_i\\varepsilon_{i+1}=0',
    description: 'Numbers with no two adjacent ones in binary; their binary digits spell a Zeckendorf representation.',
    cost: FAST, defaultCount: N_30K, exhaustiveCount: N_100K, maxCount: N_1M
  }),

  // DIVISOR SUMS
  property({
    key: 'isPerfect', label: 'Perfect Numbers', family: 'divisors', subfamily: 'sums', predicate: divisors.isPerfect,
    formula: 's(n)=n \\iff \\sigma(n)=2n',
    description: 'Equal to the sum of their proper divisors.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_5M
  }),
  property({
    key: 'isAbundant', label: 'Abundant Numbers', family: 'divisors', subfamily: 'sums', predicate: divisors.isAbundant,
    formula: 's(n)>n',
    description: 'The sum of proper divisors exceeds the number itself.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_2M
  }),
  property({
    key: 'isDeficient', label: 'Deficient Numbers', family: 'divisors', subfamily: 'sums', predicate: divisors.isDeficient,
    formula: 's(n)<n',
    description: 'The sum of proper divisors is smaller than the number itself; one is included.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_2M
  }),
  property({
    key: 'isAmicable', label: 'Amicable Numbers', family: 'divisors', subfamily: 'pairs', predicate: divisors.isAmicableNumber,
    formula: 's(a)=b,\\quad s(b)=a,\\quad a\\ne b',
    description: 'Members of amicable pairs, where each number is the sum of the other’s proper divisors.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_2M
  }),
  property({
    key: 'isBetrothed', label: 'Betrothed Numbers', family: 'divisors', subfamily: 'pairs', predicate: divisors.isBetrothedNumber,
    formula: 's(a)=b+1,\\quad s(b)=a+1',
    description: 'Members of pairs whose proper-divisor sums equal the partner plus one.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_2M
  }),
  property({
    key: 'isMultiperfect', label: 'Multiperfect Numbers (Class ≥ 3)', family: 'divisors', subfamily: 'sums', predicate: divisors.isMultiperfectNumber,
    formula: '\\sigma(n)=kn,\\quad k\\in\\mathbb{Z},\\ k\\geq3',
    description: 'Numbers whose divisor sum is an integer multiple of themselves, at least three.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_5M
  }),
  property({
    key: 'isPrimitiveAbundant', label: 'Primitive Abundant Numbers', family: 'divisors', subfamily: 'sums', predicate: divisors.isPrimitiveAbundant,
    formula: '\\sigma(n)>2n,\\quad \\sigma(d)<2d \\ \\ \\forall\\, d \\mid n,\\ d<n',
    description: 'Abundant numbers all of whose proper divisors are deficient.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_2M
  }),
  property({
    key: 'isHighlyComposite', label: 'Highly Composite Numbers', family: 'divisors', subfamily: 'records', predicate: divisors.isHighlyComposite,
    formula: 'd(n)>d(m) \\ \\ \\forall\\, 0<m<n',
    description: 'Numbers with more divisors than any smaller positive integer.',
    cost: MEDIUM, defaultCount: N_100K, exhaustiveCount: N_1M, maxCount: N_2M
  }),
  property({
    key: 'isSuperabundant', label: 'Superabundant Numbers', family: 'divisors', subfamily: 'records', predicate: divisors.isSuperabundant,
    formula: '\\frac{\\sigma(n)}{n}>\\frac{\\sigma(m)}{m} \\ \\ \\forall\\, 0<m<n',
    description: 'Numbers whose ratio σ(n)/n exceeds that of every smaller positive integer.',
    cost: MEDIUM, defaultCount: N_100K, exhaustiveCount: N_1M, maxCount: N_2M
  }),
  property({
    key: 'isPractical', label: 'Practical Numbers', family: 'divisors', subfamily: 'structure', predicate: divisors.isPractical,
    formula: '\\forall\\, 1 \\leq m \\leq n\\ \\ \\exists\\, S \\subseteq \\{d : d \\mid n\\}:\\ m=\\textstyle\\sum_{d \\in S} d',
    description: 'Numbers n for which every integer from 1 to n is a sum of distinct divisors of n.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_60K, maxCount: N_2M
  }),
  property({
    key: 'isTotient', label: 'Totient Numbers', family: 'divisors', subfamily: 'totients', predicate: divisors.isTotient,
    formula: '\\exists\\, m:\\ \\varphi(m)=n',
    description: 'Values of Euler’s totient function φ, which counts the integers up to m that are coprime to m.',
    cost: SLOW, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_250K
  }),
  property({
    key: 'isNontotient', label: 'Nontotient Numbers', family: 'divisors', subfamily: 'totients', predicate: divisors.isNontotient,
    formula: '\\nexists\\, m:\\ \\varphi(m)=n',
    description: 'Positive integers that are not a value of Euler’s totient function: every odd number above one, and some even numbers such as 14.',
    cost: SLOW, defaultCount: N_10K, exhaustiveCount: N_50K, maxCount: N_250K
  }),

  // CONGRUENCES
  property({
    key: 'isEven', label: 'Even Numbers', family: 'congruences', subfamily: 'classes', predicate: congruences.isEven,
    formula: 'n \\equiv 0 \\pmod 2',
    description: 'Positive integers divisible by two.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isOdd', label: 'Odd Numbers', family: 'congruences', subfamily: 'classes', predicate: congruences.isOdd,
    formula: 'n \\equiv 1 \\pmod 2',
    description: 'Positive integers that leave remainder one on division by two.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isOneModFour', label: 'Numbers ≡ 1 (mod 4)', family: 'congruences', subfamily: 'classes', predicate: congruences.isOneModFour,
    formula: 'n \\equiv 1 \\pmod 4',
    description: 'Positive integers of the form 4k + 1.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isThreeModFour', label: 'Numbers ≡ 3 (mod 4)', family: 'congruences', subfamily: 'classes', predicate: congruences.isThreeModFour,
    formula: 'n \\equiv 3 \\pmod 4',
    description: 'Positive integers of the form 4k + 3.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isCoprimeToSix', label: 'Numbers Coprime to 6', family: 'congruences', subfamily: 'classes', predicate: congruences.isCoprimeToSix,
    formula: '\\gcd(n,6)=1 \\iff n \\equiv \\pm 1 \\pmod 6',
    description: 'Positive integers divisible by neither two nor three, that is 1 and the numbers 6k ± 1. Every prime above three is one of them.',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isSumOfTwoSquares', label: 'Sums of Two Squares', family: 'congruences', subfamily: 'squares', predicate: congruences.isSumOfTwoSquares,
    formula: 'n=a^2+b^2,\\quad a,b \\in \\mathbb{Z}',
    description: 'Positive integers that are a sum of two integer squares (zero allowed): every prime p ≡ 3 (mod 4) divides n to an even power.',
    cost: MEDIUM, defaultCount: N_30K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isSumOfThreeSquares', label: 'Sums of Three Squares', family: 'congruences', subfamily: 'squares', predicate: congruences.isSumOfThreeSquares,
    formula: 'n=a^2+b^2+c^2,\\quad a,b,c \\in \\mathbb{Z}',
    description: 'Positive integers that are a sum of three integer squares (zero allowed): exactly those not of the form 4^a(8b + 7).',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  }),
  property({
    key: 'isThreeSquaresException', label: 'Legendre Exceptions (4^a(8b+7))', family: 'congruences', subfamily: 'squares', predicate: congruences.isThreeSquaresException,
    formula: 'n=4^a(8b+7)',
    description: 'Positive integers that are not a sum of three squares: the numbers of the form 4^a(8b + 7).',
    cost: FAST, defaultCount: N_50K, exhaustiveCount: N_150K, maxCount: N_1M
  })
];

export const PROPERTY_BY_KEY = Object.fromEntries(
  PROPERTY_REGISTRY.map(item => [item.key, item])
);

export const SET_NAMES = Object.fromEntries(
  Object.keys(FAMILY_REGISTRY).map(family => [
    family,
    Object.fromEntries(
      PROPERTY_REGISTRY
        .filter(item => item.family === family)
        .map(item => [item.key, item.label])
    )
  ])
);

export const SET_METADATA = Object.fromEntries(
  Object.keys(FAMILY_REGISTRY).map(family => [
    family,
    Object.fromEntries(
      PROPERTY_REGISTRY
        .filter(item => item.family === family)
        .map(item => [item.key, {
          formula: item.formula,
          description: item.description,
          label: item.label,
          family: item.family,
          subfamily: item.subfamily,
          baseDependent: item.baseDependent ?? false,
          defaultBase: item.defaultBase ?? null
        }])
    )
  ])
);

export function getProperty(key) {
  return PROPERTY_BY_KEY[key] ?? null;
}

export function getPropertiesByFamily(family) {
  return PROPERTY_REGISTRY.filter(item => item.family === family);
}

export function getPropertiesByVisualization(visualization) {
  return PROPERTY_REGISTRY.filter(
    item => item.visualizations.includes(visualization)
  );
}
