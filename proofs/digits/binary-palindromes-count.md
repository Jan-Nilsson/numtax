# Counting binary palindromes

## Definitions

A non-negative integer is a binary palindrome if its binary expansion, without leading zeros, reads the same in both directions. The numbers \(0,1,3,5,7,9,15,17,21,\dots\) are binary palindromes (\(0\) is written as a single digit).

## Theorem

(1) For \(k\ge1\) there are exactly \(2^{\lceil k/2\rceil-1}\) binary palindromes with exactly \(k\) binary digits.

(2) The number of binary palindromes up to \(x\ge1\) is at most \(4\sqrt x\). The set is infinite and has natural density \(0\).

(3) Every Mersenne number \(2^k-1\) is a binary palindrome. So the Mersenne numbers are contained in the set.

## Proof

(1) A palindrome \(a_1a_2\cdots a_k\) satisfies \(a_i=a_{k+1-i}\), so it is determined by its first \(\lceil k/2\rceil\) digits, and every choice of them gives a palindrome. The first digit must be \(1\); the other \(\lceil k/2\rceil-1\) free digits are arbitrary.

(2) Let \(2^{m-1}\le x<2^m\), so the numbers up to \(x\) have at most \(m\) binary digits. Lengths \(2i-1\) and \(2i\) give the same count \(2^{i-1}\), so the number of palindromes up to \(x\) is at most

\[
1+\sum_{k=1}^m2^{\lceil k/2\rceil-1}\le1+2\sum_{i=1}^{\lceil m/2\rceil}2^{i-1}=2^{\lceil m/2\rceil+1}-1<2\cdot2^{(m+1)/2}=4\cdot2^{(m-1)/2}\le4\sqrt x,
\]

where the leading \(1\) is the number \(0\) and we used \(\lceil m/2\rceil\le(m+1)/2\) and \(2^{m-1}\le x\). The set is infinite by (3), and \(4\sqrt x/x\to0\).

(3) \(2^k-1\) is written with \(k\) ones, a palindrome. \(\square\)

## Remark

The count in (1) is the binary analogue of the count of decimal palindromes: a palindrome of length \(k\) is the same as a free choice of its first half. The Sets catalogue records the inclusion of the Mersenne numbers because it is the one that relates the set to the primes: the Mersenne primes are all binary palindromes.
