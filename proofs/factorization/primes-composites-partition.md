# Primes, composites and the number one

## Statement

Every positive integer lies in exactly one of three classes:

- the number \(1\);
- the **primes**: integers \(n>1\) whose only positive divisors are \(1\) and \(n\);
- the **composites**: integers \(n>1\) with a divisor \(d\) such that \(1<d<n\).

The composites are infinite, and they have natural density \(1\).

## Proof

**Partition.** For \(n>1\), either \(n\) has a divisor \(d\) with \(1<d<n\) (composite) or it does not (prime), and not both. The number \(1\) is neither by convention. So the three classes are pairwise disjoint and cover \(\mathbb{N}\).

**Infinite.** Every even number \(2k\) with \(k\ge 2\) is composite (it has the divisor \(2\)).

**Density \(1\).** The complement of the composites in \(\mathbb{N}\) is \(\{1\}\cup\mathbb{P}\). The primes have density \(0\) (see the statement on the density of the primes), a single point does not matter, and so the complement has density \(0\). Therefore \(C(x)=x-1-\pi(x)\), and \(C(x)/x\to 1\). \(\square\)

## Remark

The decomposition of \(\mathbb{N}\) into units, primes and composites is the first example of a *partition* in the Sets catalogue: three disjoint sets whose union is everything.
