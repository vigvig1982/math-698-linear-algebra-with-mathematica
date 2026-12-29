(* Linear Algebra with Mathematica | Vignon S. Oussa in collaboration with Emma Williams *)
(* Independent worked examples. Evaluate the Module expressions separately, or evaluate this file to print every result. *)

(* 01 | Scalars and a first notebook *)
Print["01A   ",
Module[{z = 2 + I, k},
  Table[I^k * z, {k, 0, 4}]
]
];
Print["01B   ",
Module[{z = 2 + I, w},
  w = Conjugate[z]/Abs[z]^2;
  {w, z*w, N[w, 5]}
]
];

(* 02 | Subspaces and polynomials *)
Print["02A   ",
Module[{x3, x4, b, rule},
  rule = First[Solve[x3 == 5*x4 + b, x3]];
  {x3 /. rule, (x3 /. rule) /. x4 -> 0}
]
];
Print["02B   ",
Module[{t, p, coeff},
  p = 2*(t - 3) - (t^2 - 9);
  coeff = CoefficientList[Expand[p], t];
  {coeff, coeff . {1, 3, 9}, p /. t -> 3}
]
];

(* 03 | Span, bases and coordinates *)
Print["03A   ",
Module[{e = IdentityMatrix[4], p, x = {2, -1, 3, 1}},
  p = Transpose[{e[[1]] - e[[2]], e[[2]] - e[[3]],
    e[[3]] - e[[4]], e[[4]]}];
  {LinearSolve[p, x], Accumulate[x], Det[p]}
]
];
Print["03B   ",
Module[{p, c = {-1, -1, -1, -1, 1}},
  p = Transpose[Append[IdentityMatrix[4], {1, 1, 1, 1}]];
  {MatrixRank[p], p . c, Length[NullSpace[p]]}
]
];

(* 04 | Kernels, ranges and rank *)
Print["04A   ",
Module[{m},
  m = Append[IdentityMatrix[4], {1, 1, 1, 1}];
  {Dimensions[m], MatrixRank[m], NullSpace[m],
   Transpose[m] . {-1, -1, -1, -1, 1}}
]
];
Print["04B   ",
Module[{m, k},
  m = {{1, 0, 0, 1, 0}, {0, 1, 0, 0, 1}, {0, 0, 1, 1, 1}};
  k = NullSpace[m];
  {MatrixRank[m], Length[k], m . Transpose[k]}
]
];

(* 05 | The same map in two bases *)
Print["05A   ",
Module[{a = {{0, 1}, {1, 0}}, p = {{1, 1}, {1, -1}}, d},
  d = LinearSolve[p, a . p];
  {Det[p], d, a . p == p . d}
]
];
Print["05B   ",
Module[{p = {{1, 1}, {1, -1}}, c, d},
  c = LinearSolve[p, {3, 1}];
  d = DiagonalMatrix[{1, -1}];
  {c, d . c, p . d . c}
]
];

(* 06 | Finding invariant directions *)
Print["06A   ",
Module[{a = {{1, 2}, {1, 3}}, t, p},
  p = Expand[Det[a - t*IdentityMatrix[2]]];
  {p, Solve[p == 0, t]}
]
];
Print["06B   ",
Module[{a = {{1, 2}, {1, 3}}, lam, v},
  lam = 2 + Sqrt[3];
  v = {1, (lam - 1)/2};
  {Simplify[a . v - lam*v], N[lam, 6]}
]
];

(* 07 | Polynomials of an operator *)
Print["07A   ",
Module[{a = {{2, 1}, {0, 3}}, b = {{2, 1}, {0, 2}}, id, r},
  id = IdentityMatrix[2];
  r = b - 2*id;
  {a . a - 5*a + 6*id, r, MatrixPower[r, 2]}
]
];
Print["07B   ",
Module[{m = {{3, 4}, {2, 1}}, v = {1, 0}, t, orbit},
  orbit = Transpose[{v, m . v}];
  {Det[orbit], LinearSolve[orbit, m . m . v],
   Factor[t^2 - 4*t - 5], Eigenvalues[m]}
]
];

(* 08 | Triangular form and the field *)
Print["08A   ",
Module[{b = {{2, 1}, {0, 2}}, d, id},
  id = IdentityMatrix[2];
  d = 2*id;
  {Eigenvalues[b], Length[NullSpace[b - 2*id]],
   Length[NullSpace[d - 2*id]]}
]
];
Print["08B   ",
Module[{r = {{0, -1}, {1, 0}}, p, t},
  p = {{1, 1}, {-I, I}};
  {Solve[t^2 + 1 == 0, t, Reals],
   LinearSolve[p, r . p]}
]
];

