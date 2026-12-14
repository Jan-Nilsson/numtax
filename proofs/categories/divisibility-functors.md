# Functors of the divisibility category

## Definitions

\(\mathbf{D}\) is the category whose objects are the positive integers, with one arrow \(m\to n\) when \(m\mid n\). It is thin; the product of \(m\) and \(n\) is \(\gcd(m,n)\), the coproduct is \(\operatorname{lcm}(m,n)\), and \(1\) is an initial object. \(\mathbf{L}\) is the category of the positive integers with an arrow \(m\to n\) when \(m\le n\).

A functor between thin categories is a map \(f\) on objects such that every arrow \(x\to y\) gives an arrow \(f(x)\to f(y)\); for \(f:\mathbf{D}\to\mathbf{D}\) this says \(m\mid n\Rightarrow f(m)\mid f(n)\). Such an \(f\) **preserves products** if \(f(\gcd(m,n))=\gcd(f(m),f(n))\), **preserves coproducts** if \(f(\operatorname{lcm}(m,n))=\operatorname{lcm}(f(m),f(n))\), and **reflects divisibility** (is full) if \(f(m)\mid f(n)\Rightarrow m\mid n\). A function \(f\) is **multiplicative** if \(f(1)=1\) and \(f(mn)=f(m)f(n)\) whenever \(\gcd(m,n)=1\). We write \(v_p(n)\) for the exponent of the prime \(p\) in \(n\), \(\operatorname{rad}(n)=\prod_{p\mid n}p\) for the radical, \(\sigma(n)\) for the sum and \(\tau(n)\) for the number of the divisors of \(n\).

## Theorem

1. **Multiplicative functors.** A multiplicative \(f\) is a functor \(\mathbf{D}\to\mathbf{D}\) if and only if \(f(p^k)\mid f(p^{k+1})\) for every prime \(p\) and every \(k\ge0\).
2. If moreover every \(f(p^k)\) is a power of \(p\), then \(f\) preserves products and coproducts.
3. **Examples.** The powers \(n\mapsto n^c\) (\(c\ge1\)) and the radical satisfy (1) and (2). Euler's \(\varphi\) satisfies (1) but preserves neither products nor coproducts (statement on the totient). \(\sigma\) and \(\tau\) are not functors: \(2\mid4\), but \(\sigma(2)=3\nmid7=\sigma(4)\) and \(\tau(2)=2\nmid3=\tau(4)\).
4. **Reflecting divisibility.** \(n\mapsto cn\) and \(n\mapsto n^c\) reflect divisibility; the radical, \(\varphi\) and \(n\mapsto n!\) do not: \(\operatorname{rad}(4)\mid\operatorname{rad}(2)\), \(\varphi(3)\mid\varphi(4)\) and \(2!\mid3!\).
5. **Through the usual order.** The identity on objects is a functor \(U:\mathbf{D}\to\mathbf{L}\), faithful but not full, and \(n\mapsto n!\) is a functor \(\mathbf{L}\to\mathbf{D}\). Their composite \(n\mapsto n!\) is a functor \(\mathbf{D}\to\mathbf{D}\) that preserves neither products nor coproducts: \(\gcd(2,3)!=1\) but \(\gcd(2!,3!)=2\), and \(\operatorname{lcm}(2,3)!=720\) but \(\operatorname{lcm}(2!,3!)=6\).
6. **Natural transformations.** For functors \(F,G:\mathbf{D}\to\mathbf{D}\) there is a natural transformation \(F\Rightarrow G\) if and only if \(F(n)\mid G(n)\) for every \(n\), and then there is exactly one. So \(\operatorname{rad}\Rightarrow\mathrm{id}\Rightarrow(n\mapsto n^2)\), while there is none between \(\varphi\) and the identity, in either direction.
7. **Divisors as a set: the Yoneda embedding.** Sending \(n\) to its set of positive divisors \(\operatorname{Div}(n)\) is a functor from \(\mathbf{D}\) to the subsets of the positive integers ordered by inclusion. It is full and faithful, \(m\mid n\iff\operatorname{Div}(m)\subseteq\operatorname{Div}(n)\), and it sends products to intersections, \(\operatorname{Div}(\gcd(m,n))=\operatorname{Div}(m)\cap\operatorname{Div}(n)\), but not coproducts to unions: \(\operatorname{Div}(6)\ne\operatorname{Div}(2)\cup\operatorname{Div}(3)\).

