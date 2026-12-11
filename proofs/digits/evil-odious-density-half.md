# Evil and odious numbers: a partition into two halves

## Definitions

The binary weight \(w(n)\) is the number of \(1\)s in the binary expansion of \(n\), with \(w(0)=0\). A non-negative integer is evil if \(w(n)\) is even and odious if \(w(n)\) is odd. The evil numbers are \(0,3,5,6,9,10,12,\dots\) and the odious numbers \(1,2,4,7,8,11,13,\dots\)

## Statement

(1) The non-negative integers are the disjoint union of the evil numbers and the odious numbers.

(2) The map \(n\mapsto n\oplus1\) (flip the last bit) is a bijection from the evil numbers onto the odious numbers, and it is its own inverse. In particular the two sets have the same cardinality.

(3) Each of them has natural density \(1/2\).

(4) Every power of \(2\) is odious.

## Proof

(1) The weight of a number is either even or odd.

(2) \(2m\) and \(2m+1\) differ only in the last bit, so \(w(2m+1)=w(2m)+1\). Hence exactly one of \(2m,2m+1\) is evil and the other is odious, and \(n\mapsto n\oplus1\), which swaps \(2m\) and \(2m+1\), exchanges the evil and the odious numbers. Applying it twice gives back \(n\).

(3) By (2), among \(0,1,\dots,2M-1\) there are exactly \(M\) evil numbers and \(M\) odious numbers. For any \(x\) the numbers up to \(x\) are the first \(2\lfloor(x+1)/2\rfloor\) of them plus at most one more, so the count of evil numbers up to \(x\) is \((x+1)/2+O(1)\), and the same holds for the odious numbers. The ratio tends to \(1/2\).

(4) \(2^k\) has a single \(1\) in its binary expansion, so \(w(2^k)=1\). \(\square\)

## Remark

Statement (1) is the partition of \(\mathbb{N}_0\) into evil and odious numbers listed in the Sets catalogue. The sequence of weights modulo \(2\) is the Thue–Morse sequence.
