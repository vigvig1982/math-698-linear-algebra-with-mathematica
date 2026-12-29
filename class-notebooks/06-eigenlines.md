# From moving arrows to an exact eigenline

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/06-eigenlines.nb) · [Wolfram Language source](06-eigenlines.wl) · [Book chapter 6](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-06) · [All seven notebooks](README.md)

Vary the images of a basis, compute a characteristic polynomial and pair each root with a direction. Compare an exact substitution with what you see in the arrow diagram.

## Starting experiment

For the matrix with rows (1,2) and (1,3), begin with an arrow through (1,m). Its image is (1 + 2m, 1 + 3m). Before solving the equation, predict the signs of the slopes of the two invariant lines.

### Recover the two directions

~~~wolfram
Module[{a = {{1, 2}, {1, 3}}, t, p},
  p = Expand[Det[a - t*IdentityMatrix[2]]];
  {p, Solve[p == 0, t]}
]
~~~

The polynomial has roots 2 − √3 and 2 + √3. The order of the solution rules is immaterial.

### Test a proposed eigenpair

~~~wolfram
Module[{a = {{1, 2}, {1, 3}}, lam, v},
  lam = 2 + Sqrt[3];
  v = {1, (lam - 1)/2};
  {Simplify[a . v - lam*v], N[lam, 6]}
]
~~~

The residual is {0,0} exactly. The larger eigenvalue is approximately 3.73205. Repeat with the minus sign.

## Class investigation

In the notebook, two arrows show the standard basis and two more show where a matrix sends them. Start with the picture. If both basis arrows move off their own lines, could some other line still map into itself?

**A(x,y) = (ax + by, cx + dy)**

1. Change the four entries. Describe each image as a column. Before computing a root, find a matrix that preserves every line and one that preserves no real line.

2. Return to A with rows (1,2) and (1,3). Write a candidate direction as v = (1,m). Eliminate λ from Av = λv. Then recover λ from each slope and check both coordinates exactly.

3. Explain the direction that a slope misses. Construct a matrix with exactly one invariant line and make that line vertical. What would a search over all finite slopes report?

**In your notebook**  Save one picture and the exact equations it suggests. Distinguish the slope of an eigenline from its eigenvalue.

<details><summary>Show a hint</summary>

In the equation Av = λv, the first component supplies λ = a + bm. Test e₂ separately. An image of zero still lies on the starting line.

</details>

## Calculations and checks

### Move the images of the basis vectors

~~~wolfram
Module[{a,b,c,d},
  Manipulate[
    Graphics[{Thin, Gray, Arrow[{{0,0},{1,0}}],
      Arrow[{{0,0},{0,1}}], Thick, Blue, Arrow[{{0,0},{a,c}}],
      Darker[Red], Arrow[{{0,0},{b,d}}]},
      Axes -> True, PlotRange -> 4, AspectRatio -> 1],
    {{a,1},-3,3}, {{b,2},-3,3}, {{c,1},-3,3}, {{d,3},-3,3}]
]
~~~

The moving endpoints are the columns (a,c) and (b,d). Set b = 0 and check the vertical axis.

### Derive the two eigenlines independently

~~~wolfram
Module[{a = {{1,2},{1,3}}, m, t, v, slopes, j},
  v = {1,m};
  slopes = m /. Solve[Det[{v, a . v}] == 0, m];
  {Expand[Det[a - t*IdentityMatrix[2]]],
   Table[FullSimplify[{m, 1 + 2*m, a . v - (1 + 2*m)*v}
     /. m -> Part[slopes,j]], {j,1,Length[slopes]}]}
]
~~~

Each row gives a slope, its stretch and the exact zero residual. The characteristic polynomial supplies an independent check.

### Draw the eigenvectors and their images together

~~~wolfram
Module[{a = {{1,2},{1,3}}, v, j},
  v = {{1,(1-Sqrt[3])/2},{1,(1+Sqrt[3])/2}};
  Graphics[Table[{
    Blue, Thick, Arrow[{{0,0},Part[v,j]}],
    Darker[Red], Thin, Arrow[{{0,0},a . Part[v,j]}]},
    {j,1,2}], Axes -> True, PlotRange -> 6, AspectRatio -> 1]
]
~~~

The blue arrows show the chosen eigenvectors. The thin red arrows show their images. One direction contracts and the other expands.

<details><summary>Read the mathematical argument</summary>

A scalar matrix preserves every line. A real quarter-turn has no real eigenline. In general c + dm = m(a + bm), so the slope solves bm² + (a − d)m − c = 0. The vertical line is invariant exactly when b = 0.

For the class matrix, 2m² − 2m − 1 = 0 gives m = (1 ± √3)/2. The two stretches are λ = 1 + 2m = 2 ± √3. Substitution in the second component works because 1 + 3m = m(1 + 2m).

With rows (1,0) and (1,1), the slope equation reads −1 = 0. Yet Ae₂ = e₂. The vertical line is the only invariant line. A slope search alone misses it.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
