(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Can a common shift destroy a basis? *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Build and invert the coordinate map *)
Print["03.1   ",
Module[{e = IdentityMatrix[4], p, x = {2, -1, 3, 1}},
  p = Transpose[{e[[1]] - e[[2]], e[[2]] - e[[3]],
    e[[3]] - e[[4]], e[[4]]}];
  {LinearSolve[p, x], Accumulate[x], Det[p]}
]
];

(* More vectors, fewer unique answers *)
Print["03.2   ",
Module[{p, c = {-1, -1, -1, -1, 1}},
  p = Transpose[Append[IdentityMatrix[4], {1, 1, 1, 1}]];
  {MatrixRank[p], p . c, Length[NullSpace[p]]}
]
];

(* Translate the four columns *)
Print["03.3   ",
Module[{w = {1, -2, 1, -1}, b, j},
  b = Transpose[Table[Part[IdentityMatrix[4], j] + w, {j, 1, 4}]];
  {Det[b], MatrixRank[b], b . w, NullSpace[b]}
]
];

(* Compare the polynomial coefficients *)
Print["03.4   ",
Module[{t, a0, a1, a2, a3, b1, b2, b3, b4, p, basis, c},
  basis = {1, t, t^2, t^3} + t^3;
  p = a0 + a1*t + a2*t^2 + a3*t^3;
  c = {b1, b2, b3, b4};
  Solve[Thread[CoefficientList[Expand[p - c . basis], t] ==
    ConstantArray[0,4]], c]
]
];

(* Change the dimensions of an abstract map *)
Print["03.5   ",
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
Print["03.6   ",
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
