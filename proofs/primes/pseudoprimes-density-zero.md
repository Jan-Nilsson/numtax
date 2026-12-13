# Pseudoprimes and Carmichael numbers have density zero

## Statement

Let \(P(x)\) be the number of Fermat pseudoprimes to base 2 up to \(x\), and \(C(x)\) the number of Carmichael numbers up to \(x\). Then \(P(x)=o(x)\) and \(C(x)=o(x)\): both sets have natural density \(0\).

## The theorem

Erdős (1950) proved that

\[
P(x)<x\exp\!\left(-c\,(\ln x)^{1/4}\right)
\]

for a constant \(c>0\) and all large \(x\), and in 1956 he sharpened this to \(P(x)<x\exp\bigl(-c\sqrt{\ln x\ln\ln x}\bigr)\) and proved the stronger bound \(C(x)<x\exp(-c\,\ln x\ln\ln\ln x/\ln\ln x)\) for the Carmichael numbers. Pomerance (1981) obtained a bound of that strength for all pseudoprimes, \(P(x)\le x\,L(x)^{-1/2}\) with \(L(x)=\exp(\ln x\ln\ln\ln x/\ln\ln x)\). Since \(L(x)\to\infty\), the density is \(0\).

The inclusion \(C(x)\le P(x)\) holds because every Carmichael number is a pseudoprime to base 2 (see Korselt's criterion in this library), so the bound for \(P(x)\) already gives the density of the Carmichael numbers.

## Status in Numtax

Proved in the literature, with the proofs of the bounds not reproduced here. The pseudoprimes are extremely sparse in practice: there are \(245\) pseudoprimes to base 2 below \(10^6\) against \(78{,}498\) primes.
