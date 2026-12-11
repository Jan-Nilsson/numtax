# Factorions: there are exactly four

## Definitions

A factorion is a positive integer equal to the sum of the factorials of its decimal digits, with \(0!=1\). For example \(145=1!+4!+5!\).

## Theorem

In base \(10\) there are exactly four factorions: \(1,\ 2,\ 145,\ 40585\).

## Proof

**A bound on the length.** If \(n\) has \(k\) digits, the sum of the factorials of its digits is at most \(k\cdot9!=362880\,k\), while \(n\ge10^{k-1}\). For \(k=8\) we have \(10^7>8\cdot362880=2903040\), and if \(10^{k-1}>362880\,k\) holds for some \(k\) it holds for \(k+1\), since the left side is multiplied by \(10\) and the right side by \((k+1)/k\le2\). So a factorion has at most \(7\) digits, and \(n\le7\cdot9!=2540160\).

**The finite search.** It remains to look at the integers \(1\le n\le2540160\). A direct computation of the digit-factorial sum for each of them leaves exactly \(1,2,145,40585\): this is a loop of about \(2.5\cdot10^6\) steps. It is a computation, not a hand argument, and it is repeated by the Numtax test suite, which checks all of these numbers. \(\square\)

## Remark

The finiteness comes from comparing a bound that grows linearly with the number of digits and the number itself, which grows exponentially with it. The set is finite, so its density is \(0\).
