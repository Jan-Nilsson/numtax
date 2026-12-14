# Largest divisors and smallest multiples: adjunctions with divisibility

## Definitions

\(\mathbf{D}\) is the category of the positive integers under divisibility. For a set \(S\) of positive integers, consider the full subcategory of \(\mathbf{D}\) on \(S\) and its inclusion \(\iota\). The inclusion has a **right adjoint** \(R\) when every \(n\) has a **largest divisor in \(S\)**: an element \(R(n)\in S\) with \(R(n)\mid n\) that every \(s\in S\) dividing \(n\) divides. \(S\) is then called **coreflective** and \(R\) its coreflector. Dually the inclusion has a **left adjoint** \(L\), and \(S\) is **reflective**, when every \(n\) has a **smallest multiple in \(S\)**: \(L(n)\in S\) with \(n\mid L(n)\), dividing every multiple of \(n\) in \(S\). These are the definitions of adjunctions specialised to thin categories: \(s\mid n\iff s\mid R(n)\) for every \(s\in S\), and \(L(n)\mid s\iff n\mid s\). The composite \(\iota R\) is an idempotent comonad on \(\mathbf{D}\) and \(\iota L\) an idempotent monad.

We write \(v_p(n)\) for the exponent of the prime \(p\) in \(n\), and use that \(m\mid n\) if and only if \(v_p(m)\le v_p(n)\) for every \(p\).

## Theorem

1. **Conditions on each exponent.** Suppose \(S=\{n: v_p(n)\in E_p\text{ for every prime }p\}\) for sets \(E_p\subseteq\{0,1,2,\dots\}\).
   - (a) If \(0\in E_p\) for every \(p\), then \(S\) is coreflective, with \(v_p(R(n))=\max\{e\in E_p:e\le v_p(n)\}\).
   - (b) If every \(E_p\) is infinite and \(0\in E_p\) for all but finitely many \(p\), then \(S\) is reflective, with \(v_p(L(n))=\min\{e\in E_p:e\ge v_p(n)\}\).
   - (c) If some \(E_p\) is finite, some number has no multiple in \(S\). If \(0\notin E_p\) for some \(p\), the number \(1\) has no divisor in \(S\).
2. **Closure under lcm and gcd.** (a) If \(1\in S\) and \(\operatorname{lcm}(s,t)\in S\) for all \(s,t\in S\), then \(S\) is coreflective. (b) If \(\gcd(s,t)\in S\) for all \(s,t\in S\) and every \(n\) has a multiple in \(S\), then \(S\) is reflective. In particular a set totally ordered by divisibility is coreflective if it contains \(1\), and reflective if every number has a multiple in it.
3. **Divisibility sequences.** Let \(U\) be the Fibonacci or the Pell numbers. Every \(n\) divides some \(U_k\) with \(k\ge1\), and the positive terms form a reflective set: the smallest multiple of \(n\) is \(U_{\alpha(n)}\), where \(\alpha(n)\) is the least \(k\ge1\) with \(n\mid U_k\).
4. **Applications.**

| Set | Largest divisor in the set | Smallest multiple in the set |
|---|---|---|
| Squarefree numbers | \(\operatorname{rad}(n)\) | none for \(4\) |
| Odd numbers | the odd part \(n/2^{v_2(n)}\) | none for \(2\) |
| Even numbers | none for \(1\) | \(\operatorname{lcm}(n,2)\) |
| Powers of \(2\), of \(3\) | \(2^{v_2(n)}\), \(3^{v_3(n)}\) | none for \(3\), for \(2\) |
| \(5\)-smooth numbers | \(2^{v_2(n)}3^{v_3(n)}5^{v_5(n)}\) | none for \(7\) |
| Squares, cubes | \(\prod p^{2\lfloor v_p/2\rfloor}\), \(\prod p^{3\lfloor v_p/3\rfloor}\) | \(\prod p^{2\lceil v_p/2\rceil}\), \(\prod p^{3\lceil v_p/3\rceil}\) |
| Odd squares (centered octagonal) | \(\prod_{p>2} p^{2\lfloor v_p/2\rfloor}\) | none for \(2\) |
| Powerful numbers | \(\prod_{v_p\ge2}p^{v_p}\) | \(\prod_{p\mid n}p^{\max(v_p,2)}\) |
| Sums of two squares | the exponents of the primes \(\equiv3\pmod4\) lowered to even | the same exponents raised to even |
| Factorials | the largest \(k!\) dividing \(n\) | \(S(n)!\), \(S(n)\) the least \(k\) with \(n\mid k!\) |
| Primorials | the largest primorial dividing \(n\) | none for \(4\) |
| Practical numbers | the lcm of the practical divisors of \(n\) | — |
| Fibonacci, Pell numbers | — | \(F_{\alpha(n)}\), \(P_{\alpha(n)}\) |

