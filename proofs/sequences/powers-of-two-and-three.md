# Powers of distinct primes meet only at 1

## Theorem

Let \(p\) and \(q\) be distinct primes. Then

\[
\{p^a : a\ge 0\}\ \cap\ \{q^b : b\ge 0\}=\{1\}.
\]

In particular the sets of powers of \(2\), \(3\) and \(5\) pairwise have exactly one element in common.

## Proof

Clearly \(1=p^0=q^0\) is in both sets. Suppose \(p^a=q^b\) with \(a\ge 1\). Then the prime \(p\) divides \(q^b\), so \(p\) divides \(q\) (Euclid's lemma). Since \(q\) is prime and \(p>1\), this forces \(p=q\), contradicting \(p\ne q\). Hence \(a=0\), and then \(q^b=1\) gives \(b=0\). \(\square\)

## Remark

The powers of \(10=2\cdot 5\) are not a power of a single prime, but the same idea applies: \(10^k\) for \(k\ge 1\) is divisible by \(5\), while a power of \(2\) is not, so the powers of \(10\) and the powers of \(2\) meet only at \(1\).