## Proof

Divisibility compares exponents: \(m\mid n\) if and only if \(v_p(m)\le v_p(n)\) for every prime \(p\) (unique factorization).

**(1)** If \(f\) is a functor, the arrow \(p^k\to p^{k+1}\) gives \(f(p^k)\mid f(p^{k+1})\). Conversely, by induction the chain condition gives \(f(p^a)\mid f(p^b)\) whenever \(a\le b\). If \(m\mid n\), then for each prime \(f(p^{v_p(m)})\mid f(p^{v_p(n)})\), and multiplying over the primes, which is allowed because \(f\) is multiplicative and powers of different primes are coprime, \(f(m)=\prod_p f(p^{v_p(m)})\) divides \(\prod_p f(p^{v_p(n)})=f(n)\).

**(2)** Write \(f(p^k)=p^{e(k)}\); by (1), \(e\) is non-decreasing. Then \(v_p(f(m))=e(v_p(m))\) for every prime \(p\), so
\[
v_p\bigl(\gcd(f(m),f(n))\bigr)=\min\bigl(e(v_p(m)),e(v_p(n))\bigr)=e\bigl(\min(v_p(m),v_p(n))\bigr)=v_p\bigl(f(\gcd(m,n))\bigr),
\]
the middle equality because \(e\) is non-decreasing. The same computation with \(\max\) gives coproducts.

**(3)** For \(n^c\), \(f(p^k)=p^{ck}\); for the radical, \(f(1)=1\) and \(f(p^k)=p\) for \(k\ge1\). Both are powers of \(p\) forming a chain. For \(\varphi\), \(\varphi(p^k)=p^{k-1}(p-1)\) divides \(\varphi(p^{k+1})=p^k(p-1)\), and \(\varphi(1)=1\) divides \(p-1\). The values of \(\sigma\) and \(\tau\) are computed directly.

**(4)** \(cm\mid cn\) gives \(m\mid n\) by cancelling \(c\). If \(m^c\mid n^c\), then \(c\,v_p(m)\le c\,v_p(n)\) for every \(p\), so \(m\mid n\). For the counterexamples, \(\operatorname{rad}(4)=2=\operatorname{rad}(2)\) although \(4\nmid2\); \(\varphi(3)=2=\varphi(4)\) although \(3\nmid4\); \(2!=2\) divides \(3!=6\) although \(2\nmid3\).

**(5)** If \(m\mid n\) then \(n=km\) with \(k\ge1\), so \(m\le n\); but \(2\le3\) and \(2\nmid3\). If \(m\le n\), then \(n!=m!\cdot(m+1)\cdots n\). The values are computed directly.

**(6)** In a thin category any two arrows with the same source and target are equal, so the naturality squares commute automatically: a natural transformation \(F\Rightarrow G\) is just a choice of an arrow \(F(n)\to G(n)\) for each \(n\), and there is at most one. Now \(\operatorname{rad}(n)\mid n\mid n^2\), while \(\varphi(3)=2\) and \(3\) divide neither one another.

**(7)** If \(m\mid n\), every divisor of \(m\) divides \(n\); conversely \(m\in\operatorname{Div}(m)\subseteq\operatorname{Div}(n)\) gives \(m\mid n\). The common divisors of \(m\) and \(n\) are exactly the divisors of \(\gcd(m,n)\). Finally \(6\) divides \(6\) but neither \(2\) nor \(3\). \(\square\)

## Remarks

- (7) is the Yoneda embedding of the poset \(\mathbf{D}\): an object is represented by the arrows into it, so a number is determined by its set of divisors. It relates the two categories of the Categories page: divisibility sits inside inclusion.
- The Mersenne and Fibonacci functors preserve products without being multiplicative; their reason is the theory of Lucas sequences (see those statements). The Mersenne functor also reflects divisibility.
- The test suite checks (2) for the radical and the reflection of divisibility by \(n\mapsto n^2\) for all \(m,n\le300\), as a guard on the code.
