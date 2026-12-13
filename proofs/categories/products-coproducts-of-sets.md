# Products, coproducts and partitions of sets

## Definitions

In a category, a **product** of objects \(A\) and \(B\) is an object \(P\) with arrows \(P\to A\), \(P\to B\) such that every object \(C\) with arrows \(C\to A\), \(C\to B\) has a unique arrow \(C\to P\) compatible with them; a **coproduct** is the dual notion. \(\mathbf{S}\) is the category of the catalogued sets under inclusion (see the statement on the thin category of sets), and \(\mathbf{Set}\) the category of all sets and functions.

## Theorem

(1) In \(\mathbf{S}\), a product of \(A\) and \(B\) exists exactly when some object \(P\) satisfies \(P\subseteq A\cap B\) and contains every object contained in \(A\cap B\). In particular, if \(A\cap B\) is itself an object, it is the product.

(2) Dually, if \(A\cup B\) is an object, it is the coproduct of \(A\) and \(B\) in \(\mathbf{S}\).

(3) (A partition is a coproduct in \(\mathbf{Set}\).) Let \(W\) be a set and \(A_1,\dots,A_k\subseteq W\) pairwise disjoint with \(A_1\cup\dots\cup A_k=W\). Then the inclusions \(\iota_i:A_i\to W\) make \(W\) a coproduct of the \(A_i\) in \(\mathbf{Set}\).

(4) If \(W=A_1\sqcup\dots\sqcup A_k\) and \(B\subseteq W\), then \(B=(B\cap A_1)\sqcup\dots\sqcup(B\cap A_k)\).

## Proof

(1) In a thin category the uniqueness and compatibility conditions are automatic, so \(P\) is a product exactly when \(P\subseteq A\), \(P\subseteq B\), and every object \(C\) with \(C\subseteq A\) and \(C\subseteq B\) satisfies \(C\subseteq P\). The first two conditions say \(P\subseteq A\cap B\), and the third that every object inside \(A\cap B\) is inside \(P\). If \(A\cap B\) is an object, it satisfies both.

(2) The same argument with the inclusions reversed: \(A\cup B\) contains \(A\) and \(B\), and every set containing both contains \(A\cup B\).

(3) Let \(f_i:A_i\to X\) be functions into any set \(X\). Every \(w\in W\) lies in exactly one \(A_i\) (in at least one because the \(A_i\) cover \(W\), in at most one because they are disjoint), so \(f(w)=f_i(w)\) for that \(i\) defines a function \(f:W\to X\), and \(f\circ\iota_i=f_i\) for every \(i\). If \(g:W\to X\) also satisfies \(g\circ\iota_i=f_i\), then \(g(w)=f_i(w)=f(w)\) for the \(i\) with \(w\in A_i\), so \(g=f\).

(4) Every \(b\in B\) lies in exactly one \(A_i\), hence in exactly one \(B\cap A_i\). \(\square\)

## In Numtax

- The derived sets of the catalogue (for example the Mersenne primes, defined as the primes that are Mersenne numbers) are products in \(\mathbf{S}\) by (1). A derived set defined with a *shifted* set, such as the primes \(p\) with \(p-1\) a square, is not presented as a product, because the shifted set is not an object.
- The partitions listed on the Sets page (primes, composites and \(\{1\}\); evil and odious numbers; …) are coproducts in \(\mathbf{Set}\) by (3). In \(\mathbf{S}\) only the union is seen, not the disjointness, which is the extra structure of a partition.
- By (4), splitting by parity, the perfect numbers are the disjoint union of the even and the odd perfect numbers, which is how those two sets are defined.
