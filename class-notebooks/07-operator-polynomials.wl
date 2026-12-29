(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Can one vector reveal every eigenvalue? *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Compare the two matrices *)
Print["07.1   ",
Module[{a = {{2, 1}, {0, 3}}, b = {{2, 1}, {0, 2}}, id, r},
  id = IdentityMatrix[2];
  r = b - 2*id;
  {a . a - 5*a + 6*id, r, MatrixPower[r, 2]}
]
];

(* Find the polynomial from one orbit *)
Print["07.2   ",
Module[{m = {{3, 4}, {2, 1}}, v = {1, 0}, t, orbit},
  orbit = Transpose[{v, m . v}];
  {Det[orbit], LinearSolve[orbit, m . m . v],
   Factor[t^2 - 4*t - 5], Eigenvalues[m]}
]
];

(* Reproduce the October discrepancy *)
Print["07.3   ",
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
Print["07.4   ",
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
Print["07.5   ",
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
Print["07.6   ",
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
