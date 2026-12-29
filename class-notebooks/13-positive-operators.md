# Which real 2 × 2 matrices are positive?

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/13-positive-operators.nb) · [Wolfram Language source](13-positive-operators.wl) · [Book chapter 13](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-13) · [All eight notebooks](README.md)

The December notebook asks for all positive operators on the real plane. Follow its route from the transpose to a quadratic form, compare with the eigenvalues and construct a pair S and T with S² = T.

## Starting experiment

Test the symmetric matrix with rows (1,2) and (2,1) on the two coordinate vectors and on (1,−1). Does a positive diagonal guarantee positivity?

### Compute the two factors

~~~wolfram
Module[{a = {{0, -1}, {3, 0}}, h, u},
  h = MatrixPower[Transpose[a] . a, 1/2];
  u = a . Inverse[h];
  {h, u, Transpose[u] . u, u . h == a}
]
~~~

The positive factor has diagonal (3,1). The columns of U are (0,1) and (−1,0), so UᵀU is the identity. The last equality checks reconstruction.

### A singular matrix still has a polar form

~~~wolfram
Module[{h, u, w},
  h = DiagonalMatrix[{3, 0}];
  u = {{0, -1}, {1, 0}};
  w = {{0, 1}, {1, 0}};
  {u . h, w . h, u . h == w . h}
]
~~~

Both products have first column (0,3) and second column zero. The two orthogonal factors agree on the surviving line.

## Class investigation

Suppose a matrix passes the test on both coordinate axes. Could it still fail along a diagonal? In the December notebook a positive operator is self-adjoint and satisfies ⟨Tv,v⟩ ≥ 0 for every vector v. The word positive here allows zero.

**T = ((a,b),(b,d))     ·     q(x,y) = ax² + 2bxy + dy²**

Use the standard inner product on ℝ². The pairs above are the rows of T. The class calculation starts with four entries and imposes T = Tᵀ. This leaves three real parameters. The next step is to eliminate x and y from the inequality q(x,y) ≥ 0.

1. Begin with rows (a,b) and (c,d). Solve the symmetry condition and expand (Tv) · v. What can you infer by testing the axes? What does an answer from Reduce that still contains x or y tell you?

2. When a > 0, complete the square in x. Treat a = 0 separately. Find necessary and sufficient conditions on a, b and d. Compare your answer with the smaller eigenvalue.

3. The notebook ends by asking for S and T with S² = T. Use the book’s example with rows (5,4) and (4,5). Construct the positive square root. Can another square root give the same square? What changes at a zero eigenvalue?

**In your notebook**  Give the classification, including the case a = 0. Record a matrix that fails away from the axes and exhibit S² = T for a positive example.

<details><summary>Show a hint</summary>

Write q as a(x + by/a)² plus a multiple of y² when a > 0. If a = 0, set y = 1 and vary x. For the square root, use (1,1) and (1,−1) as eigenvectors.

</details>

## Calculations and checks

### Impose symmetry and expand the form

~~~wolfram
Module[{a,b,c,d,x,y,m,v,rule,t},
  m = {{a,b},{c,d}};
  v = {x,y};
  rule = First[Solve[Part[m - Transpose[m],1,2] == 0,c]];
  t = m /. rule;
  {rule, t, Expand[(t . v) . v], Eigenvalues[t]}
]
~~~

Solving for just c leaves a, b and d free. The off-diagonal entries contribute two copies of bxy.

### Require the inequality in every direction

~~~wolfram
Module[{a,b,d,x,y,q,test},
  q = a*x^2 + 2*b*x*y + d*y^2;
  test = ForAll[{x,y},GreaterEqual[q,0]];
  Reduce[test,{a,b,d},Reals]
]
~~~

Reduce can split the result into cases. Compare them with a ≥ 0, d ≥ 0 and ad ≥ b². Try the same calculation with GreaterEqual[q,0] in place of test and identify the variables that remain.

### Build a square root and check the sign

~~~wolfram
Module[{t = {{5,4},{4,5}}, s},
  s = FullSimplify[MatrixPower[t,1/2]];
  {s, s . s == t, (-s) . (-s) == t,
   Eigenvalues[s], Eigenvalues[-s]}
]
~~~

Both squares equal T. Inspect the signs of the eigenvalues to select the positive root. Repeat with rows (1,1) and (1,1) to include a zero eigenvalue.

<details><summary>Read the mathematical argument</summary>

Symmetry gives c = b. Testing e₁ and e₂ forces a ≥ 0 and d ≥ 0. The matrix with rows (1,2) and (2,1) passes both tests but gives q(1,−1) = −2. A condition for one fixed vector cannot settle positivity. ForAll asks for the inequality at every real pair.

For a > 0, q = a(x + by/a)² + (ad − b²)y²/a. Taking x = −by/a isolates the second term. If a = 0, the expression q(x,1) = 2bx + d can stay nonnegative for all x only if b = 0 and d ≥ 0. Together the cases give a ≥ 0, d ≥ 0 and ad ≥ b². Equality in the determinant condition allows a nonzero kernel.

The eigenvalues are (a + d ± √((a − d)² + 4b²))/2. The minimum of q on the unit circle is the smaller eigenvalue, since in an orthonormal eigenbasis q is a weighted average of the two eigenvalues. A nonnegative sum and product are equivalent to both eigenvalues being nonnegative here.

For the example the eigenvalues are 9 and 1. Taking square roots on the two orthogonal lines gives S with rows (2,1) and (1,2). Direct multiplication gives S² = T. The matrix −S also squares to T. Only S is positive. A zero eigenvalue stays zero under the positive square root, so no inverse is needed.

To compute S directly for a nonzero positive 2 × 2 matrix, set h = √det T. Then S = (T + hI)/√(a + d + 2h). The identity T² − (a + d)T + (det T)I = 0 verifies the square. The numerator is positive and the denominator is strictly positive. For T = 0 take S = 0.

For any positive T, a positive square root commutes with T and preserves each eigenspace. Its eigenvalues there must be the nonnegative square root of that eigenspace’s eigenvalue. Self-adjointness then forces that scalar on the entire eigenspace. This proves uniqueness, including at zero.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
