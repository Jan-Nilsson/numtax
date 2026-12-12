# Pell primes

## Statement

The **Pell numbers** are \(P_0=0\), \(P_1=1\), \(P_{n+1}=2P_n+P_{n-1}\): \(0,1,2,5,12,29,70,169,408,\dots\) They are the denominators of the continued-fraction convergents of \(\sqrt2\). A **Pell prime** is a prime Pell number. Up to \(2^{53}-1\) there are seven: \(2,\ 5,\ 29,\ 5741,\ 33461,\ 44\,560\,482\,149,\ 1\,746\,860\,020\,068\,409\). The question is whether there are infinitely many.

## What is proved: the index must be prime

**Lemma 1.** For \(m\ge1\) and \(n\ge0\), \(P_{m+n}=P_mP_{n+1}+P_{m-1}P_n\).

*Proof.* Fix \(m\). Both sides, as functions of \(n\), satisfy the Pell recurrence, and they agree at \(n=0\) (\(P_m=P_m\cdot1+P_{m-1}\cdot0\)) and at \(n=1\) (\(P_{m+1}=2P_m+P_{m-1}\)). \(\square\)

**Lemma 2.** If \(m\mid n\) then \(P_m\mid P_n\).

*Proof.* Show \(P_m\mid P_{km}\) by induction on \(k\). By Lemma 1, \(P_{(k+1)m}=P_{km}P_{m+1}+P_{km-1}P_m\), a sum of two multiples of \(P_m\) (the first by the induction hypothesis). \(\square\)

**Theorem.** If \(P_n\) is prime, then \(n\) is prime.

*Proof.* Let \(n=ab\) with \(2\le a\le b\). By Lemma 2, \(P_a\mid P_n\). Here \(P_a\ge P_2=2\), and \(P_a<P_n\) because \(a<n\) and the Pell numbers increase strictly from index \(1\). So \(P_n\) has a divisor strictly between \(1\) and itself. The cases \(n=0,1\) give \(0\) and \(1\), which are not prime. \(\square\)

The converse fails: \(P_7=169=13^2\). The only even Pell prime is \(P_2=2\): \(P_n\) is even exactly when \(n\) is even, and even \(n\ge4\) is not prime.

## Status in Numtax

Open. The indices \(n\) for which \(P_n\) is prime begin \(2,3,5,11,13,29,41,53,59,89,97,101,167,181,191,\dots\) (OEIS A096650, which lists \(31\) indices up to \(90\,197\); the larger ones are only probable primes). A heuristic like the one for the Fibonacci primes predicts infinitely many, with ever longer gaps, but it is not proved.
