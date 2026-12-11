# Centered polygonal numbers: structure and special cases

## Definitions

For \(c\ge3\) the centered \(c\)-gonal numbers are

\[
C_c(k)=1+c\,T_{k-1}=1+c\,\frac{k(k-1)}{2},\qquad k\ge1,
\]

where \(T_m=m(m+1)/2\) is the \(m\)-th triangular number. A single dot in the middle is surrounded by layers of \(c\), \(2c\), \(3c,\dots\) dots. For \(c=3,4,5,\dots\) these are the centered triangular, square, pentagonal, \(\dots\) numbers, and the star numbers are \(6k(k-1)+1\).

## Statement

(1) Every centered \(c\)-gonal number is congruent to \(1\) modulo \(c\), the set is infinite, and it has natural density \(0\).

(2) The map \(x\mapsto c\,x+1\) is a bijection from the triangular numbers \(\{0,1,3,6,\dots\}\) onto the centered \(c\)-gonal numbers. So the centered \(c\)-gonal numbers, apart from \(1\), are the images of the positive triangular numbers.

(3) The centered octagonal numbers are exactly the odd squares: \(C_8(k)=(2k-1)^2\).

(4) The centered nonagonal numbers are triangular: \(C_9(k)=T_{3k-2}\).

(5) The star numbers are the centered \(12\)-gonal numbers.

## Proof

(1) \(C_c(k)-1=c\,T_{k-1}\) is a multiple of \(c\). The function \(k\mapsto C_c(k)\) is strictly increasing, so the set is infinite. If \(C_c(k)\le x\) then \((k-1)^2\le k(k-1)\le 2(x-1)/c<2x/c\), so \(k<1+\sqrt{2x/c}\). Hence at most \(1+\sqrt{2x/c}\) of these numbers are at most \(x\), and \((1+\sqrt{2x/c})/x\to0\).

(2) \(k\mapsto T_{k-1}\) is a strictly increasing bijection from \(k\ge1\) onto the triangular numbers \(0,1,3,6,\dots\), and \(x\mapsto cx+1\) is injective, so the composite is a bijection onto the centered \(c\)-gonal numbers. The value \(x=0\) gives \(C_c(1)=1\).

(3) \(C_8(k)=1+4k(k-1)=4k^2-4k+1=(2k-1)^2\), and as \(k\) runs over \(1,2,3,\dots\) the number \(2k-1\) runs over the odd positive integers.

(4) \(T_{3k-2}=\dfrac{(3k-2)(3k-1)}2=\dfrac{9k^2-9k+2}2=1+9\,\dfrac{k(k-1)}2=C_9(k)\).

(5) \(C_{12}(k)=1+12\,\dfrac{k(k-1)}2=1+6k(k-1)\), which is the formula of the star numbers. \(\square\)

## Remark

Statement (4) says that the centered nonagonal numbers form a subset of the triangular numbers; it is proper, since \(T_2=3\) is not centered nonagonal (all of them are \(\equiv1\pmod 9\)). The three statements (2), (3) and (4) are used as relations in the Sets catalogue.
