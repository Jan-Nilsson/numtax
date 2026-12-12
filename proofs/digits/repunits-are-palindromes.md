# Repunits are palindromes

## Definitions

Let \(b\ge2\) and \(k\ge1\). The **repunit** with \(k\) digits in base \(b\) is
\[
R_k=1+b+\dots+b^{k-1}=\frac{b^k-1}{b-1},
\]
the number whose base-\(b\) representation consists of \(k\) digits \(1\). A **palindrome** in base \(b\) is a number whose base-\(b\) representation reads the same from left to right and from right to left. The repunit numbers of Numtax are the repunits in base \(10\).

## Statement

1. Every repunit is a palindrome in its own base. In particular every repunit number is a decimal palindrome.
2. There are infinitely many repunits, since \(R_1<R_2<\cdots\).

## Proof

(1) The representation of a number in base \(b\) is unique when it has no leading zero. The representation of \(R_k\) is the string \(1\,1\cdots1\) of \(k\) ones, which has no leading zero and is the same when reversed.

(2) \(R_{k+1}=bR_k+1>R_k\), so the repunits are strictly increasing in \(k\) and no two are equal. \(\square\)

## Remark

In base \(2\) the repunits are the Mersenne numbers \(2^k-1\), so the Mersenne numbers are palindromes in base \(2\) for the same reason.
