# Woodall primes

## Statement

The **Woodall numbers** are \(W_n=n\cdot2^n-1\): \(1,7,23,63,159,383,895,\dots\) A **Woodall prime** is a prime Woodall number. Up to \(2^{53}-1\) there are four: \(7=W_2\), \(23=W_3\), \(383=W_6\) and \(32\,212\,254\,719=W_{30}\). The question is whether there are infinitely many.

## What is proved: every odd prime divides a Woodall number

**Theorem.** Let \(p\) be an odd prime. If \(p\equiv\pm1\pmod 8\) then \(p\mid W_{(p+1)/2}\); if \(p\equiv\pm3\pmod 8\) then \(p\mid W_{(3p-1)/2}\).

*Proof.* By Euler's criterion \(2^{(p-1)/2}\equiv\left(\tfrac2p\right)\pmod p\), and \(\left(\tfrac2p\right)=1\) exactly when \(p\equiv\pm1\pmod8\).

- If \(p\equiv\pm1\pmod 8\), take \(n=(p+1)/2\). Then \(2^n=2\cdot2^{(p-1)/2}\equiv2\), so \(n\,2^n\equiv(p+1)\equiv1\pmod p\) and \(W_n\equiv0\).
- If \(p\equiv\pm3\pmod 8\), take \(n=(3p-1)/2\). Then \(2^n=2^p\cdot2^{(p-1)/2}\equiv2\cdot(-1)=-2\) by Fermat's little theorem, and \(2n=3p-1\equiv-1\). So \(n\,2^n\equiv-2n\equiv1\pmod p\) and \(W_n\equiv0\). \(\square\)

The residue of \(n\,2^n\) modulo \(p\) depends only on \(n\) modulo \(p(p-1)\), because \(n\) matters modulo \(p\) and \(2^n\) modulo \(p\) repeats with period dividing \(p-1\). So each odd prime \(p\) divides \(W_n\) for every \(n\) in a fixed residue class modulo \(p(p-1)\), and the small primes sieve out a positive proportion of the Woodall numbers. The proportions \(1/(p(p-1))\) add up to a finite sum, so this sieve alone neither rules out nor proves infinitely many Woodall primes.

## Status in Numtax

Open. The indices \(n\) for which \(W_n\) is prime begin \(2,3,6,30,75,81,115,123,249,362,384,462,512,751,822,5312,\dots\) (OEIS A002234; \(34\) are known, the largest index being about \(1.7\cdot10^7\)). It is believed that there are infinitely many, but almost all Woodall numbers are composite, and no proof of infinitude is known (the Prime Pages and the OEIS Wiki state the conjecture).
