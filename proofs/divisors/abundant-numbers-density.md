# The density of the abundant numbers

## Definitions

A positive integer \(n\) is abundant if \(\sigma(n)>2n\), perfect if \(\sigma(n)=2n\) and deficient if \(\sigma(n)<2n\). A primitive abundant number is an abundant number all of whose proper divisors are deficient.

## Statement

(1) If \(n\) is abundant or perfect, every multiple \(kn\) with \(k\ge2\) is abundant. In particular every multiple of \(6\) other than \(6\) is abundant, so the abundant numbers have lower density at least \(1/6\).

(2) The abundant numbers have a natural density \(A\), and \(0.2474<A<0.2480\); more precisely \(0.24761<A<0.24765\).

(3) The deficient numbers have natural density \(1-A\), about \(0.7524\).

(4) The primitive abundant numbers have density \(0\).

## Proof of (1) and (3)

(1) Since \(\sigma(m)/m=\sum_{d\mid m}1/d\), and every divisor \(d\) of \(n\) also divides \(kn\) while \(kn\) itself is not a divisor of \(n\) when \(k\ge2\),

\[
\frac{\sigma(kn)}{kn}\ \ge\ \sum_{d\mid n}\frac1d+\frac1{kn}\ >\ \frac{\sigma(n)}n\ \ge\ 2 .
\]

Since \(6\) is perfect, the multiples \(6k\) with \(k\ge2\) are abundant, and there are at least \(\lfloor x/6\rfloor-1\) of them up to \(x\).

(3) The positive integers are partitioned into the abundant, the perfect and the deficient numbers. The perfect numbers have density \(0\) (see the document on perfect numbers), so once the abundant numbers have density \(A\), the deficient ones have density \(1-A\).

## The results quoted from the literature

The existence of the density \(A\) in (2) is a theorem of Davenport (1933), the same one that gives the continuity of the distribution of \(\sigma(n)/n\). Its value is not known in closed form; Deléglise (1998) computed the bounds \(0.2474<A<0.2480\), and the interval \(0.24761<A<0.24765\) was obtained later by Kobayashi. Statement (4) is a theorem of Erdős (1935). The proofs of these results are not reproduced here.

## Remark

The lower bound in (1) is far from the truth \(A\approx0.2476\): multiples of the other abundant numbers \(12,18,20,24,30,\dots\) add more and more. The primitive abundant numbers are exactly those that cannot be obtained as a multiple of a smaller abundant or perfect number, which is why they are so sparse.
