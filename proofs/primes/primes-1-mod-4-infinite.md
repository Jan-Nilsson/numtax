# Infinitely many primes congruent to 1 modulo 4

## Theorem

There are infinitely many primes \(p\) with \(p\equiv 1 \pmod 4\).

## Lemma

If \(q\) is an odd prime and \(x^2\equiv -1 \pmod q\) for some integer \(x\), then \(q\equiv 1 \pmod 4\).

*Proof.* Since \(q\) is odd, \(-1\not\equiv 1 \pmod q\), so \(q\nmid x\). From \(x^2\equiv -1\) we get \(x^4\equiv 1\) while \(x^2\not\equiv 1\), so the multiplicative order of \(x\) modulo \(q\) is exactly \(4\). By Fermat's little theorem \(x^{q-1}\equiv 1\), hence the order divides \(q-1\), and \(4\mid q-1\). \(\square\)

## Proof

The set is non-empty, because \(5\) belongs to it. Suppose it were finite, equal to \(\{p_1,\ldots,p_k\}\), and put \(P=p_1p_2\cdots p_k\) and

\[
N=(2P)^2+1 .
\]

Then \(N>1\) and \(N\) is odd. Let \(q\) be a prime divisor of \(N\). It is odd, and \((2P)^2\equiv -1 \pmod q\), so the Lemma gives \(q\equiv 1 \pmod 4\). By assumption \(q=p_i\) for some \(i\), hence \(q\mid P\) and therefore \(q\mid (2P)^2\). Together with \(q\mid N\) this gives \(q\mid N-(2P)^2=1\), which is impossible. So the set is infinite. \(\square\)

## Remark

Together with the infinitude of the primes congruent to \(3\) modulo \(4\), this shows that each of the two odd residue classes modulo \(4\) contains infinitely many primes. Both are special cases of Dirichlet's theorem, whose proof is much deeper. By Fermat's two-square theorem the primes of this proof are exactly the odd primes that are a sum of two squares.
