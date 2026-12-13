# Kaprekar numbers and Kaprekar constants are sparse

## Definitions

A positive integer \(n\) is a **Kaprekar number** in base \(10\) if its square can be written as \(n^2=a\cdot10^r+c\) with \(0<c<10^r\) (the right part has at most \(r\) digits, leading zeros allowed) and \(a+c=n\). The first ones are \(1,9,45,55,99,297,703,999,\dots\) For instance \(45^2=2025=20\cdot100+25\) and \(20+25=45\).

A **Kaprekar constant** is a positive integer \(n\) with \(k\) digits such that \(\operatorname{desc}(n)-\operatorname{asc}(n)=n\), where \(\operatorname{desc}\) and \(\operatorname{asc}\) rearrange the digits of \(n\) in descending and ascending order. Examples are \(495\) and \(6174\).

## Theorem

(1) Every number \(10^k-1\) with \(k\ge1\) is a Kaprekar number, so there are infinitely many.

(2) The Kaprekar numbers have natural density \(0\).

(3) For every \(k\) there are at most \(\binom{k+9}9\) Kaprekar constants with \(k\) digits, and the Kaprekar constants have natural density \(0\).

## Proof

(1) \((10^k-1)^2=(10^k-2)\cdot10^k+1\). Take \(r=k\), \(c=1\) and \(a=10^k-2\): then \(0<c<10^r\) and \(a+c=10^k-1\).

(2) *Constraints on a split.* Let \(n\ge2\) be a Kaprekar number with \(n^2=a\cdot10^r+c\), \(0<c<10^r\), \(a+c=n\). Then:

- \(n<10^r\). Otherwise \(n^2\ge n\cdot10^r\) gives \(a=\lfloor n^2/10^r\rfloor\ge n\), so \(a+c>n\).
- \(10^r\le n^2\). If \(a=0\) then \(c=n^2\) and \(c=n\), so \(n=1\); hence \(a\ge1\).
- \(10^r-1\) divides \(n(n-1)\), because \(n^2-n=a\cdot10^r+c-(a+c)=a(10^r-1)\).

*Counting.* Let \(n<10^D\) be a Kaprekar number, \(n\ge2\). From \(10^r\le n^2<10^{2D}\) we get \(r\le2D-1\). Write \(m_r=10^r-1\). The residue of \(n\) modulo \(m_r\) is a root of \(z(z-1)\equiv0\pmod{m_r}\). For each prime power \(q^e\) dividing \(m_r\) the congruence \(z(z-1)\equiv0\pmod{q^e}\) has exactly two roots, because \(q\) cannot divide both \(z\) and \(z-1\), so \(q^e\mid z\) or \(q^e\mid z-1\). By the Chinese remainder theorem there are exactly \(2^{\omega(m_r)}\) roots modulo \(m_r\). Since \(n<10^r\), that is \(n\le m_r\), or else \(n<10^D<m_r\), each residue is taken by at most one possible \(n\) for a given \(r\). Hence

\[
\#\{\text{Kaprekar numbers}<10^D\}\le1+\sum_{r=1}^{2D-1}2^{\omega(10^r-1)}.
\]

*A bound for \(2^{\omega}\).* For every positive integer \(m\), \(2^{\omega(m)}\le2^{40}\,m^{1/4}\). If \(\omega(m)\le40\) this is clear. If \(\omega(m)=w\ge41\) then \(m\ge w!\), since \(m\) is a multiple of \(w\) distinct primes, whose product is at least \(w!\); and \(w!\ge16^w\) for \(w\ge41\) (it holds for \(w=41\), where \(41!>3.3\cdot10^{49}>16^{41}\), and the ratio \(w!/16^w\) increases for \(w\ge16\)). So \(m^{1/4}\ge2^w\).

With this bound the count is at most \(1+2^{40}\cdot2D\cdot10^{2D/4}=1+2^{41}D\,10^{D/2}\), which is \(o(10^D)\). For \(10^{D-1}\le x<10^D\) the number of Kaprekar numbers up to \(x\) is at most this, so the proportion tends to \(0\).

(3) A Kaprekar constant \(n\) with \(k\) digits satisfies \(n=\operatorname{desc}-\operatorname{asc}\), and both depend only on the multiset of its digits. So \(n\) is determined by that multiset, and there are \(\binom{k+9}9\) multisets of \(k\) digits. The number of constants below \(10^D\) is therefore at most \(\sum_{k\le D}\binom{k+9}9\le D\binom{D+9}9\), a polynomial in \(D\) and so \(o(10^D)\). \(\square\)

## Remark

The Kaprekar constants are known to exist only for some lengths (\(495\) for three digits, \(6174\) for four, \(549945\) and \(631764\) for six, \(63317664\) and \(97508421\) for eight, and none for two, five and seven digits). There are infinitely many of them nevertheless: a family with one constant for every even length is proved in a separate statement. The Kaprekar numbers are unrelated to the constants despite the shared name.
