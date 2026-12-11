# There are infinitely many Fermat pseudoprimes to base 2

## Statement

A **Fermat pseudoprime to base 2** is a composite number \(n\) with \(2^{n-1}\equiv 1 \pmod n\). Fermat's little theorem says that every prime \(p>2\) satisfies this congruence, so these composites imitate primes. The smallest is \(341=11\cdot31\), and the next ones are \(561,\,645,\,1105,\,1387,\ldots\).

## Theorem

There are infinitely many Fermat pseudoprimes to base 2.

## Proof

The number \(341\) is composite, and \(2^{10}=1024=3\cdot341+1\equiv 1 \pmod{341}\), so \(2^{340}=(2^{10})^{34}\equiv 1\). Hence \(341\) is a pseudoprime. It is enough to show the following step.

**Claim.** If \(n\) is a pseudoprime to base 2, then \(m=2^n-1\) is a larger pseudoprime to base 2.

*Proof of the claim.* 

- \(m\) is composite. Since \(n\) is composite, take a divisor \(a\) of \(n\) with \(1<a<n\). Then \(2^a-1\) divides \(2^n-1\) (geometric sum), and \(3\le 2^a-1<2^n-1\).
- \(n\mid m-1\). From \(2^{n-1}\equiv 1 \pmod n\) we get \(n\mid 2^{n-1}-1\). Now \(m-1=2^n-2=2\,(2^{n-1}-1)\), and \(n\) is odd (it divides an odd number), so \(n\mid m-1\).
- \(2^{m-1}\equiv 1 \pmod m\). Write \(m-1=n\,k\). Since \(2^n=m+1\equiv 1 \pmod m\), we have \(2^{m-1}=(2^n)^k\equiv 1 \pmod m\).

So \(m\) is a pseudoprime, and \(m>n\). \(\square\)

Starting from \(341\) the claim produces an infinite increasing sequence of pseudoprimes: \(341<2^{341}-1<2^{2^{341}-1}-1<\cdots\). \(\square\)

## Remark

This construction is very sparse. In fact the pseudoprimes to base 2 have natural density \(0\) (Erdős), and the Carmichael numbers, which are pseudoprimes to every base coprime to them, form a subset of them (see the statements on Carmichael numbers).
