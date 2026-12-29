# Can one vector reveal every eigenvalue?

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/07-operator-polynomials.nb) · [Wolfram Language source](07-operator-polynomials.wl) · [Book chapter 7](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-07) · [All eight notebooks](README.md)

The October 20 and 22 notebook revisits the two triangular matrices and the orbit of (1,0). Its final binary draw gives a polynomial whose roots disagree with Eigenvalues. Reproduce that calculation and locate the missing direction.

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

The October notebook ends with a surprise. A polynomial built from a random matrix has roots 0, 2 and −2/3. Mathematica returns 2, 1 and 0 for the eigenvalues. Where did the extra root come from? What happened to 1?

**K = [ v   Cv   C²v ]      ·      p(t) = t + t² − ¾t³**

Call the binary matrix from class C to distinguish it from the triangular examples. Its rows are (1,1,0), (1,1,0) and (0,0,1). Starting with v = e₁ gives Cv = (1,1,0), C²v = (2,2,0) and C³v = (4,4,0). The recorded relation is Cv + C²v − ¾C³v = 0.

1. Check the relation and factor p. Find the first dependence among v, Cv and C²v. Which factor of p can you discard? Compute p(C)e₃ and explain what this tells you about p(C).

2. Predict what will change if you start from e₁ + e₃. Form K again. When K is invertible, solve Kc = C³v and set q(t) = t³ − c₃t² − c₂t − c₁. Prove that q is the characteristic polynomial.

3. Return to the two-dimensional matrix M with rows (3,4) and (2,1). The notebook uses 1 + 4t/5 − t²/5. Why do both roots occur as eigenvalues here? Find a separate eigenvector for each root.

4. Repeat the class challenge with a new random integer matrix of order three. Record the draw and the vector. Use Eigenvalues only after you have said which roots your calculation justifies.

**In your notebook**  Reconcile the two lists in the October calculation. Save one full-rank trial and one shorter orbit, together with the relation and its justification.

<details><summary>Show a hint</summary>

Every iterate of e₁ has third coordinate zero. Which eigenline lies outside that plane? For the new vector, write the matrix of C in the ordered basis v, Cv, C²v. Its first two columns are e₂ and e₃.

</details>

## Calculations and checks

### Reproduce the October discrepancy

~~~wolfram
Module[{m = {{1,1,0},{1,1,0},{0,0,1}}, v = {1,0,0},
  k, j, t, p, pm},
  k = Transpose[Table[MatrixPower[m,j] . v,{j,0,2}]];
  p = t + t^2 - 3*t^3/4;
  pm = m + MatrixPower[m,2] - 3*MatrixPower[m,3]/4;
  {k, MatrixRank[k], NullSpace[k], Factor[p],
   pm . v, pm . {0,0,1}, Eigenvalues[m]}
]
~~~

K has rank two. Its null space contains (0,−2,1). The polynomial kills the starting vector but sends e₃ to (0,0,5/4). Compare its three roots with the three eigenvalues.

### Bring the missing direction into the orbit

~~~wolfram
Module[{m = {{1,1,0},{1,1,0},{0,0,1}}, v = {1,0,1},
  k, c, t, q},
  k = Transpose[{v, m . v, m . m . v}];
  If[Det[k] == 0, {MatrixRank[k], NullSpace[k]},
    c = LinearSolve[k, MatrixPower[m,3] . v];
    q = t^3 - c . {1,t,t^2};
    {k, Det[k], c, Factor[q],
     Expand[q - Det[t*IdentityMatrix[3] - m]], Eigenvalues[m]}]
]
~~~

The determinant is −1. The cubic now vanishes at 0, 1 and 2, and subtraction of the characteristic polynomial gives zero.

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
  a = RandomInteger[{0,1},{3,3}];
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

This repeats the binary draw from October. For a larger range change {0,1} to {1,4}. If K has full rank the polynomial difference is zero. Otherwise inspect NullSpace[k], keep the matrix and try a new vector. Eigenvalues retains multiplicities.

<details><summary>Read the mathematical argument</summary>

The first relation is C²v = 2Cv. Since v and Cv are independent, the shortest monic polynomial for this vector is m(t) = t(t − 2). Factoring gives p(t) = −m(t)(3t + 2)/4. Multiplying m by any polynomial still kills v. This choice introduces the extra root −2/3.

The orbit spans the plane z = 0. In that plane (1,−1,0) and (1,1,0) have eigenvalues 0 and 2. Meanwhile Ce₃ = e₃, so p(C)e₃ = p(1)e₃ = 5e₃/4. The starting vector misses the entire eigenline for 1. These three independent eigenvectors also rule out −2/3.

For v = (1,0,1) the columns are (1,0,1), (1,1,1) and (2,2,1). Now det K = −1 and c = (0,−2,3). This gives q(t) = t³ − 3t² + 2t = t(t − 1)(t − 2).

In general q(C) commutes with C. If it kills v, it also kills Cv and C²v. In the orbit basis the matrix has rows (0,0,c₁), (1,0,c₂) and (0,1,c₃). Expanding its characteristic determinant gives q(t), including multiplicities. A singular K only certifies the relation on the span of the orbit.

For M, e₁ and Me₁ form a basis and M²e₁ = 5e₁ + 4Me₁. The notebook polynomial is −(t − 5)(t + 1)/5. Applying M − 5I to (2,1) and M + I to (1,−1) gives zero in each case. The same starting vector cannot satisfy both eigenvector equations.

For the additional practice matrix, e₁ gives c = (−4,1,4) and q(t) = (t − 4)(t − 1)(t + 1). Starting at (1,1,1) reduces the first relation to t − 4. Changing a vector can change which part of the spectrum the orbit detects.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
