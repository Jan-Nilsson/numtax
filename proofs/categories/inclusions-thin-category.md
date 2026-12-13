# The sets of Numtax form a thin category under inclusion

## Definitions

Let \(U=\mathbb{N}_0=\{0,1,2,\dots\}\). The **objects** are the sets of the Sets catalogue, each a subset of \(U\) fixed by its mathematical definition (not by the code that tests membership). For objects \(A\) and \(B\) put
\[
\operatorname{Hom}(A,B)=\begin{cases}\{\star\}&\text{if }A\subseteq B,\\ \varnothing&\text{otherwise.}\end{cases}
\]
The identity of \(A\) is the arrow of \(A\subseteq A\), and the composite of \(A\subseteq B\) and \(B\subseteq C\) is the arrow of \(A\subseteq C\).

## Theorem

(1) This defines a category \(\mathbf{S}\), in which every set of arrows has at most one element (a *thin* category, or preorder).

(2) Two objects are isomorphic in \(\mathbf{S}\) exactly when they are the same subset of \(U\).

(3) Let \(\mathbf{S}^+\) have the same objects, and an arrow \(A\to B\) when there is a chain \(A=A_0\subseteq A_1\subseteq\cdots\subseteq A_k=B\) in which every step is an inclusion proved in this library. Then \(\mathbf{S}^+\) is a subcategory of \(\mathbf{S}\) with all the objects, and every arrow of \(\mathbf{S}^+\) is an arrow of \(\mathbf{S}\).

## Proof

(1) Composition is defined because inclusion is transitive, and the identity exists because \(A\subseteq A\). The associativity and unit laws are equalities between arrows with the same source and target; there is at most one such arrow, so they hold automatically.

(2) An isomorphism \(A\to B\) needs arrows both ways, \(A\subseteq B\) and \(B\subseteq A\), that is \(A=B\). Conversely the identity of \(A=B\) is an isomorphism.

(3) The empty chain \(k=0\) gives the identities, and two chains with a common end can be joined, which is composition. Each step of a chain is a true inclusion, so by transitivity \(A\subseteq B\): the arrow lies in \(\mathbf{S}\). \(\square\)

## Remarks

- \(\mathbf{S}\) is the full subcategory of the partially ordered set \((\mathcal P(U),\subseteq)\) on the catalogued sets. It is a *preorder* rather than a partial order of the objects as they are listed, because two differently defined sets may be equal without this being known: the perfect numbers and the even perfect numbers are the same set exactly when there is no odd perfect number, an open problem.
- \(\mathbf{S}^+\) is what the Categories page draws. It is not *full*: an inclusion that is true but not yet proved here is an arrow of \(\mathbf{S}\) missing from \(\mathbf{S}^+\). That is why the page never infers "no arrow" from the drawing; it says that a pair is *refuted* only when it shows an integer of \(A\) that is not in \(B\).
- An inclusion is never established by checking a finite range: \(A\subseteq B\) can hold for every integer up to a large bound and still fail. For instance every Fermat pseudoprime to base 2 below \(10^6\) is squarefree, but \(1093^2=1{,}194{,}649\) is a Fermat pseudoprime to base 2 (because \(1093\) is a Wieferich prime) and is not squarefree.
