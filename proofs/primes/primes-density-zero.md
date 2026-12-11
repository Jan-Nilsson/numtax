# The primes have natural density zero

## Statement

\[
\lim_{N\to\infty}\frac{\pi(N)}{N}=0,
\]
where \(\pi(N)\) is the number of primes up to \(N\). The proof below is elementary and does not use the prime number theorem.

## Proof

**Step 1: a sieve bound.** Fix \(k\) and let \(p_1<\dots<p_k\) be the first \(k\) primes, \(Q=p_1\cdots p_k\). Every prime \(p\) with \(p_k<p\le N\) is coprime to \(Q\). Whether \(\gcd(n,Q)=1\) depends only on \(n \bmod Q\), and each block of \(Q\) consecutive integers contains exactly \(\varphi(Q)\) numbers coprime to \(Q\). Hence the number of \(n\le N\) coprime to \(Q\) is at most \((N/Q+1)\,\varphi(Q)\le N\,\varphi(Q)/Q+Q\), and
\[
\pi(N)\ \le\ k+Q+N\prod_{i=1}^{k}\Bigl(1-\frac1{p_i}\Bigr).
\]
Dividing by \(N\) and letting \(N\to\infty\) with \(k\) fixed gives
\[
\limsup_{N\to\infty}\frac{\pi(N)}{N}\ \le\ \prod_{i=1}^{k}\Bigl(1-\frac1{p_i}\Bigr).
\]

**Step 2: the product tends to zero.** Expanding each geometric series and using unique factorisation (all terms are positive, so the rearrangement is legitimate),
\[
\prod_{i=1}^{k}\Bigl(1-\frac1{p_i}\Bigr)^{-1}=\prod_{i=1}^{k}\sum_{j\ge0}p_i^{-j}=\sum_{n\in S_k}\frac1n,
\]
where \(S_k\) is the set of positive integers all of whose prime factors lie in \(\{p_1,\dots,p_k\}\). Every \(n\le p_k\) belongs to \(S_k\), so the sum is at least \(\sum_{n\le p_k}1/n\ge\ln(p_k+1)\). Therefore
\[
\prod_{i=1}^{k}\Bigl(1-\frac1{p_i}\Bigr)\le\frac1{\ln(p_k+1)}\xrightarrow[k\to\infty]{}0,
\]
because \(p_k\ge k\).

**Conclusion.** The upper bound in Step 1 holds for every \(k\) and the right-hand side tends to \(0\), so \(\limsup\pi(N)/N=0\), i.e. the density exists and equals \(0\). \(\square\)

## Remark

The prime number theorem is far sharper: \(\pi(N)\sim N/\ln N\). Numtax lists that estimate in the "Members ≤ x" line of the primes on the Sets page, but it is quoted there, not proved here.
