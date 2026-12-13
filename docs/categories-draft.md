# Teoría de categorías en Numtax: borrador de definiciones

> Estado (diciembre de 2026): implementado. La página es `categories.html`; los datos los genera y vigila `scripts/check-categories.mjs` (con `scripts/lib/categories.mjs`), y las demostraciones están en la familia «Categories» de Proofs. Este documento queda como registro del plan.

Borrador para revisar **antes de tocar la web**. Nada de esto está implementado.
Los números salen de los datos reales del repositorio (131 conjuntos, 81 relaciones,
8 particiones), calculados con las mismas funciones que usa `check-sets`.

## 0. Qué significa «rigor» aquí

Cada enunciado de la página tendría exactamente uno de estos estados, y la web
mostraría cuál:

| Estado | Significa |
|---|---|
| **Teorema** | Demostrado en el texto (un id de la biblioteca Proofs) o inmediato por definición, con la justificación escrita. |
| **Citado** | Teorema conocido, con referencia exacta (mismo criterio que `proved-external`). |
| **Refutado** | Hay un testigo concreto (un entero) que lo contradice. Se comprueba evaluando los predicados exactos. |
| **Abierto** | Se sabe que nadie lo ha resuelto (por ejemplo, la existencia de números perfectos impares). |
| **Sin establecer** | Ni demostrado ni refutado aquí. La web **no** dice «no hay flecha»: dice «no establecido». |

Reglas fijas:

1. Una comprobación en un rango **nunca** sube un enunciado a «Teorema». Solo puede refutarlo.
2. Lo que se calcula (cierres transitivos, conteos) se vuelve a calcular en CI; la web lee datos
   generados, no datos escritos a mano.
3. Base de confianza, dicha en voz alta: los predicados implementan la definición, y Node/BigInt
   calcula bien. Lo primero se contrasta con OEIS y SymPy (ya se hace para los sets y la ficha
   del número); no hay forma de demostrarlo desde dentro.

Por qué la regla 1 no es decorativa: `fermat-pseudoprimes-base-2 ⊆ squarefree-numbers`
es **cierta en todo el rango 0…100 000 y falsa**. El primer contraejemplo es
1093² = 1 194 649 (1093 es primo de Wieferich, y entonces 1093² es pseudoprimo en base 2).
El predicado de Numtax lo confirma. Una web que dedujera inclusiones «mirando muchos casos»
afirmaría algo falso.

## 1. Universo y objetos

- Universo: U = ℕ₀ = {0, 1, 2, …}.
- Objeto: un conjunto registrado A ⊆ U, **determinado por su definición matemática** (campo
  `definition`), no por su predicado. Hoy: 131 objetos.
- Hay que fijar qué pasa con 0 y 1, porque ya hay 6 inclusiones con excepciones en `relations.js`
  (todas «salvo el 1», salvo `safe-primes ⊆ numbers-3-mod-4`, «salvo el 5»). De los 131 conjuntos,
  13 contienen el 0 y 77 contienen el 1.

## 2. La categoría 𝐒 (inclusiones)

**Definición.** Objetos: los conjuntos registrados. Hom(A, B) = {⋆} si A ⊆ B y ∅ si no.
Identidad: A ⊆ A. Composición: A ⊆ B y B ⊆ C dan A ⊆ C.

**Axiomas.** Cada Hom tiene como mucho un elemento, así que asociatividad y unidad son
igualdades dentro de un conjunto con un elemento. 𝐒 es la subcategoría plena del poset
(𝒫(U), ⊆). Dos objetos son isomorfos si y solo si son el mismo conjunto.

**𝐒 es un preorden, no necesariamente un poset.** `perfect-numbers` y `even-perfect-numbers`
coinciden **si y solo si no existe ningún número perfecto impar**, que es un problema abierto.
Hoy no podemos asegurar que los 131 objetos sean distintos, así que la definición correcta es
«categoría fina», no «poset». (En cambio `fermat-primes ≠ fermat-numbers` sí está resuelto:
F₅ = 4 294 967 297 = 641 · 6 700 417; su testigo está dentro de 2⁵³.)

**𝐒⁺, lo que sabemos.** Mismos objetos; hay flecha A → B si existe una cadena de inclusiones
*establecidas* de A a B. Es una subcategoría **ancha pero no plena** de 𝐒 (la identidad es la
cadena vacía y la composición es concatenar). La página dibuja 𝐒⁺.

