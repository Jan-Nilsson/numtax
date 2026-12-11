# Carmichael numbers: Korselt's criterion

## Statement

A **Carmichael number** is a composite number \(n\) such that \(a^{n-1}\equiv 1 \pmod n\) for every integer \(a\) coprime to \(n\). The smallest ones are \(561=3\cdot11\cdot17\), \(1105\), \(1729\), \(2465\) and \(2821\).

## Theorem (Korselt's criterion)

A composite number \(n\) is a Carmichael number if and only if \(n\) is squarefree and \(p-1\mid n-1\) for every prime \(p\mid n\).

## Proof

**Necessity.** Let \(n\) be a Carmichael number.

*\(n\) is odd.* If \(n\) were even, then \(n>2\) and \(a=n-1\) is coprime to \(n\) with \((n-1)^{n-1}\equiv(-1)^{n-1}=-1\not\equiv 1 \pmod n\) (the exponent \(n-1\) is odd). 

*\(n\) is squarefree.* Suppose \(p^k\,\|\,n\) with \(k\ge 2\), and write \(n=p^kn'\) with \(p\nmid n'\). By the Chinese remainder theorem choose \(a\equiv 1+p \pmod{p^k}\) and \(a\equiv 1 \pmod{n'}\). Then \(a\) is coprime to \(n\), so \((1+p)^{n-1}\equiv a^{n-1}\equiv 1 \pmod{p^k}\), and in particular modulo \(p^2\). But by the binomial theorem \((1+p)^{n-1}\equiv 1+(n-1)p \pmod{p^2}\), and \(p\nmid n-1\) because \(p\mid n\). So \(1+(n-1)p\not\equiv 1 \pmod{p^2}\), a contradiction.

*\(p-1\mid n-1\).* Let \(p\mid n\), so \(n=pn'\) with \(\gcd(p,n')=1\). Take a primitive root \(g\) modulo \(p\) and choose, by the Chinese remainder theorem, \(a\equiv g \pmod p\) and \(a\equiv 1 \pmod{n'}\). Then \(a\) is coprime to \(n\), so \(g^{n-1}\equiv a^{n-1}\equiv 1 \pmod p\). The order of \(g\) is \(p-1\), hence \(p-1\mid n-1\).

**Sufficiency.** Let \(n\) be composite, squarefree, with \(p-1\mid n-1\) for all \(p\mid n\). If \(\gcd(a,n)=1\), then for each prime \(p\mid n\), Fermat's little theorem gives \(a^{p-1}\equiv 1 \pmod p\), hence \(a^{n-1}\equiv 1 \pmod p\). Since \(n\) is the product of these distinct primes, \(a^{n-1}\equiv 1 \pmod n\). \(\square\)

## Consequences

- **Carmichael numbers are odd, squarefree and have at least three prime factors.** If \(n=pq\) with primes \(p<q\), then \(q-1\mid pq-1=p(q-1)+(p-1)\), so \(q-1\mid p-1\), which is impossible because \(0<p-1<q-1\).
- **Every Carmichael number is a Fermat pseudoprime to base 2**, because \(n\) is odd, so \(\gcd(2,n)=1\), and \(n\) is composite. This is the inclusion of the Carmichael numbers in the pseudoprimes to base 2 used in the Sets catalogue.
- **Chernick's family.** If \(6m+1\), \(12m+1\) and \(18m+1\) are all prime, then their product \(n\) is a Carmichael number. Indeed \(n\) is squarefree, and expanding gives \(n-1=36m\,(1+11m+36m^2)\), which is divisible by \(6m\), \(12m\) and \(18m\), the three values of \(p-1\). For \(m=1\) this gives \(7\cdot13\cdot19=1729\).
