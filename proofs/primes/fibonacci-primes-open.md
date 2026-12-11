# Fibonacci primes

## Statement

A **Fibonacci prime** is a prime Fibonacci number. With \(F_1=F_2=1\), the first ones are \(F_3=2\), \(F_4=3\), \(F_5=5\), \(F_7=13\), \(F_{11}=89\), \(F_{13}=233\), \(F_{17}=1597\), \(F_{23}=28657\), \(F_{29}=514229\), \(F_{43}\) and \(F_{47}\). These are all of them up to \(2^{53}-1\) (the next index is \(83\)).

## What is proved: the index must be prime

**Lemma 1.** For \(a\ge 0\) and \(b\ge 1\), \(F_{a+b}=F_{a+1}F_b+F_aF_{b-1}\).

*Proof.* Fix \(a\). Both sides, as functions of \(b\), satisfy the Fibonacci recurrence, and they agree at \(b=1\) (\(F_{a+1}=F_{a+1}\cdot1+F_a\cdot0\)) and at \(b=2\) (\(F_{a+2}=F_{a+1}+F_a\)). \(\square\)

**Lemma 2.** If \(m\mid n\) then \(F_m\mid F_n\).

*Proof.* Show \(F_m\mid F_{km}\) by induction on \(k\). The case \(k=1\) is trivial. By Lemma 1, \(F_{(k+1)m}=F_{km+1}F_m+F_{km}F_{m-1}\). The first term is a multiple of \(F_m\), and the second is a multiple of \(F_m\) by the induction hypothesis. \(\square\)

**Theorem.** If \(F_n\) is prime, then \(n\) is prime or \(n=4\).

*Proof.* Let \(n\) be composite with \(n\ne 4\), so \(n=ab\) with \(2\le a\le b\). If \(b=2\) then \(n=4\), excluded, so \(b\ge 3\). By Lemma 2, \(F_b\mid F_n\). Now \(F_b\ge F_3=2\), and \(F_b<F_n\) because \(3\le b<n\) and the Fibonacci numbers increase strictly from index \(2\). So \(F_n\) has a divisor strictly between \(1\) and itself and is composite. For \(n=1,2\) we get \(F_n=1\), which is not prime. \(\square\)

The converse fails: \(F_{19}=4181=37\cdot113\).

## Status in Numtax

Open: it is not known whether there are infinitely many Fibonacci primes. Heuristics suggest that there are, but they become very rare as the index grows. Fibonacci probable primes with millions of digits are known (OEIS A001605 lists the indices).
