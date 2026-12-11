# There are infinitely many Achilles numbers

## Definition

A positive integer \(n\) is **powerful** if \(p\mid n\) implies \(p^2\mid n\), and a **perfect power** if \(n=a^k\) with \(a\ge2\), \(k\ge2\) (the number \(1\) is counted as a perfect power by convention). An **Achilles number** is a powerful number that is not a perfect power. Equivalently, if \(n=\prod p_i^{e_i}\), all \(e_i\ge2\) and \(\gcd(e_1,\ldots,e_r)=1\). So the set of Achilles numbers equals the difference \(\text{powerful}\setminus\text{perfect powers}\). The smallest is \(72=2^3\cdot3^2\).

## Theorem

There are infinitely many Achilles numbers, but their density is \(0\).

## Proof

Let \(a\ge 3\) be odd and \(n=2^a\cdot3^2\).

- It is powerful: the exponents \(a\ge3\) and \(2\) are both at least \(2\).
- It is not a perfect power: if \(n=m^k\) with \(k\ge2\), then \(k\) divides every exponent, so \(k\mid\gcd(a,2)=1\) (because \(a\) is odd), which contradicts \(k\ge2\).

The numbers \(2^a\cdot 9\) are distinct for distinct \(a\), so there are infinitely many Achilles numbers. They are powerful, and the powerful numbers number at most \(3\sqrt x\) up to \(x\), so the density of the Achilles numbers is \(0\). \(\square\)

## Remark

Numtax verifies by brute force that the set defined as the difference of the powerful numbers and the perfect powers equals the Achilles numbers on a large range. The first terms are \(72,108,200,288,392,432,500,648\). Consecutive Achilles numbers exist: \(5425069447\) and \(5425069448\) are both Achilles numbers. Erdős conjectured that no three consecutive integers are all powerful.
