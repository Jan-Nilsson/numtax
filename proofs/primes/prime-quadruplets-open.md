# Prime quadruplets

## Statement

A **prime quadruplet** is a set of four primes \(\{p,\;p+2,\;p+6,\;p+8\}\), the densest admissible pattern of four primes: it is the only way to place four primes in a window of width \(8\) without one of them being a multiple of \(3\) for every \(p\). The first ones are \(\{5,7,11,13\}\), \(\{11,13,17,19\}\), \(\{101,103,107,109\}\) and \(\{191,193,197,199\}\). The Numtax set collects the members of all quadruplets. The question is whether there are infinitely many quadruplets.

## What is known

Every quadruplet with \(p>5\) has a very rigid shape.

**Claim.** If \(p>5\) and \(p,\,p+2,\,p+6,\,p+8\) are all prime, then \(p\equiv 11 \pmod{30}\).

*Proof.* All four numbers exceed \(5\), so none is divisible by \(2\), \(3\) or \(5\).

- Modulo \(3\): if \(p\equiv 0\) then \(3\mid p\); if \(p\equiv 1\) then \(3\mid p+2\). So \(p\equiv 2 \pmod 3\). (Then \(p+2\equiv 1\), \(p+6\equiv 2\), \(p+8\equiv 1\): none vanishes.)
- Modulo \(5\): the residues of the four numbers are \(p,\;p+2,\;p+1,\;p+3\). None may be \(0\), which excludes \(p\equiv 0,3,4,2\). So \(p\equiv 1 \pmod 5\).
- \(p\) is odd.

The Chinese remainder theorem turns \(p\equiv 2 \pmod 3\), \(p\equiv 1 \pmod 5\), \(p\) odd into \(p\equiv 11 \pmod{30}\). \(\square\)

So apart from \(\{5,7,11,13\}\) every quadruplet is \(\{30m+11,\;30m+13,\;30m+17,\;30m+19\}\), and a search only has to test one residue class modulo \(30\). Numtax has checked this against every prime below two million.

## Status in Numtax

Open. Infinitely many quadruplets would give infinitely many twin primes, so the problem is at least as hard as the twin prime conjecture. The Hardy–Littlewood prime \(k\)-tuples conjecture predicts infinitely many, with about \(C x/(\ln x)^4\) quadruplets up to \(x\) for an explicit constant \(C\). The bounded-gaps theorems (Zhang, Maynard, Tao) show that among the numbers \(n+h_i\) of an admissible tuple several are prime infinitely often, but no admissible tuple is known to be entirely prime infinitely often.
