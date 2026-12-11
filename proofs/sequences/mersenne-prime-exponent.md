# A Mersenne number that is prime has a prime exponent

## Definitions

\(M_k=2^k-1\) for \(k\ge 1\).

## Theorem

If \(M_k\) is prime, then \(k\) is prime. Equivalently, the set of prime Mersenne numbers is contained in \(\{2^p-1 : p \text{ prime}\}\). The converse is false.

## Proof

Suppose \(k\) is not prime. If \(k=1\), then \(M_1=1\) is not prime. Otherwise \(k=ab\) with \(a,b\ge 2\). Using the factorization of \(y^b-1\) with \(y=2^a\),

\[
2^{k}-1=(2^a)^b-1=(2^a-1)\left(1+2^a+2^{2a}+\cdots+2^{(b-1)a}\right).
\]

The first factor satisfies \(3\le 2^a-1<2^k-1\) because \(2\le a<k\). The second factor is at least \(1+2^a>1\). So \(M_k\) is a product of two integers greater than \(1\), hence composite. Taking the contrapositive gives the theorem.

**The converse is false.** \(M_{11}=2047=23\cdot 89\), although \(11\) is prime. \(\square\)

## Consequences in Numtax

The Mersenne numbers of Numtax are a sparse set (about \(\log_2 x\) members up to \(x\)). The Wagstaff primes are the analogous family \((2^q+1)/3\), also with prime exponent. Together with the Euclid–Euler theorem, this result connects the Mersenne numbers to the perfect numbers.
