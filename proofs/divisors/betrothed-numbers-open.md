# Betrothed numbers

## Statement

Two numbers \(m<n\) are **betrothed** (or quasi-amicable) if \(s(m)=n+1\) and \(s(n)=m+1\), where \(s(k)=\sigma(k)-k\) is the sum of the proper divisors of \(k\). Equivalently, each number is the sum of the divisors of the other that are strictly between \(1\) and itself. The first pairs are \((48,75)\), \((140,195)\), \((1050,1925)\), \((1575,1648)\) and \((2024,2295)\). The question is whether there are infinitely many pairs.

## What is proved

**A symmetric form.** \((m,n)\) is a betrothed pair if and only if
\[
\sigma(m)=\sigma(n)=m+n+1 .
\]
Indeed \(s(m)=n+1\) means \(\sigma(m)=m+n+1\), and \(s(n)=m+1\) means \(\sigma(n)=m+n+1\).

**The smaller member is abundant, the larger one is deficient.** With \(m<n\), \(\sigma(m)=m+n+1\ge 2m+2>2m\), so \(m\) is abundant. And \(\sigma(n)=m+n+1\le 2n\). Equality would mean \(n=m+1\), and then \(\sigma(m)=2m+2\), \(\sigma(m+1)=2(m+1)\). Apart from that case \(n\) is deficient.

**Density.** The betrothed numbers have natural density \(0\) (Pollack, see the statement on the density of the amicable numbers).

## What is known

In every known pair one member is even and the other odd. Whether a pair of the same parity exists is open, and so is whether there are infinitely many pairs.

## Status in Numtax

Open.
