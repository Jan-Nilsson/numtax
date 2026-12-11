# Harshad numbers: infinitely many, of density zero

## Definitions

A positive integer \(n\) is a Harshad (or Niven) number in base \(10\) if \(n\) is divisible by the sum \(s(n)\) of its decimal digits. The first ones are \(1,2,\dots,10,12,18,20,21,24,27,30,36,40,42,45,\dots\)

## Statement

(1) There are infinitely many Harshad numbers; every integer from \(1\) to \(10\) is one.

(2) The Harshad numbers have natural density \(0\). More precisely, the number \(H(x)\) of Harshad numbers up to \(x\) satisfies

\[
H(x)=\Bigl(\frac{14}{27}\ln10+o(1)\Bigr)\frac{x}{\ln x}\qquad(x\to\infty).
\]

## Proof of (1)

For \(1\le n\le9\) we have \(s(n)=n\), and \(s(10)=1\). For every \(k\ge0\) the number \(10^k\) has digit sum \(1\), which divides it. So there are infinitely many Harshad numbers. The same argument shows that \(a\cdot10^k\) is Harshad whenever \(a\) is, because multiplying by a power of \(10\) appends zeros and does not change the digit sum.

## About (2)

The asymptotic formula is a theorem of De Koninck, Doyon and Kátai (2003) in base \(10\), and Mauduit, Pomerance and Sárközy (2005) gave the corresponding result in every base; the proofs combine the distribution of the digit sum with its divisibility properties and are not reproduced here. They show that \(H(x)\) is of order \(x/\ln x\), so that the Harshad numbers are as sparse as the primes up to a constant factor, and \(H(x)/x\to0\).

## Remark

The Sets catalogue records density \(0\) for this set from the theorem quoted above, which makes the statement external: it is not proved in this library. The heuristic behind \(x/\ln x\) is that a typical \(k\)-digit number has digit sum of order \(k\), and a number of size \(x\) is divisible by a given \(s\) with probability \(1/s\).
