# Abundant and deficient numbers are infinite

## Definitions

\(\sigma(n)\) is the sum of the positive divisors of \(n\). A number \(n\) is *abundant* if \(\sigma(n)>2n\), *perfect* if \(\sigma(n)=2n\), and *deficient* if \(\sigma(n)<2n\).

## Theorem

1. If \(\sigma(n)\ge 2n\) and \(k\ge 2\), then \(kn\) is abundant.
2. There are infinitely many abundant numbers, and at least \(\lfloor x/6\rfloor-1\) of them are at most \(x\). So the lower natural density of the abundant numbers is at least \(1/6\).
3. There are infinitely many deficient numbers; every prime is deficient.

## Proof

**(1)** For each divisor \(d\) of \(n\), the number \(kd\) is a divisor of \(kn\). These are distinct and their sum is \(k\sigma(n)\). The divisor \(1\) of \(kn\) is not among them, because every \(kd\ge k\ge 2\). So

\[
\sigma(kn)\ \ge\ k\,\sigma(n)+1\ >\ k\,\sigma(n)\ \ge\ 2kn.
\]

**(2)** The number \(6\) is perfect: \(\sigma(6)=1+2+3+6=12\). By (1), every multiple \(6k\) with \(k\ge 2\) is abundant. Up to \(x\) there are \(\lfloor x/6\rfloor\) multiples of \(6\), and removing \(6\) itself leaves at least \(\lfloor x/6\rfloor-1\) abundant numbers.

**(3)** For a prime \(p\), \(\sigma(p)=p+1<2p\) because \(p>1\). By the infinitude of the primes there are infinitely many deficient numbers. \(\square\)

## Remark

The true density of the abundant numbers is about \(0.2476\), consistent with the lower bound \(1/6\approx 0.1667\) proved here. That the density exists at all is a theorem of Davenport.
