# The Euclid–Euler theorem on even perfect numbers

## Definitions

\(\sigma(n)\) is the sum of the positive divisors of \(n\), a multiplicative function: \(\sigma(ab)=\sigma(a)\sigma(b)\) when \(\gcd(a,b)=1\). A number \(n\) is *perfect* if \(\sigma(n)=2n\).

## Theorem

An even integer \(N\) is perfect if and only if \(N=2^{p-1}(2^p-1)\) where \(2^p-1\) is prime.

## Proof

**Euclid's direction.** Let \(M=2^p-1\) be prime and \(N=2^{p-1}M\). Since \(M\) is odd, \(\gcd(2^{p-1},M)=1\), so

\[
\sigma(N)=\sigma(2^{p-1})\,\sigma(M)=\left(1+2+\cdots+2^{p-1}\right)(M+1)=(2^p-1)\cdot 2^p=2\cdot 2^{p-1}M=2N.
\]

**Euler's direction.** Let \(N\) be even and perfect, and write \(N=2^{a}m\) with \(a\ge 1\) and \(m\) odd. Then

\[
\sigma(N)=(2^{a+1}-1)\,\sigma(m)=2N=2^{a+1}m.
\]

Since \(\gcd(2^{a+1}-1,\,2^{a+1})=1\), the number \(2^{a+1}-1\) divides \(m\). Write \(m=(2^{a+1}-1)c\). Substituting gives \(\sigma(m)=2^{a+1}c\).

Suppose \(c>1\). Then \(1\), \(c\) and \(m\) are three distinct divisors of \(m\), so

\[
\sigma(m)\ \ge\ 1+c+m=1+c+(2^{a+1}-1)c=1+2^{a+1}c\ >\ 2^{a+1}c,
\]

contradicting \(\sigma(m)=2^{a+1}c\). Therefore \(c=1\), \(m=2^{a+1}-1\) and \(\sigma(m)=2^{a+1}=m+1\). A number \(m>1\) with \(\sigma(m)=m+1\) has no divisors other than \(1\) and \(m\), so \(m\) is prime. With \(p=a+1\) we get \(N=2^{p-1}(2^p-1)\) with \(2^p-1\) prime. \(\square\)

## Consequences in Numtax

By the Mersenne exponent result, \(p\) must itself be prime. Even perfect numbers therefore correspond one-to-one with Mersenne primes, so there are infinitely many of them if and only if there are infinitely many Mersenne primes, which is open. Whether an odd perfect number exists is also open.

## References

Euclid, *Elements*, Book IX, Proposition 36. L. Euler, posthumous publication (1849).