(* 09 | Inner products and functions *)
Print["09A   ",
Module[{u = {1, I}, v = {1 + I, 2}},
  {u . u, u . Conjugate[u], u . Conjugate[v],
   Conjugate[v . Conjugate[u]]}
]
];
Print["09B   ",
Module[{t, u, v, a, b, c},
  u = t^2; v = t*Cos[t];
  a = Integrate[u^2, {t, 0, 1}];
  b = Integrate[v^2, {t, 0, 1}];
  c = Integrate[u*v, {t, 0, 1}];
  {a, N[{c, ArcCos[c/Sqrt[a*b]]/Degree}, 6]}
]
];

(* 10 | Gram-Schmidt by hand *)
Print["10A   ",
Module[{u = {-2, 3}, v = {0, 1}, p, r, q},
  p = ((v . u)/(u . u))*u;
  r = v - p;
  q = {Normalize[u], Normalize[r]};
  {p, r, Simplify[q . Transpose[q]]}
]
];
Print["10B   ",
Module[{t, f, samples, q, j},
  f = {t*Exp[t], t*Cos[t], t^2*Sin[t]};
  samples = N[Table[f /. t -> (j - 1/2)/100, {j, 1, 100}]];
  q = Orthogonalize[Transpose[samples]/10];
  Chop[q . Transpose[q]]
]
];

(* 11 | Projections and least squares *)
Print["11A   ",
Module[{x, y = {1, 2, 4}, c, r},
  x = {{1, -1}, {1, 0}, {1, 1}};
  c = LeastSquares[x, y];
  r = y - x . c;
  {c, r, Transpose[x] . r, r . r}
]
];
Print["11B   ",
Module[{a = {{1, I}, {2, 0}}, v = {1, 2}, w = {I, 1}},
  {(a . v) . Conjugate[w],
   v . Conjugate[ConjugateTranspose[a] . w]}
]
];

(* 12 | Normality and the spectral theorem *)
Print["12A   ",
Module[{a, b, c, d, m, j},
  m = {{a, b}, {c, d}};
  j = Transpose[m];
  {Factor[m . j - j . m],
   Reduce[b^2 == c^2 && (a - d)*(c - b) == 0,
    {a, b, c, d}, Reals]}
]
];
Print["12B   ",
Module[{a = {{2, 1}, {1, 2}}, q},
  q = {{1, 1}, {1, -1}}/Sqrt[2];
  Simplify[{Transpose[q] . q, Transpose[q] . a . q}]
]
];

(* 13 | Positive operators and polar form *)
Print["13A   ",
Module[{a = {{0, -1}, {3, 0}}, h, u},
  h = MatrixPower[Transpose[a] . a, 1/2];
  u = a . Inverse[h];
  {h, u, Transpose[u] . u, u . h == a}
]
];
Print["13B   ",
Module[{h, u, w},
  h = DiagonalMatrix[{3, 0}];
  u = {{0, -1}, {1, 0}};
  w = {{0, 1}, {1, 0}};
  {u . h, w . h, u . h == w . h}
]
];

(* 14 | Singular values and a final investigation *)
Print["14A   ",
Module[{a = {{2, 1}, {1, 2}}, u, s, v, b},
  {u, s, v} = SingularValueDecomposition[a];
  b = u . DiagonalMatrix[{s[[1, 1]], 0}] . ConjugateTranspose[v];
  Simplify[{Diagonal[s], u . s . ConjugateTranspose[v] - a,
    b, Norm[a - b, "Frobenius"]}]
]
];
Print["14B   ",
Module[{a = {{3, 0}, {0, 1}, {0, 0}}, u, s, v},
  {u, s, v} = SingularValueDecomposition[a];
  {Dimensions[s], SingularValueList[a],
   Simplify[u . s . ConjugateTranspose[v] - a]}
]
];

(* Class notebooks | Additional Mathematica investigations *)

(* 03 | Can a common shift destroy a basis? *)
(* Translate the four columns *)
Print["03N1   ",
Module[{w = {1, -2, 1, -1}, b, j},
  b = Transpose[Table[Part[IdentityMatrix[4], j] + w, {j, 1, 4}]];
  {Det[b], MatrixRank[b], b . w, NullSpace[b]}
]
];

(* Compare the polynomial coefficients *)
Print["03N2   ",
Module[{t, a0, a1, a2, a3, b1, b2, b3, b4, p, basis, c},
  basis = {1, t, t^2, t^3} + t^3;
  p = a0 + a1*t + a2*t^2 + a3*t^3;
  c = {b1, b2, b3, b4};
  Solve[Thread[CoefficientList[Expand[p - c . basis], t] ==
    ConstantArray[0,4]], c]
]
];

