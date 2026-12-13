# Prime powers are deficient; perfect, abundant, amicable and betrothed numbers are composite

## Definitions

For a positive integer \(n\), \(\sigma(n)\) is the sum of its positive divisors and \(s(n)=\sigma(n)-n\) the sum of its proper divisors. \(n\) is **deficient** if \(\sigma(n)<2n\), **perfect** if \(\sigma(n)=2n\) and **abundant** if \(\sigma(n)>2n\). An **amicable** number is a member \(a\) of a pair \(a\ne b\) of positive integers with \(s(a)=b\) and \(s(b)=a\); a **betrothed** number is a member \(a\) of a pair \(a\ne b\) of positive integers with \(s(a)=b+1\) and \(s(b)=a+1\). A **composite** number is an integer greater than \(1\) that is not prime.

## Theorem

1. The number \(1\) and every prime power \(p^k\) (\(p\) prime, \(k\ge1\)) are deficient. In particular every prime, every power of two and every power of three (including \(1=2^0=3^0\)) is deficient.
2. Every perfect number and every abundant number is composite.
3. Every amicable number and every betrothed number is composite.
4. Every multiperfect number (\(\sigma(n)=kn\) with \(k\ge3\)) is abundant, hence composite.

## Proof

**(1)** \(\sigma(1)=1<2\). For a prime power,
\[
\sigma(p^k)=1+p+\dots+p^k=\frac{p^{k+1}-1}{p-1}.
\]
Since \(p-1>0\), the inequality \(\sigma(p^k)<2p^k\) is equivalent to \(p^{k+1}-1<2p^{k+1}-2p^k\), that is to \(2p^k-1<p^{k+1}\). This holds because \(p^{k+1}=p\cdot p^k\ge2p^k>2p^k-1\).

**(2)** By (1), \(1\) and every prime are deficient, hence neither perfect nor abundant. So a perfect or abundant number is an integer greater than \(1\) that is not prime.

**(3)** Let \(a\) be a member of an amicable or a betrothed pair \((a,b)\). We have \(s(1)=0\) and \(s(p)=1\) for every prime \(p\).

- Amicable: if \(a=1\) then \(b=s(1)=0\), which is not a positive integer. If \(a\) is prime then \(b=s(a)=1\) and \(s(b)=0\ne a\). Both are impossible.
- Betrothed: if \(a=1\) then \(b=s(1)-1=-1\), and if \(a\) is prime then \(b=s(a)-1=0\). Neither is a positive integer.

So \(a\) is greater than \(1\) and not prime.

**(4)** \(\sigma(n)=kn\ge3n>2n\); then apply (2). \(\square\)

## Remark

The converse of (1) fails: \(10\) is deficient (\(\sigma(10)=18\)) without being a prime power, and in fact every proper divisor of a perfect or deficient number is deficient. Whether some deficient sets of the catalogue, such as the centered hexagonal numbers, consist only of deficient numbers is a different question: \(\sigma\) is not controlled by the shape of a polynomial, and the Categories page lists such pairs as *not established* rather than guessing.
