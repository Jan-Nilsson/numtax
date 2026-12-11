# Sums of two squares

## Definitions

Let \(\mathcal{S}_2\) be the set of positive integers \(n=a^2+b^2\) with integers \(a,b\) (zero allowed). The first members are \(1,2,4,5,8,9,10,13,16,17,18,20,\ldots\) A **Pythagorean prime** is a prime \(p\equiv1 \pmod4\).

## Theorem

1. Every perfect square is a sum of two squares: \(n^2=n^2+0^2\).
2. No integer \(\equiv3 \pmod4\) is a sum of two squares.
3. (Fermat) Every prime \(p\equiv1 \pmod4\) is a sum of two squares.
4. (Landau, 1908) The number of members of \(\mathcal{S}_2\) up to \(x\) is \(\sim K\,x/\sqrt{\ln x}\), where \(K\approx0.7642\) is the Landau–Ramanujan constant. In particular \(\mathcal{S}_2\) is infinite and has natural density \(0\).

## Proof of the elementary parts

**(1)** is immediate.

**(2)** A square is congruent to \(0\) or \(1\) modulo \(4\) (the square of an even number is \(0\), the square of an odd number is \(1\)). So \(a^2+b^2\) is congruent to \(0\), \(1\) or \(2\) modulo \(4\), never \(3\). \(\square\)

The same argument shows that the set \(\mathcal{S}_2\) is disjoint from the numbers \(\equiv3 \pmod4\), which is the disjointness used in the Sets catalogue.

## The deeper parts

**(3)** is Fermat's two-square theorem, first proved by Euler. It is a consequence of the following: \(-1\) is a square modulo \(p\) exactly when \(p\equiv1 \pmod 4\) (see the lemma in the statement on primes \(\equiv1 \pmod4\)), and then Thue's lemma produces \(x,y\) with \(0<x^2+y^2<2p\) and \(p\mid x^2+y^2\), so \(x^2+y^2=p\). The proof is not reproduced here.

**(4)** The Fermat–Euler theorem says that \(n\in\mathcal{S}_2\) exactly when every prime \(q\equiv3\pmod4\) divides \(n\) to an even power. Landau's theorem counts these numbers with a sieve and complex analysis. The Brahmagupta–Fibonacci identity \((a^2+b^2)(c^2+d^2)=(ac-bd)^2+(ad+bc)^2\) shows that \(\mathcal{S}_2\) is closed under multiplication.

## Status in Numtax

Proved in the literature for (3) and (4); (1) and (2) are proved above. The consequence for density is that \(\mathcal{S}_2\), although it contains the squares and every prime \(\equiv1 \pmod 4\), is much sparser than the numbers \(\not\equiv3 \pmod4\) (density \(3/4\)): its density is \(0\), but it decays only like \(1/\sqrt{\ln x}\).
