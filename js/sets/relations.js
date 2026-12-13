/*
 * Numtax — Typed relations between sets
 *
 * The sets of js/sets/registry.js are the objects; the entries below are the
 * arrows and equalities between them. They prepare the Categories page
 * (category theory): the inclusions form a poset, the maps are morphisms of
 * sets, and a partition is a decomposition into disjoint pieces.
 *
 * Every relation is machine-checked by `node scripts/check-sets.mjs`, which
 * tests it integer by integer on a large initial range. Each relation carries
 * the id of the statement in js/proofs/registry.js that proves it (`proof`).
 * Every relation and partition must name one: `node scripts/check-proofs.mjs`
 * fails otherwise, since a check on a finite range is not a proof.
 *
 * Types
 *   subset     from ⊆ to, apart from the `exceptions` (elements of `from`
 *              that are not in `to`)
 *   equal      set = the set described by `as` ({ op, of }, with op one of
 *              "intersection", "union", "difference": the first set minus
 *              the others)
 *   disjoint   a ∩ b = ∅, apart from the `overlap` elements
 *   map        x ↦ f(x) maps `from` (minus `skip`) injectively into `to`;
 *              onto `to` apart from the `missing` elements of `to`.
 *              `via.tex` is shown to the reader and `via.js` is executed
 *              by the checker.
 *
 * Partitions
 *   whole is split into the disjoint pieces `parts` and the single integers
 *   `extra`. `whole` is "naturals" (1, 2, 3, …), "naturals0" (0, 1, 2, …) or a
 *   set id.
 */

const subset = (from, to, proof, exceptions = []) => ({ type: "subset", from, to, exceptions, proof });
const disjoint = (a, b, proof, overlap = []) => ({ type: "disjoint", a, b, overlap, proof });
const equal = (set, op, of, proof) => ({ type: "equal", set, as: { op, of }, proof });
const map = (from, to, tex, js, proof, { skip = [], missing = [] } = {}) =>
  ({ type: "map", from, to, via: { tex, js }, skip, missing, proof });

const CENTERED = [
  ["centered-triangular-numbers", 3],
  ["centered-square-numbers", 4],
  ["centered-pentagonal-numbers", 5],
  ["centered-hexagonal-numbers", 6],
  ["centered-octagonal-numbers", 8],
  ["centered-nonagonal-numbers", 9],
  ["star-numbers", 12],
];

const PRIME_SUBSETS = [
  "twin-primes", "cousin-primes", "sexy-primes", "prime-triplets", "prime-quadruplets",
  "chen-primes", "sophie-germain-primes", "safe-primes", "isolated-primes", "emirps",
  "factorial-primes", "wagstaff-primes", "pillai-primes", "wilson-primes", "wieferich-primes",
];

