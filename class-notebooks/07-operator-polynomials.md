# Can one vector reveal every eigenvalue?

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/07-operator-polynomials.nb) · [Wolfram Language source](07-operator-polynomials.wl) · [Book chapter 7](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-07) · [All seven notebooks](README.md)

Compare two triangular matrices, derive a polynomial from successive powers applied to one vector and repeat the experiment on a random matrix of order three.

## Starting experiment

Compare A with rows (2,1), (0,3) and B with rows (2,1), (0,2). Compute A² − 5A + 6I, B − 2I and (B − 2I)². What can you deduce from the values of a polynomial at the eigenvalues alone?

### Compare the two matrices

~~~wolfram
Module[{a = {{2, 1}, {0, 3}}, b = {{2, 1}, {0, 2}}, id, r},
  id = IdentityMatrix[2];
  r = b - 2*id;
  {a . a - 5*a + 6*id, r, MatrixPower[r, 2]}
]
~~~

Only the middle matrix is nonzero. In a list of lists, a^2 squares the entries. MatrixPower[a,2] composes the map with itself.

### Find the polynomial from one orbit

~~~wolfram
Module[{m = {{3, 4}, {2, 1}}, v = {1, 0}, t, orbit},
  orbit = Transpose[{v, m . v}];
  {Det[orbit], LinearSolve[orbit, m . m . v],
   Factor[t^2 - 4*t - 5], Eigenvalues[m]}
]
~~~

The determinant is 2, the coefficients are {5,4}, and q factors as (t − 5)(t + 1). Direct computation confirms eigenvalues 5 and −1. Factoring alone only gives candidates for an arbitrary annihilating polynomial.

## Class investigation

The class exercise ends with a challenge. Generate an integer matrix of order three and recover its eigenvalues from a dependence among successive images of one vector. Save Eigenvalues for the last line. The essential question is when your chosen vector sees the whole space.

**K = [ v   Av   A²v ]        Kc = A³v**

1. First revisit the class matrix M with rows (3,4) and (2,1). The notebook writes p(t) = 1 + 4t/5 − t²/5. Explain why p(M)v = 0 for v = e₁. Find a separate eigenvector for each root. Could this same v serve for both?

2. For a 3 × 3 draw A, form K. When K is invertible, solve for c and set q(t) = t³ − c₃t² − c₂t − c₁. Why does q(A) kill a basis? Prove that this cubic is the characteristic polynomial.

3. Keep A fixed and change v. If K loses rank, identify the first dependence. Decide which roots you can justify. Repeat with a fresh random matrix, recording both A and v so another reader can reproduce the experiment.

**In your notebook**  Submit a successful recovery and a failed attempt. Explain the rank test, include the polynomial and compare the roots with Mathematica’s final check.

<details><summary>Show a hint</summary>

The operator q(A) commutes with A. In the ordered basis v, Av, A²v, the first two columns of the new matrix are e₂ and e₃. What is the third column?

</details>

## Calculations and checks

### Rehearse the method on a fixed matrix

~~~wolfram
Module[{a = {{1,1,2},{1,2,1},{2,1,1}}, v = {1,0,0},
  k, c, q, r, j, t},
  k = Transpose[{v, a . v, a . a . v}];
  If[Det[k] == 0, {k, MatrixRank[k], NullSpace[k]},
    c = LinearSolve[k, a . a . a . v];
    q = t^3 - c . {1,t,t^2};
    r = a . a . a - Part[c,3]*(a . a) -
      Part[c,2]*a - Part[c,1]*IdentityMatrix[3];
    {k, Det[k], c, Factor[q], r, Eigenvalues[a]}]
]
~~~

With e₁ the determinant is −5. With (1,1,1) the rank falls to one. In the singular case the cell returns relations among the columns.

### Repeat the original random-matrix challenge

~~~wolfram
Module[{a, v = {1,0,0}, k, c, t, q, j, result},
  a = RandomInteger[{1,4},{3,3}];
  k = Transpose[Table[MatrixPower[a,j] . v, {j,0,2}]];
  result = If[MatrixRank[k] == 3,
    c = LinearSolve[k, MatrixPower[a,3] . v];
    q = t^3 - c . {1,t,t^2};
    {Factor[q], Solve[q == 0,t],
     Expand[q - Det[t*IdentityMatrix[3] - a]]},
    {MatrixRank[k], NullSpace[k]}];
  {a, v, result, Eigenvalues[a]}
]
~~~

An invertible K gives a cubic and a zero polynomial difference. Solve lists distinct roots, while Eigenvalues retains multiplicities. If K is singular, reuse the printed matrix and try another v.

<details><summary>Read the mathematical argument</summary>

For M, M²v = 5v + 4Mv. Factoring the notebook polynomial gives −(t − 5)(t + 1)/5. The two eigenvectors can be taken as (2,1) and (1,−1), respectively. The starting vector (1,0) is neither. A factored product killing v does not say that each factor kills v.

If K is invertible, q(A)v = 0 implies q(A)Aʲv = Aʲq(A)v = 0 for j = 1,2. In this basis the rows of A are (0,0,c₁), (1,0,c₂), (0,1,c₃). Expanding det(tI − A) in these coordinates gives exactly q(t), including multiplicities.

For the practice matrix below with v = e₁, c = (−4,1,4), so q(t) = (t − 4)(t − 1)(t + 1). With v = (1,1,1), Av = 4v. The first relation now gives only t − 4. A first dependence determines the polynomial on the span of the orbit. Other eigenvalues can be invisible.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