(* Change the dimensions of an abstract map *)
Print["03N3   ",
Module[{b, x, j, k, m, v, small, large, kernel},
  small = Table[b[j,k],{j,1,5},{k,1,6}];
  m = Table[b[j,k],{j,1,47},{k,1,25}];
  v = Table[k^2/3,{k,1,25}];
  large = Expand[m . (73*v) - 73*(m . v)];
  kernel = Table[b[j,k],{j,1,3},{k,1,5}];
  {small . Table[x[k],{k,1,6}], Dimensions[m],
   Union[large], Dimensions[kernel], 5 - MatrixRank[kernel]}
]
];

(* Recover the free coefficients in a spanning list *)
Print["03N4   ",
Module[{identity, spanning, x, a, b, c, d, s, vars, space, x1, x2, x3, x4},
  identity = IdentityMatrix[4];
  spanning = Transpose[Append[identity,{1,1,1,1}]];
  vars = {a,b,c,d,s};
  x = {x1,x2,x3,x4};
  space = {{2,1,0,0,0},{0,0,7,1,0},{0,0,0,0,1}};
  {Solve[Thread[spanning . vars == x], {a,b,c,d}],
   MatrixRank[space], NullSpace[Transpose[space]]}
]
];


(* 04 | Recover a map from four images *)
(* Read the coefficients in the target basis *)
Print["04N1   ",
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
];

(* Compare a random draw with a forced dependence *)
Print["04N2   ",
Module[{a, cols, b},
  a = RandomInteger[{-3,3}, {5,4}];
  cols = Transpose[a];
  b = Transpose[Append[Take[cols,3], Part[cols,1] + Part[cols,2]]];
  {a, MatrixRank[a], NullSpace[a], b, MatrixRank[b],
   b . {1,1,0,-1}}
]
];


(* 06 | From moving arrows to an exact eigenline *)
(* Move the images of the basis vectors *)
Print["06N1   ",
Module[{a,b,c,d},
  Manipulate[
    Graphics[{Thin, Gray, Arrow[{{0,0},{1,0}}],
      Arrow[{{0,0},{0,1}}], Thick, Blue, Arrow[{{0,0},{a,c}}],
      Darker[Red], Arrow[{{0,0},{b,d}}]},
      Axes -> True, PlotRange -> 4, AspectRatio -> 1],
    {{a,1},-3,3}, {{b,2},-3,3}, {{c,1},-3,3}, {{d,3},-3,3}]
]
];

(* Derive the two eigenlines independently *)
Print["06N2   ",
Module[{a = {{1,2},{1,3}}, m, t, v, slopes, j},
  v = {1,m};
  slopes = m /. Solve[Det[{v, a . v}] == 0, m];
  {Expand[Det[a - t*IdentityMatrix[2]]],
   Table[FullSimplify[{m, 1 + 2*m, a . v - (1 + 2*m)*v}
     /. m -> Part[slopes,j]], {j,1,Length[slopes]}]}
]
];

(* Draw the eigenvectors and their images together *)
Print["06N3   ",
Module[{a = {{1,2},{1,3}}, v, j},
  v = {{1,(1-Sqrt[3])/2},{1,(1+Sqrt[3])/2}};
  Graphics[Table[{
    Blue, Thick, Arrow[{{0,0},Part[v,j]}],
    Darker[Red], Thin, Arrow[{{0,0},a . Part[v,j]}]},
    {j,1,2}], Axes -> True, PlotRange -> 6, AspectRatio -> 1]
]
];


(* 07 | Can one vector reveal every eigenvalue? *)
(* Reproduce the October discrepancy *)
Print["07N1   ",
Module[{m = {{1,1,0},{1,1,0},{0,0,1}}, v = {1,0,0},
  k, j, t, p, pm},
  k = Transpose[Table[MatrixPower[m,j] . v,{j,0,2}]];
  p = t + t^2 - 3*t^3/4;
  pm = m + MatrixPower[m,2] - 3*MatrixPower[m,3]/4;
  {k, MatrixRank[k], NullSpace[k], Factor[p],
   pm . v, pm . {0,0,1}, Eigenvalues[m]}
]
];

(* Bring the missing direction into the orbit *)
Print["07N2   ",
Module[{m = {{1,1,0},{1,1,0},{0,0,1}}, v = {1,0,1},
  k, c, t, q},
  k = Transpose[{v, m . v, m . m . v}];
  If[Det[k] == 0, {MatrixRank[k], NullSpace[k]},
    c = LinearSolve[k, MatrixPower[m,3] . v];
    q = t^3 - c . {1,t,t^2};
    {k, Det[k], c, Factor[q],
     Expand[q - Det[t*IdentityMatrix[3] - m]], Eigenvalues[m]}]
]
];

