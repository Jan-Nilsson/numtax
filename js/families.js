/*
 * Numtax — Families
 *
 * The one taxonomy shared by the property registry (js/registry.js), the Sets
 * catalogue (js/sets/registry.js) and the Proofs library (js/proofs/registry.js).
 *
 */

/*
 * Families group the sets and properties by the kind of mathematics they use. Each
 * family is split into subfamilies, and every property belongs to exactly one
 * subfamily. (The Categories page of the site is about category theory, which
 * is a different thing: the word "family" is used here to keep the two apart.)
 */
export const FAMILIES = {
  primes: {
    label: 'Primes',
    description: 'Prime numbers, their constellations and special forms, and the composite numbers that imitate them.',
    subfamilies: {
      basic: 'Prime numbers',
      constellations: 'Prime constellations',
      neighbours: 'Primes and their neighbours',
      'special-forms': 'Primes of special form',
      congruence: 'Congruence-defined primes',
      digits: 'Digit-defined primes',
      pseudoprimes: 'Pseudoprimes'
    }
  },
  factorization: {
    label: 'Factorization',
    description: 'Integers classified by the number, multiplicity, or exponents of their prime factors.',
    subfamilies: {
      count: 'Number of prime factors',
      exponents: 'Exponent patterns',
      smooth: 'Smooth numbers'
    }
  },
  divisors: {
    label: 'Divisors',
    description: 'Integers classified by their divisors: divisor sums, record holders, practical numbers and Euler’s totient.',
    subfamilies: {
      sums: 'Divisor sums',
      pairs: 'Amicable pairs',
      records: 'Record holders',
      structure: 'Divisor structure',
      totients: 'Euler’s totient'
    }
  },
  congruences: {
    label: 'Congruences',
    description: 'Integers defined by residue classes and by representations as sums of squares.',
    subfamilies: {
      classes: 'Parity and residue classes',
      squares: 'Sums of squares'
    }
  },
  figurates: {
    label: 'Figurates',
    description: 'Integers defined by polygonal, centered, pyramidal, polyhedral or simplex counting formulas.',
    subfamilies: {
      polygonal: 'Polygonal numbers',
      centered: 'Centered polygonal numbers',
      solids: 'Solid and simplex numbers'
    }
  },
  sequences: {
    label: 'Sequences',
    description: 'Integers occurring as values of named recurrence, combinatorial, factorial, or exponential sequences.',
    subfamilies: {
      recurrences: 'Linear recurrences',
      combinatorial: 'Combinatorial sequences',
      factorials: 'Factorials and primorials',
      powers: 'Powers and exponential forms'
    }
  },
  digits: {
    label: 'Digits',
    description: 'Integers defined by their numeral representation in a specified base, including binary.',
    subfamilies: {
      arithmetic: 'Digit arithmetic',
      patterns: 'Digit patterns',
      binary: 'Binary expansion'
    }
  }
};

/** Position of each family and subfamily, for sorting. */
export const FAMILY_ORDER = Object.keys(FAMILIES);

export function subfamilyOrder(family) {
  return Object.keys(FAMILIES[family]?.subfamilies ?? {});
}
