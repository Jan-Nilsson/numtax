# Powers of two, Mersenne numbers and Thabit numbers

## Definitions

The **powers of two** are \(2^k\) with \(k\ge0\). The **Mersenne numbers** are \(M_k=2^k-1\) with \(k\ge1\). The **Thabit numbers** are \(T_k=3\cdot2^k-1\) with \(k\ge0\).

## Statement

1. The map \(x\mapsto x-1\) is a bijection from the powers of two other than \(1\) onto the Mersenne numbers.
2. The map \(x\mapsto3x-1\) is a bijection from the powers of two onto the Thabit numbers.

In particular the Mersenne numbers and the Thabit numbers are infinite and have the same cardinality as the powers of two.

## Proof

(1) For \(k\ge1\) the map sends \(2^k\) to \(2^k-1=M_k\). Every Mersenne number is of this form, so the map is onto. It is injective because \(x\mapsto x-1\) is injective on the integers. The excluded power \(1=2^0\) would be sent to \(0\), which is not a Mersenne number.

(2) For \(k\ge0\) the map sends \(2^k\) to \(3\cdot2^k-1=T_k\), so it is onto the Thabit numbers, and it is injective because \(x\mapsto3x-1\) is strictly increasing. The powers of two are infinite, hence so are the images. \(\square\)

## Remark

The translations are statements about the sets only. They say nothing about primality: \(2^3-1=7\) is prime but \(2^4-1=15\) is not.
