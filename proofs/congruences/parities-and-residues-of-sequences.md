# Parities and residues modulo 4 of special sequences

## Definitions

The sets are those of the Sets catalogue: the **Mersenne** numbers \(2^k-1\) (\(k\ge1\)), the **Woodall** numbers \(k\,2^k-1\) (\(k\ge1\)), the **Cullen** numbers \(k\,2^k+1\) (\(k\ge0\)), the **powers of three** \(3^k\) (\(k\ge0\)), the **Leonardo** numbers \(L_0=L_1=1\), \(L_n=L_{n-1}+L_{n-2}+1\), the **centered hexagonal** numbers \(3k(k-1)+1\), the **centered cube** numbers \((k-1)^3+k^3\), the **centered square** numbers \(2k(k-1)+1\), the **star** numbers \(6k(k-1)+1\) and the **centered octagonal** numbers \((2k-1)^2\), with \(k\ge1\) in the last five; the **Fermat** numbers \(2^{2^k}+1\) (\(k\ge0\)), the decimal **repunits** \(R_k=(10^k-1)/9\) (\(k\ge1\)), the central **Delannoy** numbers \(D_n=\sum_{k=0}^n\binom nk\binom{n+k}k\), the **Fubini** numbers \(a_n=\sum_{k=0}^nk!\,S(n,k)\) (\(S\) the Stirling numbers of the second kind) and the **Jacobsthal** numbers \(J_0=0\), \(J_1=1\), \(J_n=J_{n-1}+2J_{n-2}\). The **exceptions to the three-square theorem** are the numbers \(4^a(8b+7)\). A number is **evil** if its binary expansion has an even number of ones. **Wagstaff primes** are the primes \((2^q+1)/3\) with \(q\) an odd prime. A number is a **sum of two squares** if it is \(a^2+b^2\) with integers \(a,b\) (zero allowed), and likewise for three squares.

## Theorem

1. Every prime other than \(2\) is odd.
2. The Mersenne, Woodall, Cullen and Leonardo numbers, the powers of three, the centered hexagonal numbers, the centered cube numbers and the Fermat pseudoprimes to base \(2\) are all odd.
3. The centered square, star and centered octagonal numbers are all \(\equiv1\pmod4\).
4. Every Wagstaff prime is \(\equiv3\pmod8\), hence \(\equiv3\pmod4\).
5. The centered square numbers and the powers of two are sums of two squares; the powers of three are sums of three squares.
6. The Fermat numbers, the repunits, the central Delannoy numbers and the Fubini numbers are odd. The Fermat numbers are evil binary palindromes.
7. The Mersenne numbers \(2^k-1\), the Woodall numbers and the repunits other than \(1\) are \(\equiv3\pmod4\). The Woodall numbers other than \(1\), and the repunits other than \(1\) and \(11\), are \(\equiv7\pmod8\), so they are exceptions to the three-square theorem.
8. Every Wagstaff prime is a Jacobsthal number: \((2^q+1)/3=J_q\) for odd \(q\).

## Proof

**(1)** An even integer \(n>2\) has the divisor \(2\) with \(1<2<n\), so it is not prime.

**(2)** For \(k\ge1\) the numbers \(2^k\) and \(k\,2^k\) are even, so \(2^k-1\), \(k\,2^k-1\) and \(k\,2^k+1\) are odd; the Cullen number for \(k=0\) is \(1\). A power of the odd number \(3\) is odd. For the Leonardo numbers, \(L_0\) and \(L_1\) are odd, and if \(L_{n-1}\) and \(L_{n-2}\) are odd, then \(L_{n-1}+L_{n-2}\) is even and \(L_n\) is odd. Among two consecutive integers \(k-1,k\) one is even, so \(k(k-1)\) is even and \(3k(k-1)+1\) is odd, and exactly one of \((k-1)^3\), \(k^3\) is odd, so their sum is odd. Finally, an even \(n\) cannot divide the odd number \(2^{n-1}-1\) (for \(n\ge2\), \(2^{n-1}\) is even), so every solution of \(2^{n-1}\equiv1\pmod n\), and in particular every Fermat pseudoprime to base \(2\), is odd; the catalogue also includes oddness in their definition.

