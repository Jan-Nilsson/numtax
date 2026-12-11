# Residue classes: density 1/m, and the simplest partitions

## Statement

For \(m\ge1\) and \(0\le a<m\), the residue class \(a+m\mathbb{N}_0=\{n\ge0:n\equiv a \pmod m\}\) is infinite, equinumerous with \(\mathbb{N}\), and has natural density \(1/m\). Consequently:

- the even numbers and the odd numbers each have density \(1/2\), and they partition \(\mathbb{N}_0\);
- the numbers \(\equiv1 \pmod 4\) and the numbers \(\equiv3 \pmod4\) each have density \(1/4\), and they partition the odd numbers;
- the numbers coprime to \(6\) (the classes \(1\) and \(5\) modulo \(6\)) have density \(1/3\) and consist of odd numbers;
- every prime other than \(2\) and \(3\) is coprime to \(6\), and the primes other than \(2\) split into the primes \(\equiv1\) and \(\equiv3 \pmod4\).

## Proof

**Counting.** The numbers \(n\le x\) with \(n\equiv a \pmod m\) are \(a,a+m,\ldots\), and their number is \(\lfloor(x-a)/m\rfloor+1=x/m+O(1)\) (with the \(O(1)\) between \(-1\) and \(1\)). So the density is \(1/m\). The map \(k\mapsto a+mk\) is a bijection from \(\mathbb{N}_0\) to the class, so it is infinite and equinumerous with \(\mathbb{N}_0\).

**Partitions.** Every integer has a unique remainder modulo \(2\), modulo \(4\) and modulo \(6\). Odd numbers have remainder \(1\) or \(3\) modulo \(4\) (and none other, as \(0\) and \(2\) are even), so the odd numbers are the disjoint union of the two classes. A number coprime to \(6\) is not divisible by \(2\) or \(3\), so it is odd; its remainder modulo \(6\) is \(1\) or \(5\), giving density \(2/6=1/3\).

**Primes.** A prime \(p>3\) is not divisible by \(2\) or \(3\), so it is coprime to \(6\). An odd prime is \(\equiv1\) or \(3 \pmod 4\), and the prime \(2\) is the unique even prime, so \(\mathbb{P}=\{2\}\cup\mathbb{P}_{1}\cup\mathbb{P}_{3}\) (disjoint), where \(\mathbb{P}_r\) is the set of primes \(\equiv r\pmod4\).

**Translation maps.** \(x\mapsto x+2\) is a bijection from the numbers \(\equiv1 \pmod4\) onto the numbers \(\equiv3 \pmod 4\), with inverse \(y\mapsto y-2\). The map \(x\mapsto x-1\) is a bijection from the positive even numbers onto the odd numbers. \(\square\)

## Remark

Nothing is said here about primes in residue classes beyond the splitting. That each class contains infinitely many primes is Dirichlet's theorem (for modulus \(4\) see the elementary statements on primes \(\equiv1\) and \(\equiv3 \pmod4\)). Counting these primes up to \(x\) shows that the two classes are equally common in the limit, but the class \(3\bmod4\) is slightly ahead most of the time (Chebyshev's bias).
