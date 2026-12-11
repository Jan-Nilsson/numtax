# Narcissistic numbers: finitely many in every base

## Definitions

Fix a base \(b\ge 2\). A number \(n\) with \(k\) digits \(d_1,\ldots,d_k\) in base \(b\) is *narcissistic* if

\[
n=d_1^{\,k}+d_2^{\,k}+\cdots+d_k^{\,k}.
\]

## Theorem

In every base \(b\ge 2\) there are only finitely many narcissistic numbers. More precisely, none has more than \(2b(b-1)^2+1\) digits.

## Proof

Let \(n\) be a narcissistic number with \(k\) digits. Since the leading digit is non-zero, \(n\ge b^{k-1}\). Each digit is at most \(b-1\), so

\[
n=\sum d_i^{\,k}\ \le\ k(b-1)^k.
\]

Combining the two bounds,

\[
b^{k-1}\ \le\ k(b-1)^k \quad\Longleftrightarrow\quad \left(\frac{b}{b-1}\right)^{k}\ \le\ bk.
\]

Put \(\rho=b/(b-1)=1+\frac{1}{b-1}\). By the binomial theorem, keeping only the term of degree two,

\[
\rho^k\ \ge\ \binom{k}{2}\frac{1}{(b-1)^2}=\frac{k(k-1)}{2(b-1)^2}.
\]

If \(k-1>2b(b-1)^2\), the right-hand side is larger than \(bk\), which contradicts \(\rho^k\le bk\). So a narcissistic number has at most \(2b(b-1)^2+1\) digits, and therefore it is smaller than \(b^{2b(b-1)^2+1}\). There are finitely many integers below that bound. \(\square\)

## Remarks

For \(b=10\) the bound is \(1621\) digits, far from the truth: the largest narcissistic number in base 10 has \(39\) digits, and there are \(88\) positive ones. Numtax also counts \(0\), and every single-digit number is narcissistic (\(k=1\)). A finite set has natural density \(0\).
