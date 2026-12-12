# Counting sequences of geometric growth up to \(x\)

## Definitions

The sequences are those of the Sets page. Dropping finitely many terms changes the number of members up to \(x\) by a bounded amount, which does not matter for an asymptotic \(\sim\), so the starting indices below are immaterial.

- \(2^n\) and \(3^n\); the Mersenne numbers \(2^n-1\); the Cullen numbers \(n2^n+1\); the Woodall numbers \(n2^n-1\); the Thabit numbers \(3\cdot2^n-1\).
- The Fibonacci numbers \(F_n=F_{n-1}+F_{n-2}\) (\(F_0=0\), \(F_1=1\)) and the Lucas numbers \(L_n=L_{n-1}+L_{n-2}\) (\(L_0=2\), \(L_1=1\)).
- The Pell numbers \(P_n=2P_{n-1}+P_{n-2}\) (\(P_0=0\), \(P_1=1\)) and the Jacobsthal numbers \(J_n=J_{n-1}+2J_{n-2}\) (\(J_0=0\), \(J_1=1\)).
- Narayana's cows numbers \(N_n=N_{n-1}+N_{n-3}\) (\(N_0=N_1=N_2=1\)).
- The central binomial coefficients \(B_n=\binom{2n}{n}\) and the Catalan numbers \(C_n=B_n/(n+1)\).

## Statement

**Lemma 1.** Let \(r>1\) and let \((a_n)_{n\ge n_0}\) be a strictly increasing sequence of positive numbers with \(\ln a_n=n\ln r+O(\ln n)\). Then the number \(N(x)\) of terms \(\le x\) satisfies \(N(x)\sim\ln x/\ln r=\log_r x\).

**Lemma 2.** Let \(a_n=c_1a_{n-1}+\dots+c_ka_{n-k}\) for \(n>k\), with all \(c_i\ge0\) and \(a_1,\dots,a_k>0\), and let \(r>0\) satisfy \(r^k=c_1r^{k-1}+\dots+c_k\). Put \(m=\min_{i\le k}a_i/r^i\) and \(M=\max_{i\le k}a_i/r^i\). Then \(m\,r^n\le a_n\le M\,r^n\) for every \(n\ge1\); in particular \(\ln a_n=n\ln r+O(1)\).

**Theorem.** The number \(N(x)\) of members up to \(x\) of each of the following sets satisfies \(N(x)\sim\log_r x\), with \(r\) as stated.

- Powers of two, \(r=2\); powers of three, \(r=3\).
- Mersenne numbers, Cullen numbers, Woodall numbers and Thabit numbers, \(r=2\).
- Jacobsthal numbers, \(r=2\).
- Fibonacci numbers and Lucas numbers, \(r=\varphi=(1+\sqrt5)/2\).
- Pell numbers, \(r=1+\sqrt2\).
- Narayana's cows numbers, \(r=\rho\approx1.4656\), the real root of \(x^3=x^2+1\) greater than \(1\).
- Catalan numbers and central binomial coefficients, \(r=4\).

## Proof

**Lemma 1.** Let \(n=n(x)\) be the largest index with \(a_n\le x\); it exists for large \(x\) and tends to infinity. Then \(a_n\le x<a_{n+1}\), and by the hypothesis, with a constant \(C\),
\[
n\ln r-C\ln n\ \le\ \ln x\ <\ (n+1)\ln r+C\ln(n+1).
\]
So \(\ln x=n\ln r+O(\ln n)=n\ln r\,(1+o(1))\), that is \(n\sim\ln x/\ln r\). The terms up to \(x\) are \(a_{n_0},\dots,a_n\), so \(N(x)=n-n_0+1\sim n\).

