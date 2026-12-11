# The only prime triple \(p, p+2, p+4\) is \(3, 5, 7\)

## Theorem

There is exactly one prime \(p\) such that \(p\), \(p+2\) and \(p+4\) are all prime, namely \(p=3\).

## Proof

Among the three integers \(p,\ p+2,\ p+4\) the residues modulo \(3\) are \(p,\ p+2,\ p+1\), which are pairwise distinct. So exactly one of the three is divisible by \(3\).

A prime divisible by \(3\) must equal \(3\). We check the three possibilities:

- If \(p=3\), the triple is \(3,5,7\), and all three are prime.
- If \(p+2=3\), then \(p=1\), which is not prime.
- If \(p+4=3\), then \(p=-1\), which is not prime.

Therefore \(p=3\) is the only solution. \(\square\)

## Consequences in Numtax

The prime triplets of Numtax use the two shapes \((p,p+2,p+6)\) and \((p,p+4,p+6)\) because the shape \((p,p+2,p+4)\) happens exactly once. The triplet \((3,5,7)\) is therefore added to the set by hand.