5. **Non-examples.** The deficient numbers are closed under divisors, but \(6\) has two maximal deficient divisors, \(2\) and \(3\), and no deficient multiple. For the perfect powers, \(72\) has two maximal perfect-power divisors, \(8\) and \(36\), and \(24\) has two perfect-power multiples, \(144\) and \(216\), the first being the smallest and not dividing the second. No Lucas number is divisible by \(5\), and no positive Jacobsthal number by \(2\). A finite set is never reflective.
6. **In the category of sets of integers.** For a function \(f\), the image \(A\mapsto f(A)\) and the preimage \(B\mapsto f^{-1}(B)\) preserve inclusions, and \(f(A)\subseteq B\iff A\subseteq f^{-1}(B)\): the image is left adjoint to the preimage. For a fixed set \(C\), \(A\mapsto A\cap C\) is right adjoint to the inclusion of the subsets of \(C\): for \(X\subseteq C\), \(X\subseteq A\iff X\subseteq A\cap C\). With \(C\) the primes, \(A\cap C\) is the largest set of primes inside \(A\); the Fibonacci, Mersenne, Pell, … primes of the catalogue are its values.

## Proof

**(1a)** For each \(p\) the set \(\{e\in E_p:e\le v_p(n)\}\) contains \(0\) and is finite, so it has a maximum \(r_p\), and \(r_p=0\) when \(v_p(n)=0\). So \(R(n)=\prod_pp^{r_p}\) is a positive integer; it lies in \(S\) and divides \(n\). If \(s\in S\) divides \(n\), then \(v_p(s)\in E_p\) and \(v_p(s)\le v_p(n)\), so \(v_p(s)\le r_p\) for every \(p\): \(s\mid R(n)\).

**(1b)** For each \(p\) the set \(\{e\in E_p:e\ge v_p(n)\}\) is non-empty because \(E_p\) is infinite, so it has a minimum \(l_p\); when \(v_p(n)=0\) and \(0\in E_p\), \(l_p=0\), which happens for all but finitely many \(p\). So \(L(n)=\prod_pp^{l_p}\) is a positive integer; it lies in \(S\) and \(n\mid L(n)\). If \(s\in S\) is a multiple of \(n\), then \(v_p(s)\in E_p\) and \(v_p(s)\ge v_p(n)\), so \(v_p(s)\ge l_p\): \(L(n)\mid s\).

**(1c)** If \(E_p\) is finite with largest element \(e\), every multiple of \(p^{e+1}\) has \(v_p\ge e+1\notin E_p\). If \(0\notin E_p\), every element of \(S\) is divisible by \(p\), and \(1\) is not.

**(2)** (a) The divisors of \(n\) in \(S\) form a finite set containing \(1\), closed under lcm because the lcm of two divisors of \(n\) divides \(n\). The lcm of all of them, obtained by repeated lcms, belongs to the set and is divisible by each of its elements. (b) Let \(m\) be a multiple of \(n\) in \(S\). The multiples of \(n\) in \(S\) that divide \(m\) form a finite non-empty set, closed under gcd because the gcd of two multiples of \(n\) is a multiple of \(n\); let \(G\) be the gcd of all of them, which belongs to the set. For any multiple \(s\) of \(n\) in \(S\), \(\gcd(s,m)\) belongs to the set, so \(G\mid\gcd(s,m)\mid s\). A totally ordered set is closed under lcm and gcd, which are the larger and the smaller of two comparable elements.

