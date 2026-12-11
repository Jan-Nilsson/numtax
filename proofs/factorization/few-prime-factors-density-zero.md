# Numbers with few prime factors have density zero

## Definitions

Let \(\omega(n)\) be the number of distinct primes dividing \(n\), and \(\Omega(n)\ge\omega(n)\) the number of prime factors counted with multiplicity.

## Theorem

For every integer \(K\ge0\) the set \(\{n:\omega(n)\le K\}\) has natural density \(0\). Hence the following sets have density \(0\): the prime powers (\(\omega=1\)), the semiprimes (\(\Omega=2\), so \(\omega\le2\)), the sphenic numbers (\(\omega=3\)) and the prime numbers.

## Proof

Fix \(r\) and let \(p_1<\dots<p_r\) be the first \(r\) primes, \(M=p_1\cdots p_r\). By the Chinese remainder theorem, as \(n\) runs through \(M\) consecutive integers the residues of \(n\) modulo \(p_1,\dots,p_r\) run through all combinations exactly once. So the proportion of those \(n\) divisible by exactly the primes of a given subset \(T\subseteq\{p_1,\dots,p_r\}\) is \(\prod_{p\in T}\frac1p\prod_{p\notin T}\bigl(1-\frac1p\bigr)\): the events "\(p_i\mid n\)" are independent, each of probability \(1/p_i\).

Let \(S(n)\) be the number of \(i\le r\) with \(p_i\mid n\). Over a block of \(M\) consecutive integers \(S\) is a sum of independent indicator variables with mean \(\mu_r=\sum_{i\le r}1/p_i\) and variance \(\sum_i\frac1{p_i}\bigl(1-\frac1{p_i}\bigr)\le\mu_r\). By Chebyshev's inequality, for \(\mu_r>K\),

\[
d_r:=\Pr[S\le K]\le\Pr\bigl[\,|S-\mu_r|\ge\mu_r-K\,\bigr]\le\frac{\mu_r}{(\mu_r-K)^2}.
\]

By Euler's theorem the sum \(\sum_p1/p\) over all primes diverges, so \(\mu_r\to\infty\) and \(d_r\to0\) as \(r\to\infty\).

If \(\omega(n)\le K\) then at most \(K\) of the primes \(p_1,\dots,p_r\) divide \(n\), that is \(S(n)\le K\). Counting in blocks of length \(M\), the number of \(n\le x\) with \(S(n)\le K\) is at most \((x/M+1)\,M\,d_r=x\,d_r+M\). Hence the upper density of \(\{n:\omega(n)\le K\}\) is at most \(d_r\) for every \(r\), and therefore it is \(0\). \(\square\)

## Remark

The result is much weaker than the known counts: Landau proved that there are about \(x\ln\ln x/\ln x\) semiprimes up to \(x\), and the number of primes up to \(x\) is about \(x/\ln x\). The point of the argument above is that density \(0\) needs nothing deeper than the divergence of the sum of the reciprocals of the primes.
