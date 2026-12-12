# Regenerates scripts/lib/profile-reference.json, the reference values that
# scripts/check-profile.mjs compares js/profile.js against.
#
# The values come from SymPy, an independent implementation, not from Numtax:
#   pip install sympy
#   python3 scripts/lib/make-profile-reference.py > scripts/lib/profile-reference.json
import json
import random
import sympy
from sympy import divisor_sigma, divisors, factorint, nextprime, prevprime, totient

LIMIT = 2**53 - 1
rng = random.Random(20261212)

numbers = {LIMIT, LIMIT - 1, 2**52, 2**53 - 111, 2**53 - 129, 10**15, 10**15 + 37}
numbers |= {2**k for k in range(0, 53)}
numbers |= {3**k for k in range(0, 34)}
numbers |= {sympy.factorial(k) for k in range(1, 19)}
numbers |= {sympy.fibonacci(k) for k in range(1, 79)}
numbers |= {sympy.primorial(k) for k in range(1, 14)}
numbers |= {2**p - 1 for p in (2, 3, 5, 7, 13, 17, 19, 31)}
numbers |= {2**k + 1 for k in range(1, 53)}

# Magnitudes from 1 to 2^53, and semiprimes made of two large primes
# (the hardest case for factorization).
for digits in range(1, 17):
    for _ in range(4):
        numbers.add(rng.randrange(10 ** (digits - 1), min(10**digits, LIMIT)))
for _ in range(12):
    p = sympy.randprime(2**20, 2**26)
    q = sympy.randprime(2**20, 2**26)
    numbers.add(p * q)
for _ in range(6):
    p = sympy.randprime(2**25, 2**27)
    numbers.add(p * sympy.randprime(2**25, 2**26))

numbers = sorted(int(n) for n in numbers if 1 <= n <= LIMIT)

rows = []
for n in numbers:
    row = {
        "n": str(n),
        "factors": [[str(p), e] for p, e in sorted(factorint(n).items())],
        "tau": str(divisor_sigma(n, 0)),
        "sigma": str(divisor_sigma(n, 1)),
        "phi": str(totient(n)),
        "previousPrime": str(prevprime(n)) if n > 2 else None,
        "nextPrime": str(nextprime(n)),
    }
    if int(row["tau"]) <= 64:
        row["divisors"] = [str(d) for d in divisors(n)]
    rows.append(row)

# One number per line, so that a change shows up as a small diff.
print('{"generatedWith": ' + json.dumps(f"sympy {sympy.__version__}") + ', "numbers": [')
print(",\n".join(json.dumps(row) for row in rows))
print("]}")
