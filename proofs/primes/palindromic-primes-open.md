# Palindromic primes and emirps

## Statement

A **palindromic prime** is a prime whose decimal expansion reads the same backwards (\(2,3,5,7,11,101,131,151,\ldots\)). An **emirp** is a prime that is not a palindrome and whose digit reversal is a different prime (\(13,17,31,37,71,73,79,97,\ldots\)). The questions are whether there are infinitely many palindromic primes, and whether there are infinitely many emirps.

## What is proved: even length forces 11

**Theorem.** The only palindromic prime with an even number of digits is \(11\).

*Proof.* Let \(n\) have \(2m\) digits \(d_{2m-1}\ldots d_1d_0\) with \(d_i=d_{2m-1-i}\). Since \(10\equiv -1 \pmod{11}\),

\[
n\equiv \sum_{i=0}^{2m-1}(-1)^i d_i \pmod{11}.
\]

Pair the index \(i\) with \(2m-1-i\). They have opposite parity, so \((-1)^{2m-1-i}=-(-1)^i\), and the two terms \((-1)^i d_i\) and \((-1)^{2m-1-i}d_{2m-1-i}\) cancel. Hence \(11\mid n\), and a prime must equal \(11\). \(\square\)

So every other palindromic prime has an odd number of digits.

## Status in Numtax

Open for both. A heuristic favours infinitely many palindromic primes: there are about \(9\cdot 10^{m}\) palindromes with \(2m+1\) digits, each prime with probability of order \(1/m\), and the sum \(\sum_m 10^m/m\) diverges. Almost all palindromes are nevertheless composite, so no proof of infinitude is known, and none is known for emirps either.
