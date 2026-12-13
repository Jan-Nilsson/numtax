# The amicable numbers have density zero

## Statement

The set of amicable numbers has natural density \(0\). The same holds for quasi-amicable ("betrothed") numbers, pairs with \(s^-(m)=n\) and \(s^-(n)=m\), where \(s^-\) sums the nontrivial divisors only.

## Status

The amicable case was proved by Erdős in 1955 and the betrothed case by Pollack in 2011. The proofs are long and use sieve and probabilistic methods; they are quoted here, not reproduced.

## Consequence

Together with the open question of whether there are infinitely many amicable pairs, this means that if they are infinite, they are very sparse. For a quick bound: if \((m,n)\) is amicable with \(m<n\), then \(s(m)>m\), so \(m\) is abundant (and \(n\), with \(s(n)=m<n\), is deficient). Each larger member \(n\le x\) has a smaller partner \(m<n\), so there are no more larger members up to \(x\) than abundant numbers up to \(x\). This elementary observation therefore only bounds the upper density of the amicable numbers by twice the density of the abundant numbers (about \(0.495\)). The content of Erdős's theorem is that the true density is \(0\).
