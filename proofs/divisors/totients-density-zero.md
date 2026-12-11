# The totients have density zero

## Statement

Let \(V(x)\) be the number of totients (values of Euler's function \(\varphi\)) up to \(x\). Then \(V(x)=o(x)\): the totients have natural density \(0\), and the nontotients have natural density \(1\).

## The theorem

Erdős (1935) proved that \(V(x)=x/(\ln x)^{1+o(1)}\). Ford (1998) determined the order of magnitude precisely:

\[
V(x)\asymp\frac{x}{\ln x}\exp\!\Bigl(C(\ln_3x-\ln_4x)^2+D\ln_3x-(D+\tfrac12-2C)\ln_4x\Bigr),
\]

where \(\ln_k\) is the \(k\)-fold iterated logarithm and \(C,D\) are explicit constants. Since this is \(x/(\ln x)^{1+o(1)}\) as well, \(V(x)/x\to0\). The proof is analytic and is not reproduced here.

## What is easy

All totients except \(1\) are even (see the statement on totients and parity), so the density of the totients is at most \(1/2\) trivially. Ford's theorem is much sharper.

## Status in Numtax

Proved in the literature. The first nontotients that are even are \(14,26,34,38,50\). Numtax decides the totient property exactly by a search over divisor-based candidates, and reports "Not checked" for the rare numbers that have an enormous number of divisors, where that search would be too long.
