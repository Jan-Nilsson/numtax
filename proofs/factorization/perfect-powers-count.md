# Perfect powers: about √x of them, all powerful

## Definitions

A **perfect power** is an integer \(a^k\) with \(a\ge2\) and \(k\ge2\); by convention \(1\) is also counted as one. A positive integer \(n\) is **powerful** if \(p\mid n\) implies \(p^2\mid n\), and **squarefree** if no \(p^2\) divides it.

## Theorem

1. Every perfect power is powerful.
2. A number that is both squarefree and powerful equals \(1\).
3. The number of perfect powers up to \(x\) is at most \(\sqrt{x}+x^{1/3}\log_2 x+1\); in particular they have natural density \(0\), and they are infinite. They are also at least \(\sqrt x-1\) in number, so the number \(N(x)\) of perfect powers up to \(x\) satisfies \(N(x)=\sqrt x+O(x^{1/3}\log x)\) and \(N(x)\sim\sqrt x\).

## Proof

**(1)** If \(n=a^k\) with \(k\ge2\) and a prime \(p\) divides \(n\), then \(p\mid a\), so \(p^k\mid n\) and therefore \(p^2\mid n\). (And \(1\) is powerful with no prime divisors.)

**(2)** Let \(n>1\) and let \(p\) be a prime divisor of \(n\). If \(n\) is powerful then \(p^2\mid n\), so \(n\) is not squarefree.

**(3)** Infinitely many: all squares \(a^2\). Counting: let \(n=a^k\le x\) be a perfect power with \(a\ge2\), \(k\ge2\).

- If \(k\) is even, then \(n\) is a perfect square. There are at most \(\sqrt x\) squares up to \(x\).
- If \(k\) is odd, then \(k\ge3\) has an odd prime factor \(q\), and \(n=(a^{k/q})^{q}\) is a \(q\)-th power. For each odd prime \(q\le\log_2 x\) there are at most \(x^{1/q}\le x^{1/3}\) such numbers, and there are fewer than \(\log_2 x\) such primes \(q\). 

Hence the perfect powers up to \(x\) number at most \(1+\sqrt x+x^{1/3}\log_2 x\), and the quotient by \(x\) tends to \(0\). In the other direction, the squares \(1^2,2^2,\dots,\lfloor\sqrt x\rfloor^2\) are perfect powers (\(1\) by convention), and there are \(\lfloor\sqrt x\rfloor\ge\sqrt x-1\) of them. So \(\sqrt x-1\le N(x)\le\sqrt x+x^{1/3}\log_2x+1\), and \(N(x)/\sqrt x\to1\). \(\square\)

## Remark

The non-square perfect powers contribute only \(O(x^{1/3}\log x)\) to the count. Statement (1) says the perfect powers form a subset of the powerful numbers, whose count is itself \(\asymp\sqrt x\), so the two sets are of the same order of magnitude. Their difference is the set of Achilles numbers.
