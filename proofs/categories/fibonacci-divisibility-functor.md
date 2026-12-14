# The Fibonacci numbers preserve divisibility and greatest common divisors

## Definitions

\(\mathbf{D}\) is the category of the positive integers under divisibility, in which the product of \(m\) and \(n\) is \(\gcd(m,n)\) and the coproduct is \(\operatorname{lcm}(m,n)\) (see the statement on Mersenne numbers). \(F_0=0\), \(F_1=1\), \(F_{n+1}=F_n+F_{n-1}\).

## Theorem

(1) \(n\mapsto F_n\) is a functor \(\mathbf{D}\to\mathbf{D}\): if \(m\mid n\) then \(F_m\mid F_n\).

(2) It preserves products (strong divisibility): \(\gcd(F_m,F_n)=F_{\gcd(m,n)}\) for all \(m,n\ge1\).

(3) It does not preserve coproducts: \(F_{\operatorname{lcm}(3,4)}=F_{12}=144\), while \(\operatorname{lcm}(F_3,F_4)=\operatorname{lcm}(2,3)=6\).

(4) From index \(3\) on it reflects divisibility: if \(m\ge3\) and \(F_m\mid F_n\), then \(m\mid n\). Without the restriction it does not, since \(F_2=1\) divides \(F_3=2\).

## Proof

We use two facts.

**Lemma 1.** \(F_{a+b}=F_{a+1}F_b+F_aF_{b-1}\) for \(a\ge0\), \(b\ge1\). Both sides satisfy the Fibonacci recurrence in \(b\) and agree for \(b=1\) and \(b=2\) (this is Lemma 1 of the statement on Fibonacci primes).

**Lemma 2.** \(\gcd(F_n,F_{n+1})=1\). Indeed \(\gcd(F_{n+1},F_n)=\gcd(F_n+F_{n-1},F_n)=\gcd(F_n,F_{n-1})\), and going down to \(\gcd(F_1,F_0)=\gcd(1,0)=1\).

(1) This is Lemma 2 of the statement on Fibonacci primes: by Lemma 1, \(F_{(k+1)m}=F_{km+1}F_m+F_{km}F_{m-1}\), so \(F_m\mid F_{km}\) implies \(F_m\mid F_{(k+1)m}\).

(2) Let \(m>n\ge1\). Lemma 1 with \(a=m-n\), \(b=n\) gives \(F_m=F_{m-n+1}F_n+F_{m-n}F_{n-1}\), so
\[
\gcd(F_m,F_n)=\gcd(F_{m-n}F_{n-1},\,F_n)=\gcd(F_{m-n},\,F_n),
\]
the last step because \(F_{n-1}\) is coprime to \(F_n\) (Lemma 2). As for the Mersenne numbers, this is Euclid's algorithm on the indices, which ends at \(\gcd(F_0,F_d)=F_d\) with \(d=\gcd(m,n)\).

(3) is the computation shown.

(4) If \(F_m\mid F_n\), then by (2) \(F_m=\gcd(F_m,F_n)=F_{\gcd(m,n)}\). The Fibonacci numbers are strictly increasing from index \(2\), and \(F_d=F_m\ge F_3=2\) forces \(d\ge3\); so \(\gcd(m,n)=m\), that is, \(m\mid n\). \(\square\)

## Remarks

- The functor is not injective on objects, \(F_1=F_2=1\); a functor need not be.
- The contrapositive of (1) gives the necessary condition for Fibonacci primes proved in this library: \(F_n\) prime and \(n\ne4\) force \(n\) prime.
- The same properties hold for every Lucas sequence with coprime parameters (see the statement on Lucas sequences), which covers the Mersenne, Pell and Jacobsthal numbers.
