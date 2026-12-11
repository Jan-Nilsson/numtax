# There are infinitely many Carmichael numbers

## Statement

The Carmichael numbers (composite numbers \(n\) with \(a^{n-1}\equiv 1 \pmod n\) for all \(a\) coprime to \(n\)) form an infinite set.

## The theorem

Alford, Granville and Pomerance (1994) proved that the number of Carmichael numbers up to \(x\) is larger than \(x^{2/7}\) for all large \(x\). This settled a conjecture that had been open for decades. The proof is difficult: it combines Korselt's criterion with a construction of integers \(L\) such that many products of primes \(p\) with \(p-1\mid L\) are \(\equiv 1 \pmod L\), using results on smooth numbers and on primes in arithmetic progressions with large moduli. It is not reproduced here.

## What is easy

- Korselt's criterion (proved in this library) reduces the question to finding squarefree products of primes \(p_1\cdots p_k\) with every \(p_i-1\mid p_1\cdots p_k-1\).
- Chernick's construction gives infinitely many Carmichael numbers *if* there are infinitely many \(m\) for which \(6m+1\), \(12m+1\) and \(18m+1\) are simultaneously prime. That is a prime \(3\)-tuple statement, and it is open. The theorem above avoids it.

## Status in Numtax

Proved in the literature. Conjecturally there are many more: it is believed that \(\ln C(x)\sim\ln x\), i.e. \(C(x)=x^{1-o(1)}\), where \(C(x)\) counts the Carmichael numbers up to \(x\). They still have density \(0\), because they are pseudoprimes (see the statement on the density of pseudoprimes).