export const RELATIONS = [
  /* ── inclusions among the primes ── */
  ...PRIME_SUBSETS.map((id) => subset(id, "prime-numbers", "special-primes-inclusions")),
  subset("twin-primes", "chen-primes", "special-primes-inclusions"),
  subset("prime-quadruplets", "prime-triplets", "special-primes-inclusions"),
  subset("pythagorean-primes", "numbers-1-mod-4", "special-primes-inclusions"),
  subset("primes-3-mod-4", "numbers-3-mod-4", "special-primes-inclusions"),
  subset("pythagorean-primes", "sums-of-two-squares", "sums-of-two-squares"),
  subset("safe-primes", "numbers-3-mod-4", "special-primes-inclusions", [5]),
  subset("prime-numbers", "prime-powers", "elementary-factorization-inclusions"),
  subset("prime-numbers", "squarefree-numbers", "elementary-factorization-inclusions"),

  /* ── pseudoprimes and composites ── */
  subset("carmichael-numbers", "fermat-pseudoprimes-base-2", "carmichael-korselt-structure"),
  subset("carmichael-numbers", "squarefree-numbers", "carmichael-korselt-structure"),
  subset("fermat-pseudoprimes-base-2", "composite-numbers", "special-primes-inclusions"),
  disjoint("fermat-pseudoprimes-base-2", "prime-numbers", "special-primes-inclusions"),
  disjoint("carmichael-numbers", "prime-numbers", "special-primes-inclusions"),

  /* ── factorization ── */
  subset("square-numbers", "perfect-powers", "elementary-factorization-inclusions"),
  subset("cube-numbers", "perfect-powers", "elementary-factorization-inclusions"),
  subset("perfect-powers", "powerful-numbers", "perfect-powers-count"),
  subset("square-numbers", "powerful-numbers", "powerful-numbers-density"),
  subset("sphenic-numbers", "squarefree-numbers", "elementary-factorization-inclusions"),
  subset("powers-of-two", "prime-powers", "elementary-factorization-inclusions", [1]),
  subset("powers-of-three", "prime-powers", "elementary-factorization-inclusions", [1]),
  subset("powers-of-two", "five-smooth-numbers", "smooth-numbers-count"),
  subset("powers-of-three", "five-smooth-numbers", "smooth-numbers-count"),
  subset("achilles-numbers", "powerful-numbers", "achilles-numbers-infinite"),
  equal("achilles-numbers", "difference", ["powerful-numbers", "perfect-powers"], "achilles-numbers-infinite"),
  disjoint("squarefree-numbers", "powerful-numbers", "perfect-powers-count", [1]),

  /* ── divisors ── */
  subset("primitive-abundant-numbers", "abundant-numbers", "primitive-abundant-infinite"),
  subset("highly-composite-numbers", "practical-numbers", "practical-numbers-infinite"),
  subset("superabundant-numbers", "practical-numbers", "practical-numbers-infinite"),
  subset("powers-of-two", "practical-numbers", "practical-numbers-infinite"),
  subset("practical-numbers", "even-numbers", "practical-numbers-infinite", [1]),
  subset("totient-numbers", "even-numbers", "totients-parity", [1]),
  subset("odd-numbers", "nontotient-numbers", "totients-parity", [1]),
  subset("powers-of-two", "totient-numbers", "totients-parity"),
  subset("even-perfect-numbers", "hexagonal-numbers", "even-perfect-numbers-triangular-hexagonal"),
  equal("perfect-numbers", "union", ["even-perfect-numbers", "odd-perfect-numbers"], "products-coproducts-of-sets"),

  /* ── congruences and squares ── */
  subset("numbers-1-mod-4", "odd-numbers", "residue-classes-density"),
  subset("numbers-3-mod-4", "odd-numbers", "residue-classes-density"),
  subset("sums-of-two-squares", "sums-of-three-squares", "sums-of-three-squares"),
  subset("square-numbers", "sums-of-two-squares", "sums-of-two-squares"),
  disjoint("sums-of-two-squares", "numbers-3-mod-4", "sums-of-two-squares"),

  /* ── figurates ── */
  subset("hexagonal-numbers", "triangular-numbers", "hexagonal-in-triangular"),
  subset("centered-nonagonal-numbers", "triangular-numbers", "centered-polygonal-numbers"),
  subset("pronic-numbers", "even-numbers", "pronic-numbers"),
  disjoint("square-numbers", "pronic-numbers", "pronic-numbers"),
  equal("centered-octagonal-numbers", "intersection", ["square-numbers", "odd-numbers"], "centered-polygonal-numbers"),

  /* ── digits and binary expansions ── */
  subset("repunit-numbers", "decimal-palindromes", "repunits-are-palindromes"),
  subset("dudeney-numbers", "cube-numbers", "dudeney-numbers-finite"),
  subset("mersenne-numbers", "binary-palindromes", "binary-palindromes-count"),
  subset("powers-of-two", "fibbinary-numbers", "fibbinary-numbers-count"),
  subset("powers-of-two", "odious-numbers", "evil-odious-density-half"),
  disjoint("twin-primes", "isolated-primes", "special-primes-inclusions"),

  /* ── parities, residues and sums of squares ── */
  subset("prime-numbers", "odd-numbers", "parities-and-residues-of-sequences", [2]),
  ...["mersenne-numbers", "woodall-numbers", "cullen-numbers", "leonardo-numbers", "powers-of-three",
    "centered-hexagonal-numbers", "centered-cube-numbers", "fermat-pseudoprimes-base-2",
    "fermat-numbers", "repunit-numbers", "delannoy-numbers", "fubini-numbers"]
    .map((id) => subset(id, "odd-numbers", "parities-and-residues-of-sequences")),
  ...["centered-square-numbers", "star-numbers", "centered-octagonal-numbers"]
    .map((id) => subset(id, "numbers-1-mod-4", "parities-and-residues-of-sequences")),
  subset("wagstaff-primes", "numbers-3-mod-4", "parities-and-residues-of-sequences"),
  subset("wagstaff-primes", "jacobsthal-numbers", "parities-and-residues-of-sequences"),
  ...["mersenne-numbers", "woodall-numbers", "repunit-numbers"]
    .map((id) => subset(id, "numbers-3-mod-4", "parities-and-residues-of-sequences", [1])),
  subset("woodall-numbers", "three-squares-exceptions", "parities-and-residues-of-sequences", [1]),
  subset("repunit-numbers", "three-squares-exceptions", "parities-and-residues-of-sequences", [1, 11]),
  subset("fermat-numbers", "binary-palindromes", "parities-and-residues-of-sequences"),
  subset("fermat-numbers", "evil-numbers", "parities-and-residues-of-sequences"),
  subset("centered-square-numbers", "sums-of-two-squares", "parities-and-residues-of-sequences"),
  subset("powers-of-two", "sums-of-two-squares", "parities-and-residues-of-sequences"),
  subset("powers-of-three", "sums-of-three-squares", "parities-and-residues-of-sequences"),
  subset("numbers-1-mod-4", "sums-of-three-squares", "sums-of-three-squares"),
  subset("cullen-numbers", "sums-of-three-squares", "sums-of-three-squares"),
  subset("fermat-numbers", "sums-of-three-squares", "sums-of-three-squares"),
  subset("wagstaff-primes", "sums-of-three-squares", "sums-of-three-squares"),

  /* ── deficient and composite numbers ── */
  ...["prime-powers", "powers-of-two", "powers-of-three"]
    .map((id) => subset(id, "deficient-numbers", "deficient-and-composite-inclusions")),
  subset("multiperfect-numbers", "abundant-numbers", "deficient-and-composite-inclusions"),
  subset("kaprekar-constants", "composite-numbers", "kaprekar-constants-infinite"),
  ...["perfect-numbers", "abundant-numbers", "amicable-numbers", "betrothed-numbers"]
    .map((id) => subset(id, "composite-numbers", "deficient-and-composite-inclusions")),
  subset("primorials", "squarefree-numbers", "elementary-factorization-inclusions"),
  ...["semiprime-numbers", "sphenic-numbers", "achilles-numbers"]
    .map((id) => subset(id, "composite-numbers", "elementary-factorization-inclusions")),

  /* ── maps ── */
  map("sophie-germain-primes", "safe-primes", "x \\mapsto 2x + 1", "x => 2 * x + 1", "sophie-germain-open"),
  map("mersenne-primes", "even-perfect-numbers", "x \\mapsto \\dfrac{x(x+1)}{2}", "x => x * (x + 1) / 2", "euclid-euler-perfect-numbers"),
  map("triangular-numbers", "pronic-numbers", "x \\mapsto 2x", "x => 2 * x", "pronic-numbers"),
  ...CENTERED.map(([to, c]) =>
    map("triangular-numbers", to, `x \\mapsto ${c}x + 1`, `x => ${c} * x + 1`, "centered-polygonal-numbers", { missing: [1] })),
  map("powers-of-two", "mersenne-numbers", "x \\mapsto x - 1", "x => x - 1", "powers-of-two-translations", { skip: [1] }),
  map("powers-of-two", "thabit-numbers", "x \\mapsto 3x - 1", "x => 3 * x - 1", "powers-of-two-translations"),
  map("woodall-numbers", "cullen-numbers", "x \\mapsto x + 2", "x => x + 2", "cullen-woodall-translation", { missing: [1] }),
  map("numbers-1-mod-4", "numbers-3-mod-4", "x \\mapsto x + 2", "x => x + 2", "residue-classes-density"),
  map("even-numbers", "odd-numbers", "x \\mapsto x - 1", "x => x - 1", "residue-classes-density"),
  map("evil-numbers", "odious-numbers", "x \\mapsto x \\oplus 1", "x => x ^ 1", "evil-odious-density-half"),
];

