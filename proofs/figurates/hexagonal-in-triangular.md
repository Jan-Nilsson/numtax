# Hexagonal numbers are the odd-indexed triangular numbers

## Definitions

\(T_n=n(n+1)/2\) for \(n\ge 1\) and \(H_k=k(2k-1)\) for \(k\ge 1\).

## Theorem

**(1)** \(H_k=T_{2k-1}\) for every \(k\ge 1\). In particular every hexagonal number is triangular.

**(2)** A triangular number \(T_n\) is hexagonal if and only if \(n\) is odd. In particular the inclusion is proper: \(3=T_2\) is triangular but not hexagonal.

**(3)** The two sets are both countably infinite, and the number of hexagonal numbers up to \(x\) is asymptotically half the number of triangular numbers up to \(x\).

## Proof

**(1)**
\[
T_{2k-1}=\frac{(2k-1)(2k)}{2}=k(2k-1)=H_k.
\]

**(2)** If \(n=2k-1\) is odd, then \(T_n=H_k\) by (1). Conversely, suppose \(T_n=H_k\) for some \(k\). By (1) this means \(T_n=T_{2k-1}\). The sequence \(T\) is strictly increasing, so \(n=2k-1\), and \(n\) is odd.

**(3)** The map \(k\mapsto H_k\) is injective, so \(H\) is infinite, and \(H\subseteq T\subseteq \mathbb{N}\) shows both are countable. For the counts: \(H_k\le x\) is equivalent to \(2k^2-k-x\le 0\), that is \(k\le (1+\sqrt{1+8x})/4\), so there are about \(\sqrt{8x}/4=\sqrt{x/2}\) hexagonal numbers up to \(x\). By the previous proof there are about \(\sqrt{2x}\) triangular numbers up to \(x\), and

\[
\frac{\sqrt{x/2}}{\sqrt{2x}}=\frac12. \qquad\square
\]

## Remark

This is an example of a proper subset with the same cardinality as the whole set: the bijection \(k\mapsto 2k-1\) matches the hexagonal numbers with the odd-indexed triangular numbers, while only the odd-indexed triangular numbers are hexagonal.