**Lemma 2.** For \(n\le k\) the inequalities \(mr^n\le a_n\le Mr^n\) hold by the definitions of \(m\) and \(M\). For \(n>k\), assume them for all smaller indices. Since the coefficients are non-negative,
\[
a_n=\sum_{i=1}^kc_ia_{n-i}\ \ge\ m\sum_{i=1}^kc_ir^{n-i}=m\,r^{n-k}\sum_{i=1}^kc_ir^{k-i}=m\,r^{n-k}r^k=mr^n,
\]
and the upper bound is the same computation with \(M\). Taking logarithms gives \(\ln a_n=n\ln r+O(1)\), because \(m,M>0\) are constants.

**The theorem.** In each case we check the hypotheses of Lemma 1.

- \(2^n\) and \(3^n\): \(\ln a_n=n\ln r\) exactly; strictly increasing.
- Mersenne numbers \(2^n-1\) (\(n\ge1\)): \(2^{n-1}\le2^n-1<2^n\), so \(\ln a_n=n\ln2+O(1)\).
- Cullen numbers \(n2^n+1\) (\(n\ge1\)): \(n2^n<a_n\le2n2^n\), so \(\ln a_n=n\ln2+\ln n+O(1)=n\ln2+O(\ln n)\). Woodall numbers \(n2^n-1\) (\(n\ge1\)): \(n2^n/2\le a_n<n2^n\), the same. Thabit numbers \(3\cdot2^n-1\) (\(n\ge0\)): \(2^n\le a_n<3\cdot2^n\), so \(\ln a_n=n\ln2+O(1)\). All three are strictly increasing in \(n\).
- Fibonacci numbers: Lemma 2 with \(k=2\), \(c=(1,1)\), \(a_1=a_2=1\) and \(r=\varphi\) (\(\varphi^2=\varphi+1\)) gives \(\ln F_n=n\ln\varphi+O(1)\); the sequence is strictly increasing for \(n\ge2\), since \(F_n-F_{n-1}=F_{n-2}>0\) for \(n\ge3\). Lucas numbers: the same with \(a_1=1\), \(a_2=3\); \(L_n-L_{n-1}=L_{n-2}>0\), so strictly increasing for \(n\ge1\).
- Pell numbers: \(k=2\), \(c=(2,1)\), \(a_1=1\), \(a_2=2\), \(r=1+\sqrt2\) (\(r^2=2r+1\)); \(P_n-P_{n-1}=P_{n-1}+P_{n-2}>0\).
- Jacobsthal numbers: \(k=2\), \(c=(1,2)\), \(a_1=a_2=1\), \(r=2\) (\(4=2+2\)); \(J_n-J_{n-1}=2J_{n-2}>0\) for \(n\ge3\).
- Narayana's cows (indices shifted by one, \(a_n=N_{n-1}\)): \(k=3\), \(c=(1,0,1)\), \(a_1=a_2=a_3=1\). The polynomial \(f(x)=x^3-x^2-1\) has \(f(1)=-1<0\) and \(f(2)=3>0\), so it has a root \(\rho\in(1,2)\), and \(\rho^3=\rho^2+1\) is the equation of Lemma 2. Also \(N_n-N_{n-1}=N_{n-3}>0\) for \(n\ge4\).
- Central binomial coefficients: the \(2n+1\) binomial coefficients \(\binom{2n}{j}\) add up to \(4^n\) and \(\binom{2n}{n}\) is the largest, so \(4^n/(2n+1)\le B_n\le4^n\) and \(\ln B_n=n\ln4+O(\ln n)\). The ratio \(B_{n+1}/B_n=(4n+2)/(n+1)>1\). Catalan numbers: \(4^n/((2n+1)(n+1))\le C_n\le4^n\), so \(\ln C_n=n\ln4+O(\ln n)\); and \(C_{n+1}/C_n=(4n+2)/(n+2)>1\) for \(n\ge1\).

Lemma 1 applies to each of these sequences, and gives \(N(x)\sim\log_rx\). \(\square\)

## Remark

The proof of Lemma 1 gives \(N(x)=\log_rx+O(\ln\ln x)\). The Sets page quotes only the leading order.
