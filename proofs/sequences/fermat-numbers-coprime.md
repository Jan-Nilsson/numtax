# Fermat numbers are pairwise coprime

## Definitions

\(F_n=2^{2^n}+1\) for \(n\ge 0\), so \(F_0=3,\ F_1=5,\ F_2=17,\ F_3=257,\ldots\)

## Theorem

**(1)** For every \(n\ge 1\),

\[
F_n-2=F_0F_1\cdots F_{n-1}.
\]

**(2)** If \(m\ne n\), then \(\gcd(F_m,F_n)=1\).

**(3)** As a consequence, there are infinitely many primes.

## Proof

**(1)** Induction on \(n\). For \(n=1\): \(F_1-2=3=F_0\). If the identity holds for \(n\), then

\[
F_{n+1}-2=2^{2^{n+1}}-1=\left(2^{2^n}-1\right)\left(2^{2^n}+1\right)=(F_n-2)\,F_n=F_0F_1\cdots F_n.
\]

**(2)** Let \(m<n\) and let \(d\) be a common divisor of \(F_m\) and \(F_n\). By (1), \(d\) divides \(F_0\cdots F_{n-1}\), which is a multiple of \(F_m\), and \(d\) divides \(F_n\), so \(d\) divides \(F_n-F_0\cdots F_{n-1}=2\). All Fermat numbers are odd, so \(d=1\).

**(3)** Each \(F_n>1\) has a prime divisor \(q_n\). If \(m\ne n\) and \(q_m=q_n\), this prime would divide both \(F_m\) and \(F_n\), contradicting (2). So \(n\mapsto q_n\) is injective, and there are infinitely many primes. \(\square\)

## Remark

This is Goldbach's proof of the infinitude of the primes (1730). It also shows that every Fermat number has a prime factor that divides no other Fermat number. Whether infinitely many Fermat numbers are prime is an open question.
