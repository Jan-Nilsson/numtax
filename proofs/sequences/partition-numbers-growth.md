# Growth of the partition numbers

## Definitions

Let \(p(n)\) be the number of ways to write \(n\) as an unordered sum of positive integers, with \(p(0)=1\): \(1,1,2,3,5,7,11,15,22,\dots\) The set of partition numbers is \(\{p(n):n\ge0\}\). Write \(T_m=m(m+1)/2\).

## Statement

(1) \(p(n)\ge2^{m-1}\) whenever \(T_m\le n\).

(2) \(p(n)\le e^{\pi\sqrt{2n/3}}\) for every \(n\ge1\).

(3) The number \(N(x)\) of indices \(n\ge0\) with \(p(n)\le x\) satisfies

\[
\frac{3}{2\pi^2}(\ln x)^2\ \le\ N(x)\ \le\ \frac{(\log_2x+2)(\log_2x+3)}2 .
\]

(4) The partition numbers have natural density \(0\). Since \(p(0)=p(1)=1\) and \(p\) is strictly increasing from \(n=1\) on, the set \(\{p(n)\}\) has \(N(x)\) or \(N(x)-1\) elements up to \(x\), so the count of partition numbers up to \(x\) is of the order \((\ln x)^2\).

## Proof

(1) Let \(T_m\le n\) and let \(S\) be any subset of \(\{2,3,\dots,m\}\). Write \(n\) as the sum of the elements of \(S\) together with \(n-\sum S\) parts equal to \(1\); this is possible since \(\sum S\le T_m-1<n\). The parts larger than \(1\) of this partition are exactly the elements of \(S\), so different subsets give different partitions. There are \(2^{m-1}\) subsets.

(2) Let \(0<t<1\). Expanding the product of geometric series gives \(\sum_n p(n)t^n=\prod_{k\ge1}(1-t^k)^{-1}=:P(t)\), and since all terms are non-negative, \(p(n)t^n\le P(t)\). Taking logarithms and using \(-\ln(1-y)=\sum_{j\ge1}y^j/j\),

\[
\ln P(t)=\sum_{k\ge1}\sum_{j\ge1}\frac{t^{kj}}j=\sum_{j\ge1}\frac1j\cdot\frac{t^j}{1-t^j}.
\]

Put \(t=e^{-u}\) with \(u>0\). Then \(\dfrac{t^j}{1-t^j}=\dfrac1{e^{ju}-1}\le\dfrac1{ju}\), because \(e^y-1\ge y\). Hence

\[
\ln P(e^{-u})\le\sum_{j\ge1}\frac1{j^2u}=\frac{\pi^2}{6u},
\]

using \(\sum_j j^{-2}=\pi^2/6\) (Euler). So \(p(n)\le e^{nu}P(e^{-u})\le\exp\bigl(nu+\pi^2/(6u)\bigr)\). The choice \(u=\pi/\sqrt{6n}\) gives \(nu=\pi\sqrt n/\sqrt6\) and \(\pi^2/(6u)=\pi\sqrt n/\sqrt6\), a total of \(2\pi\sqrt n/\sqrt6=\pi\sqrt{2n/3}\).

(3) Upper bound. If \(p(n)\le x\) and \(m\) is the largest integer with \(T_m\le n\), then by (1) \(2^{m-1}\le x\), so \(m\le\log_2x+1\), and \(n<T_{m+1}=(m+1)(m+2)/2\le(\log_2x+2)(\log_2x+3)/2\). Lower bound. If \(n\le\dfrac{3}{2\pi^2}(\ln x)^2\) then \(\pi\sqrt{2n/3}\le\ln x\), so \(p(n)\le x\) by (2) (for \(n=0\), \(p(0)=1\le x\) as well); there are at least \(\dfrac3{2\pi^2}(\ln x)^2\) such indices \(n\ge0\).

(4) \(p(n+1)>p(n)\) for \(n\ge1\): adding a part \(1\) to the partitions of \(n\) is injective, and the one-part partition \((n+1)\) of \(n+1\) is not obtained this way. So distinct indices \(n\ge1\) give distinct values, and \(N(x)/x\to0\) by (3). \(\square\)

## Remark

The bound in (2) is the elementary form of the theorem of Hardy and Ramanujan (quoted, not proved here), which gives \(p(n)\sim\dfrac{1}{4n\sqrt3}\,e^{\pi\sqrt{2n/3}}\). The proof above loses only the polynomial factor \(4n\sqrt3\), so the exponent \(\pi\sqrt{2n/3}\) is the correct one. Bound (2) is also used in the document on highly composite and superabundant numbers.
