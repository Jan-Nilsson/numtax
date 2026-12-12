# Powers of distinct primes meet only at 1

## Theorem

Let \(p\) and \(q\) be distinct primes. Then

\[
\{p^a : a\ge 0\}\ \cap\ \{q^b : b\ge 0\}=\{1\}.
\]

In particular the powers of \(2\) and the powers of \(3\) have exactly one element in common.

## Proof

Clearly \(1=p^0=q^0\) is in both sets. Suppose \(p^a=q^b\) with \(a\ge 1\). Then the prime \(p\) divides \(q^b\), so \(p\) divides \(q\) (Euclid's lemma). Since \(q\) is prime and \(p>1\), this forces \(p=q\), contradicting \(p\ne q\). Hence \(a=0\), and then \(q^b=1\) gives \(b=0\). \(\square\)

## Remark

The same argument works for any two coprime integers \(a,b>1\): a prime factor of \(a^k\) with \(k\ge1\) would divide \(b^m\), hence divide \(b\), which contradicts \(\gcd(a,b)=1\). So the powers of \(4\) and the powers of \(9\), for instance, also meet only at \(1\).
