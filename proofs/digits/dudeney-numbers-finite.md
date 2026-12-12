# Dudeney numbers: there are exactly six

## Definitions

A Dudeney number is a positive integer \(n\) with \(n=s(n)^3\), where \(s(n)\) is the sum of the decimal digits of \(n\).

## Theorem

There are exactly six Dudeney numbers in base \(10\): \(1,\ 512,\ 4913,\ 5832,\ 17576,\ 19683\). Each is the cube of a positive integer, its digit sum, so the Dudeney numbers are contained in the cube numbers.

## Proof

**Few digits.** Let \(n\) have \(k\) digits. Then \(s(n)\le9k\), so \(n=s(n)^3\le729k^3\), while \(n\ge10^{k-1}\). For \(k=7\) we get \(10^6>729\cdot343=250047\), and if \(10^{k-1}>729k^3\) holds for some \(k\) then it holds for \(k+1\), because the left side is multiplied by \(10\) and the right side by \(((k+1)/k)^3\le(8/7)^3<2\). So \(k\le6\), \(n<10^6\) and \(s(n)\le54\).

**A congruence.** Every integer is congruent to its digit sum modulo \(9\). So \(n=s^3\) with \(s=s(n)\) gives \(s^3\equiv s\pmod9\), that is \(s(s-1)(s+1)\equiv0\pmod 9\). Exactly one of the three consecutive integers \(s-1,s,s+1\) is divisible by \(3\), so \(9\) must divide that one, and \(s\equiv0,1\) or \(8\pmod 9\). In the range \(1\le s\le54\) this leaves \(18\) values: \(1,8,9,10,17,18,19,26,27,28,35,36,37,44,45,46,53,54\).

**The remaining cases.** For each of the \(18\) values compute \(s^3\) and its digit sum. The digit sum equals \(s\) exactly for

- \(s=1\): \(1^3=1\);
- \(s=8\): \(512\), digit sum \(5+1+2=8\);
- \(s=17\): \(4913\), digit sum \(4+9+1+3=17\);
- \(s=18\): \(5832\), digit sum \(5+8+3+2=18\);
- \(s=26\): \(17576\), digit sum \(1+7+5+7+6=26\);
- \(s=27\): \(19683\), digit sum \(1+9+6+8+3=27\).

For the other twelve values (\(9,10,19,28,35,36,37,44,45,46,53,54\)) the digit sum of \(s^3\) is different from \(s\).

**Cubes.** By definition a Dudeney number is \(n=s(n)^3\) with \(s(n)\ge1\), a cube of a positive integer; the six solutions are \(1^3,8^3,17^3,18^3,26^3,27^3\). \(\square\)

## Remark

The argument gives finiteness in any base \(b\) in the same way: a \(k\)-digit number has digit sum at most \((b-1)k\), so the cube condition fails once \(b^{k-1}>((b-1)k)^3\). The final check of eighteen cubes is a short hand computation.
