# Every even perfect number is triangular and hexagonal

## Statement

Every even perfect number is a triangular number and a hexagonal number. Precisely, if \(2^p-1\) is prime, then
\[
2^{p-1}(2^p-1)=T_{2^p-1}=H_{2^{p-1}},
\]
where \(T_m=m(m+1)/2\) and \(H_n=n(2n-1)\).

## Proof

By the Euclid–Euler theorem (in this library) the even perfect numbers are exactly the numbers \(2^{p-1}(2^p-1)\) with \(2^p-1\) prime.

With \(m=2^p-1\): \(T_m=\dfrac{(2^p-1)\,2^p}{2}=2^{p-1}(2^p-1)\).

With \(n=2^{p-1}\): \(H_n=2^{p-1}(2\cdot2^{p-1}-1)=2^{p-1}(2^p-1)\). \(\square\)

## Consequence

The set of even perfect numbers is contained in the triangular numbers and in the hexagonal numbers (compare "Hexagonal numbers are the odd-indexed triangular numbers"). Examples: \(6=T_3=H_2\), \(28=T_7=H_4\), \(496=T_{31}=H_{16}\).
