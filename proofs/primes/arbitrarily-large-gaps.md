# Arbitrarily large gaps between consecutive primes

## Theorem

For every positive integer \(m\) there are consecutive primes \(p<p'\) with \(p'-p\ge m\). In other words, the gaps between consecutive primes are unbounded.

## Proof

Let \(n=m+1\) and consider the \(n-1\) consecutive integers

\[
n!+2,\ n!+3,\ \ldots,\ n!+n.
\]

For each \(j\) with \(2\le j\le n\), the integer \(j\) divides \(n!\) and therefore divides \(n!+j\). Since \(n!+j>j\), the number \(n!+j\) is composite. So all \(n-1\) integers are composite.

Let \(p\) be the largest prime not exceeding \(n!+1\) (it exists, because \(2\le n!+1\)), and let \(p'\) be the next prime after \(p\). All integers strictly between \(n!+1\) and \(n!+n+1\) are composite, so \(p'\ge n!+n+1\), while \(p\le n!+1\). Hence

\[
p'-p\ \ge\ n\ =\ m+1\ >\ m. \qquad\square
\]

## Consequences in Numtax

Prime gaps cannot be bounded by a constant, so the sets defined by a fixed gap (twin, cousin and sexy primes) do not follow from the infinitude of the primes. Whether each of these sets is infinite is a separate, and for twin primes still open, question.