(* Rehearse the method on a fixed matrix *)
Print["07N3   ",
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
];

(* Repeat the original random-matrix challenge *)
Print["07N4   ",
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
];


(* 09 | Find a function perpendicular to a polynomial *)
(* Turn the integral into a linear system *)
Print["09N1   ",
Module[{t, k, j, p, moments, a, b, g, h},
  p = Sum[(-1)^k*t^k, {k,0,9}];
  moments = Table[Integrate[t^j*p,{t,0,1}], {j,0,2}];
  {a,b} = Rest[moments]/First[moments];
  g = t - a;
  h = t^2 - b;
  {moments, g, h, Integrate[p*{g,h},{t,0,1}],
   Plot[Evaluate[p*g],{t,0,1}, Filling -> Axis]}
]
];

(* Generate two polynomials once and keep the draw *)
Print["09N2   ",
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
];

(* Find the stationary values of the squared cosine *)
Print["09N3   ",
Module[{x,y,z,w,u,v,f,vars},
  u = {x,y}; v = {z,w}; vars = {x,y,z,w};
  f = (u . v)^2/((u . u)*(v . v));
  {Map[Factor,D[f,{vars}]],
   FullSimplify[f /. {z -> -y, w -> x},
     Assumptions -> x^2 + y^2 > 0],
   FullSimplify[f /. {z -> x, w -> y},
     Assumptions -> x^2 + y^2 > 0]}
]
];

(* Keep the conjugate in the second slot *)
Print["09N4   ",
Module[{u,v,k,x,y,a,b},
  u = Table[a[k],{k,1,5}]; v = Table[b[k],{k,1,5}];
  {x,y} = RandomComplex[{-2-2*I,2+2*I},{2,3}];
  {u . Conjugate[v], x, y, x . Conjugate[y],
   Conjugate[y . Conjugate[x]], Norm[x], Norm[y]}
]
];


(* 10 | Project a ten-dimensional space onto five functions *)
(* Start with three functions and two orthonormal directions *)
Print["10N1   ",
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
];

(* Compute all ten columns of the projection *)
Print["10N2   ",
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
];

(* Repeat the planar construction with a random pair *)
Print["10N3   ",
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
];

(* Move the coefficients of the three functions *)
Print["10N4   ",
Module[{t,a,b,c},
  Manipulate[
    Plot[a*t*Exp[t]+b*t*Cos[t]+c*t^2*Sin[t],{t,0,1},
      PlotRange -> All, AxesLabel -> {"t","v"}],
    {{a,1},-2,2},{{b,-1},-2,2},{{c,1},-2,2}]
]
];


(* 12 | Classify the complex normal matrices of order two *)
(* Classify the real case and inspect the complex commutator *)
Print["12N1   ",
Module[{a,b,c,d,t,j,realCase},
  t = {{a,b},{c,d}};
  j = Transpose[t];
  realCase = Reduce[Thread[Flatten[t . j - j . t] == ConstantArray[0,4]],
    {a,b,c,d}, Reals];
  j = ConjugateTranspose[t];
  {realCase, t - j, Expand[t . j - j . t]}
]
];

(* Reconstruct the matrix selected in class *)
Print["12N2   ",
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
];

(* Generate a new normal matrix from the classification *)
Print["12N3   ",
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
];


(* 13 | Which real 2 x 2 matrices are positive? *)
(* Impose symmetry and expand the form *)
Print["13N1   ",
Module[{a,b,c,d,x,y,m,v,rule,t},
  m = {{a,b},{c,d}};
  v = {x,y};
  rule = First[Solve[Part[m - Transpose[m],1,2] == 0,c]];
  t = m /. rule;
  {rule, t, Expand[(t . v) . v], Eigenvalues[t]}
]
];

(* Require the inequality in every direction *)
Print["13N2   ",
Module[{a,b,d,x,y,q,test},
  q = a*x^2 + 2*b*x*y + d*y^2;
  test = ForAll[{x,y},GreaterEqual[q,0]];
  Reduce[test,{a,b,d},Reals]
]
];

(* Build a square root and check the sign *)
Print["13N3   ",
Module[{t = {{5,4},{4,5}}, s},
  s = FullSimplify[MatrixPower[t,1/2]];
  {s, s . s == t, (-s) . (-s) == t,
   Eigenvalues[s], Eigenvalues[-s]}
]
];
