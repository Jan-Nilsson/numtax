# Every infinite set of natural numbers has the same cardinality as the naturals

## Statement

Let \(A\subseteq\mathbb{N}\) be infinite. Then there is a bijection \(\mathbb{N}\to A\); that is, \(|A|=\aleph_0\).

## Proof

Define \(a_0=\min A\) and, recursively, \(a_{n+1}=\min\bigl(A\setminus\{a_0,\dots,a_n\}\bigr)\). The set being minimised is non-empty because \(A\) is infinite and we removed finitely many elements, so every \(a_n\) exists.

**Injective.** By construction \(a_{n+1}\notin\{a_0,\dots,a_n\}\), and \(a_{n+1}\ge a_n\) because every element removed so far was smaller than or equal to the previous minimum; hence \(a_0<a_1<a_2<\cdots\).

**Growth.** A strictly increasing sequence of natural numbers satisfies \(a_n\ge n\).

**Surjective onto \(A\).** Take \(a\in A\) and suppose \(a\ne a_n\) for all \(n\). Then \(a\) is never removed, so at every step \(a_{n+1}=\min(\dots)\le a\). In particular \(a_{a+1}\le a\), contradicting \(a_{a+1}\ge a+1\). Hence \(n\mapsto a_n\) is a bijection \(\mathbb{N}\to A\). \(\square\)

## Why it matters in Numtax

Every infinite set on the Sets page (the primes, the squares, the Fibonacci numbers, the powers of two, …) has cardinality \(\aleph_0\), exactly like \(\mathbb{N}\) itself. Cardinality therefore cannot tell these sets apart: what distinguishes them is how they are distributed, which is measured by their **density** (see the next two documents).
