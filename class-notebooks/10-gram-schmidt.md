# Project a ten-dimensional space onto five functions

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/10-gram-schmidt.nb) · [Wolfram Language source](10-gram-schmidt.wl) · [Book chapter 10](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-10) · [All eight notebooks](README.md)

Split a vector into its projection and residual. Use the same construction on functions, then solve the ten-function projection assignment with five target directions.

## Starting experiment

Project (0,1) onto the line spanned by (−2,3). Draw the two summands and show that their dot product vanishes. Repeat the construction for a randomly chosen pair. What happens if the vectors are parallel or the first one is zero?

### Verify the orthonormal rows

~~~wolfram
Module[{u = {-2, 3}, v = {0, 1}, p, r, q},
  p = ((v . u)/(u . u))*u;
  r = v - p;
  q = {Normalize[u], Normalize[r]};
  {p, r, Simplify[q . Transpose[q]]}
]
~~~

The last matrix is the identity. The dot products of distinct rows are zero and the squared lengths on the diagonal are one.

### Orthogonalize three functions

~~~wolfram
Module[{t, f, samples, q, j},
  f = {t*Exp[t], t*Cos[t], t^2*Sin[t]};
  samples = N[Table[f /. t -> (j - 1/2)/100, {j, 1, 100}]];
  q = Orthogonalize[Transpose[samples]/10];
  Chop[q . Transpose[q]]
]
~~~

Expect a numerical 3 × 3 identity. It checks the sampled inner product. For an exact continuous argument, form projections using Integrate on [0,1] and prove each integral of a residual against an earlier vector is zero.

## Class investigation

Begin where the notebook begins its function experiment. On [0,1] take f(t) = t exp(t), g(t) = t cos(t) and h(t) = t² sin(t). Use the integral of the product as the inner product. Orthonormalize f and g. How much work remains to project every combination af + bg + ch onto their span?

**φₖ(t) = (−1)ᵏ tᵏ cos(2πt/k) sin(2πt/k),   1 ≤ k ≤ 10**

For the homework, take V to be the real span of all ten functions above. Let U be the span of φ₁, φ₃, φ₅, φ₇ and φ₉. Compute the orthogonal projection from V onto U and plot elements of both spaces. The index selects a function. It says nothing about orthogonality.

1. Prove that the list really has ten independent functions. For the three-function warm-up, express the projection using only f, g and the projection of h.

2. Compute the images of all ten φₖ. Which five columns of your coordinate matrix can you write down in advance? Predict the image of φ₂ before plotting it.

3. Compare v, its projection and their difference. Test all five inner products of the residual with the generators of U. Prove idempotence and explain why this is the unique closest point in U.

**In your notebook**  Give the full coordinate map and two plots, one for v and Pv and one for the residual on its own scale. Include the five orthogonality tests and the argument for uniqueness.

<details><summary>Show a hint</summary>

At zero, the first nonzero term of φₖ is (−1)ᵏ(2π/k)tᵏ⁺¹. For the projection, put uⱼ = φ₂ⱼ₋₁ and solve ⟨v − ∑ⱼ cⱼuⱼ, uᵢ⟩ = 0 for all five indices.

</details>

## Calculations and checks

### Start with three functions and two orthonormal directions

~~~wolfram
Module[{t, f, g, h, u, r, w, ph, a = 1, b = -1, c = 2, v, p},
  f = t*Exp[t]; g = t*Cos[t]; h = t^2*Sin[t];
  u = f/Sqrt[Integrate[f^2,{t,0,1}]];
  r = g - Integrate[g*u,{t,0,1}]*u;
  w = r/Sqrt[Integrate[r^2,{t,0,1}]];
  ph = Integrate[h*u,{t,0,1}]*u + Integrate[h*w,{t,0,1}]*w;
  v = a*f + b*g + c*h;
  p = a*f + b*g + c*ph;
  {FullSimplify[Integrate[(v-p)*{f,g},{t,0,1}]],
   Plot[Evaluate[{v,p}],{t,0,1}, PlotLegends -> {"v","Pv"}]}
]
~~~

