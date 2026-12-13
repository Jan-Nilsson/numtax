# Wagstaff primes

## Statement

A **Wagstaff prime** is a prime of the form \(W_q=\dfrac{2^q+1}{3}\). Up to \(2^{53}-1\) there are ten, for \(q=3,5,7,11,13,17,19,23,31,43\): \(3,\ 11,\ 43,\ 683,\ 2731,\ 43691,\ 174763,\ 2796203,\ 715827883\) and \(2932031007403\). The question is whether there are infinitely many.

## What is proved: the exponent must be an odd prime

**Theorem.** If \(n\ge1\) and \((2^n+1)/3\) is a prime, then \(n\) is an odd prime.

*Proof.* Modulo \(3\), \(2\equiv-1\), so \(2^n+1\equiv(-1)^n+1\). For even \(n\) this is \(2\), and \(3\nmid 2^n+1\); so \(n\) is odd. For \(n=1\) the quotient is \(1\), which is not prime.

Suppose \(n=ab\) with odd \(a,b\ge3\). For odd \(b\) and any integer \(y\),
\[
y^b+1=(y+1)\left(y^{b-1}-y^{b-2}+\cdots-y+1\right).
\]
With \(y=2^a\) this gives \(2^n+1=(2^a+1)\,M\) with an integer \(M\). Since \(a\) is odd, \(3\mid 2^a+1\), so
\[
\frac{2^n+1}{3}=\frac{2^a+1}{3}\cdot M .
\]
Here \(\frac{2^a+1}3\ge3\) because \(a\ge3\), and \(M=\frac{2^n+1}{2^a+1}>1\) because \(a<n\). So \((2^n+1)/3\) is composite. \(\square\)

The converse fails: \(W_{29}=178956971=59\cdot3033169\).

## Status in Numtax

Open. The exponents \(q\) for which \(W_q\) is prime begin \(3,5,7,11,13,17,19,23,31,43,61,79,101,127,167,\dots\) (OEIS A000978); for the larger known exponents primality is only probable. Heuristics similar to those for the Mersenne primes predict infinitely many. Unlike the Mersenne primes, the Wagstaff primes are not tied to a family such as the even perfect numbers, so no equivalent question is known. Every Wagstaff prime is in particular a prime, so the set has density \(0\).
