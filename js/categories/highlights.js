/*
 * Numtax — highlights for the overview of the Categories page
 *
 * A few established inclusions that are not obvious from the definitions.
 * scripts/check-categories.mjs fails if any of them stops being established;
 * the counterexamples that come late are chosen by that script from the data.
 * Text between dollar signs is typeset as TeX.
 */

export const NOT_OBVIOUS = [
  { from: "wagstaff-primes", to: "jacobsthal-numbers", note: "$(2^q+1)/3$ is the Jacobsthal number $J_q$ for odd $q$." },
  { from: "woodall-primes", to: "three-squares-exceptions", note: "They are $\\equiv 7 \\pmod 8$, so none is a sum of three squares." },
  { from: "kaprekar-constants", to: "composite-numbers", note: "Each one is a multiple of 9 larger than 9." },
  { from: "even-perfect-numbers", to: "hexagonal-numbers", note: "$2^{p-1}(2^p-1)$ is the hexagonal number with index $2^{p-1}$." },
  { from: "fermat-numbers", to: "binary-palindromes", note: "In base 2, $2^{2^k}+1$ is written 10…01." },
  { from: "carmichael-numbers", to: "squarefree-numbers", note: "By Korselt's criterion; they are odd as well." },
];
