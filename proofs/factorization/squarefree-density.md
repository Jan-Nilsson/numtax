# The squarefree numbers have density 6/π²

## Statement

A positive integer is **squarefree** if no square larger than \(1\) divides it (equivalently, if all exponents in its prime factorization are \(1\)). Let \(Q(x)\) be the number of squarefree integers up to \(x\). Then

\[
\left|Q(x)-\frac{6}{\pi^2}\,x\right|\le 3\sqrt{x}\qquad(x\ge 1),
\]

so the natural density of the squarefree numbers exists and equals \(6/\pi^2\approx 0.6079\).

## Proof

Let \(\mu\) be the Möbius function.

**Step 1: an indicator.** For every \(n\ge1\),

\[
\sum_{d^2\mid n}\mu(d)=\begin{cases}1&n\text{ squarefree},\\0&\text{otherwise.}\end{cases}
\]

Write \(n=m^2k\) with \(k\) squarefree and \(m\) maximal. The integers \(d\) with \(d^2\mid n\) are exactly the divisors of \(m\), and \(\sum_{d\mid m}\mu(d)\) equals \(1\) if \(m=1\) and \(0\) otherwise.

**Step 2: counting.** Summing Step 1 over \(n\le x\) and exchanging the sums,

\[
Q(x)=\sum_{n\le x}\sum_{d^2\mid n}\mu(d)=\sum_{d\le\sqrt x}\mu(d)\left\lfloor\frac{x}{d^2}\right\rfloor
= x\sum_{d\le\sqrt x}\frac{\mu(d)}{d^2}-\sum_{d\le\sqrt x}\mu(d)\left\{\frac{x}{d^2}\right\},
\]

where \(\{t\}\) is the fractional part. The last sum has absolute value at most \(\lfloor\sqrt x\rfloor\le\sqrt x\).

**Step 3: the constant.** Put \(D=\lfloor\sqrt x\rfloor\). Then

\[
\left|\sum_{d>D}\frac{\mu(d)}{d^2}\right|\le\sum_{d>D}\frac1{d^2}<\frac1D\le\frac{2}{\sqrt x},
\]

since \(D\ge\sqrt x/2\) for \(x\ge1\). So \(x\sum_{d\le D}\mu(d)/d^2=x\sum_{d\ge1}\mu(d)/d^2+E\) with \(|E|\le 2\sqrt x\). Finally, the series \(\sum_d \mu(d)d^{-2}\) and \(\sum_n n^{-2}\) converge absolutely, and

\[
\Bigl(\sum_{n\ge1}\frac1{n^2}\Bigr)\Bigl(\sum_{d\ge1}\frac{\mu(d)}{d^2}\Bigr)=\sum_{m\ge1}\frac1{m^2}\sum_{d\mid m}\mu(d)=1 .
\]

By the Basel problem \(\sum_n n^{-2}=\pi^2/6\), so \(\sum_d\mu(d)d^{-2}=6/\pi^2\).

**Conclusion.** Combining the steps, \(|Q(x)-6x/\pi^2|\le 2\sqrt x+\sqrt x=3\sqrt x\). Dividing by \(x\) gives the density. \(\square\)

## Remark

Nearly \(61\%\) of the integers are squarefree, and the complement (integers divisible by some \(p^2\)) therefore has density \(1-6/\pi^2\approx 0.3921\). The squarefree numbers are disjoint from the powerful numbers apart from \(1\), and every Carmichael number is squarefree.
