# Triangular numbers: membership test and density zero

## Definitions

The \(k\)-th triangular number is \(T_k=k(k+1)/2\). Numtax uses \(k\ge 1\), so the triangular numbers are \(1,3,6,10,\ldots\)

## Theorem

**(1)** A positive integer \(n\) is triangular if and only if \(8n+1\) is a perfect square.

**(2)** The number of triangular numbers up to \(x\) is

\[
\left\lfloor \frac{\sqrt{8x+1}-1}{2} \right\rfloor \ \le\ \sqrt{2x}.
\]

**(3)** The set of triangular numbers is infinite and has natural density \(0\).

## Proof

**(1)** If \(n=T_k\), then \(8n+1=4k^2+4k+1=(2k+1)^2\). Conversely, suppose \(8n+1=m^2\) with \(n\ge 1\). Then \(m\) is odd, so \(m=2k+1\) for an integer \(k\ge 0\), and

\[
8n=m^2-1=4k^2+4k \quad\Longrightarrow\quad n=\frac{k(k+1)}{2}=T_k.
\]

Since \(n\ge 1\), we get \(k\ge 1\).

**(2)** The sequence \(T_k\) is strictly increasing. For \(k\ge 1\),

\[
T_k\le x \iff k^2+k-2x\le 0 \iff k\le \frac{-1+\sqrt{8x+1}}{2}.
\]

So the number of \(k\ge 1\) with \(T_k\le x\) is the integer part of the right-hand side. Because \(\sqrt{8x+1}\le \sqrt{8x}+1\), this is at most \(\sqrt{8x}/2=\sqrt{2x}\).

**(3)** The sequence \(T_k\) is strictly increasing, hence takes infinitely many values. By (2) the proportion of triangular numbers up to \(x\) is at most \(\sqrt{2x}/x=\sqrt{2/x}\), which tends to \(0\). \(\square\)

## Consequences in Numtax

Part (1) is the test that makes the classification of very large integers exact: the algorithm only needs an exact integer square root. Part (2) is the \(\sqrt{2x}\) asymptotic shown on the Sets page.
