# Counting semiprimes and sphenic numbers: Landau's theorem

## Definitions

A **semiprime** is a number \(pq\) with \(p,q\) prime, equal or not, that is, a number \(n\) with \(\Omega(n)=2\) prime factors counted with multiplicity. A **sphenic number** is a product \(pqr\) of three distinct primes, that is, a squarefree number with exactly three prime factors.

## Statement

For every fixed \(k\ge2\), let \(\pi_k(x)\) be the number of \(n\le x\) with exactly \(k\) prime factors counted with multiplicity, and \(\tau_k(x)\) the number of squarefree \(n\le x\) with exactly \(k\) prime factors. Then
\[
\pi_k(x)\sim\tau_k(x)\sim\frac{x\,(\ln\ln x)^{k-1}}{(k-1)!\,\ln x}\qquad(x\to\infty).
\]
In particular the number of semiprimes up to \(x\) is \(\sim x\ln\ln x/\ln x\), and the number of sphenic numbers up to \(x\) is \(\sim x(\ln\ln x)^2/(2\ln x)\).

## About the proof

This is a theorem of Landau (1900), who deduced it from the prime number theorem. It is quoted here with its reference and its proof is not reproduced. The cases \(k=2\) and \(k=3\) are the semiprimes (\(\Omega=2\)) and the sphenic numbers (squarefree with \(k=3\)), whose formulas follow by putting \(k=2\), \(1!=1\), and \(k=3\), \(2!=2\). The case \(k=1\) is the prime number theorem itself.

## Remark

The asymptotic is a statement about leading order and the convergence is slow, because the factor \(\ln\ln x\) grows very slowly: the formula is a poor numerical approximation for small \(x\). That the semiprimes and the sphenic numbers have density \(0\) is proved in the document on numbers with few prime factors, with an elementary argument.
