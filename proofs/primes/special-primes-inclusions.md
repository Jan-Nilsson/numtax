# Special primes are primes, and other elementary inclusions

## Definitions

The sets are those of the Sets page. A prime \(p\) is listed by its lower member when the pattern is a pair.

- **Twin, cousin and sexy primes**: primes \(p\) such that \(p+2\), \(p+4\) and \(p+6\) respectively is also prime.
- **Prime triplets**: the primes that belong to a triple of primes \((p,p+2,p+6)\) or \((p,p+4,p+6)\), all three members being listed. **Prime quadruplets**: the primes that belong to a quadruple of primes \((p,p+2,p+6,p+8)\), all four members being listed.
- **Chen primes**: primes \(p\) such that \(p+2\) is prime or a product of exactly two primes.
- **Sophie Germain primes**: primes \(p\) with \(2p+1\) prime. **Safe primes**: primes \(p\) with \((p-1)/2\) prime.
- **Isolated primes**: primes \(p\) such that neither \(p-2\) nor \(p+2\) is prime.
- **Emirps**: primes whose decimal reversal is a different prime. **Factorial primes**: primes of the form \(k!\pm1\). **Wagstaff primes**: primes of the form \((2^q+1)/3\) with \(q\) an odd prime. **Pillai primes**: primes \(p\) for which \(k!\equiv-1\pmod p\) for some \(0<k<p\) with \(p\not\equiv1\pmod k\). **Wilson primes**: primes with \((p-1)!\equiv-1\pmod{p^2}\). **Wieferich primes**: odd primes with \(p^2\mid2^{p-1}-1\).
- **Pythagorean primes**: the primes \(\equiv1\pmod4\). **Primes congruent to 3 modulo 4**: the primes \(\equiv3\pmod4\).
- A **composite** number is an integer greater than \(1\) that is not prime. **Fermat pseudoprimes to base 2**: odd composite \(n\) with \(2^{n-1}\equiv1\pmod n\). **Carmichael numbers**: composite \(n\) with \(a^{n-1}\equiv1\pmod n\) for every \(a\) coprime to \(n\).

## Theorem

1. Each of the following sets is contained in the set of primes: the twin, cousin, sexy, triplet, quadruplet, Chen, Sophie Germain, safe, isolated, emirp, factorial, Wagstaff, Pillai, Wilson and Wieferich primes.
2. Every twin prime is a Chen prime.
3. Every prime quadruplet member is a prime triplet member.
4. No twin prime is an isolated prime: the two sets are disjoint.
5. Every safe prime other than \(5\) is congruent to \(3\) modulo \(4\).
6. The Pythagorean primes are congruent to \(1\) modulo \(4\) and the primes \(3\bmod4\) are congruent to \(3\) modulo \(4\).
7. The Fermat pseudoprimes to base \(2\) are composite, and no Fermat pseudoprime or Carmichael number is prime.

## Proof

**(1)** In every definition above the number listed is required to be a prime, and the rest of the definition adds a condition on it; for the triplets and quadruplets the members listed belong to a tuple of primes. So each set consists of primes.

**(2)** If \(p\) is a twin prime then \(p+2\) is prime, which is the first alternative in the definition of a Chen prime.

**(3)** Let \(p,p+2,p+6,p+8\) be a prime quadruple. The triple \((p,p+2,p+6)\) has the first shape, so \(p\), \(p+2\) and \(p+6\) are triplet members. The triple \((p+2,p+6,p+8)\) is of the form \((q,q+4,q+6)\) with \(q=p+2\), the second shape, so \(p+8\) is a triplet member too. Hence all four members of the quadruple belong to the triplets.

**(4)** If \(p\) is a twin prime then \(p+2\) is prime, whereas an isolated prime requires \(p+2\) not to be prime. No prime satisfies both.

**(5)** Let \(p\) be safe, so \(q=(p-1)/2\) is prime and \(p=2q+1\). If \(q=2\) then \(p=5\). Otherwise \(q\) is an odd prime, \(q=2m+1\), and \(p=2(2m+1)+1=4m+3\equiv3\pmod4\).

**(6)** This is part of the definitions.

**(7)** A Fermat pseudoprime to base \(2\) is composite by definition, and so is a Carmichael number. A composite number is not prime, so these sets contain no prime. \(\square\)

## Remark

All the inclusions are strict. The prime \(13\) is a Chen prime (\(15=3\cdot5\)) and is not a lower twin prime; \(37\) belongs to the triplet \((37,41,43)\) and to no quadruplet; \(19\equiv3\pmod 4\) is not safe (\(9\) is not prime). The question of whether the twin, cousin, sexy, Sophie Germain, factorial, Wagstaff, Pillai, Wilson or Wieferich primes are infinite is a separate matter, and for most of them it is open; the documents on each of them record what is known.