**(3)** Since \(k(k-1)\) is even, \(4\mid2k(k-1)\) and \(12\mid6k(k-1)\); this gives the centered square and the star numbers. For an odd number \(2k-1\), \((2k-1)^2=4k(k-1)+1\equiv1\pmod8\).

**(4)** Let \(q\ge3\) be odd. Then \(8\mid2^q\), so \(2^q+1\equiv1\pmod8\). Writing \(w=(2^q+1)/3\), we get \(3w\equiv1\pmod8\); multiplying by \(3\) (which is its own inverse modulo \(8\), as \(3\cdot3=9\equiv1\)) gives \(w\equiv3\pmod8\).

**(5)** \(2k(k-1)+1=(k-1)^2+k^2\). For the powers of two, \(2^{2j}=(2^j)^2+0^2\) and \(2^{2j+1}=(2^j)^2+(2^j)^2\). For the powers of three, \(3^{2j}=(3^j)^2+0^2+0^2\) and \(3^{2j+1}=(3^j)^2+(3^j)^2+(3^j)^2\).

**(6)** \(2^{2^k}\) is even, so \(2^{2^k}+1\) is odd. Its binary expansion is \(1\,0\cdots0\,1\) (with \(2^k-1\) zeros, \(11\) for \(k=0\)): a palindrome with two ones. \(R_k=1+10+\dots+10^{k-1}\) is odd because every term but the first is even. For Delannoy,
\[
\binom nk\binom{n+k}k=\frac{(n+k)!}{k!\,k!\,(n-k)!}=\binom{2k}k\binom{n+k}{2k},
\]
and \(\binom{2k}k=2\binom{2k-1}{k-1}\) is even for \(k\ge1\), so \(D_n\equiv\binom n0\binom n0=1\pmod2\). For Fubini, \(k!\) is even for \(k\ge2\), so \(a_n\equiv S(n,0)+S(n,1)\pmod2\); this is \(S(0,0)=1\) for \(n=0\) and \(0+1=1\) for \(n\ge1\).

**(7)** For \(k\ge2\), \(4\mid2^k\) and \(4\mid k\,2^k\), so \(2^k-1\) and \(k\,2^k-1\) are \(\equiv3\pmod4\); for \(k\ge3\), \(8\mid k\,2^k\) and \(k\,2^k-1\equiv7\pmod8\), and the case \(k=2\) is \(7\). For repunits, \(R_k\equiv R_2=11\pmod{100}\) when \(k\ge2\) (the higher digits are multiples of \(100\)), and \(11\equiv3\pmod4\); likewise \(R_k\equiv111\pmod{1000}\) when \(k\ge3\), and \(111\equiv7\pmod8\). A number \(\equiv7\pmod8\) is of the form \(4^0(8b+7)\).

**(8)** \(J_n=(2^n-(-1)^n)/3\): both sides are \(0\) and \(1\) for \(n=0,1\), and the right side satisfies the recurrence, since
\[
\frac{2^{n-1}-(-1)^{n-1}}3+2\cdot\frac{2^{n-2}-(-1)^{n-2}}3=\frac{2^n-(-1)^n\,(-1+2)}3 .
\]
For odd \(q\) this is \((2^q+1)/3\). \(\square\)

## In the catalogue

With the inclusions already proved (the numbers \(\equiv1\) or \(3\pmod4\) are odd; odd numbers other than \(1\) are nontotients; sums of two squares are sums of three squares), these facts give many arrows of the Categories page by composition: for instance every twin prime is odd, because twin primes are primes and \(2\) is not a twin prime, and therefore every twin prime is a nontotient.
