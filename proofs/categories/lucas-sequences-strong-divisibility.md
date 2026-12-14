# Strong divisibility of Lucas sequences

## Definitions

For integers \(P\) and \(Q\), the **Lucas sequence** \(U(P,Q)\) is \(U_0=0\), \(U_1=1\), \(U_n=P\,U_{n-1}-Q\,U_{n-2}\). Examples in the Sets catalogue:

- \((P,Q)=(1,-1)\): the Fibonacci numbers;
- \((2,-1)\): the Pell numbers \(0,1,2,5,12,29,\dots\);
- \((1,-2)\): the Jacobsthal numbers \(0,1,1,3,5,11,\dots\);
- \((3,2)\): the Mersenne numbers \(U_n=2^n-1\).

## Theorem (Lucas, 1878)

If \(\gcd(P,Q)=1\), then for all \(m,n\ge1\)
\[
\gcd(U_m,U_n)=|U_{\gcd(m,n)}|.
\]
In particular \(m\mid n\) implies \(U_m\mid U_n\). In the language of the Categories page: when the terms are positive, \(n\mapsto U_n\) is a functor from the positive integers under divisibility to itself that preserves products (greatest common divisors).

## Status

Quoted from the literature: É. Lucas proved it in his memoir on simply periodic numerical functions (1878). The proofs for the Fibonacci and the Mersenne numbers are written in this library, and the general proof follows the same pattern, from the identity \(U_{m+n}=U_{m+1}U_n-Q\,U_mU_{n-1}\) and the coprimality of \(U_n\) with \(Q\) and with \(U_{n+1}\). Least common multiples are not preserved, as for the Fibonacci and Mersenne numbers: \(P_{\operatorname{lcm}(2,3)}=P_6=70\) while \(\operatorname{lcm}(P_2,P_3)=\operatorname{lcm}(2,5)=10\), and \(J_6=21\) while \(\operatorname{lcm}(J_2,J_3)=\operatorname{lcm}(1,3)=3\). For the Pell and Jacobsthal numbers the Numtax test suite checks the identity for all \(m,n\le200\) with exact arithmetic, which is a check of the computation, not a proof.
