# There are infinitely many isolated primes

## Statement

A prime \(p\) is **isolated** if neither \(p-2\) nor \(p+2\) is prime, so \(p\) belongs to no twin prime pair. For example \(23\), \(37\), \(47\), \(53\) are isolated, and so is \(2\), because \(0\) and \(4\) are not prime.

## Theorem

There are infinitely many isolated primes.

## Proof

Two facts are used.

1. *Euler:* the series \(\sum_{p} 1/p\) over all primes diverges.
2. *Brun (1919):* the sum of the reciprocals of the twin primes converges, that is

\[
\sum_{(q,\,q+2)\ \text{twin pair}}\left(\frac1q+\frac1{q+2}\right)<\infty .
\]

A prime \(p\) is not isolated exactly when \(p-2\) or \(p+2\) is prime, that is, when \(p\) is a member of a twin pair. Hence every non-isolated prime contributes at least once to the series in the second fact, and

\[
\sum_{p\ \text{not isolated}}\frac1p\ \le\ \sum_{(q,\,q+2)}\left(\frac1q+\frac1{q+2}\right)<\infty .
\]

The sum over all primes diverges, so the sum over the isolated primes must diverge too. A finite set has a finite sum of reciprocals, so there are infinitely many isolated primes. \(\square\)

## Remark

The argument does not decide whether there are infinitely many twin primes (that is open, see the twin prime statement). Brun's sieve gives more: the number of twin primes up to \(x\) is \(O\!\left(x(\ln\ln x)^2/(\ln x)^2\right)\), which is \(o(\pi(x))\), so *almost all* primes are isolated. The proof here relies on Brun's theorem, which is quoted and not reproved.
