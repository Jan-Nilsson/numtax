# Counting decimal palindromes

## Theorem

1. For every \(k\ge 1\), there are exactly \(9\cdot 10^{\lceil k/2\rceil-1}\) decimal palindromes with exactly \(k\) digits.
2. The number of decimal palindromes up to \(x\) is at most \(20\sqrt{x}+1\). The set of palindromes is infinite and has natural density \(0\).

## Proof

**(1)** A palindrome with \(k\) digits \(a_1a_2\cdots a_k\) satisfies \(a_i=a_{k+1-i}\), so it is determined by its first \(\lceil k/2\rceil\) digits, and every choice of those digits gives a palindrome. The first digit \(a_1\) must be non-zero (\(9\) choices) and each of the other \(\lceil k/2\rceil-1\) free digits has \(10\) choices. This gives \(9\cdot 10^{\lceil k/2\rceil-1}\).

**(2)** Let \(x\ge 1\) have \(m\) digits, so \(10^{m-1}\le x<10^m\). The lengths \(k=2i-1\) and \(k=2i\) both give \(\lceil k/2\rceil=i\), so

\[
\#\{\text{palindromes}\le x\}\ \le\ 1+\sum_{k=1}^{m}9\cdot 10^{\lceil k/2\rceil-1}\ \le\ 1+2\sum_{i=1}^{\lceil m/2\rceil}9\cdot 10^{i-1}=1+2\left(10^{\lceil m/2\rceil}-1\right).
\]

Here the leading \(1\) accounts for the number \(0\). Since \(\lceil m/2\rceil\le (m+1)/2\),

\[
2\cdot 10^{\lceil m/2\rceil}\ \le\ 2\cdot 10^{(m+1)/2}=2\sqrt{10}\cdot\sqrt{10^{m}}=20\cdot\sqrt{10^{m-1}}\ \le\ 20\sqrt{x}.
\]

Hence the count is at most \(20\sqrt{x}+1\), and the proportion of palindromes up to \(x\) tends to \(0\). The set is infinite because for every \(k\) there is at least one \(k\)-digit palindrome (for instance \(10^{k-1}\) with its last digit replaced by \(1\)). \(\square\)

## Remark

The same counting argument works in any base \(b\), with \((b-1)\,b^{\lceil k/2\rceil-1}\) palindromes of each length. A base change can turn a palindrome into a non-palindrome, which is why Numtax lists palindromes only for base 10.
