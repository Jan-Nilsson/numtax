# There are infinitely many happy numbers

## Definitions

Let \(S(n)\) be the sum of the squares of the decimal digits of \(n\). A positive integer is **happy** if iterating \(S\) eventually reaches \(1\).

## Statement

The set of happy numbers is infinite. More precisely, if \(n\) is happy then so is \(10^k n\) for every \(k\ge0\).

## Proof

Appending a zero to the decimal expansion adds a digit \(0\), whose square is \(0\), so \(S(10n)=S(n)\). By induction \(S(10^kn)=S(n)\). The iteration sequence of \(10^kn\) is therefore \(10^kn,\ S(n),\ S(S(n)),\dots\), which is the sequence of \(n\) after its first term, so it reaches \(1\) exactly when the sequence of \(n\) does.

Since \(1\) is happy, the numbers \(1,10,100,1000,\dots\) are all happy. \(\square\)

## Remark

This gives only an infinite set of very special happy numbers, which is of density \(0\); nothing about the overall proportion of happy numbers follows (see the next document).
