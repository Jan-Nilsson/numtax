# Lucas primes

## Statement

The **Lucas numbers** are \(L_0=2\), \(L_1=1\), \(L_{n+1}=L_n+L_{n-1}\): \(2,1,3,4,7,11,18,29,47,\dots\). A **Lucas prime** is a prime Lucas number. Up to \(2^{53}-1\) there are eighteen: \(2,3,7,11,29,47,199,521,2207,3571,9349,3010349,54018521,370248451,6643838879,\)
\(119218851371,5600748293801,688846502588399\). The question is whether there are infinitely many.

## What is proved: the index is a prime or a power of 2

**Lemma.** If \(k\) is odd, then \(L_m\mid L_{mk}\).

*Proof.* Let \(\alpha,\beta\) be the roots of \(x^2=x+1\), so \(\alpha+\beta=1\), \(\alpha\beta=-1\) and \(L_n=\alpha^n+\beta^n\). For odd \(k\) and any \(x,y\),

\[
x^k+y^k=(x+y)\,(x^{k-1}-x^{k-2}y+\cdots+y^{k-1}).
\]

Put \(x=\alpha^m\), \(y=\beta^m\). Then \(x+y=L_m\), and the second factor is a symmetric polynomial with integer coefficients in \(x\) and \(y\), hence an integer polynomial in \(x+y=L_m\) and \(xy=(-1)^m\), so it is an integer. Therefore \(L_{mk}=L_m\cdot(\text{integer})\). \(\square\)

**Theorem.** If \(L_n\) is prime and \(n\ge1\), then \(n\) is a prime or a power of \(2\).

*Proof.* Let \(n\ge 3\) have an odd divisor \(k\) with \(1<k<n\), and put \(m=n/k\ge 2\). By the Lemma \(L_m\mid L_n\). Since \(L_n\) increases strictly from \(n=1\), \(3=L_2\le L_m<L_n\), so \(L_n\) is composite. An integer \(n\ge 1\) with no odd divisor \(k\) with \(1<k<n\) is \(1\), an odd prime, or a power of \(2\). Finally \(L_1=1\) is not prime. \(\square\)

The converse fails: \(L_{23}=64079=139\cdot461\) and \(L_{32}=4\,870\,847=1087\cdot4481\). The prime Lucas numbers with a power of two as index are \(L_2=3\), \(L_4=7\), \(L_8=47\) and \(L_{16}=2207\); the indices in the OEIS list include no larger power of two.

## Status in Numtax

Open. The indices \(n\) for which \(L_n\) is prime begin \(0,2,4,5,7,8,11,13,16,17,19,31,37,41,47,53,61,71,79,113,313,353,\dots\) (OEIS A001606, which goes up to indices above a million; the larger entries are only probable primes). As for the Fibonacci primes, a heuristic predicts infinitely many, but no proof is known, and they become very rare as the index grows.
