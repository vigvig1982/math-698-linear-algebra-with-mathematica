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
