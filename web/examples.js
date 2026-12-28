/* Each entry pairs a numerical model with a literal edit to the Wolfram
   listing. User input is numeric only. No program text is ever evaluated. */
const exercises = (() => {
  const {rows, eye, dot, scale, minus, transpose: T, apply, mul, diff, diag, norm, add,
         times, det2, reduce, orthonormal, svd, complex: z, conjugate, cprod,
         cdot, inner, capply, adjoint, eigen2} = algebra;
  const book = {};
  const field = (label, start, min = -8, max = 8, step = 1) => ({label, start, min, max, step});
  const literal = (s, from, to) => {
    if (!s.includes(from)) throw Error("Input template mismatch.");
    return s.replace(from, to);
  };
  const change = (from, next) => (s, ...args) => literal(s, from, next(...args));
  function define(id, fields, calculate, adapt) {
    book[id] = {fields, calculate, adapt};
  }
  const A = [[1, 2], [1, 3]];
  const complexFields = [field("Real part", 2), field("Imaginary part", 1)];
  const setZ = change("z = 2 + I", (x, y) => "z = " + x + " + (" + y + ")*I");
  define("01A", complexFields, (x, y) => {
    const orbit = [z(x, y)];
    for (let j = 1; j <= 4; j++) orbit.push(cprod(orbit[j-1], z(0, 1)));
    return [["Successive turns", orbit], ["Squared length", x*x + y*y]];
  }, setZ);
  define("01B", complexFields, (x, y) => {
    const d = x*x + y*y;
    if (d === 0) return [["Reciprocal", "Undefined. Zero has no multiplicative inverse."]];
    const inverse = z(x/d, -y/d);
    return [["1 / z", inverse], ["Product z · (1 / z)", cprod(z(x, y), inverse)],
            ["Decimal form", z(x/d, -y/d), true]];
  }, (code, x, y) => {
    const copy = setZ(code, x, y);
    return x || y ? copy : literal(copy, "w = Conjugate[z]/Abs[z]^2;\n  {w, z*w, N[w, 5]}", 'Missing["ZeroHasNoReciprocal"]');
  });

  define("02A", [field("Multiplier", 5)], k => [
    ["Solved equation", "x₃ = b " + (k < 0 ? "− " : "+ ") + Math.abs(k) + "x₄"],
    ["At x₄ = 0", "x₃ = b"], ["Origin test", "The origin belongs exactly when b = 0."]
  ], change("5*x4", k => "(" + k + ")*x4"));
  define("02B", [field("Coefficient of (t − 3)", 2)], k => {
    const c = [9-3*k, k, -1];
    return [["Coefficients", c], ["Dot with (1, 3, 9)", dot(c, [1,3,9])],
            ["Direct evaluation p(3)", k*(3-3) - (3*3-9)]];
  }, change("p = 2*", k => "p = " + k + "*"));

  define("03A", [field("Second entry", -1)], x => {
    const v = [2,x,3,1];
    const p = eye(4).map((row, i) => row.map((value, j) => value - Number(i === j+1)));
    const info = reduce(p, v);
    return [["Basis coordinates", info.solution], ["Running totals", v.map((_,i) => v.slice(0,i+1).reduce((u,w) => u+w, 0))],
            ["Determinant", info.det]];
  }, change("{2, -1, 3, 1}", x => "{2, " + x + ", 3, 1}"));
  define("03B", [field("Last coefficient", 1)], c => {
    const p = T([...eye(4), [1,1,1,1]]), info = reduce(p);
    return [["Rank", info.rank], ["Linear combination", apply(p, [-1,-1,-1,-1,c])],
            ["Nullity", info.nullBasis.length]];
  }, change("-1, -1, 1}", c => "-1, -1, " + c + "}"));
  define("04A", [field("Last row, fourth entry", 1)], s => {
    const m = [...eye(4), [1,1,1,s]], info = reduce(m);
    return [["Dimensions", [m.length,m[0].length]], ["Rank", info.rank],
            ["Kernel basis", info.nullBasis], ["Left null test", apply(T(m), [-1,-1,-1,-1,1])]];
  }, change("{1, 1, 1, 1}", s => "{1, 1, 1, " + s + "}"));
  define("04B", [field("Entry in row 3, column 3", 1)], k => {
    const m = [[1,0,0,1,0],[0,1,0,0,1],[0,0,k,1,1]], info = reduce(m);
    return [["Rank", info.rank], ["Nullity", info.nullBasis.length], ["Kernel basis", info.nullBasis],
            ["M times basis columns", mul(m, T(info.nullBasis))]];
  }, change("{0, 0, 1, 1, 1}", k => "{0, 0, " + k + ", 1, 1}"));

  define("05A", [field("Basis entry p₂₂", -1)], q => {
    const p = [[1,1],[1,q]], a = [[0,1],[1,0]], info = reduce(p);
    if (!info.inverse) return [["Determinant", 0], ["Change of basis", "Impossible. The columns coincide."]];
    const d = mul(info.inverse, mul(a,p));
    return [["Determinant", info.det], ["P⁻¹AP", d], ["AP = PD", norm(diff(mul(a,p),mul(p,d))) < 1e-10]];
  }, (code, q) => {
    const copy = literal(code, "{1, -1}", "{1, " + q + "}");
    return q !== 1 ? copy : literal(copy, "d = LinearSolve[p, a . p];\n  {Det[p], d, a . p == p . d}",
      '{Det[p], Missing["DependentColumns"]}');
  });
  define("05B", [field("First entry", 3),field("Second entry", 1)], (x,y) => {
    const p = [[1,1],[1,-1]], c = reduce(p,[x,y]).solution, d = apply(diag([1,-1]),c);
    return [["B-coordinates", c], ["Reflected coordinates", d], ["Standard coordinates", apply(p,d)]];
  }, change("p, {3, 1}", (x,y) => "p, {" + x + ", " + y + "}"));

  define("06A", [field("Lower right entry", 3)], d => {
    const a = [[1,2],[1,d]];
    return [["Coefficients of 1, t, t²", [det2(a),-1-d,1]], ["Roots", eigen2(a)]];
  }, change("{1, 3}", d => "{1, " + d + "}"));
  define("06B", [field("Root sign (−1 or 1)", 1, -1, 1, 2)], sign => {
    const lambda = 2 + sign*Math.sqrt(3), v = [1,(lambda-1)/2];
    return [["Eigenvalue",lambda], ["Vector v",v], ["Av − λv",minus(apply(A,v),scale(v,lambda))]];
  }, change("2 + Sqrt[3]", sign => sign > 0 ? "2 + Sqrt[3]" : "2 - Sqrt[3]"));

  const shearEdit = change("b = {{2, 1}", t => "b = {{2, " + t + "}");
  define("07A", [field("Upper right entry of B", 1)], t => {
    const a = [[2,1],[0,3]], r = diff([[2,t],[0,2]],diag([2,2]));
    return [["A² − 5A + 6I",add(diff(mul(a,a),times(a,5)),diag([6,6]))],
            ["R = B − 2I", r], ["R²",mul(r,r)]];
  }, shearEdit);
  define("07B", [field("Second entry of v", 0)], y => {
    const m = [[3,4],[2,1]], v = [1,y], w = apply(m,v), orbit = T([v,w]);
    const info = reduce(orbit, apply(m,w));
    return [["Orbit determinant", info.det],
            ["Coordinates of M²v", info.rank === 2 ? info.solution : "Dependent orbit. The coordinates are not unique."],
            ["Factorization", "(t − 5)(t + 1)"], ["Eigenvalues", eigen2(m)]];
  }, change("v = {1, 0}", y => "v = {1, " + y + "}"));
  define("08A", [field("Upper right entry of B", 1)], t => {
    const b = [[2,t],[0,2]], d = diag([2,2]);
    return [["Eigenvalues of B", eigen2(b)], ["Eigenspace of B · dimension",reduce(diff(b,d)).nullBasis.length],
            ["Eigenspace of 2I · dimension",reduce(diff(d,d)).nullBasis.length]];
  }, shearEdit);
  define("08B", [field("Rotation multiplier", 1)], s => {
    const r = [[z(0),z(-s)],[z(s),z(0)]];
    const p = [[z(1),z(1)],[z(0,-1),z(0,1)]];
    const converted = T(T(p).map(v => capply(adjoint(p),capply(r,v)).map(w => cprod(w,z(.5)))));
    return [["Real roots of t² + s²", s === 0 ? [0] : []], ["Matrix over ℂ", converted]];
  }, (code,s) => literal(literal(code,"r = {{","r = ("+s+")*{{"),"t^2 + 1","t^2 + ("+s+")^2"));

  define("09A", [field("Imaginary coefficient in u", 1)], c => {
    const u = [z(1),z(0,c)], v = [z(1,1),z(2)];
    return [["Bilinear dot u · u",cdot(u,u)], ["Squared norm",inner(u,u)],
            ["⟨u,v⟩",inner(u,v)], ["Conjugate of ⟨v,u⟩",conjugate(inner(v,u))]];
  }, change("u = {1, I}", c => "u = {1, (" + c + ")*I}"));
  define("09B", [field("Frequency c", 1, 0, 8, .25)], c => {
    // Composite Simpson quadrature on [0,1]. The continuous norm of t² is known.
    const n = 4096;
    let cross = 0, square = 0;
    for (let i=0; i<=n; i++) {
      const t = i/n, g = t*Math.cos(c*t), w = (i===0 || i===n) ? 1 : i%2 ? 4 : 2;
      cross += w*t*t*g;
      square += w*g*g;
    }
    cross /= 3*n;
    square /= 3*n;
    const cosine = Math.max(-1, Math.min(1, cross/Math.sqrt(square/5)));
    return [["Squared norm of f", 1/5], ["Inner product",cross,true],
            ["Angle in degrees", Math.acos(cosine)*180/Math.PI,true]];
  }, change("Cos[t]", c => "Cos[" + c + "*t]"));

  define("10A", [field("First entry of v", 0),field("Second entry of v", 1)], (a,b) => {
    const u = [-2,3], v = [a,b], p = scale(u, dot(v,u)/dot(u,u)), r = minus(v,p);
    const result = [["Projection",p],["Residual",r]];
    if (norm(r) < 1e-12) return [...result, ["Normalization","Skip the zero residual. The span is one-dimensional."]];
    const q = orthonormal([u,v]);
    return [...result, ["QQᵀ",mul(q,T(q))]];
  }, change("v = {0, 1}", (a,b) => "v = {" + a + ", " + b + "}"));
  define("10B", [field("Midpoint samples", 100, 10, 500, 10)], n => {
    const samples = rows(n, j => {
      const t = (j+.5)/n;
      return [t*Math.exp(t),t*Math.cos(t),t*t*Math.sin(t)];
    });
    const vectors = T(samples).map(row => scale(row, 1/Math.sqrt(n)));
    const q = orthonormal(vectors);
    return [["First sample",samples[0],true], ["Orthonormality check QQᵀ",mul(q,T(q))]];
  }, (code,n) => literal(code.replaceAll("100",String(n)),"Transpose[samples]/10","Transpose[samples]/Sqrt["+n+"]"));

  define("11A", [field("Middle observation", 2, -8, 8, .5)], h => {
    const x = [[1,-1],[1,0],[1,1]], y = [1,h,4];
    const c = reduce(mul(T(x),x),apply(T(x),y)).solution, r = minus(y,apply(x,c));
    return [["Intercept and slope",c], ["Residual",r], ["Xᵀr",apply(T(x),r)], ["Squared error",dot(r,r)]];
  }, change("y = {1, 2, 4}", h => "y = {1, " + h + ", 4}"));
  define("11B", [field("Second entry of v", 2)], y => {
    const a = [[z(1),z(0,1)],[z(2),z(0)]], v = [z(1),z(y)], w = [z(0,1),z(1)];
    return [["⟨Av,w⟩",inner(capply(a,v),w)],["⟨v,A*w⟩",inner(v,capply(adjoint(a),w))]];
  }, change("v = {1, 2}", y => "v = {1, " + y + "}"));

  define("12A", [field("a",1),field("b",1),field("c",0),field("d",1)], (a,b,c,d) => {
    const m = [[a,b],[c,d]], comm = diff(mul(m,T(m)),mul(T(m),m));
    return [["MMᵀ − MᵀM",comm], ["Normal", norm(comm) === 0],
            ["Real solution families","c = b, or c = −b and a = d."]];
  }, (code,a,b,c,d) => literal(code, "Factor[m . j - j . m]",
    "(m . j - j . m) /. {a -> "+a+", b -> "+b+", c -> "+c+", d -> "+d+"}"));
  const symmetric = change("{{2, 1}, {1, 2}}", b => "{{2, " + b + "}, {" + b + ", 2}}");
  define("12B", [field("Off-diagonal entry",1)], b => {
    const a = [[2,b],[b,2]], q = times([[1,1],[1,-1]],1/Math.sqrt(2));
    return [["QᵀQ",mul(T(q),q)],["QᵀAQ",mul(mul(T(q),a),q)]];
  }, symmetric);

  define("13A", [field("First stretch",3,1,8),field("Second stretch",1,1,8)], (x,y) => {
    const a = [[0,-y],[x,0]], gram = mul(T(a),a);
    const h = diag([Math.sqrt(gram[0][0]),Math.sqrt(gram[1][1])]);
    const u = mul(a,reduce(h).inverse);
    return [["Positive factor H",h], ["Orthogonal factor U",u], ["UᵀU",mul(T(u),u)],
            ["UH = A",norm(diff(mul(u,h),a)) < 1e-10]];
  }, change("{{0, -1}, {3, 0}}", (x,y) => "{{0, -" + y + "}, {" + x + ", 0}}"));
  define("13B", [field("Second stretch",0,0,8)], y => {
    const h = diag([3,y]), a = mul([[0,-1],[1,0]],h), b = mul([[0,1],[1,0]],h);
    return [["UH",a],["WH",b],["Same product",norm(diff(a,b)) === 0]];
  }, change("{3, 0}", y => "{3, " + y + "}"));

  define("14A", [field("Off-diagonal entry",1,-5,5,.5)], b => {
    const a = [[2,b],[b,2]], s = svd(a);
    return [["Singular values",s.values],["Reconstruction minus A",diff(s.reconstruction,a)],
            ["Leading term",s.leading],["Frobenius error",norm(diff(a,s.leading))],
            ...(b === 0 ? [["Repeated singular value","The best rank-one approximation is not unique."]] : [])];
  }, symmetric);
  define("14B", [field("First stretch",3,0,8),field("Second stretch",1,0,8)], (x,y) => {
    const a = [[x,0],[0,y],[0,0]], s = svd(a);
    return [["Dimensions of Σ",[a.length,a[0].length]],["Singular values",s.values],
            ["Reconstruction minus A",diff(s.reconstruction,a)]];
  }, (code,x,y) => literal(code, "{{3, 0}, {0, 1}", "{{" + x + ", 0}, {0, " + y + "}")
      .replace("SingularValueList[a]", "Table[s[[k, k]], {k, 1, 2}]"));
  return book;
})();
