(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Recover a map from four images *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* A tall matrix *)
Print["04.1   ",
Module[{m},
  m = Append[IdentityMatrix[4], {1, 1, 1, 1}];
  {Dimensions[m], MatrixRank[m], NullSpace[m],
   Transpose[m] . {-1, -1, -1, -1, 1}}
]
];

(* Reverse the question *)
Print["04.2   ",
Module[{m, k},
  m = {{1, 0, 0, 1, 0}, {0, 1, 0, 0, 1}, {0, 0, 1, 1, 1}};
  k = NullSpace[m];
  {MatrixRank[m], Length[k], m . Transpose[k]}
]
];

(* Read the coefficients in the target basis *)
Print["04.3   ",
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
Print["04.4   ",
Module[{a, cols, b},
  a = RandomInteger[{-3,3}, {5,4}];
  cols = Transpose[a];
  b = Transpose[Append[Take[cols,3], Part[cols,1] + Part[cols,2]]];
  {a, MatrixRank[a], NullSpace[a], b, MatrixRank[b],
   b . {1,1,0,-1}}
]
];