export const PARTITIONS = [
  { id: "parity", whole: "naturals", parts: ["even-numbers", "odd-numbers"], extra: [], proof: "residue-classes-density" },
  { id: "odd-by-mod-4", whole: "odd-numbers", parts: ["numbers-1-mod-4", "numbers-3-mod-4"], extra: [], proof: "residue-classes-density" },
  { id: "primes-by-mod-4", whole: "prime-numbers", parts: ["pythagorean-primes", "primes-3-mod-4"], extra: [2], proof: "residue-classes-density" },
  { id: "primes-and-composites", whole: "naturals", parts: ["prime-numbers", "composite-numbers"], extra: [1], proof: "primes-composites-partition" },
  { id: "abundancy", whole: "naturals", parts: ["perfect-numbers", "abundant-numbers", "deficient-numbers"], extra: [], proof: "abundant-deficient-infinite" },
  { id: "three-squares", whole: "naturals", parts: ["sums-of-three-squares", "three-squares-exceptions"], extra: [], proof: "sums-of-three-squares" },
  { id: "totients", whole: "naturals", parts: ["totient-numbers", "nontotient-numbers"], extra: [], proof: "totients-parity" },
  { id: "binary-weight", whole: "naturals0", parts: ["evil-numbers", "odious-numbers"], extra: [], proof: "evil-odious-density-half" },
];

export const RELATION_TYPES = {
  subset: "Is contained in",
  equal: "Is equal to",
  disjoint: "Is disjoint from",
  map: "Maps to",
};
