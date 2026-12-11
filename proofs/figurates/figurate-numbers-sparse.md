# Figurate numbers have density zero

## Definitions

A figurate sequence here is a set \(\{P(n):n\ge n_0\}\) where \(P\) is a polynomial with rational coefficients of degree \(d\ge2\) and positive leading coefficient \(\alpha\), taking integer values at the integers \(n\ge n_0\). The polygonal numbers, centered polygonal numbers, and the solid figurate numbers of the Sets catalogue are all of this kind. For instance

- the \(s\)-gonal numbers \(\bigl((s-2)n^2-(s-4)n\bigr)/2\) have degree \(2\) and leading coefficient \((s-2)/2\);
- the cubes \(n^3\), tetrahedral numbers \(n(n+1)(n+2)/6\), square pyramidal numbers \(n(n+1)(2n+1)/6\), octahedral numbers \(n(2n^2+1)/3\), dodecahedral numbers \(n(3n-1)(3n-2)/2\), icosahedral numbers \(n(5n^2-5n+2)/2\), pentagonal pyramidal numbers \(n^2(n+1)/2\), hexagonal pyramidal numbers \(n(n+1)(4n-1)/6\) and centered cube numbers \((2n+1)(n^2+n+1)\) have degree \(3\), with leading coefficients \(1,\ 1/6,\ 1/3,\ 2/3,\ 9/2,\ 5/2,\ 1/2,\ 2/3,\ 2\);
- the pentatope numbers \(n(n+1)(n+2)(n+3)/24\) have degree \(4\) and leading coefficient \(1/24\).

## Statement

Such a set has natural density \(0\). More precisely, there are constants \(A,B\) with

\[
\#\{n\ge n_0:\ P(n)\le x\}\le A\,x^{1/d}+B\qquad(x\ge1).
\]

## Proof

Write \(P(n)=\alpha n^d+(\text{terms of lower degree})\). Since \(\alpha>0\), the quotient \(P(n)/n^d\) tends to \(\alpha\), so there is \(n_1\ge n_0\) with \(P(n)\ge \tfrac{\alpha}{2}\,n^d\) for all \(n\ge n_1\). If \(n\ge n_1\) and \(P(n)\le x\) then \(n\le(2x/\alpha)^{1/d}\). So the number of \(n\ge n_0\) with \(P(n)\le x\) is at most \(n_1+(2x/\alpha)^{1/d}\). The number of values of the set up to \(x\) is at most the number of such \(n\), and

\[
\frac{n_1+(2x/\alpha)^{1/d}}{x}\longrightarrow0\qquad(x\to\infty)
\]

because \(1/d<1\). \(\square\)

## Remark

The argument needs \(d\ge2\). For \(d=1\) a polynomial such as \(2n+1\) gives a set of positive density, which is why the odd numbers are not a figurate set in this sense. The same bound gives the \(\sqrt x\) count of the squares and triangular numbers, and it applies to the intersections of figurate sets with anything: a set contained in a figurate set also has density \(0\).
