(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Which real 2 x 2 matrices are positive? *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Compute the two factors *)
Print["13.1   ",
Module[{a = {{0, -1}, {3, 0}}, h, u},
  h = MatrixPower[Transpose[a] . a, 1/2];
  u = a . Inverse[h];
  {h, u, Transpose[u] . u, u . h == a}
]
];

(* A singular matrix still has a polar form *)
Print["13.2   ",
Module[{h, u, w},
  h = DiagonalMatrix[{3, 0}];
  u = {{0, -1}, {1, 0}};
  w = {{0, 1}, {1, 0}};
  {u . h, w . h, u . h == w . h}
]
];

(* Impose symmetry and expand the form *)
Print["13.3   ",
Module[{a,b,c,d,x,y,m,v,rule,t},
  m = {{a,b},{c,d}};
  v = {x,y};
  rule = First[Solve[Part[m - Transpose[m],1,2] == 0,c]];
  t = m /. rule;
  {rule, t, Expand[(t . v) . v], Eigenvalues[t]}
]
];

(* Require the inequality in every direction *)
Print["13.4   ",
Module[{a,b,d,x,y,q,test},
  q = a*x^2 + 2*b*x*y + d*y^2;
  test = ForAll[{x,y},GreaterEqual[q,0]];
  Reduce[test,{a,b,d},Reals]
]
];

(* Build a square root and check the sign *)
Print["13.5   ",
Module[{t = {{5,4},{4,5}}, s},
  s = FullSimplify[MatrixPower[t,1/2]];
  {s, s . s == t, (-s) . (-s) == t,
   Eigenvalues[s], Eigenvalues[-s]}
]
];