**(3)** The recurrences \(F_{k+1}=F_k+F_{k-1}\) and \(P_{k+1}=2P_k+P_{k-1}\) act on pairs of residues modulo \(n\) by \((a,b)\mapsto(b,a+b)\) and \((a,b)\mapsto(b,a+2b)\), which are bijections, with inverses \((a,b)\mapsto(b-a,a)\) and \((a,b)\mapsto(b-2a,a)\). So the pairs \((U_k,U_{k+1})\bmod n\) run through a cycle, and the starting pair \((0,1)\) comes back: \(n\mid U_k\) for some \(k\ge1\). Let \(K=\{k\ge1:n\mid U_k\}\) and \(\alpha=\min K\). Both sequences have strong divisibility, \(\gcd(U_a,U_b)=U_{\gcd(a,b)}\) (proved in the statement on Fibonacci numbers; for the Pell numbers it is Lucas's theorem, quoted in the statement on Lucas sequences). If \(k\in K\), then \(n\mid\gcd(U_\alpha,U_k)=U_{\gcd(\alpha,k)}\), so \(\gcd(\alpha,k)\in K\), and as \(\gcd(\alpha,k)\le\alpha\) it equals \(\alpha\): \(\alpha\mid k\). Hence the positive terms divisible by \(n\) are the \(U_k\) with \(\alpha\mid k\), and \(U_\alpha\) divides each of them.

**(4)** Each line is an instance of (1), (2) or (3), or of the negative part of (1c).
- Squarefree: \(E_p=\{0,1\}\); \(4=2^2\) has no squarefree multiple. Odd: \(E_2=\{0\}\), all other \(E_p\) unrestricted. Even: \(E_2=\{1,2,\dots\}\), so \(1\) has no even divisor, and \(v_2(L(n))=\max(v_2(n),1)\).
- Powers of \(2\): \(E_2\) unrestricted and \(E_p=\{0\}\) for odd \(p\), so \(3\) has no multiple; similarly for the powers of \(3\) (no multiple of \(2\)) and the \(5\)-smooth numbers (\(E_p=\{0\}\) for \(p\ge7\), no multiple of \(7\)).
- Squares and cubes: \(E_p\) the multiples of \(2\), of \(3\). The centered octagonal numbers are the odd squares (statement on centered polygonal numbers): \(E_2=\{0\}\), \(E_p\) the even numbers for odd \(p\). Powerful numbers: \(E_p=\{0,2,3,4,\dots\}\).
- Sums of two squares: by the theorem of Fermat and Euler, quoted in the statement on sums of two squares, \(n\) is a sum of two squares if and only if \(v_p(n)\) is even for every prime \(p\equiv3\pmod4\); so \(E_p\) is the even numbers for those \(p\) and unrestricted otherwise.
- Factorials: \(k!\mid m!\) for \(k\le m\), \(1=1!\), and \(n\mid n!\), so (2) applies. Primorials: \(p_k\#\mid p_{k+1}\#\) and \(1\) is the empty primorial; a primorial is squarefree, so \(4\) divides none.
- Practical numbers: by the theorem of Stewart and Sierpiński, quoted in the statement on practical numbers, \(n=p_1^{e_1}\cdots p_r^{e_r}\) (\(p_1<\dots<p_r\)) is practical if and only if \(p_1=2\) and \(p_j\le1+\sigma(p_1^{e_1}\cdots p_{j-1}^{e_{j-1}})\) for \(2\le j\le r\); also \(1\) is practical. Let \(a,b\) be practical and \(c=\operatorname{lcm}(a,b)\). If \(c>1\) it is even, since a practical number greater than \(1\) is even. A prime \(q>2\) of \(c\) divides \(a\), say. The part of \(c\) made of its primes below \(q\) is divisible by the corresponding part of \(a\), and \(\sigma\) can only grow along divisibility, so the condition for \(q\) in \(c\) follows from the condition for \(q\) in \(a\). Hence \(c\) is practical and (2a) applies.

**(5)** \(\sigma(6)=12\), so \(6\) is perfect while its divisors \(1,2,3\) are deficient; \(2\) and \(3\) do not divide each other, and by the statement on closure under divisors and multiples every multiple of \(6\) is perfect or abundant. In general: if \(m_1\) is the smallest multiple of \(n\) in \(S\) and another multiple \(m_2\) of \(n\) in \(S\) is not divisible by \(m_1\), then \(S\) is not reflective, because a smallest multiple in the divisibility order would divide \(m_1\), hence equal it, and divide \(m_2\). The perfect powers dividing \(72=2^3\cdot3^2\) are \(1,4,8,9,36\); the divisors of \(72\) above \(8\) or \(36\) are \(24\) and \(72\), which are not perfect powers, so \(8\) and \(36\) are both maximal. The multiples of \(24\) below \(144\) are \(24,48,72,96,120\), none a perfect power, so \(144=12^2\) is the smallest perfect-power multiple of \(24\), and it does not divide \(216=6^3\). Modulo \(5\) the Lucas numbers run \(2,1,3,4,2,1,\dots\) (period \(4\)) and never reach \(0\). The Jacobsthal numbers satisfy \(J_k=J_{k-1}+2J_{k-2}\equiv J_{k-1}\pmod2\) with \(J_1=1\), so every \(J_k\) with \(k\ge1\) is odd. In a finite set, a number larger than every element has no multiple.

**(6)** \(f(A)\subseteq B\) says that \(f(a)\in B\) for every \(a\in A\), which says \(A\subseteq f^{-1}(B)\). Both maps clearly preserve inclusions. For \(X\subseteq C\), \(X\subseteq A\) if and only if \(X\subseteq A\cap C\). \(\square\)

## In Numtax

The Categories page shows, for each catalogued set, whether every number has a largest divisor and a smallest multiple in it, with the formula when this is proved and a counterexample otherwise; the counterexamples are found by a search and are checked exactly. The page also computes these adjoints for any number typed in.
