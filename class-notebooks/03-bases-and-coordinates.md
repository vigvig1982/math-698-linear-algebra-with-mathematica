# Can a common shift destroy a basis?

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/03-bases-and-coordinates.nb) · [Wolfram Language source](03-bases-and-coordinates.wl) · [Book chapter 3](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-03) · [All seven notebooks](README.md)

Solve for coordinates in a difference basis. Add a redundant generator, shift all basis elements by one vector and test the same idea on polynomials. The last experiment passes from abstract basis symbols to rectangular matrices.

## Starting experiment

For B = (e₁ − e₂, e₂ − e₃, e₃ − e₄, e₄), solve Bc = x with columns in the listed order. Why are the coefficients running totals? Adjoin the vector (1,1,1,1) to the standard basis. Find all representations of x and explain the extra free parameter.

### Build and invert the coordinate map

~~~wolfram
Module[{e = IdentityMatrix[4], p, x = {2, -1, 3, 1}},
  p = Transpose[{e[[1]] - e[[2]], e[[2]] - e[[3]],
    e[[3]] - e[[4]], e[[4]]}];
  {LinearSolve[p, x], Accumulate[x], Det[p]}
]
~~~

Both computations give {2, 1, 4, 5}. The determinant is 1. Double brackets extract an entry, and indexing starts at 1.

### More vectors, fewer unique answers

~~~wolfram
Module[{p, c = {-1, -1, -1, -1, 1}},
  p = Transpose[Append[IdentityMatrix[4], {1, 1, 1, 1}]];
  {MatrixRank[p], p . c, Length[NullSpace[p]]}
]
~~~

Rank 4, a zero vector, and one free direction in coefficient space. A direct sum U ⊕ W means each vector in U + W has a unique split into one part from each subspace.

## Class investigation

Begin with the standard basis e₁, …, e₄ of ℝ⁴. Add the same vector w to every basis vector. You can shift a picture without changing its shape. Can you shift these four arrows without changing their independence?

**B(w)c = c + (c₁ + c₂ + c₃ + c₄)w**

1. Put the shifted vectors in the columns of B. Find every w for which the columns become dependent. When they do, give a nonzero dependence and describe the range by one equation.

2. Start with w = (1, −2, 1, s). Predict the exceptional s before moving the control. Change the first three entries and test your rule again.

3. In the space of polynomials of degree at most three, add t³ to each of 1, t, t², t³. Find the coordinates of a₀ + a₁t + a₂t² + a₃t³ in this new list. What happens if you subtract t³ instead?

**In your notebook**  Give the dependence for one singular shift and prove that your criterion works in any finite dimension.

<details><summary>Show a hint</summary>

Let h(c) be the sum of the coordinates of c. Apply h to B(w)c. If B(w)c = 0, which line must contain c?

</details>

## Calculations and checks

### Translate the four columns

~~~wolfram
Module[{w = {1, -2, 1, -1}, b, j},
  b = Transpose[Table[Part[IdentityMatrix[4], j] + w, {j, 1, 4}]];
  {Det[b], MatrixRank[b], b . w, NullSpace[b]}
]
~~~

The determinant is zero, the rank is three and w belongs to the kernel. Compare spans if NullSpace chooses another multiple of w.

### Compare the polynomial coefficients

~~~wolfram
Module[{t, a0, a1, a2, a3, b1, b2, b3, b4, p, basis, c},
  basis = {1, t, t^2, t^3} + t^3;
  p = a0 + a1*t + a2*t^2 + a3*t^3;
  c = {b1, b2, b3, b4};
  Solve[Thread[CoefficientList[Expand[p - c . basis], t] ==
    ConstantArray[0,4]], c]
]
~~~

Check the fourth rule against the coefficient of t³. All four basis elements contribute to it.

### Change the dimensions of an abstract map

~~~wolfram
Module[{b, x, j, k, m, v, small, large, kernel},
  small = Table[b[j,k],{j,1,5},{k,1,6}];
  m = Table[b[j,k],{j,1,47},{k,1,25}];
  v = Table[k^2/3,{k,1,25}];
  large = Expand[m . (73*v) - 73*(m . v)];
  kernel = Table[b[j,k],{j,1,3},{k,1,5}];
  {small . Table[x[k],{k,1,6}], Dimensions[m],
   Union[large], Dimensions[kernel], 5 - MatrixRank[kernel]}
]
~~~

The 47 × 25 example tests scaling by 73. In the 3 × 5 example the symbolic rank is generic. Specializing the coefficients can increase nullity. Construct one such specialization.

### Recover the free coefficients in a spanning list

~~~wolfram
Module[{identity, spanning, x, a, b, c, d, s, vars, space, x1, x2, x3, x4},
  identity = IdentityMatrix[4];
  spanning = Transpose[Append[identity,{1,1,1,1}]];
  vars = {a,b,c,d,s};
  x = {x1,x2,x3,x4};
  space = {{2,1,0,0,0},{0,0,7,1,0},{0,0,0,0,1}};
  {Solve[Thread[spanning . vars == x], {a,b,c,d}],
   MatrixRank[space], NullSpace[Transpose[space]]}
]
~~~

The fifth coefficient s is arbitrary. For a separate example in five dimensions, impose x₁ = 2x₂ and x₃ = 7x₄. The three displayed rows give a direct sum of lines since coordinates two, four and five recover their coefficients.

<details><summary>Read the mathematical argument</summary>

Write h for the coordinate sum. Then h(Bc) = (1 + h(w))h(c). Unless h(w) = −1, the equation Bc = 0 forces h(c) = 0 and then c = 0. On the exceptional hyperplane, w is nonzero and Bw = 0. Every kernel vector is a multiple of w.

When h(w) = −1 every image has coordinate sum zero, and every vector with sum zero is fixed. Thus the range is precisely that three-dimensional hyperplane. For the displayed family the exceptional value is s = −1.

The polynomial shift has coordinates w = (0,0,0,1). Comparing coefficients gives (a₀, a₁, a₂, (a₃ − a₀ − a₁ − a₂)/2). Subtracting t³ instead makes the fourth polynomial zero. The remaining three are independent.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
