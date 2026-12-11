# Counting fibbinary numbers

## Definitions

A non-negative integer is fibbinary if its binary expansion has no two adjacent \(1\)s. The fibbinary numbers are \(0,1,2,4,5,8,9,10,16,\dots\); their binary digits spell the Zeckendorf representation. Let \(F_1=F_2=1\) and \(F_{n+1}=F_n+F_{n-1}\) be the Fibonacci numbers.

## Theorem

(1) Exactly \(F_{k+2}\) of the integers \(0,1,\dots,2^k-1\) are fibbinary.

(2) The fibbinary numbers have natural density \(0\): the number of them up to \(x\) is at most \(\varphi^2\,x^{\log_2\varphi}\), where \(\varphi=(1+\sqrt5)/2\) and \(\log_2\varphi\approx0.694\).

(3) Every power of \(2\) is fibbinary.

## Proof

(1) The integers below \(2^k\) correspond to the binary words of length \(k\) (with leading zeros allowed), and they are fibbinary exactly when the word has no two adjacent \(1\)s. Let \(a_k\) be the number of such words. A word ends with \(0\) or with \(1\). If it ends with \(0\), what remains is any good word of length \(k-1\). If it ends with \(1\), the previous digit is \(0\) and what remains is any good word of length \(k-2\). So \(a_k=a_{k-1}+a_{k-2}\), with \(a_1=2\) (the words \(0\) and \(1\)) and \(a_2=3\) (the words \(00,01,10\)). These are \(F_3\) and \(F_4\), hence \(a_k=F_{k+2}\).

(2) By induction \(F_n\le\varphi^{n-1}\): this holds for \(n=1,2\), and \(F_{n+1}=F_n+F_{n-1}\le\varphi^{n-1}+\varphi^{n-2}=\varphi^{n-2}(\varphi+1)=\varphi^{n}\), since \(\varphi^2=\varphi+1\). If \(2^{k-1}\le x<2^k\) then the number of fibbinary numbers up to \(x\) is at most \(F_{k+2}\le\varphi^{k+1}=\varphi^2\cdot\varphi^{k-1}=\varphi^2\cdot(2^{k-1})^{\log_2\varphi}\le\varphi^2\,x^{\log_2\varphi}\). Since \(\log_2\varphi<1\), the proportion tends to \(0\).

(3) \(2^k\) is a single \(1\) followed by zeros. \(\square\)
