# Highly composite and superabundant numbers

## Definitions

Let \(d(n)\) be the number of divisors of \(n\) and \(\sigma(n)\) their sum. A positive integer \(n\) is **highly composite** if \(d(n)>d(m)\) for every \(m<n\), and **superabundant** if \(\sigma(n)/n>\sigma(m)/m\) for every \(m<n\). Both are "record holders". The first highly composite numbers are \(1,2,4,6,12,24,36,48,60,120,\ldots\) and the first superabundant numbers are \(1,2,4,6,12,24,36,48,60,120,180,240,360,\ldots\)

## Theorem

1. Both sets are infinite.
2. Every highly composite and every superabundant number has the form \(2^{a_1}3^{a_2}\cdots p_k^{a_k}\) with \(p_k\) the \(k\)-th prime and \(a_1\ge a_2\ge\cdots\ge a_k\ge1\).
3. The number of integers of this form up to \(x\) is at most \((1+\log_2 x)\,e^{\pi\sqrt{2\log_2 x/3}}\). In particular both sets have natural density \(0\); in fact they have only \(x^{o(1)}\) members up to \(x\).

## Proof

**(1)** \(d(2^m)=m+1\) is unbounded, so for every \(N\) there is an integer with more than \(N\) divisors. A sequence of record values taken by an unbounded function is infinite, so there are infinitely many highly composite numbers. Likewise \(\sigma(k!)/k!=\sum_{e\mid k!}1/e\ge\sum_{j\le k}1/j\), which tends to infinity, so \(\sigma(n)/n\) is unbounded and there are infinitely many superabundant numbers.

**(2)** Write \(n=\prod q_i^{b_i}\) and let \(n\) be highly composite or superabundant. We use exchange arguments.

*Primes are consecutive.* Suppose a prime \(q\) divides \(n\) with exponent \(b\), and a smaller prime \(p\) does not divide \(n\). Replace \(q^b\) by \(p^b\) to get \(m<n\). The number of divisors is unchanged, \(d(m)=d(n)\), and \(\sigma(p^b)/p^b=1+p^{-1}+\cdots+p^{-b}>\sigma(q^b)/q^b\), so \(\sigma(m)/m>\sigma(n)/n\). Either way \(n\) is not a record, a contradiction.

*Exponents are non-increasing.* Suppose primes \(p<q\) divide \(n\) with exponents \(a<b\). Swap them: let \(m\) have \(p^b\) and \(q^a\). Then \(m<n\) and \(d(m)=d(n)\), which is impossible for a highly composite \(n\). For superabundant \(n\) we compare ratios. With \(f(p,e)=\sigma(p^e)/p^e=1+p^{-1}+\cdots+p^{-e}\) we need \(f(p,b)f(q,a)>f(p,a)f(q,b)\), that is

\[
g(1/p)>g(1/q),\qquad g(u)=\frac{1+u+\cdots+u^{b}}{1+u+\cdots+u^{a}}=1+\frac{u^{a+1}\,(1+u+\cdots+u^{b-a-1})}{1+u+\cdots+u^{a}} .
\]

The function \(g\) is strictly increasing on \((0,1)\): \(u^{a+1}/(1+\cdots+u^a)=1/(u^{-a-1}+\cdots+u^{-1})\) increases with \(u\), and so does \(1+u+\cdots+u^{b-a-1}\). Since \(1/p>1/q\), the swapped number \(m<n\) has a larger \(\sigma(m)/m\), contradicting superabundance.

**(3)** A number \(n=\prod p_i^{a_i}\) of this form with exponent sum \(s=\sum a_i\) satisfies \(n\ge2^{s}\), because every \(p_i\ge2\). If \(n\le x\) then \(s\le\log_2x\). A non-increasing sequence of positive integers \(a_1\ge a_2\ge\cdots\) with sum \(s\) is a partition of \(s\), so there are \(p(s)\) of them, and by the bound \(p(s)\le e^{\pi\sqrt{2s/3}}\) (proved in the statement on the growth of the partition numbers),

\[
\#\{n\le x\}\le\sum_{s\le\log_2 x}p(s)\le(1+\log_2x)\,e^{\pi\sqrt{2\log_2x/3}} .
\]

The right-hand side is \(x^{o(1)}\), so divided by \(x\) it tends to \(0\). \(\square\)

## Remarks

- **The two sets are different.** \(7560=2^3\cdot3^3\cdot5\cdot7\) is highly composite but not superabundant, and \(1163962800\) is superabundant but not highly composite. Numtax therefore states no inclusion between them. Up to \(2^{53}-1\) there are \(135\) highly composite and \(94\) superabundant numbers, counting \(1\) in both.
- **Sharper results.** Erdős (1944) showed that the number \(Q(x)\) of highly composite numbers up to \(x\) satisfies \(Q(x)\ge(\ln x)^{1+c}\), and Nicolas (1971) that \(Q(x)\le(\ln x)^{c'}\). Alaoglu and Erdős (1944) and Erdős and Nicolas (1975) studied the superabundant numbers.
- **Both sets lie inside the practical numbers**, see the statement on practical numbers.
