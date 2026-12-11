# Repunit primes

## Statement

The **repunit** \(R_n=\dfrac{10^n-1}{9}=\underbrace{11\ldots1}_{n}\) is the number written with \(n\) ones. A **repunit prime** is a prime repunit. The first is \(R_2=11\); the next, \(R_{19}=1111111111111111111\), already exceeds \(2^{53}-1\), so Numtax lists only \(11\). The question is whether there are infinitely many repunit primes.

## What is proved: the length must be prime

**Theorem.** If \(R_n\) is prime then \(n\) is prime.

*Proof.* If \(n=ab\) with \(1<a<n\), then

\[
R_n=\frac{10^{ab}-1}{9}=\frac{10^{a}-1}{9}\cdot\left(1+10^{a}+10^{2a}+\cdots+10^{(b-1)a}\right)=R_a\cdot(\cdots).
\]

Here \(R_a\ge 11>1\), and the second factor is larger than \(1\) because \(b\ge 2\). So \(R_n\) is composite. The case \(n=1\) gives \(R_1=1\), not prime. \(\square\)

The converse fails: \(R_3=111=3\cdot37\) and \(R_5=11111=41\cdot271\).

## Status in Numtax

Open. The lengths for which \(R_n\) is known to be prime are \(n=2,\,19,\,23,\,317,\,1031\) (proved long ago), and, with elliptic-curve primality proofs obtained in 2022–2025, \(n=49081,\,86453,\,109297\). Larger lengths such as \(270343\), \(5794777\) and \(8177207\) are known only to give probable primes (OEIS A004023). It is conjectured that there are infinitely many.
