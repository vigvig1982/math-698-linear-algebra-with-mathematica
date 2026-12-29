(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)
(* Project a ten-dimensional space onto five functions *)
(* Run one Module at a time. See the paired notebook for the questions and arguments. *)

(* Verify the orthonormal rows *)
Print["10.1   ",
Module[{u = {-2, 3}, v = {0, 1}, p, r, q},
  p = ((v . u)/(u . u))*u;
  r = v - p;
  q = {Normalize[u], Normalize[r]};
  {p, r, Simplify[q . Transpose[q]]}
]
];

(* Orthogonalize three functions *)
Print["10.2   ",
Module[{t, f, samples, q, j},
  f = {t*Exp[t], t*Cos[t], t^2*Sin[t]};
  samples = N[Table[f /. t -> (j - 1/2)/100, {j, 1, 100}]];
  q = Orthogonalize[Transpose[samples]/10];
  Chop[q . Transpose[q]]
]
];

(* Start with three functions and two orthonormal directions *)
Print["10.3   ",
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
Print["10.4   ",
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
Print["10.5   ",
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
Print["10.6   ",
Module[{t,a,b,c},
  Manipulate[
    Plot[a*t*Exp[t]+b*t*Cos[t]+c*t^2*Sin[t],{t,0,1},
      PlotRange -> All, AxesLabel -> {"t","v"}],
    {{a,1},-2,2},{{b,-1},-2,2},{{c,1},-2,2}]
]
];
