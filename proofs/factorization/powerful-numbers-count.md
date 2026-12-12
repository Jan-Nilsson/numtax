# Counting the powerful numbers: \(c\sqrt x\) with \(c=\zeta(3/2)/\zeta(3)\)

## Definitions

A positive integer \(n\) is **powerful** if \(p\mid n\) implies \(p^2\mid n\) for every prime \(p\), that is, if every prime occurs in \(n\) with exponent \(0\) or at least \(2\). A positive integer is squarefree if every exponent is \(0\) or \(1\). Write \(\zeta(s)=\sum_{n\ge1}n^{-s}\).

## Statement

Let \(N(x)\) be the number of powerful numbers up to \(x\), and \(c=\zeta(3/2)/\zeta(3)\approx2.173\). Then
\[
N(x)=c\sqrt x+O(x^{1/3}),\qquad\text{in particular}\quad N(x)\sim c\sqrt x.
\]

## Proof

**Step 1: unique representation.** Every powerful number \(n\) can be written in exactly one way as \(n=a^2b^3\) with \(a\ge1\) and \(b\ge1\) squarefree; and every such \(a^2b^3\) is powerful. Let \(e_p\) be the exponent of \(p\) in \(n\). If \(n=a^2b^3\) with \(b\) squarefree, then the exponent of \(p\) in \(n\) is \(2\alpha_p+3\beta_p\) with \(\beta_p\in\{0,1\}\), where \(\alpha_p\) and \(\beta_p\) are the exponents in \(a\) and \(b\). This exponent is \(0\) or at least \(2\), so \(a^2b^3\) is powerful. Conversely, given a powerful \(n\), the parity of each exponent forces \(\beta_p=e_p\bmod2\), and then \(\alpha_p=(e_p-3\beta_p)/2\); this is an integer \(\ge0\) because \(e_p\) is even (then \(\beta_p=0\)), or odd and at least \(3\) (the exponent \(1\) is excluded; then \(\beta_p=1\) and \(\alpha_p=(e_p-3)/2\)). So the pair \((a,b)\) exists and is unique.

**Step 2: the count.** By Step 1,
\[
N(x)=\sum_{\substack{b\ \text{squarefree}\\ b^3\le x}}\#\{a\ge1:a^2\le x/b^3\}=\sum_{\substack{b\ \text{squarefree}\\ b\le x^{1/3}}}\Bigl\lfloor\sqrt{x/b^3}\Bigr\rfloor.
\]
Replacing each floor by the number itself changes each term by less than \(1\), and there are at most \(x^{1/3}\) terms, so
\[
N(x)=\sqrt x\sum_{\substack{b\ \text{squarefree}\\ b\le x^{1/3}}}b^{-3/2}+O(x^{1/3}).
\]

**Step 3: the sum.** For an integer \(y\ge1\), \(\sum_{b>y}b^{-3/2}\le\int_y^\infty t^{-3/2}\,dt=2/\sqrt y\). Taking \(y=\lfloor x^{1/3}\rfloor\), the tail of the series \(\sum_{b\ \text{squarefree}}b^{-3/2}\) is \(O(x^{-1/6})\), which contributes \(O(x^{1/3})\) to \(N(x)\). So
\[
N(x)=\sqrt x\sum_{b\ \text{squarefree}}b^{-3/2}+O(x^{1/3}).
\]
By unique factorization, the sum over squarefree \(b\) is the Euler product
\[
\sum_{b\ \text{squarefree}}b^{-s}=\prod_p\bigl(1+p^{-s}\bigr)=\prod_p\frac{1-p^{-2s}}{1-p^{-s}}=\frac{\zeta(s)}{\zeta(2s)}\qquad(s>1),
\]
and at \(s=3/2\) it equals \(\zeta(3/2)/\zeta(3)=c\). \(\square\)

## Remark

This is the theorem of Erdős and Szekeres (1934). The proof above is short because of the parametrization \(a^2b^3\); it also shows that the powerful numbers are a union of the sets \(b^3\cdot\{\text{squares}\}\) over squarefree \(b\), the first of which (\(b=1\)) is the set of squares.
