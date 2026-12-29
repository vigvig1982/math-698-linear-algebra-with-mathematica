(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Find a function perpendicular to a polynomial *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Check the convention *)
Print["09.1   ",
Module[{u = {1, I}, v = {1 + I, 2}},
  {u . u, u . Conjugate[u], u . Conjugate[v],
   Conjugate[v . Conjugate[u]]}
]
];

(* A continuous version of the dot product *)
Print["09.2   ",
Module[{t, u, v, a, b, c},
  u = t^2; v = t*Cos[t];
  a = Integrate[u^2, {t, 0, 1}];
  b = Integrate[v^2, {t, 0, 1}];
  c = Integrate[u*v, {t, 0, 1}];
  {a, N[{c, ArcCos[c/Sqrt[a*b]]/Degree}, 6]}
]
];

(* Turn the integral into a linear system *)
Print["09.3   ",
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
Print["09.4   ",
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
Print["09.5   ",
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
Print["09.6   ",
Module[{u,v,k,x,y,a,b},
  u = Table[a[k],{k,1,5}]; v = Table[b[k],{k,1,5}];
  {x,y} = RandomComplex[{-2-2*I,2+2*I},{2,3}];
  {u . Conjugate[v], x, y, x . Conjugate[y],
   Conjugate[y . Conjugate[x]], Norm[x], Norm[y]}
]
];
