# Infinitely many primes congruent to 3 modulo 4

## Theorem

There are infinitely many primes \(p\) with \(p\equiv 3 \pmod 4\).

## Proof

The set is non-empty, since \(3\) belongs to it. Suppose it were finite, equal to \(\{p_1,\ldots,p_k\}\), and define

\[
N=4p_1p_2\cdots p_k-1.
\]

Then \(N\) is odd and \(N\equiv 3 \pmod 4\), and \(N>1\).

Every prime divisor of \(N\) is odd. A product of integers that are all \(\equiv 1 \pmod 4\) is itself \(\equiv 1 \pmod 4\). Since \(N\equiv 3 \pmod 4\), the prime factorization of \(N\) cannot consist only of primes \(\equiv 1 \pmod 4\). So \(N\) has a prime divisor \(q\equiv 3 \pmod 4\).

By assumption \(q=p_i\) for some \(i\). Then \(q\) divides \(4p_1\cdots p_k\) and \(q\) divides \(N\), so \(q\) divides

\[
4p_1\cdots p_k-N=1,
\]

which is impossible. Hence the set is infinite. \(\square\)

## Remark

The same idea does not work for the residue class \(1 \pmod 4\), because a product of primes \(\equiv 3 \pmod 4\) can be \(\equiv 1 \pmod 4\). Infinitely many primes in every admissible residue class is Dirichlet's theorem, whose proof is much deeper.
