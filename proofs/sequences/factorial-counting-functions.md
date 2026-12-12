# Counting factorials, involutions and zigzag numbers up to \(x\)

## Definitions

The **involution numbers** \(I_n\) count the permutations of \(\{1,\dots,n\}\) that are their own inverse: \(1,1,2,4,10,26,\dots\) They satisfy \(I_0=I_1=1\) and \(I_n=I_{n-1}+(n-1)I_{n-2}\): in an involution of \(\{1,\dots,n\}\), either \(n\) is fixed (\(I_{n-1}\) ways), or \(n\) is swapped with one of the other \(n-1\) numbers and the remaining \(n-2\) numbers form an involution (\((n-1)I_{n-2}\) ways).

The **Euler zigzag numbers** \(E_n\) count the up-down permutations of \(\{1,\dots,n\}\), those with \(a_1<a_2>a_3<a_4>\cdots\): \(1,1,1,2,5,16,61,\dots\) Odd positions are valleys and even positions are peaks.

## Statement

**Lemma.** Let \(\kappa>0\) and let \((a_n)_{n\ge n_0}\) be a strictly increasing sequence of positive numbers with \(\ln a_n\sim\kappa\,n\ln n\). Then the number \(N(x)\) of terms \(\le x\) satisfies
\[
N(x)\sim\frac{1}{\kappa}\,\frac{\ln x}{\ln\ln x}.
\]

**Theorem.** The number of members up to \(x\) of

- the factorial numbers \(n!\) is \(\sim\ln x/\ln\ln x\);
- the involution numbers is \(\sim2\ln x/\ln\ln x\);
- the Euler zigzag numbers is \(\sim\ln x/\ln\ln x\).

## Proof

**The lemma.** Let \(n=n(x)\) be the largest index with \(a_n\le x\); it tends to infinity with \(x\). Then \(\ln a_n\le\ln x<\ln a_{n+1}\). Since \(\ln a_n\sim\kappa n\ln n\) and \((n+1)\ln(n+1)\sim n\ln n\), we get \(\ln x\sim\kappa\,n\ln n\). Taking logarithms, \(\ln\ln x=\ln n+\ln\ln n+\ln\kappa+o(1)\), and \(\ln\ln n=o(\ln n)\), so \(\ln\ln x\sim\ln n\). Hence
\[
n=\frac{\ln x}{\kappa\ln n}(1+o(1))=\frac{1}{\kappa}\,\frac{\ln x}{\ln\ln x}(1+o(1)).
\]
The terms up to \(x\) are \(a_{n_0},\dots,a_n\), so \(N(x)=n-n_0+1\sim n\).

**Factorials** (\(\kappa=1\)). The sequence \(n!\) is strictly increasing for \(n\ge1\). Clearly \(n!\le n^n\), and from \(e^n=\sum_kn^k/k!\ge n^n/n!\) we get \(n!\ge(n/e)^n\). So \(n\ln n-n\le\ln n!\le n\ln n\), and \(\ln n!\sim n\ln n\).

**Involutions** (\(\kappa=1/2\)). By the recurrence \(I_n-I_{n-1}=(n-1)I_{n-2}>0\) for \(n\ge2\), so \((I_n)\) is non-decreasing and strictly increasing from \(n=1\).

*Lower bound.* Let \(k=\lfloor n/2\rfloor\). The permutations that are products of \(k\) disjoint transpositions (with at most one fixed point) number \(n!/(2^kk!(n-2k)!)=n!/(2^kk!)\), because \(n-2k\in\{0,1\}\). Hence \(I_n\ge n!/(2^kk!)\). Since \(k\le n/2\) we have \(\ln(2^kk!)\le\frac n2\ln2+\frac n2\ln\frac n2=\frac n2\ln n\), and \(\ln n!\ge n\ln n-n\), so \(\ln I_n\ge\frac n2\ln n-n\).

*Upper bound.* First \(I_{n-1}\le(n-1)I_{n-2}\) for \(n\ge2\): for \(n=2\) this is \(1\le1\), and for \(n\ge3\), \(I_{n-1}=I_{n-2}+(n-2)I_{n-3}\le I_{n-2}+(n-2)I_{n-2}\) because \(I_{n-3}\le I_{n-2}\). Therefore \(I_n=I_{n-1}+(n-1)I_{n-2}\le2(n-1)I_{n-2}\le2n\,I_{n-2}\). Applying this \(\lfloor n/2\rfloor\) times and using \(I_0=I_1=1\), \(I_n\le(2n)^{\lfloor n/2\rfloor}\), so \(\ln I_n\le\frac n2\ln n+\frac n2\ln2\).

Together \(\ln I_n=\frac n2\ln n+O(n)\sim\frac12n\ln n\).

**Zigzag numbers** (\(\kappa=1\)). *Upper bound:* \(E_n\le n!\). *Lower bound:* for \(n=2m\) put any arrangement of the values \(1,\dots,m\) in the odd positions and any arrangement of \(m+1,\dots,2m\) in the even positions; every valley is then smaller than every peak, so the permutation is up-down. For \(n=2m+1\) the \(m+1\) odd positions take \(1,\dots,m+1\) and the \(m\) even positions take \(m+2,\dots,2m+1\). Hence \(E_n\ge\lceil n/2\rceil!\,\lfloor n/2\rfloor!\ge(\lfloor n/2\rfloor!)^2\). With \(m=\lfloor n/2\rfloor\ge(n-1)/2\) and \(\ln m!\ge m\ln m-m\), this gives \(\ln E_n\ge(n-1)\ln\frac{n-1}{2e}=n\ln n-O(n)\). So \(\ln E_n=n\ln n+O(n)\).

*Strict growth.* We show \(E_n<E_{n+1}\) for \(n\ge2\). If \(n\) is odd, position \(n\) is a valley, and appending the new maximum \(n+1\) turns an up-down permutation of \(\{1,\dots,n\}\) into one of \(\{1,\dots,n+1\}\); these have the maximum last. There is an up-down permutation of \(\{1,\dots,n+1\}\) whose maximum is not last (for \(n\ge3\)): put \(1,\dots,\frac{n+1}2\) increasing in the odd positions and the other values decreasing in the even positions, so \(n+1\) sits at position \(2<n+1\). If \(n\) is even, position \(n\) is a peak, and adding \(1\) to every entry and appending \(1\) gives an up-down permutation of \(\{1,\dots,n+1\}\) ending with \(1\). The construction above, with \(1,\dots,\frac{n+2}2\) increasing in the odd positions, ends with \(\frac{n+2}2\ge2\), so it is not of that form. In both cases the map is injective and not onto, so \(E_n<E_{n+1}\).

By the lemma, the three counts are \(\sim\ln x/\ln\ln x\), \(\sim2\ln x/\ln\ln x\) and \(\sim\ln x/\ln\ln x\) respectively. \(\square\)

## Remark

The involution numbers and the zigzag numbers have much sharper known asymptotics (the zigzag numbers satisfy \(E_n\sim2(2/\pi)^{n+1}n!\)); only their logarithms are needed for the leading order of the counting function, which is why a short elementary argument is enough.
