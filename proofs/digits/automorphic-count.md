# Automorphic numbers: at most two of each length

## Definitions

A number \(n\) with \(k\) decimal digits is *automorphic* if \(n^2\equiv n \pmod{10^k}\), that is, if its square ends with the digits of \(n\).

## Theorem

For every \(k\ge 1\), the congruence \(x^2\equiv x \pmod{10^k}\) has exactly four solutions modulo \(10^k\). Consequently there are at most two automorphic numbers with exactly \(k\) digits for every \(k\ge 2\), and the set of automorphic numbers has natural density \(0\).

## Proof

Let \(x^2\equiv x \pmod{10^k}\), that is, \(10^k\mid x(x-1)\). Then \(2^k\mid x(x-1)\) and \(5^k\mid x(x-1)\).

The integers \(x\) and \(x-1\) are coprime. So the prime \(2\) divides at most one of them, and therefore \(2^k\) divides \(x\) or \(x-1\) entirely. The same argument holds for \(5^k\). Hence

\[
x\equiv 0 \text{ or } 1 \pmod{2^k},\qquad x\equiv 0 \text{ or } 1 \pmod{5^k}.
\]

Conversely each of these four combinations satisfies \(x(x-1)\equiv 0\) modulo both \(2^k\) and \(5^k\), hence modulo \(10^k\). By the Chinese remainder theorem each combination corresponds to exactly one residue modulo \(10^k\), and the four residues are distinct. So there are exactly four solutions.

Two of the four solutions are the residues \(0\) and \(1\). For \(k\ge 2\), neither is a number with exactly \(k\) digits, because the \(k\)-digit numbers are the integers in \([10^{k-1},10^k)\). So at most two \(k\)-digit automorphic numbers exist for \(k\ge 2\).

**Density.** Up to \(x\), which has \(m\) digits, there are at most \(4\) automorphic numbers with one digit and at most \(2\) for each of the other \(m-1\) lengths. The count is at most \(2m+2\), which is of order \(\log x\), so the density is \(0\). \(\square\)

## Remark

The two non-trivial solutions modulo \(10^k\) add up to \(1\) modulo \(10^k\). They give \(5,6\) for \(k=1\), then \(25,76\), then \(625,376\). For \(k=4\) one of them is \(0625\), which has a leading zero, so only \(9376\) has exactly four digits. This is why some lengths have just one automorphic number.
