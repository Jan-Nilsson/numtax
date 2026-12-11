# There are infinitely many numbers that are both square and triangular

## Statement

The set \(\{T_m: T_m=k^2\text{ for some }k\}\), where \(T_m=m(m+1)/2\), is infinite. The first elements are \(1,36,1225,41616,\dots\).

## Proof

\(T_m=k^2\) is equivalent to \(m(m+1)=2k^2\), i.e. \((2m+1)^2-8k^2=1\). So every solution \((x,y)\) of the Pell equation
\[
x^2-8y^2=1
\]
with \(x\) odd gives a pair \(m=(x-1)/2\), \(k=y\) with \(T_m=k^2\). Since \(x^2=1+8y^2\) is odd, every solution has \(x\) odd.

**Generating solutions.** If \((x,y)\) is a solution then so is
\[
(x',y')=(3x+8y,\ x+3y),
\]
because \(x'+y'\sqrt8=(3+\sqrt8)(x+y\sqrt8)\) and \(N(3+\sqrt8)=9-8=1\); directly, \((3x+8y)^2-8(x+3y)^2=x^2-8y^2\). Starting from \((3,1)\) this yields \((17,6),(99,35),(577,204),\dots\), and \(x'>x\) each time, so the solutions are pairwise different.

**Corresponding numbers.** \((3,1)\to m=1,\ T_1=1=1^2\); \((17,6)\to m=8,\ T_8=36=6^2\); \((99,35)\to m=49,\ T_{49}=1225=35^2\). Infinitely many solutions give infinitely many distinct values \(T_m\). \(\square\)
