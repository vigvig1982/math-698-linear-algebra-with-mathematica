# Classify the complex normal matrices of order two

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/12-spectral-theorem.nb) · [Wolfram Language source](12-spectral-theorem.wl) · [Book chapter 12](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-12) · [All eight notebooks](README.md)

Solve the real self-adjoint and normal equations, return to the complex case and reconstruct a particular normal matrix from an orthonormal eigenbasis.

## Starting experiment

For a real 2 × 2 matrix with rows (a,b), (c,d), compare the conditions Aᵀ = A and AAᵀ = AᵀA. Explain why a quarter-turn is normal over the reals but has no real eigenvector.

### Ask for the commutator

~~~wolfram
Module[{a, b, c, d, m, j},
  m = {{a, b}, {c, d}};
  j = Transpose[m];
  {Factor[m . j - j . m],
   Reduce[b^2 == c^2 && (a - d)*(c - b) == 0,
    {a, b, c, d}, Reals]}
]
~~~

The solution is the union of c = b and the family c = −b with a = d. Reduce may express the same union in disjoint cases.

### An orthonormal eigenbasis

~~~wolfram
Module[{a = {{2, 1}, {1, 2}}, q},
  q = {{1, 1}, {1, -1}}/Sqrt[2];
  Simplify[{Transpose[q] . q, Transpose[q] . a . q}]
]
~~~

The columns are orthonormal. The transformed matrix is diag(3,1). Each diagonal entry is the scale factor on the corresponding line.

## Class investigation

The class notebook first solves a real classification problem, then replaces the transpose by the conjugate transpose. The second step changes the geometry. Write A with rows (a,b) and (c,d), with all four entries complex. Classify the solutions before computing any eigenvectors.

**Self-adjoint    A∗ = A          Normal    AA∗ = A∗A∗*

With r = √233, the recorded matrix has rows (−148i, −8 − 13i) and (r, 3 − i(148 + 3(r + 8)/13)). The lower-right entry is written in a simplified form.

1. Solve the self-adjoint condition first. Multiply out the two products in the normality condition. How many independent equations remain? Recover the two real families when all entries are real.

2. Use the exact matrix from the notebook below. Confirm normality and show it is not self-adjoint. Why would a test using the ordinary transpose give the wrong answer?

3. For each eigenvalue, solve a homogeneous system, normalize its eigenvector and put the vectors in the columns of Q. Check both Q∗Q and Q∗AQ. Explain what you would do differently for a repeated eigenvalue.

**In your notebook**  Write the classification with both cases for δ. Give an exact normality check, then report the errors in orthogonality and reconstruction for the computed basis.

<details><summary>Show a hint</summary>

Put δ = a − d. Compare the upper-left and upper-right entries of AA∗ and A∗A. The difference of the products is self-adjoint and has trace zero.

</details>

## Calculations and checks

### Classify the real case and inspect the complex commutator

~~~wolfram
Module[{a,b,c,d,t,j,realCase},
  t = {{a,b},{c,d}};
  j = Transpose[t];
  realCase = Reduce[Thread[Flatten[t . j - j . t] == ConstantArray[0,4]],
    {a,b,c,d}, Reals];
  j = ConjugateTranspose[t];
  {realCase, t - j, Expand[t . j - j . t]}
]
~~~

The real equations give the symmetric and rotation-scaling families. For the complex test, keep the conjugates on all four entries.

### Reconstruct the matrix selected in class

~~~wolfram
Module[{r = Sqrt[233], a, j, t, lam, vec, q, diag, k},
  a = {{-148*I,-8-13*I},{r,3-I*(148+3*(r+8)/13)}};
  j = ConjugateTranspose[a];
  lam = t /. Solve[Det[a - t*IdentityMatrix[2]] == 0,t];
  vec = Table[First[NullSpace[N[a-Part[lam,k]*IdentityMatrix[2],35],
    Tolerance -> 10^(-24)]],{k,1,2}];
  q = Transpose[Map[Normalize,vec]];
  diag = DiagonalMatrix[N[lam,35]];
  {FullSimplify[a . j - j . a], N[lam,9], N[q,8],
   Norm[ConjugateTranspose[q] . q - IdentityMatrix[2],"Frobenius"],
   Norm[a - q . diag . ConjugateTranspose[q],"Frobenius"]}
]
~~~

The commutator is exactly zero. The eigenvalues are roughly −6.09557 − 137.092i and 9.09557 − 164.277i. Column phases and the order of the eigenvalues may differ.

### Generate a new normal matrix from the classification

~~~wolfram
Module[{a,b,c,d,delta,m,j},
  a = RandomInteger[{-4,4}] + I*RandomInteger[{-4,4}];
  b = RandomInteger[{-4,4}] + I*RandomInteger[{-4,4}];
  d = RandomInteger[{-4,4}] + I*RandomInteger[{-4,4}];
  delta = a - d;
  c = If[delta == 0, I*b, Conjugate[b]*delta/Conjugate[delta]];
  m = {{a,b},{c,d}};
  j = ConjugateTranspose[m];
  {m, Simplify[m . j - j . m], m == j, Eigenvalues[m]}
]
~~~

This sampler uses the solved equations. When the diagonal entries agree it chooses one of the possible phases. Save the returned matrix to make a run reproducible.

<details><summary>Read the mathematical argument</summary>

Self-adjointness requires real a,d and c equal to the conjugate of b. Normality requires |b| = |c| and δ times the conjugate of c equal to b times the conjugate of δ. The other two entries follow by conjugation and the trace identity.

If δ is zero, equal moduli suffice. Otherwise c equals the conjugate of b times δ divided by the conjugate of δ. Over the reals this gives c = b, or c = −b with a = d. For the recorded matrix |b|² = 233 = |c|², and substituting δ = −3 + 3i(r + 8)/13 gives the second equality using r² = 233. Its first diagonal entry rules out self-adjointness. Without conjugation, b² and c² are unequal.

For normal A, the norms of (A − λI)x and (A − λI)*x agree. Thus an eigenvector for λ is an eigenvector of A∗ for the conjugate of λ. Moving the operator across the inner product shows that eigenvectors for distinct eigenvalues are orthogonal. By the spectral theorem a normal 2 × 2 matrix with one repeated eigenvalue is scalar. Choose any orthonormal basis of its two-dimensional eigenspace.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
