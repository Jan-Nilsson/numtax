# Prime powers: infinite, with density zero

## Statement

A **prime power** is a number \(p^k\) with \(p\) prime and \(k\ge 1\). There are infinitely many, and their natural density is \(0\): the number of prime powers up to \(x\) is at most \(\pi(x)+\sqrt{x}\,\log_2 x\).

## Proof

**Infinite.** All primes are prime powers (\(k=1\)), and there are infinitely many primes. So is every power of \(2\).

**Counting.** The prime powers \(p^k\le x\) with \(k=1\) number \(\pi(x)\). For \(k\ge 2\), a prime power \(p^k\le x\) has \(p\le x^{1/k}\), so for each exponent \(k\) there are at most \(x^{1/k}\le\sqrt x\) of them, and \(k\le\log_2 x\) because \(p\ge 2\). Hence the prime powers with exponent at least \(2\) number at most \(\sqrt x\,\log_2 x\), and

\[
\#\{p^k\le x\}\ \le\ \pi(x)+\sqrt x\,\log_2 x .
\]

**Density.** \(\pi(x)/x\to 0\) (the primes have density \(0\)) and \(\sqrt x\log_2 x/x\to 0\). \(\square\)

## Remark

The powers of a fixed prime are the sparsest part: there are only \(\lfloor\log_p x\rfloor\) powers of \(p\) up to \(x\). Prime powers are exactly the numbers with exactly one distinct prime factor, so every power of two, three or five with a positive exponent is a prime power (\(1=2^0\) is not), but a power of ten is not (it has the two prime factors \(2\) and \(5\)).
