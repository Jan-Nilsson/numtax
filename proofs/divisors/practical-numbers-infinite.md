# Practical numbers

## Definitions

A positive integer \(n\) is **practical** if every integer \(m\) with \(1\le m\le n\) is a sum of distinct divisors of \(n\). The first ones are \(1,2,4,6,8,12,16,18,20,24,28,30,\ldots\) (Srinivasan, 1948). Write \(\sigma(n)\) for the sum of the divisors of \(n\).

## Theorem

1. There are infinitely many practical numbers: every power of \(2\) is one.
2. Every practical number except \(1\) is even.
3. Every integer whose prime divisors are exactly the first \(k\) primes \(2,3,5,\ldots,p_k\) (for some \(k\ge1\), any exponents \(\ge1\)) is practical. In particular all highly composite and all superabundant numbers are practical.

## Proof

**(1)** The divisors of \(2^a\) are \(1,2,\ldots,2^a\), and every \(m\le 2^a\) has a binary expansion that is a sum of distinct such powers (the sum \(1+2+\cdots+2^a=2^{a+1}-1\ge m\)).

**(2)** Let \(n\ge3\) be odd. Then \(2<n\), but the only divisor of \(n\) that is at most \(2\) is \(1\) (all divisors are odd), so \(2\) is not a sum of distinct divisors. Hence \(n\) is not practical. (And \(n=2\) is even.)

**(3)** *Key lemma.* Call \(n\) **strongly practical** if every integer \(m\) with \(0\le m\le\sigma(n)\) is a sum of distinct divisors of \(n\). A strongly practical number is practical, because \(n\le\sigma(n)\). The number \(1\) is strongly practical. 

**Lemma.** Let \(n\) be strongly practical and let \(p\) be a prime with \(p\nmid n\) and \(p\le\sigma(n)+1\). Then \(np^a\) is strongly practical for every \(a\ge0\).

*Proof of the lemma.* Put \(M=\sigma(n)\). Induct on \(a\); the case \(a=0\) is the hypothesis. Let \(N'=np^{a-1}\) be strongly practical, with \(\sigma(N')=MS\) where \(S=1+p+\cdots+p^{a-1}\). The divisors of \(N'p=np^a\) are the divisors of \(N'\), together with the numbers \(dp^a\) for the divisors \(d\) of \(n\). These two groups are disjoint, since divisors of \(N'\) have a \(p\)-exponent at most \(a-1\). Moreover \(\sigma(np^a)=MS+Mp^a\). Let \(0\le x\le MS+Mp^a\).

- If \(x\ge Mp^a\): all the divisors \(dp^a\) together sum to \(Mp^a\), and \(x-Mp^a\in[0,MS]\) is a sum of distinct divisors of \(N'\). Add them.
- If \(x<Mp^a\): write \(x=p^az+r\) with \(0\le r<p^a\) and \(0\le z\le M-1\). Since \(z\le M\), \(z\) is a sum of distinct divisors \(d\) of \(n\), and then \(p^az\) is the sum of the corresponding \(dp^a\). Also \(r\le p^a-1\le MS\): indeed \(MS=M\,\frac{p^a-1}{p-1}\ge p^a-1\) because \(M\ge p-1\). So \(r\) is a sum of distinct divisors of \(N'\). Adding the two representations gives \(x\). \(\square\)

*Application.* Let \(n=2^{a_1}3^{a_2}\cdots p_k^{a_k}\) with all \(a_i\ge1\). The number \(2^{a_1}\) is strongly practical by (1). Suppose \(n_{i-1}=2^{a_1}\cdots p_{i-1}^{a_{i-1}}\) is strongly practical. Since each \(a_j\ge 1\), \(\sigma(n_{i-1})\ge\prod_{j<i}(1+p_j)\). We claim \(p_i\le\sigma(n_{i-1})+1\):

- for \(i=2\), \(p_2=3\le\sigma(2^{a_1})+1=2^{a_1+1}\), true because \(a_1\ge1\);
- for \(i\ge3\), \(\prod_{j<i}(1+p_j)\ge(1+2)(1+p_{i-1})>2p_{i-1}>p_i\) by Bertrand's postulate: for every \(m\ge1\) there is a prime \(q\) with \(m<q\le2m\), so with \(m=p_{i-1}\) we get \(p_i\le2p_{i-1}\), and equality is impossible because \(2p_{i-1}\) is even and larger than \(2\). Bertrand's postulate is quoted here, not proved (Chebyshev, 1852; a short elementary proof is due to Erdős, 1932).

The lemma then gives that \(n_i\) is strongly practical, and by induction so is \(n\). The highly composite and superabundant numbers have this shape (see their statement), so they are practical. \(\square\)

## Remark

Stewart (1954) and Sierpiński (1955) proved the converse as well: \(n=p_1^{e_1}\cdots p_r^{e_r}\) with \(p_1<\cdots<p_r\) is practical if and only if \(p_1=2\) and \(p_{j}\le 1+\sigma(p_1^{e_1}\cdots p_{j-1}^{e_{j-1}})\) for \(2\le j\le r\). Not all practical numbers have consecutive prime factors: \(20=2^2\cdot5\) is practical, since \(5\le 1+\sigma(4)=8\).