**Estado actual, medido** (testigos buscados en 0…100 000, 17 030 pares ordenados):

| Estado | Pares |
|---|---|
| Incluido (flecha en 𝐒⁺) | 164, de 86 flechas directas, con 83 aristas en el diagrama de Hasse |
| Refutado con testigo | 16 514 |
| Sin establecer | 352 |
| Contradicciones (incluido y refutado a la vez) | 0 |

De los 352 sin establecer, 128 son `odd-perfect-numbers ⊆ B`: dependen de si ese conjunto es vacío,
o sea, de un problema abierto. De los 224 restantes, 64 tienen A con 30 o más elementos en el
rango, y casi todos parecen inclusiones ciertas y elementales que faltan (todo primo es deficiente;
abundante ⇒ compuesto; gemelos, primos y semiprimos «salvo el 2» ⇒ impares; …). 160 tienen A
muy escaso y piden más trabajo (testigos hasta 2⁵³ siguiendo los generadores exactos).

Consecuencia: **el grafo actual es demasiado escaso para ser un mapa** (53 componentes, una de
71 conjuntos y 51 aislados, altura máxima 4). Antes de dibujar nada hay que completar 𝐒⁺.

## 3. Productos y coproductos

**Productos.** En 𝐒, un producto de A y B es un objeto P con P ⊆ A, P ⊆ B y tal que todo C
contenido en ambos está en P. Es decir, **P = A ∩ B**, y existe si y solo si A ∩ B es un objeto.

- Los 18 conjuntos derivados son productos *por definición*: `mersenne-primes = prime-numbers ∩ mersenne-numbers`.
  17 son intersecciones de dos objetos. `landau-primes` usa el conjunto desplazado «cuadrados + 1»,
  que no es objeto: da una flecha a `prime-numbers`, pero no es un producto de dos objetos y no
  se debe presentar como tal.

**Coproductos.** A + B existe si y solo si A ∪ B es un objeto (por ejemplo
`odd-numbers = numbers-1-mod-4 ∪ numbers-3-mod-4`). En 𝐒 el coproducto olvida la disyunción;
la disyunción es la estructura extra de una **partición**.

**Proposición (partición = coproducto en Set).** Si A₁, …, A_k ⊆ W son disjuntos dos a dos y su
unión es W, las inclusiones A_i → W presentan a W como el coproducto de los A_i en la categoría
Set. *Demostración.* Dadas f_i : A_i → X, se define f(x) = f_i(x) para x ∈ A_i; está bien definida
por la disyunción y es total por la cobertura; es la única que cumple f ∘ incl_i = f_i porque los
A_i cubren W. ∎ Las 8 particiones de `relations.js` (incluidas las que llevan elementos sueltos, como
{2} y {1}) son instancias.

**Corolario gratis.** Si W = ⊔ P_i y A ⊆ W, entonces A = ⊔ (A ∩ P_i). Así, con la partición por
paridad, `perfect-numbers = even-perfect-numbers ⊔ odd-perfect-numbers`, que es justo cómo están
definidos esos dos conjuntos.

## 4. Las flechas `map` casi no tienen contenido categórico

Cada `map` es una biyección explícita A∖S → B∖M. En Set, **cualquier** par de conjuntos infinitos
numerables es isomorfo (ya lo demuestra `infinite-subsets-countable`), así que decir «hay un
isomorfismo» no informa. Lo valioso es la **fórmula**: 2x + 1, x(x+1)/2, etc. Propuesta: mostrarlas
como «correspondencias» con su fórmula y su prueba, sin llamarlas una categoría interesante. Hacer
lo contrario sería inflar la teoría.

## 5. Donde sí hay categoría con contenido: la divisibilidad

**D** = (ℕ₊, |) como categoría fina. Objeto inicial: 1. Productos: mcd. Coproductos: mcm. No hay
objeto terminal (lo sería 0 si se añade).

| Funtor D → D | Es funtor | Conserva productos (mcd) | Conserva coproductos (mcm) |
|---|---|---|---|
| M(n) = 2ⁿ − 1 | m ∣ n ⇒ M(m) ∣ M(n) | **sí**: mcd(2ᵐ−1, 2ⁿ−1) = 2^mcd(m,n) − 1 | no: M(mcm(2,3)) = 63 y mcm(M(2), M(3)) = 21 |
| F (Fibonacci) | m ∣ n ⇒ F_m ∣ F_n | **sí**: mcd(F_m, F_n) = F_mcd(m,n) (Lucas) | no: F₁₂ = 144 y mcm(F₃, F₄) = 6 |
| φ (Euler) | m ∣ n ⇒ φ(m) ∣ φ(n) | **no**: φ(mcd(4,6)) = 1 pero mcd(φ(4), φ(6)) = 2 | — |

