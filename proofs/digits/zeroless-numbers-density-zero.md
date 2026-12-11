# Zeroless numbers have density zero

## Definitions

A positive integer is zeroless if none of its decimal digits is \(0\): \(1,2,\dots,9,11,12,\dots,19,21,\dots\)

## Statement

The zeroless numbers form an infinite set of natural density \(0\). The number of them up to \(x\) is at most \(\tfrac98\,(10x)^{\log_{10}9}\), where \(\log_{10}9\approx0.954\).

## Proof

There are \(9^k\) zeroless numbers with exactly \(k\) digits, because each digit has nine choices. The set is infinite: \(11\cdots1\) is zeroless for every length. Let \(10^{m-1}\le x<10^m\). The zeroless numbers up to \(x\) have at most \(m\) digits, so their number is at most

\[
\sum_{k=1}^m9^k=\frac{9(9^m-1)}8<\frac98\,9^m=\frac98\,(10^m)^{\log_{10}9}\le\frac98\,(10x)^{\log_{10}9}.
\]

Dividing by \(x\), the proportion is at most \(\tfrac98\,10^{\log_{10}9}\,x^{\log_{10}9-1}=\tfrac{81}{8}\,x^{-0.046\ldots}\), which tends to \(0\). \(\square\)

## Remark

The same argument works in any base \(b\): there are \((b-1)^k\) zeroless numbers with \(k\) digits out of \((b-1)b^{k-1}\), and \(\bigl((b-1)/b\bigr)^{k-1}\to0\). In base \(2\) the only zeroless numbers are \(2^k-1\).
