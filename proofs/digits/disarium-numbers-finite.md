# Disarium numbers: finitely many

## Definitions

A number with decimal digits \(d_1d_2\cdots d_k\) (from the left) is disarium if

\[
n=d_1^{\,1}+d_2^{\,2}+\cdots+d_k^{\,k}.
\]

Every one-digit number is disarium, and \(0\) is counted.

## Statement

Every disarium number has at most \(22\) digits, so the set is finite.

## Proof

If \(n\) has \(k\) digits then \(n\ge10^{k-1}\) and, since each digit is at most \(9\),

\[
n=\sum_{i=1}^kd_i^{\,i}\le\sum_{i=1}^k9^i=\frac{9(9^k-1)}8<\frac98\cdot9^k .
\]

For \(k=23\) the right-hand side is \(\sum_{i=1}^{23}9^i=9\,970\,805\,384\,609\,063\,732\,919<10^{22}=10^{k-1}\), so no \(23\)-digit number can be disarium. Let \(S_k=\sum_{i=1}^k9^i\). If \(S_k<10^{k-1}\) then \(S_{k+1}=9S_k+9<9\cdot10^{k-1}+9\le10^k\), so a length that is impossible stays impossible for every longer length. So no number with \(23\) or more digits is disarium. \(\square\)

## What is known about the list

An exhaustive search shows that there are exactly \(20\) disarium numbers in base \(10\) (counting \(0\)): the digits \(0,1,\dots,9\), then \(89,\ 135,\ 175,\ 518,\ 598,\ 1306,\ 1676,\ 2427,\ 2646798\) and \(12157692622039623539\), the largest, which has \(20\) digits. A search up to \(22\) digits is far beyond a naive loop, so the count \(20\) and the last term are taken from the literature (sequence A032799 of the On-Line Encyclopedia of Integer Sequences) and were not recomputed here; the first terms listed in the catalogue are computed directly.
