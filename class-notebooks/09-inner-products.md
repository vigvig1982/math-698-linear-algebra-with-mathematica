# Find a function perpendicular to a polynomial

**Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026**

[Download the Mathematica notebook](https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica/raw/refs/heads/main/class-notebooks/09-inner-products.nb) · [Wolfram Language source](09-inner-products.wl) · [Book chapter 9](https://vignonoussa.com/linear-algebra-with-mathematica/#chapter-09) · [All seven notebooks](README.md)

Fix the conjugation convention in complex coordinate space. Integrate to measure an angle between functions, generate polynomials and construct orthogonal partners for a prescribed polynomial.

## Starting experiment

Take ⟨x,y⟩ = ∑ⱼ xⱼ conjugate(yⱼ). Why is the ordinary dot product of (1,i) with itself a poor test for length? Next take f(t) = t² and g(t) = t cos(t). Find the angle from the integral inner product on [0,1] and explain why the integral uses the entire interval.

### Check the convention

~~~wolfram
Module[{u = {1, I}, v = {1 + I, 2}},
  {u . u, u . Conjugate[u], u . Conjugate[v],
   Conjugate[v . Conjugate[u]]}
]
~~~

The values are {0, 2, 1 + i, 1 + i}. The second is the squared norm, and the last pair agree.

### A continuous version of the dot product

~~~wolfram
Module[{t, u, v, a, b, c},
  u = t^2; v = t*Cos[t];
  a = Integrate[u^2, {t, 0, 1}];
  b = Integrate[v^2, {t, 0, 1}];
  c = Integrate[u*v, {t, 0, 1}];
  {a, N[{c, ArcCos[c/Sqrt[a*b]]/Degree}, 6]}
]
~~~

The squared norm is 1/5. The inner product is approximately 0.171738 and the angle is about 23.850° at c = 1. Cauchy–Schwarz bounds the absolute value of the normalized integral by 1. The angle is undefined if either norm vanishes.

## Class investigation

The notebook moves from complex coordinate lists to an angle between curves. It then reverses the question. Given the alternating polynomial below, can you design a nonzero function perpendicular to it? Use the real integral inner product on [0,1].

**p(t) = 1 − t + t² − t³ + ⋯ + t⁸ − t⁹**

1. Plot p. Explain why it is positive on [0,1) without relying on the plot. Predict whether any nonzero polynomial that stays nonnegative on [0,1] can be orthogonal to p.

2. Try g(t) = t − a. Choose a by integrating exactly. Repeat with t² − b, then describe every polynomial of degree at most two that is orthogonal to p.

3. Return to the notebook’s vector experiment. For nonzero real vectors u,v in the plane, classify the stationary configurations of F = (u·v)²/(‖u‖²‖v‖²). Why does scaling either vector change nothing?

**In your notebook**  Write an exact integral equal to zero. Mark where the integrand changes sign and explain how the positive and negative contributions cancel.

<details><summary>Show a hint</summary>

Write (1 + t)p(t) as a difference of powers. Define mⱼ = ∫₀¹ tʲp(t) dt. For the last question, hold both lengths fixed and change the angle θ.

</details>

## Calculations and checks

### Turn the integral into a linear system

~~~wolfram
Module[{t, k, j, p, moments, a, b, g, h},
  p = Sum[(-1)^k*t^k, {k,0,9}];
  moments = Table[Integrate[t^j*p,{t,0,1}], {j,0,2}];
  {a,b} = Rest[moments]/First[moments];
  g = t - a;
  h = t^2 - b;
  {moments, g, h, Integrate[p*{g,h},{t,0,1}],
   Plot[Evaluate[p*g],{t,0,1}, Filling -> Axis]}
]
~~~

Both integrals vanish exactly. The graph shows the cancellation for the linear choice.

### Generate two polynomials once and keep the draw

~~~wolfram
Module[{t, k, exponents, coeff, pair, h, r},
  exponents = RandomInteger[{0,10},{2,10}];
  coeff = RandomInteger[{-3,3},{2,10}];
  pair = Expand[Table[Part[coeff,k] . (t^Part[exponents,k]), {k,1,2}]];
  h = Integrate[First[pair]^2, {t,0,1}];
  If[h == 0, pair,
    r = Last[pair] - Integrate[First[pair]*Last[pair],{t,0,1}]*First[pair]/h;
    {pair, Expand[r], Integrate[First[pair]*r,{t,0,1}],
     Plot[Evaluate[pair],{t,0,1}]}]
]
~~~

The coefficients are drawn once so the plot and integral can use the same polynomials. The first polynomial may vanish, and the residual can vanish if the pair is dependent.

### Find the stationary values of the squared cosine

~~~wolfram
Module[{x,y,z,w,u,v,f,vars},
  u = {x,y}; v = {z,w}; vars = {x,y,z,w};
  f = (u . v)^2/((u . u)*(v . v));
  {Map[Factor,D[f,{vars}]],
   FullSimplify[f /. {z -> -y, w -> x},
     Assumptions -> x^2 + y^2 > 0],
   FullSimplify[f /. {z -> x, w -> y},
     Assumptions -> x^2 + y^2 > 0]}
]
~~~

The two substitutions give zero and one. Use the angle argument to see that there are no other stationary configurations for nonzero vectors.

### Keep the conjugate in the second slot

~~~wolfram
Module[{u,v,k,x,y,a,b},
  u = Table[a[k],{k,1,5}]; v = Table[b[k],{k,1,5}];
  {x,y} = RandomComplex[{-2-2*I,2+2*I},{2,3}];
  {u . Conjugate[v], x, y, x . Conjugate[y],
   Conjugate[y . Conjugate[x]], Norm[x], Norm[y]}
]
~~~

Each run shows the two lists used in the calculation. Compare the last two complex inner products and check that both norms are real and nonnegative.

<details><summary>Read the mathematical argument</summary>

The geometric sum gives (1 + t)p(t) = 1 − t¹⁰. A nonzero nonnegative polynomial is positive on some open subinterval, so its inner product with p is positive.

The moments are m₀ = 1627/2520, m₁ = 7303/27720 and m₂ = 4247/27720. Thus a = m₁/m₀ = 7303/17897 and b = m₂/m₀ = 4247/17897. The two resulting polynomials are independent. The functional h ↦ ⟨h,p⟩ is nonzero on a three-dimensional space, so these two polynomials span its kernel.

For nonzero vectors, F = cos²θ. Its angular derivative is −sin(2θ). The minima occur at perpendicular pairs and the maxima at parallel or antiparallel pairs. There is no radial dependence, and a zero vector makes the quotient undefined.

</details>

---

From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.
