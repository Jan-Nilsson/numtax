# Sequences that grow exponentially have density zero

## Definitions

For a sequence \((a_n)_{n\ge0}\) of positive integers let \(N(x)=\#\{n\ge0:\ a_n\le x\}\). The set \(\{a_n\}\) has at most \(N(x)\) elements up to \(x\), so it has natural density \(0\) as soon as \(N(x)/x\to0\). This document proves that for all the recurrence sequences, the combinatorial sequences and the power-like sequences of the Sets catalogue except the partition numbers (see the document on partition numbers, where the growth is slower).

## Lemma 1 (an exponential lower bound is enough)

Suppose there are real numbers \(s>0\), \(b\) and an index \(n_0\) with \(a_n\ge 2^{\,n/s-b}\) for all \(n\ge n_0\). Then

\[
N(x)\le \max\bigl(n_0,\ s(\log_2x+b)\bigr)+1,
\]

so \(N(x)=O(\log x)\) and the set has density \(0\).

**Proof.** If \(n\ge n_0\) and \(a_n\le x\) then \(2^{n/s-b}\le x\), that is \(n\le s(\log_2x+b)\). Hence every index with \(a_n\le x\) is at most \(\max(n_0,s(\log_2x+b))\), and there are at most that many plus one non-negative integers up to it. Since \((\log x)/x\to0\), the density is \(0\). \(\square\)

## Lemma 2 (a doubling rule)

Let \(k\ge1\) and let \(a_n\ge1\) for \(n\ge n_0\) with

\[
a_{n+k}\ \ge\ 2\min(a_n,\ a_{n+1},\dots,a_{n+k-1})\qquad(n\ge n_0).
\]

Then \(a_n\ge 2^{\lfloor (n-n_0)/k\rfloor}\) for \(n\ge n_0\), so Lemma 1 applies with \(s=k\) and \(b=n_0/k+1\).

**Proof.** Put \(m_n=\min(a_n,\dots,a_{n+k-1})\). The hypothesis gives \(a_{n+k}\ge 2m_n\ge m_n\), so \(m_{n+1}=\min(a_{n+1},\dots,a_{n+k})\ge m_n\): the sequence \(m_n\) does not decrease. For \(0\le i<k\) the term \(a_{n+k+i}\) satisfies \(a_{n+k+i}\ge 2m_{n+i}\ge 2m_n\), so every term of the window starting at \(n+k\) is at least \(2m_n\), and \(m_{n+k}\ge 2m_n\). By induction \(m_{n_0+jk}\ge 2^j m_{n_0}\ge2^j\), and for \(n\ge n_0+jk\) we have \(a_n\ge m_n\ge m_{n_0+jk}\ge 2^j\). Take \(j=\lfloor(n-n_0)/k\rfloor\). \(\square\)

## The recurrence sequences

In each case the new term is at least the sum of two terms of the window of the \(k\) previous ones, because all the other terms in the recurrence are non-negative, and a sum of two terms is at least twice the minimum. So Lemma 2 applies from the first index at which all terms are positive. For these sequences the recurrences are:

- Fibonacci, Lucas: \(a_{n+2}=a_{n+1}+a_n\), with \(k=2\).
- Pell, Pell–Lucas: \(a_{n+2}=2a_{n+1}+a_n\), with \(k=2\).
- Jacobsthal, Jacobsthal–Lucas: \(a_{n+2}=a_{n+1}+2a_n\), with \(k=2\).
- Tribonacci, tetranacci, pentavonacci: each term is the sum of the previous \(3\), \(4\), \(5\) terms, with \(k=3,4,5\).
- Padovan, Perrin: \(a_{n+3}=a_{n+1}+a_n\), with \(k=3\). For Perrin the terms are positive from \(n_0=2\) on, since \(P_1=0\).
- Leonardo: \(a_{n+2}=a_{n+1}+a_n+1\), with \(k=2\).
- Narayana's cows: \(a_{n+3}=a_{n+2}+a_n\), with \(k=3\).

## The combinatorial sequences

- Catalan numbers: \(C_{n+1}=C_n\cdot\dfrac{2(2n+1)}{n+2}\ge 2C_n\) for \(n\ge1\), and \(C_1=1\), so \(C_n\ge 2^{n-1}\).
- Motzkin numbers: appending a level step is an injection from the paths of length \(n-1\) into those of length \(n\), so \(M_n\ge M_{n-1}\). A path of length \(2m\) that uses only up and down steps is a Dyck path, so \(M_{2m}\ge C_m\). Hence \(M_n\ge C_{\lfloor n/2\rfloor}\ge2^{\lfloor n/2\rfloor-1}\).
- Schröder numbers: the paths with only east and north steps that stay weakly below the diagonal are counted by the Catalan numbers, so \(S_n\ge C_n\ge2^{n-1}\).
- Riordan numbers (Motzkin paths with no level step at height \(0\)): a Dyck path of length \(2m\) is such a path, so \(R_{2m}\ge C_m\). Inserting one level step right after the first up step of a Dyck path of length \(2m\ge2\) gives a different such path, of length \(2m+1\), and this is injective, so \(R_{2m+1}\ge C_m\). Hence \(R_n\ge2^{\lfloor n/2\rfloor-1}\) for \(n\ge2\).
- Delannoy numbers: a path from \((0,0)\) to \((n,n)\) made of \(n\) blocks, each either east then north or north then east, is a Delannoy path, and different choices give different paths, so \(D(n)\ge2^n\).
- Bell numbers: for every subset \(S\subseteq\{2,\dots,n\}\), the partition with blocks \(\{1\}\cup S\) and the rest is a set partition of \(\{1,\dots,n\}\), and \(S\) can be read off from the block containing \(1\), so \(B_n\ge2^{n-1}\).
- Fubini numbers: every set partition can be ordered at least in one way, so \(F_n\ge B_n\ge2^{n-1}\).
- Central binomial coefficients: \(\binom{2n}{n}=\prod_{i=1}^n\frac{n+i}{i}\ge2^n\), since \(n+i\ge2i\) for \(i\le n\).
- Derangements: \(d_n=(n-1)(d_{n-1}+d_{n-2})\ge2d_{n-1}\) for \(n\ge3\), and \(d_2=1\), so \(d_n\ge2^{n-2}\).
- Involutions: \(I_n=I_{n-1}+(n-1)I_{n-2}\ge I_{n-1}+I_{n-2}\), so Lemma 2 applies with \(k=2\).
- Euler zigzag numbers: let \(n=2m\). Every arrangement that puts the values \(1,\dots,m\) in the odd positions and \(m+1,\dots,2m\) in the even positions is an up-down permutation, since each odd position holds a smaller value than its neighbours. There are \((m!)^2\) of them, so \(E_{2m}\ge(m!)^2\ge2^{m-1}\). The same argument with \(m+1\) small values gives \(E_{2m+1}\ge(m+1)!\,m!\). So \(E_n\ge2^{\lfloor n/2\rfloor-1}\).

Each of these bounds has the form required by Lemma 1 (for the bounds with \(\lfloor n/2\rfloor\) take \(s=2\) and \(b=3/2\)). The remaining case of the combinatorial group, the partition numbers, grows too slowly for Lemma 1 and has its own document.

## The power-like sequences

All of these are at least \(2^n\) or \(2^{n-1}\) from the start:

- \(n!\ge2^{n-1}\); and \(n!!\ge2^{\lceil n/2\rceil-1}\), because \(n!!\) has \(\lceil n/2\rceil\) factors and only the last one can be \(1\).
- \(2^n\), \(3^n\), \(5^n\), \(10^n\) and the Mersenne numbers \(2^n-1\ge2^{n-1}\).
- The primorials \(p_1p_2\cdots p_n\ge2^n\), since each prime is at least \(2\).
- The Fermat numbers \(2^{2^n}+1\ge2^n\).
- The Cullen numbers \(n2^n+1\ge2^n\), the Woodall numbers \(n2^n-1\ge2^{n+1}-1\ge2^n\) for \(n\ge2\), and the Thabit numbers \(3\cdot2^n-1\ge2^n\).

Lemma 1 gives \(N(x)=O(\log x)\) for each, hence density \(0\). \(\square\)

## Remark

The result is far from sharp: for all of these sets the number of terms up to \(x\) is of order \(\log x\), so they are much sparser than the squares, which already have density \(0\) with \(\sqrt x\) elements. Density zero here is the consequence of exponential growth, not of arithmetic.