The two inner products vanish. Change a and b, leaving c fixed. The difference v − Pv stays the same.

### Compute all ten columns of the projection

~~~wolfram
Module[{t, i, j, k, s, odd, u, h, g, c, x, v, p, error},
  s = Table[(-1)^k*t^k*Cos[2*Pi*t/k]*Sin[2*Pi*t/k],{k,1,10}];
  odd = {1,3,5,7,9};
  u = Part[s,odd];
  h = Table[NIntegrate[Evaluate[Part[u,i]*Part[s,j]],{t,0,1},
    WorkingPrecision -> 45, AccuracyGoal -> 30, PrecisionGoal -> 30],
    {i,1,5},{j,1,10}];
  g = Part[h,All,odd];
  c = LinearSolve[g,h];
  x = UnitVector[10,2];
  v = x . s;
  p = (c . x) . u;
  error = Table[NIntegrate[Evaluate[(v-p)*Part[u,i]],{t,0,1},
    WorkingPrecision -> 35, AccuracyGoal -> 20, PrecisionGoal -> 18],
    {i,1,5}];
  {MatrixForm[N[c,8]], N[error,5],
   Plot[Evaluate[{v,p}],{t,0,1}, PlotLegends -> {"v","Pv"}],
   Plot[Evaluate[v-p],{t,0,1}, PlotRange -> All]}
]
~~~

The input vector selects φ₂. Replace it by any ten real coefficients. The second output tests the residual independently against the five generators.

### Repeat the planar construction with a random pair

~~~wolfram
Module[{u,v,p,r,q},
  {u,v} = RandomInteger[{-4,4},{2,2}];
  If[u . u == 0, {u,v,"ZeroDirection"},
    p = ((u . v)/(u . u))*u;
    r = v - p;
    If[r . r == 0, {u,v,p,r,"Dependent"},
      q = {Normalize[u],Normalize[r]};
      {u,v,p,r,Simplify[q . Transpose[q]],
       Graphics[{Blue,Arrow[{{0,0},p}],Darker[Red],Arrow[{p,v}],
         Black,Thin,Arrow[{{0,0},v}]},Axes -> True,
         PlotRange -> 6,AspectRatio -> 1]}]]
]
~~~

The two colored arrows add to the original vector. A zero direction or a zero residual requires a separate case before normalization.

### Move the coefficients of the three functions

~~~wolfram
Module[{t,a,b,c},
  Manipulate[
    Plot[a*t*Exp[t]+b*t*Cos[t]+c*t^2*Sin[t],{t,0,1},
      PlotRange -> All, AxesLabel -> {"t","v"}],
    {{a,1},-2,2},{{b,-1},-2,2},{{c,1},-2,2}]
]
~~~

Set c to zero to stay in the two-dimensional target space. Increasing c changes the component perpendicular to that space.

<details><summary>Read the mathematical argument</summary>

The lowest power in any nontrivial linear combination comes from the smallest active index. It cannot cancel. Thus dim V = 10 and dim U = 5. In the warm-up, linearity gives P(af + bg + ch) = af + bg + cP(h).

Let Gᵢⱼ = ⟨uᵢ,uⱼ⟩ and Hᵢₖ = ⟨uᵢ,φₖ⟩. Independence makes G positive definite since cᵀGc is the squared norm of ∑ⱼ cⱼuⱼ. Solve GC = H. The 5 × 10 matrix C converts V coordinates to U coordinates. Its odd columns form the identity. Simply deleting even coefficients would send φ₂ to zero, which is wrong.

For φ₂ the five coordinates are approximately (0.101891, −1.835363, 9.117567, −15.733982, 8.535733). The residual has norm about 0.00899187. An exact check is also possible. The product φ₂φ₁ equals −t³(cos(2πt) − cos(6πt))/8. Integration by parts gives ⟨φ₂,φ₁⟩ = −1/(12π²), so the projection cannot vanish.

The projection fixes U, so projecting again changes nothing. For any u in U, the residual v − Pv is perpendicular to Pv − u. Hence ‖v − u‖² = ‖v − Pv‖² + ‖Pv − u‖², with equality to the minimum only at u = Pv.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
