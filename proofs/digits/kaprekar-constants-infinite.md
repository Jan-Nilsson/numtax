# There are infinitely many Kaprekar constants

## Definitions

For a positive integer \(n\) with \(k\) decimal digits, let \(\operatorname{desc}(n)\) and \(\operatorname{asc}(n)\) be the numbers obtained by writing its digits in descending and in ascending order. **Kaprekar's routine** maps \(n\) to \(\operatorname{desc}(n)-\operatorname{asc}(n)\). A **Kaprekar constant** is a fixed point of this map whose digits are not all equal: \(495\), \(6174\), \(549945\), \(631764\), \(\dots\)

## Theorem

For every \(j\ge0\) the number
\[
n_j=6\underbrace{3\cdots3}_{j}\,1\,7\,\underbrace{6\cdots6}_{j}\,4
\]
(\(2j+4\) digits) is a Kaprekar constant: \(n_0=6174\), \(n_1=631764\), \(n_2=63317664\), \(n_3=6333176664\), \(\dots\) In particular there are infinitely many Kaprekar constants, at least one with every even number of digits from \(4\) on.

## Proof

Fix \(j\ge0\) and put \(x=10^j\). The repunits with \(j\) and \(j+1\) digits are \(R_j=(x-1)/9\) and \(R_{j+1}=(10x-1)/9\). Reading the digits of \(n_j\) from the left,
\[
n_j=6\cdot10^{2j+3}+3R_j\cdot10^{j+3}+1\cdot10^{j+2}+7\cdot10^{j+1}+6R_j\cdot10+4 .
\]
The digits of \(n_j\) are one \(7\), \(j+1\) sixes, one \(4\), \(j\) threes and one \(1\), so
\[
\operatorname{desc}(n_j)=7\cdot10^{2j+3}+6R_{j+1}\cdot10^{j+2}+4\cdot10^{j+1}+3R_j\cdot10+1,
\]
\[
\operatorname{asc}(n_j)=1\cdot10^{2j+3}+3R_j\cdot10^{j+3}+4\cdot10^{j+2}+6R_{j+1}\cdot10+7 .
\]
Substituting \(10^{2j}=x^2\), \(10^j=x\) and the two repunits, and multiplying by \(3\),
\[
3\operatorname{desc}(n_j)=23000x^2-70x-7,\qquad 3\operatorname{asc}(n_j)=4000x^2+400x+1,\qquad 3n_j=19000x^2-470x-8 .
\]
The first minus the second is the third, so \(\operatorname{desc}(n_j)-\operatorname{asc}(n_j)=n_j\). The digits of \(n_j\) are not all equal, and the numbers \(n_j\) have different lengths, so they are distinct. \(\square\)

## Remark

The family gives one constant for each even length \(2j+4\). Other lengths behave differently: there is \(495\) with three digits, but none with two, five or seven digits. The Kaprekar constants still have natural density \(0\) (see the statement on Kaprekar numbers and constants), so the set is infinite but sparse.

## Every Kaprekar constant is a composite multiple of 9

Rearranging the digits of \(n\) does not change its residue modulo \(9\), because \(10\equiv1\pmod9\) makes every number congruent to its digit sum. So \(\operatorname{desc}(n)\equiv\operatorname{asc}(n)\pmod9\), and a fixed point \(n=\operatorname{desc}(n)-\operatorname{asc}(n)\) is a multiple of \(9\). It is not \(9\) itself (a one-digit number has all its digits equal), so it is a multiple of \(9\) larger than \(9\), and therefore composite.
