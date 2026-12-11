# Smooth numbers: infinite, of logarithmic size

## Definitions

A positive integer is **\(y\)-smooth** if all its prime factors are at most \(y\). The **5-smooth** numbers (Hamming numbers, regular numbers) are the numbers \(2^a3^b5^c\) with \(a,b,c\ge0\), and the **7-smooth** numbers are the numbers \(2^a3^b5^c7^d\). The number \(1\) is included.

## Theorem

Let \(N_k(x)\) be the number of \(p_k\)-smooth numbers up to \(x\), that is, of numbers \(\le x\) whose prime factors are among the first \(k\) primes \(p_1<\cdots<p_k\). For every \(x\ge1\) and with \(L=\ln x\) and \(\Lambda=\ln p_1+\cdots+\ln p_k\),

\[
\frac{L^k}{k!\,\ln p_1\cdots\ln p_k}\ \le\ N_k(x)\ \le\ \frac{(L+\Lambda)^k}{k!\,\ln p_1\cdots\ln p_k}.
\]

In particular \(N_k(x)\sim L^k/(k!\prod\ln p_i)\), the smooth numbers are infinite, and they have density \(0\). Since the set of 5-smooth numbers is contained in the set of 7-smooth numbers, and the powers of \(2\), \(3\), \(5\) and \(10\) are \(5\)-smooth, all these sets are nested.

## Proof

The \(p_k\)-smooth numbers up to \(x\) correspond bijectively, by unique factorization, to the lattice points \((a_1,\ldots,a_k)\in\mathbb{Z}_{\ge0}^k\) with \(a_1\ln p_1+\cdots+a_k\ln p_k\le L\). Let \(S(t)\) be the simplex \(\{u\in\mathbb{R}_{\ge0}^k:\sum u_i\ln p_i\le t\}\); its volume is \(t^k/(k!\prod\ln p_i)\).

Attach to each lattice point \(a\) the unit cube \(a+[0,1)^k\).

- Every point \(u\in S(L)\) lies in the cube of \(a=\lfloor u\rfloor\) (componentwise), and \(a\in S(L)\) since the floor does not increase any coordinate. So the cubes of the lattice points cover \(S(L)\), giving \(N_k(x)\ge\mathrm{vol}\,S(L)\).
- Every point of the cube of a lattice point \(a\in S(L)\) lies in \(S(L+\Lambda)\), because adding at most \(1\) to each coordinate increases \(\sum u_i\ln p_i\) by at most \(\Lambda\). The cubes are disjoint, so \(N_k(x)\le\mathrm{vol}\,S(L+\Lambda)\).

This gives the two bounds. Since both are \(\sim L^k/(k!\prod\ln p_i)\), the asymptotic follows, and a power of \(\ln x\) divided by \(x\) tends to \(0\). Infinitude is clear from the powers of \(p_1\). \(\square\)

## Remark

For the 5-smooth numbers (\(k=3\)) the main term is \((\ln x)^3/(6\ln2\ln3\ln5)\); there are exactly \(7715\) of them up to \(2^{53}-1\), and \(42037\) \(7\)-smooth numbers there. The smooth numbers are the integers that factor over a fixed finite set of primes, so unlike the primes they form a *finitely generated* multiplicative set, which is why the count is polylogarithmic.
