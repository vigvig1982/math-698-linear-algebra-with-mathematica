(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* From moving arrows to an exact eigenline *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Recover the two directions *)
Print["06.1   ",
Module[{a = {{1, 2}, {1, 3}}, t, p},
  p = Expand[Det[a - t*IdentityMatrix[2]]];
  {p, Solve[p == 0, t]}
]
];

(* Test a proposed eigenpair *)
Print["06.2   ",
Module[{a = {{1, 2}, {1, 3}}, lam, v},
  lam = 2 + Sqrt[3];
  v = {1, (lam - 1)/2};
  {Simplify[a . v - lam*v], N[lam, 6]}
]
];

(* Move the images of the basis vectors *)
Print["06.3   ",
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
Print["06.4   ",
Module[{a = {{1,2},{1,3}}, m, t, v, slopes, j},
  v = {1,m};
  slopes = m /. Solve[Det[{v, a . v}] == 0, m];
  {Expand[Det[a - t*IdentityMatrix[2]]],
   Table[FullSimplify[{m, 1 + 2*m, a . v - (1 + 2*m)*v}
     /. m -> Part[slopes,j]], {j,1,Length[slopes]}]}
]
];

(* Draw the eigenvectors and their images together *)
Print["06.5   ",
Module[{a = {{1,2},{1,3}}, v, j},
  v = {{1,(1-Sqrt[3])/2},{1,(1+Sqrt[3])/2}};
  Graphics[Table[{
    Blue, Thick, Arrow[{{0,0},Part[v,j]}],
    Darker[Red], Thin, Arrow[{{0,0},a . Part[v,j]}]},
    {j,1,2}], Axes -> True, PlotRange -> 6, AspectRatio -> 1]
]
];
