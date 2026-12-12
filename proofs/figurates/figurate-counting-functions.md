# Counting the figurate numbers up to \(x\)

## Statement

**Lemma.** Let \(c>0\) and let \(d\ge1\) be an integer. If \((a_k)_{k\ge1}\) is a strictly increasing sequence of positive numbers with \(a_k=ck^d+O(k^{d-1})\), then the number \(N(x)\) of terms \(a_k\le x\) satisfies
\[
N(x)\sim\Bigl(\frac{x}{c}\Bigr)^{1/d}\qquad(x\to\infty).
\]

**Theorem.** For each of the following sets, listed with its sequence \(a_k\) (\(k\ge1\)), the leading coefficient \(c\) and the exponent \(d\), the number \(N(x)\) of members up to \(x\) is asymptotic to the stated expression.

- Triangular numbers \(k(k+1)/2\): \(c=1/2\), \(d=2\), \(N(x)\sim\sqrt{2x}\).
- Square numbers \(k^2\): \(c=1\), \(d=2\), \(N(x)\sim\sqrt x\).
- Pentagonal numbers \(k(3k-1)/2\): \(c=3/2\), \(d=2\), \(N(x)\sim\sqrt{2x/3}\).
- Hexagonal numbers \(k(2k-1)\): \(c=2\), \(d=2\), \(N(x)\sim\sqrt{x/2}\).
- Heptagonal numbers \(k(5k-3)/2\): \(c=5/2\), \(d=2\), \(N(x)\sim\sqrt{2x/5}\).
- Octagonal numbers \(k(3k-2)\): \(c=3\), \(d=2\), \(N(x)\sim\sqrt{x/3}\).
- Pronic numbers \(k(k+1)\): \(c=1\), \(d=2\), \(N(x)\sim\sqrt x\).
- Centered triangular numbers \(3k(k-1)/2+1\): \(c=3/2\), \(d=2\), \(N(x)\sim\sqrt{2x/3}\).
- Centered square numbers \(2k(k-1)+1\): \(c=2\), \(d=2\), \(N(x)\sim\sqrt{x/2}\).
- Centered pentagonal numbers \(5k(k-1)/2+1\): \(c=5/2\), \(d=2\), \(N(x)\sim\sqrt{2x/5}\).
- Centered hexagonal numbers \(3k(k-1)+1\): \(c=3\), \(d=2\), \(N(x)\sim\sqrt{x/3}\).
- Centered octagonal numbers \(4k(k-1)+1=(2k-1)^2\): \(c=4\), \(d=2\), \(N(x)\sim\sqrt x/2\).
- Centered nonagonal numbers \(9k(k-1)/2+1\): \(c=9/2\), \(d=2\), \(N(x)\sim\sqrt{2x/9}\).
- Star numbers \(6k(k-1)+1\): \(c=6\), \(d=2\), \(N(x)\sim\sqrt{x/6}\).
- Cube numbers \(k^3\): \(c=1\), \(d=3\), \(N(x)\sim\sqrt[3]{x}\).
- Tetrahedral numbers \(k(k+1)(k+2)/6\): \(c=1/6\), \(d=3\), \(N(x)\sim\sqrt[3]{6x}\).
- Square pyramidal numbers \(k(k+1)(2k+1)/6\): \(c=1/3\), \(d=3\), \(N(x)\sim\sqrt[3]{3x}\).
- Octahedral numbers \(k(2k^2+1)/3\): \(c=2/3\), \(d=3\), \(N(x)\sim\sqrt[3]{3x/2}\).
- Dodecahedral numbers \(k(3k-1)(3k-2)/2\): \(c=9/2\), \(d=3\), \(N(x)\sim\sqrt[3]{2x/9}\).
- Icosahedral numbers \(k(5k^2-5k+2)/2\): \(c=5/2\), \(d=3\), \(N(x)\sim\sqrt[3]{2x/5}\).
- Centered cube numbers \((k-1)^3+k^3\): \(c=2\), \(d=3\), \(N(x)\sim\sqrt[3]{x/2}\).
- Pentatope numbers \(k(k+1)(k+2)(k+3)/24\): \(c=1/24\), \(d=4\), \(N(x)\sim\sqrt[4]{24x}\).

## Proof

**Proof of the lemma.** Since \(a_k\sim ck^d\to\infty\), for large \(x\) there is a largest index \(n=n(x)\) with \(a_n\le x\), and \(n(x)\to\infty\). The sequence is strictly increasing, so the terms up to \(x\) are \(a_1,\dots,a_n\) and \(N(x)=n\). By the choice of \(n\),
\[
a_n\le x<a_{n+1}.
\]
Write \(a_k=ck^d(1+\varepsilon_k)\) with \(\varepsilon_k\to0\). Dividing by \(cn^d\) and using \((1+1/n)^d\to1\) gives \(x/(cn^d)\to1\). Taking \(d\)-th roots, \(n=(x/c)^{1/d}(1+o(1))\).

**Proof of the theorem.** Each sequence is a polynomial in \(k\) with leading term \(ck^d\) as listed, so \(a_k=ck^d+O(k^{d-1})\), and its successive differences are positive for \(k\ge1\), so it is strictly increasing. The formulas in the list are the usual ones: for the \(s\)-gonal numbers \(\bigl((s-2)k^2-(s-4)k\bigr)/2\) (with \(s=3,\dots,8\)), the centered \(s\)-gonal numbers \(sk(k-1)/2+1\) (with \(s=3,4,5,6,8,9,12\); the case \(s=12\) is the star numbers), and the polyhedral numbers as given. The lemma then yields \(N(x)\sim(x/c)^{1/d}\); for example \(c=3/2\) and \(d=2\) give \(\sqrt{2x/3}\), and \(c=1/24\) and \(d=4\) give \(\sqrt[4]{24x}\). \(\square\)

## Remark

Only the leading order is claimed. The Sets page shows these estimates as \(\sim\) formulas, not as exact counts: for instance the number of triangular numbers up to \(x\) is exactly \(\lfloor(\sqrt{8x+1}-1)/2\rfloor\), which is \(\sqrt{2x}+O(1)\).
