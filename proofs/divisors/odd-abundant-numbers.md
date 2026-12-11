# There are infinitely many odd abundant numbers

## Definitions

\(\sigma(n)\) is the sum of the divisors of \(n\); \(n\) is abundant if \(\sigma(n)>2n\).

## Statement

There are infinitely many odd abundant numbers. In fact the odd multiples of \(945\) are all abundant, so the set of odd abundant numbers has lower density at least \(1/1890\).

## Proof

**\(945\) is abundant.** \(945=3^3\cdot5\cdot7\), so \(\sigma(945)=(1+3+9+27)(1+5)(1+7)=40\cdot6\cdot8=1920>1890=2\cdot945\).

**Multiples of an abundant number are abundant.** Every divisor of \(n\) divides \(kn\), hence
\[
\frac{\sigma(kn)}{kn}=\sum_{d\mid kn}\frac1d\ \ge\ \sum_{d\mid n}\frac1d=\frac{\sigma(n)}{n}.
\]
Thus \(\sigma(n)/n>2\) implies \(\sigma(kn)/(kn)>2\).

**Conclusion.** \(945(2j+1)\) is odd and abundant for every \(j\ge0\), so there are infinitely many. They have density \(1/1890\). \(\square\)
