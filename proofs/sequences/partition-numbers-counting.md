# Counting the partition numbers up to \(x\)

## Definitions

\(p(n)\) is the number of partitions of \(n\), with \(p(0)=1\): \(1,1,2,3,5,7,11,\dots\) The partition numbers are the values \(p(n)\), \(n\ge0\).

## Statement

The number \(N(x)\) of partition numbers up to \(x\) satisfies
\[
N(x)\sim\frac{3}{2\pi^2}(\ln x)^2\qquad(x\to\infty).
\]

## What is quoted and what is proved here

The input is the theorem of Hardy and Ramanujan (1918),
\[
\ln p(n)\sim\pi\sqrt{2n/3},
\]
which is the logarithmic form of their formula \(p(n)\sim e^{\pi\sqrt{2n/3}}/(4n\sqrt3)\); its proof is not reproduced here. The deduction below is complete. The upper bound \(p(n)\le e^{\pi\sqrt{2n/3}}\) of the document on the growth of partition numbers gives the lower bound \(N(x)\ge\frac3{2\pi^2}(\ln x)^2\) (see there); the matching upper bound needs the lower bound for \(p(n)\) contained in the theorem of Hardy and Ramanujan.

## Proof

**Monotonicity.** Adding a part \(1\) to a partition of \(n\) gives a partition of \(n+1\) with a part equal to \(1\), and every partition of \(n+1\) with a part \(1\) arises in this way exactly once. So \(p(n+1)=p(n)+q(n+1)\), where \(q(m)\) is the number of partitions of \(m\) with no part equal to \(1\). For \(m\ge2\), \(q(m)\ge1\) (the partition with the single part \(m\)). Hence \(p(n+1)>p(n)\) for \(n\ge1\), and \(p\) is strictly increasing from \(n=1\) on.

**The count.** Let \(n=n(x)\) be the largest index with \(p(n)\le x\); it tends to infinity with \(x\). Then \(\ln p(n)\le\ln x<\ln p(n+1)\), and by the theorem of Hardy and Ramanujan both ends are \(\sim\pi\sqrt{2n/3}\) (as \(\sqrt{n+1}\sim\sqrt n\)). So \(\ln x\sim\pi\sqrt{2n/3}\), that is, \((\ln x)^2\sim\frac{2\pi^2}{3}n\), and
\[
n\sim\frac{3}{2\pi^2}(\ln x)^2.
\]
The partition numbers up to \(x\) are \(p(1),\dots,p(n)\) (as \(p(0)=p(1)\)), all distinct, so \(N(x)=n\sim\frac{3}{2\pi^2}(\ln x)^2\). \(\square\)

## Remark

Because \(p(n)\) has the factor \(1/(4n\sqrt3)\) in front of the exponential, the formula for \(N(x)\) converges slowly: at \(x=10^6\) it gives about \(29\), while the actual number of partition numbers up to \(10^6\) is \(60\).
