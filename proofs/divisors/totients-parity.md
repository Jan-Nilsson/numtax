# Totients: powers of two in, odd numbers out

## Definitions

Euler's function \(\varphi(n)\) counts the integers \(k\) with \(1\le k\le n\) and \(\gcd(k,n)=1\). A **totient** is a value \(\varphi(n)\), and a **nontotient** is a positive integer that is not a value of \(\varphi\). The totients begin \(1,2,4,6,8,10,12,16,18,20,22,24,28,30,\ldots\) and the first nontotients are \(3,5,7,9,11,13,14,15,17,19,21,23,25,26,27,\ldots\)

## Theorem

1. \(\varphi(n)\) is even for every \(n\ge3\). Hence every totient other than \(1\) is even, and every odd number greater than \(1\) is a nontotient.
2. Every power of two is a totient: \(\varphi(2^{k+1})=2^k\).
3. Both the totients and the nontotients are infinite.
4. Every positive integer is exactly one of a totient and a nontotient: the two sets partition the positive integers.

## Proof

**(1)** Let \(n\ge3\) and use \(\varphi(n)=\prod_{p^e\,\|\,n}p^{e-1}(p-1)\). If \(n\) has an odd prime factor \(p\), the factor \(p^{e-1}(p-1)\) is even. Otherwise \(n=2^a\) with \(a\ge2\) and \(\varphi(n)=2^{a-1}\) is even. Also \(\varphi(1)=\varphi(2)=1\), so \(1\) is the only odd totient.

**(2)** The integers up to \(2^{k+1}\) coprime to \(2^{k+1}\) are the odd ones, and there are \(2^k\) of them.

**(3)** The powers of two are infinitely many totients by (2). The odd numbers greater than \(1\) are infinitely many nontotients by (1).

**(4)** A positive integer is either a value of \(\varphi\) or it is not. The totients are the values and, by definition, the nontotients are the positive integers that are not values, so each positive integer lies in exactly one of the two sets. \(\square\)

## Remark

Not all nontotients are odd: \(14,26,34,38,50,62,\ldots\) are even nontotients. By Ford's theorem (see the statement on the density of the totients) the totients have density \(0\), so the nontotients have density \(1\); the odd numbers account for density \(1/2\) of them, so the even nontotients have density \(1/2\) and in particular are infinite. The totients, apart from \(1\), all lie among the even numbers.
