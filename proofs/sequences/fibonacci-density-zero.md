# Fibonacci numbers: infinitely many, but of density zero

## Definitions

\(F_0=0\), \(F_1=1\), \(F_n=F_{n-1}+F_{n-2}\), and \(\varphi=(1+\sqrt5)/2\), which satisfies \(\varphi^2=\varphi+1\).

## Theorem

For every \(n\ge 1\),
\[
F_n\ \ge\ \varphi^{\,n-2}.
\]
Consequently the number of Fibonacci numbers up to \(x\) is at most \(\log_\varphi x+3\). The set of Fibonacci numbers is infinite and has natural density \(0\).

## Proof

We use induction on \(n\). For \(n=1\): \(F_1=1\ge \varphi^{-1}\). For \(n=2\): \(F_2=1\ge \varphi^0=1\).

Let \(n\ge 3\) and assume the claim for \(n-1\) and \(n-2\). Then

\[
F_n=F_{n-1}+F_{n-2}\ \ge\ \varphi^{\,n-3}+\varphi^{\,n-4}=\varphi^{\,n-4}(\varphi+1)=\varphi^{\,n-4}\varphi^2=\varphi^{\,n-2}.
\]

**Counting.** If \(F_n\le x\) and \(n\ge 1\), then \(\varphi^{n-2}\le x\), so \(n\le 2+\log_\varphi x\). Adding the index \(n=0\), at most \(3+\log_\varphi x\) indices \(n\) have \(F_n\le x\), hence at most that many distinct values.

**Infinite.** The sequence is non-decreasing and \(F_n\ge\varphi^{n-2}\to\infty\), so it takes infinitely many values.

**Density.** The proportion of Fibonacci numbers up to \(x\) is at most \((3+\log_\varphi x)/x\), which tends to \(0\). \(\square\)

## Remark

The same argument works for any sequence with exponential growth, which is why the Sets page records density \(0\) for the Lucas, Pell, Jacobsthal, Tribonacci and related sequences.
