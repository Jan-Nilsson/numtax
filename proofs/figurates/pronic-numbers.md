# Pronic numbers: never squares, and equinumerous with the triangular numbers

## Statement

The pronic numbers are \(n(n+1)\) for \(n\ge1\).

(1) No pronic number is a perfect square.

(2) \(x\mapsto x/2\) is a bijection from the pronic numbers onto the triangular numbers \(T_n=n(n+1)/2\) with \(n\ge1\). In particular they have the same cardinality.

(3) The pronic numbers have natural density \(0\).

(4) Every pronic number is even.

## Proof

(1) For \(n\ge1\) we have \(n^2<n^2+n<n^2+2n+1\), i.e. \(n^2<n(n+1)<(n+1)^2\). A number strictly between two consecutive squares is not a square.

(2) \(n(n+1)=2\,T_n\), and both \(n\mapsto n(n+1)\) and \(n\mapsto T_n\) are strictly increasing, hence injective, so \(x\mapsto x/2\) is a bijection between the two ranges.

(3) If \(n(n+1)\le x\) then \(n^2<x\), so there are fewer than \(\sqrt x\) pronic numbers up to \(x\), and \(\sqrt x/x\to0\).

(4) Of the consecutive integers \(n\) and \(n+1\) one is even, so their product \(n(n+1)\) is even; equivalently \(n(n+1)=2T_n\) by (2). \(\square\)
