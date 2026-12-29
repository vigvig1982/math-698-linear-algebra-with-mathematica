(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Classify the complex normal matrices of order two *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Ask for the commutator *)
Print["12.1   ",
Module[{a, b, c, d, m, j},
  m = {{a, b}, {c, d}};
  j = Transpose[m];
  {Factor[m . j - j . m],
   Reduce[b^2 == c^2 && (a - d)*(c - b) == 0,
    {a, b, c, d}, Reals]}
]
];

(* An orthonormal eigenbasis *)
Print["12.2   ",
Module[{a = {{2, 1}, {1, 2}}, q},
  q = {{1, 1}, {1, -1}}/Sqrt[2];
  Simplify[{Transpose[q] . q, Transpose[q] . a . q}]
]
];

(* Classify the real case and inspect the complex commutator *)
Print["12.3   ",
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
Print["12.4   ",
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
Print["12.5   ",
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
