# Prime powers, squarefree numbers and perfect powers: elementary inclusions

## Definitions

A positive integer \(n\) is **squarefree** if no square \(d^2\) with \(d>1\) divides \(n\); \(1\) is squarefree. A **prime power** is a number \(p^k\) with \(p\) prime and \(k\ge1\); in particular \(1\) is not a prime power. A **perfect power** is a number \(a^k\) with \(a\ge2\) and \(k\ge2\), together with \(1\) by convention. A **sphenic number** is a product of three distinct primes.

## Theorem

1. Every prime is a prime power. More generally every \(2^k\) and every \(3^k\) with \(k\ge1\) is a prime power, so the powers of two and the powers of three are prime powers except for \(1=2^0=3^0\).
2. Every prime and every sphenic number is squarefree.
3. Every square and every cube of a positive integer is a perfect power.

## Proof

**(1)** A prime \(p\) is \(p^1\). For a prime \(p\) and \(k\ge1\) the number \(p^k\) is a prime power by definition; take \(p=2\) and \(p=3\). The number \(1\) is not of the form \(p^k\) with \(p\ge2\) and \(k\ge1\), because \(p^k\ge p\ge2\).

**(2)** Let \(n=p_1\cdots p_r\) be a product of distinct primes (\(r=1\) for a prime, \(r=3\) for a sphenic number) and suppose \(d^2\mid n\) with \(d>1\). Choose a prime \(\ell\mid d\). Then \(\ell^2\mid d^2\mid n\), so by unique factorisation the prime \(\ell\) occurs in \(n\) with exponent at least \(2\). But every prime occurs in \(n\) with exponent \(0\) or \(1\), a contradiction.

**(3)** Let \(m\ge1\). If \(m=1\) then \(m^2=m^3=1\), a perfect power by convention. If \(m\ge2\) then \(m^2\) and \(m^3\) have the form \(a^k\) with \(a=m\ge2\) and \(k\in\{2,3\}\ge2\). \(\square\)

## Remark

None of these inclusions is an equality: \(4=2^2\) is a prime power but not a prime, \(3\) is a prime power but not a power of two, \(6\) is squarefree but neither prime nor sphenic, and \(32=2^5\) is a perfect power that is neither a square nor a cube. The sizes of these sets (densities and counting functions) are treated in the documents on prime powers, squarefree numbers and perfect powers.
