# Finite and sparse sets have density zero

## Definitions

For \(A\subseteq\mathbb{N}\) let \(A(x)=\#\{a\in A: a\le x\}\). The **upper** and **lower density** are \(\overline{d}(A)=\limsup_{x\to\infty}A(x)/x\) and \(\underline{d}(A)=\liminf_{x\to\infty}A(x)/x\). If they agree, the common value is the **natural density** \(d(A)\).

## Statement

(1) A finite set has density \(0\).

(2) If \(A(x)\le C\,x^{\alpha}\) for some constants \(C>0\), \(0\le\alpha<1\) and all large \(x\), then \(d(A)=0\).

(3) Subsets and finite unions of sets of density \(0\) have density \(0\).

## Proof

(1) If \(|A|=m\) then \(A(x)\le m\) and \(m/x\to0\).

(2) \(A(x)/x\le C\,x^{\alpha-1}\to0\) because \(\alpha-1<0\).

(3) If \(B\subseteq A\) then \(B(x)\le A(x)\). For a union, \((A\cup B)(x)\le A(x)+B(x)\), so \((A\cup B)(x)/x\le A(x)/x+B(x)/x\to0\). \(\square\)

## Applications

The squares satisfy \(A(x)\le\sqrt{x}\), the cubes \(A(x)\le x^{1/3}\), and the powers of \(2\) satisfy \(A(x)\le 1+\log_2 x\le 2\sqrt{x}\); all have density \(0\) by (2). Part (3) shows, for instance, that the union of the squares and the cubes also has density \(0\).
