# Recover a map from four images

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/04-kernels-and-range.nb) · [Wolfram Language source](04-kernels-and-range.wl) · [Book chapter 4](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-04) · [All eight notebooks](README.md)

Specify a map by its values on a basis. Use coefficients in the target space to test injectivity, then describe the range and examine a deliberately dependent example.

## Starting experiment

In bases e₁,…,e₄ and f₁,…,f₅ write T(eₖ) = ∑ⱼ Aⱼₖ fⱼ. First use the four columns of the 4 × 4 identity and append a row of ones. Explain which target coordinate is forced by the others. Then switch to the matrix recorded in class.

### A tall matrix

~~~wolfram
Module[{m},
  m = Append[IdentityMatrix[4], {1, 1, 1, 1}];
  {Dimensions[m], MatrixRank[m], NullSpace[m],
   Transpose[m] . {-1, -1, -1, -1, 1}}
]
~~~

The dimensions are {5,4}, rank is 4 and NullSpace returns {}. The last result is zero, so the fifth output must equal the sum of the first four. In particular (0,0,0,0,1) is missing.

### Reverse the question

~~~wolfram
Module[{m, k},
  m = {{1, 0, 0, 1, 0}, {0, 1, 0, 0, 1}, {0, 0, 1, 1, 1}};
  k = NullSpace[m];
  {MatrixRank[m], Length[k], m . Transpose[k]}
]
~~~

The rank is 3 and the nullity is 2. The last matrix is a 3 × 2 zero matrix. NullSpace lists basis vectors as rows, which explains the transpose.

## Class investigation

In class, a random draw supplied the coefficients of four abstract images T(eₖ) in a basis f₁, …, f₅. Here is that draw. Read it by columns. For instance, T(e₁) = 2f₁ + 3f₂ − 2f₃ − 3f₄ + 2f₅.

**T(α₁e₁ + ⋯ + α₄e₄) = ∑ⱼ (Aα)ⱼ fⱼ**

~~~text
A =
  2    2    1    0
  3    2   -3    3
 -2   -3    0   -1
 -3    2    1    3
  2    0    0    0
~~~

1. Build ∑ₖ αₖT(eₖ) in Mathematica. Extract the coefficient of each fⱼ and set all five equal to zero. Which property of the fⱼ makes this an equivalent problem?

2. Find a nonzero y such that Aᵀy = 0. Use it to give a necessary and sufficient condition on b for Ax = b. Is f₅ in the range?

3. Draw another 5 × 4 matrix with integer entries from −3 through 3. Then deliberately replace the last column by the sum of the first two. Predict how the kernel changes. Which conclusion about surjectivity survives every draw?

**In your notebook**  Keep the matrix you generated. Explain one successful preimage calculation and give one impossible target with a proof.

<details><summary>Show a hint</summary>

Inspect the top four rows for an invertible minor. A vector orthogonal to all four columns gives a linear equation satisfied by every output.

</details>

## Calculations and checks

### Read the coefficients in the target basis

~~~wolfram
Module[{a, f, x, names, vars, images, expr, eq, j},
  a = {{2,2,1,0},{3,2,-3,3},{-2,-3,0,-1},
       {-3,2,1,3},{2,0,0,0}};
  names = Table[f[j], {j,1,5}];
  vars = Table[x[j], {j,1,4}];
  images = Transpose[a] . names;
  expr = Expand[vars . images];
  eq = Table[Coefficient[expr, f[j]], {j,1,5}];
  {images, eq, Solve[Thread[eq == ConstantArray[0,5]], vars], NullSpace[Transpose[a]]}
]
~~~

The only solution has four zero coefficients. The last output is a basis for the one-dimensional left kernel.

### Compare a random draw with a forced dependence

~~~wolfram
Module[{a, cols, b},
  a = RandomInteger[{-3,3}, {5,4}];
  cols = Transpose[a];
  b = Transpose[Append[Take[cols,3], Part[cols,1] + Part[cols,2]]];
  {a, MatrixRank[a], NullSpace[a], b, MatrixRank[b],
   b . {1,1,0,-1}}
]
~~~

Every run prints the draw as well as the ranks. The final vector is always zero, even if the original draw already had a dependence.

<details><summary>Read the mathematical argument</summary>

The fⱼ are independent, so all five coefficients must vanish. The top four rows have determinant −38. Consequently the four columns are independent, the kernel is zero and the map is injective.

One left null vector is y = (28,9,24,−1,−19). Direct multiplication gives Aᵀy = 0. The range lies in y⊥ and has dimension four, so it equals y⊥. The fifth coordinate vector fails the test since its dot product with y is −19.

After the replacement, (1,1,0,−1) belongs to the kernel. If the first three columns are independent it spans the kernel. Every such map has rank at most four, so no draw can cover a five-dimensional target.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
