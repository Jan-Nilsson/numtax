# The Mersenne numbers preserve divisibility and greatest common divisors

## Definitions

\(\mathbf{D}\) is the category whose objects are the positive integers, with one arrow \(m\to n\) when \(m\mid n\) and none otherwise. It is thin. Its **product** of \(m\) and \(n\) is \(\gcd(m,n)\): it divides both, and every common divisor divides it. Its **coproduct** is \(\operatorname{lcm}(m,n)\), and \(1\) is an **initial object** (it divides everything). A functor \(\mathbf{D}\to\mathbf{D}\) is a map \(f\) with \(m\mid n\Rightarrow f(m)\mid f(n)\).

Put \(M(n)=2^n-1\), and \(M(0)=0\).

## Theorem

(1) \(M\) is a functor \(\mathbf{D}\to\mathbf{D}\): if \(m\mid n\) then \(2^m-1\mid 2^n-1\). It preserves the initial object: \(M(1)=1\).

(2) \(M\) preserves products: \(\gcd(2^m-1,\,2^n-1)=2^{\gcd(m,n)}-1\) for all \(m,n\ge1\).

(3) \(M\) does not preserve coproducts: \(M(\operatorname{lcm}(2,3))=M(6)=63\), while \(\operatorname{lcm}(M(2),M(3))=\operatorname{lcm}(3,7)=21\).

(4) \(M\) reflects divisibility: if \(2^m-1\mid 2^n-1\), then \(m\mid n\). So \(M\) is a full embedding of \(\mathbf{D}\) into itself.

## Proof

(1) Let \(n=mk\) and \(x=2^m\). Then \(2^n-1=x^k-1=(x-1)(x^{k-1}+\dots+x+1)\), a multiple of \(x-1=2^m-1\).

(2) For \(m>n\ge1\),
\[
2^m-1=2^{m-n}\,(2^n-1)+(2^{m-n}-1),
\]
so \(\gcd(2^m-1,2^n-1)=\gcd(2^{m-n}-1,2^n-1)\). This is one step of Euclid's algorithm applied to the exponents \((m,n)\mapsto(m-n,n)\), which leaves \(\gcd(m,n)\) unchanged. By induction on \(m+n\) the claim reduces to the case of equal exponents, where it is clear, or to an exponent \(0\), where \(\gcd(0,2^d-1)=2^d-1\) and \(\gcd(0,d)=d\).

(3) is the computation shown.

(4) If \(2^m-1\mid2^n-1\), then by (2) \(2^m-1=\gcd(2^m-1,2^n-1)=2^{\gcd(m,n)}-1\), so \(\gcd(m,n)=m\) because \(k\mapsto2^k-1\) is strictly increasing; that is, \(m\mid n\). \(\square\)

## Consequences

- The contrapositive of (1) is the familiar fact that if \(2^n-1\) is prime then \(n\) is prime (the statement on Mersenne prime exponents): a proper divisor \(m\) of \(n\) with \(1<m<n\) gives the proper divisor \(2^m-1\) of \(2^n-1\).
- (2) says more: Mersenne numbers with coprime exponents are coprime, since \(\gcd(2^m-1,2^n-1)=2^1-1=1\).
- The Numtax test suite checks (1), (2) and (4) for all \(m,n\le200\) with exact arithmetic; that is a check of the code, the proof above is the reason.