Todos conservan el objeto inicial (M(1) = F(1) = φ(1) = 1). Las pruebas son cortas:

- *M funtor.* xᵐ − 1 divide a xⁿ − 1 si m ∣ n (serie geométrica). *Productos:* si m > n,
  2ᵐ − 1 = 2^(m−n)(2ⁿ − 1) + (2^(m−n) − 1), así que el mcd se comporta como el algoritmo de
  Euclides sobre los exponentes.
- *F:* identidad F_(m+n) = F_(m+1)·F_n + F_m·F_(n−1) y mcd(F_n, F_(n+1)) = 1.
- *φ funtor:* φ(n)/φ(m) es un producto de enteros (potencias de primos de m y factores p^(b−1)(p−1)
  de los primos nuevos).

**Generalización citada** (Lucas 1878; véase también Carmichael 1913; las referencias exactas hay que confirmarlas antes de pasarlas a Proofs): toda sucesión de Lucas U_n(P, Q) con
mcd(P, Q) = 1 cumple mcd(U_m, U_n) = |U_mcd(m,n)|. Eso cubre Fibonacci (1, −1), Pell (2, −1),
Mersenne (3, 2) y Jacobsthal (1, −2) de un golpe, y explica teoremas que ya tenemos en
Proofs («si M(n) es primo, n es primo»: es la contrapositiva de que M es un funtor).

Esto es lo más interesante de las tres secciones, y es **100 % comprobable**: las identidades se
verificarían con BigInt para todo m, n ≤ 600 en CI, además de la demostración. Ya lo he comprobado
una vez fuera del repositorio: M, Fibonacci, Pell y Jacobsthal son funtores que conservan el mcd para
todo m, n ≤ 600 y no conservan el mcm; φ es funtor, cumple φ(mcd) ∣ mcd(φ, φ) y falla el mcd en
(m, n) = (3, 4).

## 6. Lo que propongo **no** hacer

- «La categoría de todos los conjuntos y funciones» con estos objetos: trivial (todo infinito
  numerable es isomorfo a todo otro).
- Una categoría de «números» o de «propiedades» sin una definición de morfismo con teorema detrás.
- Un diagrama bonito con más flechas de las demostradas.

## 7. Plan por fases

1. **Completar 𝐒⁺.** Auditar las 32 inclusiones con `proof: null` (distinguir «elemental, con
   una línea de justificación» de «solo comprobada en el rango»); añadir las ~64 inclusiones que
   faltan, cada una con su justificación; buscar testigos hasta 2⁵³ con los generadores exactos
   para los conjuntos escasos. Esto mejora la página Sets por sí solo.
2. **`scripts/check-categories.mjs`** (entra en `npm test`): recalcula el cierre, comprueba cero
   contradicciones, exige justificación a cada flecha, comprueba que las particiones son
   coproductos y que los derivados son productos, y escribe `js/categories/data.json`.
3. **La página lee ese JSON**: diagrama de Hasse (filtrable), ficha por conjunto con sus flechas
   y el estado de cada par, productos/coproductos.
4. **Sección de funtores** (§5) con sus demostraciones en Proofs (familia nueva `categories`).

## 8. Decisiones que necesito de ti

1. **Universo ℕ₀** (con 0) y objetos definidos por su definición matemática. ¿De acuerdo?
2. **Alcance:** ¿solo las fases 1–3 (inclusiones, productos, coproductos), o también la fase 4
   (funtores de divisibilidad)? Mi recomendación: las cuatro, empezando por la 1.
3. **Las 6 inclusiones con excepción** (`safe-primes ⊆ 3 mod 4 salvo el 5`, etc.): ¿se muestran
   como nota al pie («salvo el 5») y no como flecha? Mi recomendación: sí.
4. **Revisión independiente:** el borrador y las pruebas deberían leerlos tú, u otro agente
   distinto del que las escribió, antes de publicarse. Yo puedo preparar un listado corto
   de «qué comprobar» por cada teorema.
