# The natural density of a set need not exist

## Statement

There is a set \(A\subseteq\mathbb{N}\) with upper density \(2/3\) and lower density \(1/3\); in particular \(A\) has no natural density.

## Construction

\[
A=\bigcup_{k\ge0}\,[\,4^k,\ 2\cdot4^k\,)\cap\mathbb{N}.
\]

## Proof

The block with index \(j\) has \(4^j\) elements, so the number of elements in the first \(k+1\) blocks is \(\sum_{j=0}^{k}4^j=(4^{k+1}-1)/3\).

On the stretch \([4^k,2\cdot4^k)\) the counting function grows by \(1\) at each step, i.e. faster than \(x\) in proportion, so \(A(x)/x\) increases there; on the gap \([2\cdot4^k,4^{k+1})\) it is constant, so \(A(x)/x\) decreases. The extremes therefore occur at the ends of the blocks:

- at \(x=2\cdot4^k-1\): \(A(x)/x\to\dfrac{(4^{k+1}-1)/3}{2\cdot4^k}\to\dfrac{4}{3\cdot2}=\dfrac23\);
- at \(x=4^{k+1}-1\): \(A(x)/x\to\dfrac{(4^{k+1}-1)/3}{4^{k+1}}\to\dfrac13\).

Hence \(\overline{d}(A)=2/3\) and \(\underline{d}(A)=1/3\). \(\square\)

## Why it matters in Numtax

A density that does not exist is a real possibility, not a technicality: it is exactly what happens for the happy numbers (see the document on happy numbers). That is why the Sets page distinguishes a proved density, a measured one, and a density that is proved not to exist.
