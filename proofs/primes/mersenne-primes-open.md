# Are there infinitely many Mersenne primes?

## Statement

A **Mersenne prime** is a prime of the form \(2^p-1\). It is not known whether there are infinitely many. By the Euclid–Euler theorem (in this library) the question is equivalent to whether there are infinitely many **even perfect numbers**: the map \(2^p-1\mapsto2^{p-1}(2^p-1)\) is a bijection between the two sets.

## What is known

- More than fifty Mersenne primes are known; the search is distributed (GIMPS).
- The Lenstra–Pomerance–Wagstaff heuristic predicts infinitely many, with about \((e^{\gamma}/\ln2)\ln y\) Mersenne primes having exponent \(p\le y\). This is a conjecture.
- A necessary condition that is proved: if \(2^n-1\) is prime then \(n\) is prime.

## Status in Numtax

Open. The Mersenne primes and the even perfect numbers have the same cardinality, so they are finite or infinite together. The Wagstaff primes \((2^q+1)/3\) are an analogous family with the same restriction to prime exponents, but no equivalence with the Mersenne primes is known: their infinitude is a separate open question.
