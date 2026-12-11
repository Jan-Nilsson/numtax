# Are there infinitely many twin primes?

## Statement

A **twin prime pair** is a pair of primes \((p,p+2)\). The twin prime conjecture asserts that there are infinitely many such pairs. The analogous questions for cousin primes \((p,p+4)\) and sexy primes \((p,p+6)\) are equally open.

## What is known

- **Bounded gaps.** There is a number \(H\) such that \(p_{n+1}-p_n\le H\) for infinitely many \(n\). Zhang (2013) proved this with \(H=70{,}000{,}000\); Maynard obtained \(H=600\); the Polymath8b project reduced it to \(H=246\). In other words, some even number \(h\le246\) occurs as the difference of two primes infinitely often, but the proofs do not say which one.
- **Sparseness.** The twin primes are so sparse that the sum of their reciprocals converges (Brun's theorem, in this library).
- **Weaker substitute.** Chen's theorem gives infinitely many primes \(p\) with \(p+2\) prime or a product of two primes (also in this library).
- **Heuristic.** The Hardy–Littlewood conjecture predicts about \(2C_2\,x/(\ln x)^2\) twin pairs up to \(x\), where \(C_2\approx0.66016\) is the twin prime constant, so infinitely many.

## Status in Numtax

Open. Numtax classifies twin, cousin and sexy primes exactly for any given number, but whether each set is infinite is not known. The only prime triplet of the form \((p,p+2,p+4)\) is settled in another document of this library.
