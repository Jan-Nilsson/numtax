# Thabit primes

## Statement

A **Thabit number** is a number of the form \(3\cdot2^n-1\): \(2,5,11,23,47,95,191,383,\dots\) A **Thabit prime** (also called a 321 prime) is a prime Thabit number. Up to \(2^{53}-1\) there are twelve, for \(n=0,1,2,3,4,6,7,11,18,34,38,43\): \(2,5,11,23,47,191,383,6143,786431,51539607551,824633720831,26388279066623\). The question is whether there are infinitely many.

## What is proved: Thabit's rule for amicable numbers

Thabit primes are the ingredient of the oldest known rule for generating amicable pairs, due to Thābit ibn Qurra (9th century).

**Theorem.** Let \(n\ge2\) and suppose that
\[
p=3\cdot2^{n}-1,\qquad q=3\cdot2^{n-1}-1,\qquad r=9\cdot2^{2n-1}-1
\]
are all prime. Then \(A=2^npq\) and \(B=2^nr\) are an amicable pair.

*Proof.* The primes \(p,q,r\) are distinct and odd, so by multiplicativity \(\sigma(A)=(2^{n+1}-1)(p+1)(q+1)\) and \(\sigma(B)=(2^{n+1}-1)(r+1)\). Now \(p+1=3\cdot2^n\), \(q+1=3\cdot2^{n-1}\) and \(r+1=9\cdot2^{2n-1}\), so
\[
\sigma(A)=\sigma(B)=9\cdot2^{2n-1}(2^{n+1}-1).
\]
On the other hand \(pq=9\cdot2^{2n-1}-9\cdot2^{n-1}+1\), so \(pq+r=9\cdot2^{2n}-9\cdot2^{n-1}=9\cdot2^{n-1}(2^{n+1}-1)\) and
\[
A+B=2^n(pq+r)=9\cdot2^{2n-1}(2^{n+1}-1).
\]
Thus \(\sigma(A)=\sigma(B)=A+B\), which means that the proper divisors of each number add up to the other. \(\square\)

The rule needs two consecutive Thabit primes \(p\) and \(q\) and a third prime \(r\). The only known cases are \(n=2\), \(n=4\) and \(n=7\), giving the pairs \((220,284)\), \((17296,18416)\) and \((9363584,9437056)\). The first is the pair \(220,284\) known since antiquity.

## Status in Numtax

Open. The exponents \(n\) for which \(3\cdot2^n-1\) is prime begin \(0,1,2,3,4,6,7,11,18,34,38,43,55,64,76,94,103,143,206,216,306,324,391,458,470,\dots\) (OEIS A002235; the primes themselves are A007505). A heuristic predicts infinitely many; the PrimeGrid project keeps searching for larger ones. Whether the rule above yields infinitely many amicable pairs is therefore also open, and is linked to the question of whether there are infinitely many amicable pairs at all.
