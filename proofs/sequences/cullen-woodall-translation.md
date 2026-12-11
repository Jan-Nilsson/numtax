# Cullen and Woodall numbers differ by \(2\)

## Definitions

The Woodall numbers are \(W_n=n\cdot2^n-1\) for \(n\ge1\): \(1,7,23,63,159,\dots\) The Cullen numbers are \(C_n=n\cdot2^n+1\) for \(n\ge0\): \(1,3,9,25,65,161,\dots\)

## Statement

The map \(x\mapsto x+2\) is a bijection from the Woodall numbers onto the Cullen numbers with \(n\ge1\), so it maps the Woodall numbers into the Cullen numbers. The only Cullen number not in its image is \(C_0=1\). Both sets are infinite and have natural density \(0\).

## Proof

\(C_n=n2^n+1=(n2^n-1)+2=W_n+2\) for every \(n\ge1\). The function \(n\mapsto n2^n\) is strictly increasing for \(n\ge1\), so \(W_n\) and \(C_n\) are strictly increasing in \(n\), in particular injective, and both sets are infinite. The Cullen number \(C_0=1\) is smaller than \(3=W_1+2\), the smallest value of the image, so it is not in it. Finally \(C_n\ge2^n\) for all \(n\) and \(W_n\ge2^{n+1}-1\ge2^n\) for \(n\ge2\), so density \(0\) follows from the exponential lower bound (Lemma 1 of the document on exponential growth). \(\square\)

## Remark

The translation does not preserve primality: \(W_2=7\) is prime but \(C_2=9\) is not, and \(W_1=1\) is not prime but \(C_1=3\) is. It is a statement about the sets only.
