# Factorial primes

## Statement

A **factorial prime** is a prime of the form \(n!-1\) or \(n!+1\). The first ten are \(2=1!+1\), \(3=2!+1\), \(5=3!-1\), \(7=3!+1\), \(23=4!-1\), \(719=6!-1\), \(5039=7!-1\), \(39\,916\,801=11!+1\), \(479\,001\,599=12!-1\) and \(87\,178\,291\,199=14!-1\); there are no others up to \(2^{53}-1\) (the next is \(27!+1\)). The question is whether there are infinitely many.

## What is proved: where to look

**Lemma 1.** Every prime factor of \(n!\pm1\) is larger than \(n\).

*Proof.* A prime \(q\le n\) divides \(n!\). If it also divided \(n!\pm1\), it would divide the difference, which is \(\pm1\). \(\square\)

This is the argument of Euclid's proof for the infinitude of the primes, with \(n!\) in place of a product of primes.

**Theorem.** If \(n\ge 3\) and \(n!+1\) is prime, then \(n+1\) is composite.

*Proof.* Suppose \(p=n+1\) is prime. By Wilson's theorem \((p-1)!\equiv-1\pmod p\), that is, \(p\mid n!+1\). But \(n!+1>p\) when \(n\ge3\), so \(n!+1\) has the proper divisor \(p\) and is composite. \(\square\)

So the values \(n=1,2,3,11,27,37,41,73,77,\dots\) for which \(n!+1\) is prime all have \(n+1\) equal to \(2\), \(3\) or composite. There is no such restriction for \(n!-1\).

## Status in Numtax

Open. A heuristic based on Lemma 1 points to infinitely many. Since \(n!\pm1\) has no prime factor up to \(n\), it is prime with probability about \(e^{\gamma}\ln n/\ln(n!)\approx e^{\gamma}/n\) (Mertens' theorem), and the sum of \(1/n\) diverges: for each sign the expected number of \(n\le N\) grows like \(e^{\gamma}\ln N\). This is a heuristic, not a proof.

Computation finds them slowly: \(n!+1\) is known to be prime for \(n=\) 1, 2, 3, 11, 27, 37, 41, 73, 77, 116, 154, 320, 340, 399, 427, … (OEIS A002981, which lists \(n\) up to \(422\,429\)) and \(n!-1\) for \(n=\) 3, 4, 6, 7, 12, 14, 30, 32, 33, 38, 94, 166, 324, 379, 469, … (OEIS A002982).
