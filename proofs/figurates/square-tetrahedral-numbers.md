# Square tetrahedral numbers: only 1, 4 and 19600

## Definitions

The tetrahedral numbers are \(\mathrm{Te}_n=n(n+1)(n+2)/6\) for \(n\ge1\): \(1,4,10,20,35,56,\dots\) A number that is both tetrahedral and a perfect square is a square tetrahedral number.

## Theorem (Meyl, 1878)

The equation

\[
\frac{n(n+1)(n+2)}6=m^2
\]

has exactly three solutions in positive integers, \((n,m)=(1,1),(2,2),(48,140)\). So the set of square tetrahedral numbers is finite and equals \(\{1,\,4,\,19600\}\).

## What is verified here

The three values are easy to check: \(\mathrm{Te}_1=1=1^2\), \(\mathrm{Te}_2=4=2^2\), \(\mathrm{Te}_{48}=48\cdot49\cdot50/6=19600=140^2\). The consistency check of this site's data (`scripts/check-sets.mjs`) goes through every tetrahedral number up to \(2^{53}-1\) and finds exactly these three squares. That agrees with the theorem but does not prove it, since the search is finite.

## About the proof

Meyl's proof is not reproduced here. Putting \(X=6(n+1)\) and \(Y=36m\), the equation \(6m^2=n(n+1)(n+2)\) becomes the elliptic curve \(Y^2=X^3-36X\), and a solution is an integral point on it. Siegel's theorem already says that such a curve has only finitely many integral points; Meyl's theorem determines which ones come from tetrahedral numbers.

## Remark

Compare the cannonball problem for the square pyramidal numbers, where again the intersection with the squares is finite: only \(n=1\) and \(n=24\), giving \(1\) and \(4900\). In both cases the finiteness is settled by a specific hard theorem.
