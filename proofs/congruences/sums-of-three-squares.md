# Sums of three squares

## Definitions

Let \(\mathcal{S}_3\) be the set of positive integers \(n=a^2+b^2+c^2\) with integers \(a,b,c\) (zero allowed), and let \(\mathcal{E}\) be the set of integers of the form \(4^a(8b+7)\) with \(a,b\ge0\). The first exceptions are \(7,15,23,28,31,39,47,55,60,63,\ldots\)

## Theorem (Legendre–Gauss)

A positive integer is a sum of three squares if and only if it is not of the form \(4^a(8b+7)\). Hence the positive integers are partitioned into \(\mathcal{S}_3\) and \(\mathcal{E}\), the set \(\mathcal{S}_3\) has density \(5/6\), and \(\mathcal{E}\) has density \(1/6\). Moreover \(\mathcal{S}_2\subseteq\mathcal{S}_3\): a sum of two squares is a sum of three squares, with the third equal to \(0\).

## Proof of the elementary parts

**Necessity: the numbers \(4^a(8b+7)\) are not sums of three squares.** A square is \(0\), \(1\) or \(4\) modulo \(8\). The sum of three of them is never \(7\) modulo \(8\) (the possible sums are \(0,1,2,3,4,5,6\)), so \(8b+7\) is not a sum of three squares. Now let \(n=4m\) be a sum of three squares \(x^2+y^2+z^2\). A square is \(0\) or \(1\) modulo \(4\), so the sum is \(0\) modulo \(4\) only if all of \(x,y,z\) are even, and then \(m=(x/2)^2+(y/2)^2+(z/2)^2\). So \(4m\) is a sum of three squares only if \(m\) is. By induction on \(a\), \(4^a(8b+7)\) is not a sum of three squares.

**Densities.** The numbers \(4^a(8b+7)\) with a fixed \(a\) form one residue class modulo \(8\cdot4^a\), of density \(1/(8\cdot4^a)\). Different \(a\) give disjoint classes: the number \(8b+7\) is odd, so the exponent of \(2\) in \(4^a(8b+7)\) is exactly \(2a\). The numbers with \(a\ge A\) are all divisible by \(4^A\), so they have upper density at most \(4^{-A}\). Hence

\[
d(\mathcal{E})=\sum_{a\ge0}\frac1{8\cdot4^a}=\frac18\cdot\frac1{1-1/4}=\frac16,
\]

and \(d(\mathcal{S}_3)=1-1/6=5/6\) once the partition is known.

## The deeper part

Sufficiency, namely that every positive integer not of the form \(4^a(8b+7)\) is a sum of three squares, is the theorem of Legendre (1798, with a gap filled by Gauss) and is much harder than Lagrange's four-square theorem. Short modern proofs use Dirichlet's theorem on primes in arithmetic progressions together with the geometry of numbers (Ankeny, 1957). It is quoted here and not reproved.

## Consequences used in the catalogue

Several inclusions of the Sets catalogue follow from the theorem, and are therefore as settled as the theorem itself. An integer of the form \(4^a(8b+7)\) with \(a\ge1\) is even, and with \(a=0\) it is \(\equiv7\pmod8\). So every odd number that is not \(\equiv7\pmod8\) is a sum of three squares. This covers:

- the numbers \(\equiv1\pmod4\);
- the Cullen numbers \(k\,2^k+1\), which are \(1,3,9\) for \(k=0,1,2\) and \(\equiv1\pmod8\) for \(k\ge3\), since then \(8\mid k\,2^k\);
- the Fermat numbers \(2^{2^k}+1\), which are \(3\) and \(5\) for \(k=0,1\) and \(\equiv1\pmod8\) for \(k\ge2\);
- the Wagstaff primes, which are \(\equiv3\pmod8\) (see the statement on parities and residues of special sequences).

## Remark

By Lagrange's four-square theorem every positive integer is a sum of four squares, so \(\mathcal{E}\) consists of the numbers that need all four. The identity \(\mathcal{S}_3\sqcup\mathcal{E}=\mathbb{N}\) is a partition in the Sets catalogue: the exceptions of the three-square theorem and its solutions together exhaust the positive integers.
