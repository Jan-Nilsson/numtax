# Numbers with distinct digits: exactly 8 877 691

## Definitions

A non-negative integer has distinct digits if no digit appears twice in its decimal expansion. The number \(0\) is counted.

## Theorem

For \(1\le k\le10\) there are exactly \(9\cdot9\cdot8\cdots(11-k)=9\cdot\dfrac{9!}{(10-k)!}\) such numbers with exactly \(k\) digits, there are none with more than \(10\) digits, and the total number of non-negative integers with distinct digits is \(8\,877\,691\).

## Proof

A number with more than \(10\) digits repeats a digit by the pigeonhole principle, since there are only ten digits. For \(1\le k\le10\) choose the digits from the left: the first digit is non-zero (\(9\) choices, for \(k=1\) the number \(0\) is counted separately), the second is any digit other than the first (\(9\) choices, including \(0\)), the third any of the remaining \(8\), and so on down to \(11-k\) choices for the \(k\)-th. This gives \(9\cdot9\cdot8\cdots(11-k)\) numbers of length \(k\). The counts for \(k=1,\dots,10\) are

\[
9,\ 81,\ 648,\ 4536,\ 27216,\ 136080,\ 544320,\ 1632960,\ 3265920,\ 3265920,
\]

whose sum is \(8\,877\,690\). Adding the number \(0\) gives \(8\,877\,691\). \(\square\)

## Remark

Counting the \(k\le7\) digit numbers the same way gives \(712\,891\) numbers below \(10^7\) with distinct digits, which agrees with a direct count. The set is finite, so it has density \(0\). It is the same kind of statement as the finiteness of the narcissistic numbers, but here the exact number of members is known and proved.
