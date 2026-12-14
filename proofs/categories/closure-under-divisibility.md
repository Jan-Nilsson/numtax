# Sets closed under divisors or under multiples

## Definitions

\(\mathbf{D}\) is the category of the positive integers under divisibility, and \(\mathbf{2}\) the category with two objects \(0,1\) and one arrow \(0\to1\). A set \(S\) of positive integers is **closed under divisors** if \(n\in S\) and \(d\mid n\) imply \(d\in S\), and **closed under multiples** if \(n\in S\) and \(n\mid m\) imply \(m\in S\). For a set of the catalogue that contains \(0\), only its positive members count. We write \(\chi_S\) for the indicator of \(S\) (\(1\) on \(S\), \(0\) elsewhere), \(\sigma(n)\) for the sum of the divisors of \(n\) and \(h(n)=\sigma(n)/n\) for its **abundancy index**. A number is deficient, perfect or abundant when \(h(n)<2\), \(h(n)=2\) or \(h(n)>2\).

## Theorem

1. \(S\) is closed under multiples if and only if \(\chi_S\) is a functor \(\mathbf{D}\to\mathbf{2}\), and closed under divisors if and only if \(\chi_S\) is a functor \(\mathbf{D}^{\mathrm{op}}\to\mathbf{2}\), a presheaf on \(\mathbf{D}\) with values in \(\mathbf{2}\) (such a set is also called a sieve, or an order ideal). Only \(\varnothing\) and the set of all positive integers are closed under both.
2. **The abundancy index is a functor.** \(h\) is a functor from \(\mathbf{D}\) to the rational numbers ordered by \(\le\), and it strictly increases along proper divisibility: if \(d\mid n\) and \(d<n\), then \(h(d)<h(n)\).
3. Consequently the deficient numbers are closed under divisors, the abundant numbers are closed under multiples, and no perfect number divides another: a multiple of a perfect number \(n\), other than \(n\), is abundant.
4. The squarefree numbers, the odd numbers, the powers of \(2\), the powers of \(3\) and the \(5\)-smooth numbers are closed under divisors. The even numbers and the composite numbers are closed under multiples.
5. The composite numbers are exactly the multiples of the semiprimes, and the semiprimes are the minimal composite numbers under divisibility.

## Proof

**(1)** A functor \(\mathbf{D}\to\mathbf{2}\) must send each arrow \(m\to n\) to an arrow \(\chi_S(m)\to\chi_S(n)\), and the only pair without an arrow is \(1\to0\); so the condition is that \(m\in S\) and \(m\mid n\) imply \(n\in S\). The contravariant case is the same with the arrows reversed. If \(S\) is closed under both and contains some \(n\), then \(1\in S\) because \(1\mid n\), and then every \(m\in S\) because \(1\mid m\).

**(2)** As \(d\) runs over the divisors of \(n\), so does \(n/d\); hence
\[
h(n)=\sum_{d\mid n}\frac dn=\sum_{e\mid n}\frac1e .
\]
If \(d\mid n\), every divisor of \(d\) is a divisor of \(n\), so \(h(d)\le h(n)\); if moreover \(d<n\), the term \(1/n\) appears in \(h(n)\) and not in \(h(d)\), so \(h(d)<h(n)\).

**(3)** If \(n\) is deficient and \(d\mid n\), then \(h(d)\le h(n)<2\). If \(n\) is abundant and \(n\mid m\), then \(h(m)\ge h(n)>2\). If \(n\) is perfect, \(n\mid m\) and \(m\ne n\), then \(h(m)>h(n)=2\).

**(4)** If \(n\) is squarefree and \(d\mid n\), a square \(e^2>1\) dividing \(d\) would divide \(n\). A divisor of an odd number is odd. By unique factorization the divisors of \(2^a\), \(3^b\) and \(2^a3^b5^c\) are the \(2^{a'}\), the \(3^{b'}\) and the \(2^{a'}3^{b'}5^{c'}\) with smaller or equal exponents. If \(2\mid n\) and \(n\mid m\), then \(2\mid m\). If \(n\) is composite it has a divisor \(e\) with \(1<e<n\); if \(n\mid m\), then \(e\mid m\) and \(1<e<n\le m\), so \(m\) is composite.

**(5)** A semiprime \(pq\) (primes \(p\le q\)) has the divisors \(1,p,q,pq\), and none of \(1,p,q\) is composite, so it is minimal. If \(n\) is composite, write \(n=pr\) with \(p\) prime and \(r>1\), and let \(q\) be a prime factor of \(r\); then the semiprime \(pq\) divides \(n\). Conversely every multiple of a semiprime is composite by (4). \(\square\)

## In Numtax

The Categories page records for each catalogued set whether it is closed under divisors or under multiples. The sets of (3) and (4) are the ones proved to be. For every other set the page shows a counterexample, a member with a divisor or a multiple outside the set, found by a search; a search can refute closure, never prove it. The odd perfect numbers are closed under both exactly when there are none, an open problem.
