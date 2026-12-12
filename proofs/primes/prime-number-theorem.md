# The prime number theorem, prime powers and primorials

## Statement

Let \(\pi(x)\) be the number of primes up to \(x\) and \(p_n\) the \(n\)-th prime.

1. (Prime number theorem) \(\pi(x)\sim x/\ln x\).
2. The number of prime powers \(p^k\le x\) (\(p\) prime, \(k\ge1\)) is \(\sim x/\ln x\).
3. The number of primorials \(p_1p_2\cdots p_n\le x\) (the empty product \(1\) included) is \(\sim\ln x/\ln\ln x\).

## What is quoted and what is proved here

Statement (1) is a theorem of Hadamard and of de la Vallée Poussin (1896). Its proof is not reproduced here. Statements (2) and (3) are deduced from it below, with complete arguments.

## Proof of (2)

A prime power \(p^k\le x\) with \(k\ge2\) has \(p\le x^{1/k}\), and \(k\le\log_2x\). The number of prime powers up to \(x\) is therefore
\[
\pi(x)+\sum_{2\le k\le\log_2x}\pi(x^{1/k})\ \le\ \pi(x)+\sqrt x+x^{1/3}\log_2x,
\]
since \(\pi(x^{1/2})\le\sqrt x\) and \(\pi(x^{1/k})\le x^{1/3}\) for the at most \(\log_2x\) values \(k\ge3\). The two extra terms are \(o(x/\ln x)\), so by (1) the count is \(\pi(x)(1+o(1))\sim x/\ln x\). The count is at least \(\pi(x)\). \(\square\)

## Proof of (3)

Let \(\vartheta(y)=\sum_{p\le y}\ln p\). We first show \(\vartheta(y)\sim y\) from (1). Upper bound: \(\vartheta(y)\le\pi(y)\ln y\sim y\). Lower bound: for \(0<\varepsilon<1\),
\[
\vartheta(y)\ \ge\sum_{y^{1-\varepsilon}<p\le y}\ln p\ \ge\ (1-\varepsilon)\ln y\,\bigl(\pi(y)-y^{1-\varepsilon}\bigr),
\]
and \(\ln y\,\pi(y)\sim y\) while \(y^{1-\varepsilon}\ln y=o(y)\), so \(\liminf\vartheta(y)/y\ge1-\varepsilon\) for every \(\varepsilon\). Hence \(\vartheta(y)\sim y\).

Next, \(p_n\sim n\ln n\). Indeed \(\pi(p_n)=n\), so by (1) \(n\sim p_n/\ln p_n\). Taking logarithms, \(\ln n\sim\ln p_n\), and therefore \(p_n\sim n\ln p_n\sim n\ln n\).

The logarithm of the \(n\)-th primorial is \(\ln(p_1\cdots p_n)=\vartheta(p_n)\sim p_n\sim n\ln n\). The primorials are strictly increasing, so the lemma of the document on counting factorials, involutions and zigzag numbers applies with \(\kappa=1\): the number of primorials up to \(x\) is \(\sim\ln x/\ln\ln x\). \(\square\)

## Remark

Statement (1) is the case \(k=1\) of Landau's theorem on integers with \(k\) prime factors, quoted in the document on semiprimes and sphenic numbers. Elementary proofs of (1), without complex analysis, were found by Erdős and Selberg in 1949.
