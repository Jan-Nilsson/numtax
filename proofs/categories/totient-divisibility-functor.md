# Euler's totient preserves divisibility but not greatest common divisors

## Definitions

\(\mathbf{D}\) is the category of the positive integers under divisibility (see the statement on Mersenne numbers). \(\varphi(n)\) counts the integers from \(1\) to \(n\) coprime to \(n\); for \(n=\prod p^{a_p}\),
\[
\varphi(n)=\prod_{p\mid n}p^{a_p-1}(p-1).
\]

## Theorem

(1) \(\varphi\) is a functor \(\mathbf{D}\to\mathbf{D}\): if \(m\mid n\) then \(\varphi(m)\mid\varphi(n)\). It preserves the initial object, \(\varphi(1)=1\).

(2) \(\varphi(\gcd(m,n))\) always divides \(\gcd(\varphi(m),\varphi(n))\), but \(\varphi\) does not preserve products: \(\varphi(\gcd(4,6))=\varphi(2)=1\), while \(\gcd(\varphi(4),\varphi(6))=\gcd(2,2)=2\).

(3) \(\varphi\) does not preserve coproducts: \(\varphi(\operatorname{lcm}(3,4))=\varphi(12)=4\), while \(\operatorname{lcm}(\varphi(3),\varphi(4))=\operatorname{lcm}(2,2)=2\).

## Proof

(1) Let \(m\mid n\), so every prime \(p\) of \(m\) divides \(n\), with exponents \(1\le b_p\le a_p\). Then \(p^{b_p-1}(p-1)\) divides \(p^{a_p-1}(p-1)\), and
\[
\varphi(m)=\prod_{p\mid m}p^{b_p-1}(p-1)\ \Big|\ \prod_{p\mid m}p^{a_p-1}(p-1)\ \Big|\ \prod_{p\mid n}p^{a_p-1}(p-1)=\varphi(n),
\]
the last divisibility because the primes of \(n\) that do not divide \(m\) only add factors.

(2) \(\gcd(m,n)\) divides \(m\) and \(n\), so by (1) \(\varphi(\gcd(m,n))\) divides \(\varphi(m)\) and \(\varphi(n)\), hence their gcd. This holds for any functor between thin categories with products: the image of a product maps to the product of the images. The example shows that the arrow can fail to be an equality.

(3) is the computation shown. \(\square\)

## Remark

So among the three classical functors of this kind, \(n\mapsto2^n-1\) and \(n\mapsto F_n\) preserve greatest common divisors and \(\varphi\) does not. For \(2^n-1\) and \(F_n\) the gcd identity is a theorem about Lucas sequences. \(\varphi\) is multiplicative and is a functor because \(\varphi(p^k)\mid\varphi(p^{k+1})\) along each prime, but its values at different primes are not coprime: \(\varphi(3)=\varphi(4)=2\) although \(\gcd(3,4)=1\). A multiplicative functor whose values at each prime \(p\) are powers of \(p\), such as the radical, does preserve gcd (statement on functors of the divisibility category).
