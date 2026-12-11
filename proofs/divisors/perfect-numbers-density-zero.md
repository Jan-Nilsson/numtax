# Perfect and multiperfect numbers have density zero

## Definitions

Let \(\sigma(n)\) be the sum of the divisors of \(n\). A number is \(k\)-perfect if \(\sigma(n)=kn\); the perfect numbers are the \(2\)-perfect numbers, and the multiperfect numbers of the Sets catalogue are the \(k\)-perfect numbers with \(k\ge3\).

## Statement

(1) For every \(K>0\), the number of \(n\le x\) with \(\sigma(n)/n\ge K\) is at most \(\dfrac{\pi^2}{6}\cdot\dfrac xK\).

(2) For every integer \(k\ge2\) the \(k\)-perfect numbers have density \(0\).

(3) The multiperfect numbers, taken together over all \(k\ge3\), have density \(0\).

(4) The number of even perfect numbers up to \(x\) is at most \(\tfrac12\log_2x+1\), and the number of all perfect numbers up to \(x\) is at most \(x^{\varepsilon}\) for every \(\varepsilon>0\) and \(x\) large.

## Proof of (1) and (3), given (2)

(1) Since \(\sigma(n)/n=\sum_{d\mid n}1/d\), we get

\[
\sum_{n\le x}\frac{\sigma(n)}n=\sum_{d\le x}\frac1d\Bigl\lfloor\frac xd\Bigr\rfloor\le x\sum_{d\ge1}\frac1{d^2}=\frac{\pi^2}6\,x.
\]

All terms are non-negative, so at most \(\frac{\pi^2}{6}x/K\) of them can be \(\ge K\).

(3) Given (2), fix an integer \(K\ge3\). The multiperfect numbers with \(k\ge K\) have \(\sigma(n)/n\ge K\), so by (1) they have upper density at most \(\pi^2/(6K)\). The multiperfect numbers with \(3\le k<K\) form a finite union of sets of density \(0\), by (2). So the upper density of all multiperfect numbers is at most \(\pi^2/(6K)\) for every \(K\), hence \(0\).

## Proof of the even case in (4)

By the Euclid–Euler theorem (proved in this library) an even perfect number is \(2^{p-1}(2^p-1)\) with \(2^p-1\) prime, so it is at least \(2^{2p-2}\). If it is at most \(x\) then \(p\le\frac12\log_2x+1\), and there is at most one such number for each prime \(p\).

## The results quoted from the literature

Statement (2) is a consequence of the theorem of Davenport (1933) that the function \(\sigma(n)/n\) has a continuous distribution function: the proportion of integers with \(\sigma(n)/n\le t\) is a continuous function of \(t\), so no single value, in particular no integer \(k\), is taken with positive density. The bound on the number of perfect numbers in (4) is due to Hornfeck and Wirsing (1957); in particular, odd perfect numbers, none of which is known, would form a set of density \(0\). The proofs of these two theorems are not reproduced here.

## Remark

The argument for (3) shows the general pattern: a continuity statement for each fixed value, plus the Markov bound (1) for the tail, give density \(0\) for the union of infinitely many value classes. By contrast, the abundant numbers (\(\sigma(n)/n>2\)) form a set of positive density.
