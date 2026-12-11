# Powerful numbers: infinite, but of density zero

## Definitions

A positive integer \(n\) is *powerful* if \(p\mid n\) implies \(p^2\mid n\) for every prime \(p\). The number \(1\) is powerful.

## Theorem

The set of powerful numbers is infinite, and the number of powerful numbers up to \(x\) is at most \(3\sqrt{x}\). In particular, their natural density is \(0\).

## Proof

**Infinite.** Every perfect square is powerful, since all exponents in its prime factorization are even. There are infinitely many squares.

**Structure.** Let \(n\) be powerful and write \(n=\prod p^{e_p}\) with every \(e_p\ge 2\). For each prime \(p\) dividing \(n\):

- if \(e_p\) is even, put \(p^{e_p/2}\) into \(a\);
- if \(e_p\) is odd, then \(e_p\ge 3\), so put \(p\) into \(b\) and \(p^{(e_p-3)/2}\) into \(a\).

Then \(n=a^2b^3\) with positive integers \(a,b\) (and \(b\) squarefree).

**Counting.** By the structure above, every powerful number \(n\le x\) is of the form \(a^2b^3\le x\). For a fixed \(b\), there are at most \(\sqrt{x/b^3}\) choices of \(a\), and \(b\le x^{1/3}\). Therefore

\[
\#\{n\le x \text{ powerful}\}\ \le\ \sum_{b\ge 1}\sqrt{\frac{x}{b^{3}}}\ =\ \sqrt{x}\sum_{b\ge 1} b^{-3/2}.
\]

By comparison with an integral, \(\sum_{b\ge 1} b^{-3/2}\le 1+\int_1^\infty t^{-3/2}\,dt=3\). Hence the count is at most \(3\sqrt{x}\), and dividing by \(x\) gives a quantity that tends to \(0\). \(\square\)

## Remark

The exact asymptotics are \(\frac{\zeta(3/2)}{\zeta(3)}\sqrt{x}\) (Erdős and Szekeres), where \(\zeta(3/2)/\zeta(3)\approx 2.173\), consistent with the bound above.

## References

P. Erdős and G. Szekeres, *Über die Anzahl der Abelschen Gruppen gegebener Ordnung und über ein verwandtes zahlentheoretisches Problem* (1934).
