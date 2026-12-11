# Primes of the form n² + 1 (Landau's fourth problem)

## Statement

Are there infinitely many primes of the form \(n^2+1\)? This is the fourth of the problems Landau listed in 1912. The first such primes are \(2,\,5,\,17,\,37,\,101,\,197,\,257,\,401,\,577,\,677\), coming from \(n=1,2,4,6,10,14,16,20,24,26\).

## What is known

- For \(n>1\), \(n^2+1\) can be prime only if \(n\) is even, since for odd \(n\) the number \(n^2+1\) is even and larger than \(2\).
- Iwaniec (1978) proved that there are infinitely many \(n\) for which \(n^2+1\) is a product of **at most two** primes (counted with multiplicity). This is the closest approach to the statement.
- The Bateman–Horn conjecture predicts about \(C\sqrt{x}/\ln x\) such primes up to \(x\) for an explicit constant \(C\). In particular, the set has density \(0\) (it is contained in the sequence of numbers \(n^2+1\), which has only about \(\sqrt x\) members up to \(x\)).

## Status in Numtax

Open. Numtax represents the set as the intersection of the primes with the squares shifted by one (primes \(p\) with \(p-1\) a perfect square), and checks its first terms against both definitions.
