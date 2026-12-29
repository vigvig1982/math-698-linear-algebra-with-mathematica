/* Matrix operations in the editor. Share the book's pivoting and SVD routines. */
function wlLinear(v) {
  const {tick,fail,list,real,number,integer,z,re,im,conj,abs,vector,matrix,mapped,add,sub,
    mul,div,sum,complex,symbolic,equal} = v;
  const {rows,eye,transpose:T,apply,reduce,norm,diag} = algebra;
  function requireMatrix(x,square=false) {
    if (!matrix(x)) fail("Enter a rectangular list of rows, for example {{1, 2}, {3, 4}}.");
    if (square && x.length !== x[0].length) fail("This operation requires a square matrix.");
    if (x.length > 500 || x[0].length > 500) fail("Use at most 500 rows or columns.");
    return x;
  }
  function small(x,square=false) {
    requireMatrix(x,square);
    if (x.length > 12 || x[0].length > 12) fail("Use at most 12 rows and 12 columns for this operation.");
    return x;
  }
  function numeric(x,square=false) {
    small(x,square);
    if (!x.every(row=>row.every(real))) fail("This operation requires a matrix of real numbers.");
    return x;
  }
  function dot(a,b) {
    tick();
    const left = vector(a), right = vector(b);
    const x = left ? [a] : requireMatrix(a);
    const y = right ? [b] : T(requireMatrix(b));
    if (x[0].length !== y[0].length) fail("Dot needs matching inner dimensions. Check Dimensions for each factor.");
    tick(x.length*y.length*(1+x[0].length));
    const values = x.map(row=>y.map(col=>sum(row.map((s,j)=>mul(s,col[j])))));
    return left ? (right ? values[0][0] : values[0]) : right ? values.map(row=>row[0]) : values;
  }
  function determinant(x) {
    small(x,true);
    if (x.every(row=>row.every(real))) return number(reduce(x).det);
    if (x.length > 5) fail("Symbolic or complex determinants are supported up to 5 × 5.");
    if (x.length === 1) return x[0][0];
    return sum(x[0].map((a,j)=>mul(mul(j%2 ? -1 : 1,a),
      determinant(x.slice(1).map(row=>row.filter((_,i)=>j!==i))))));
  }
  function solve(a,b) {
    small(a);
    if (matrix(b)) return T(T(b).map(col=>solve(a,col)));
    if (!vector(b) || b.length !== a.length) fail("The right-hand side needs one entry per row.");
    let result;
    if (a.flat().some(complex) || b.some(complex)) {
      const p = a.map(r=>[...r.map(re),...r.map(c=>-im(c))]);
      const q = a.map(r=>[...r.map(im),...r.map(re)]);
      const s = reduce(p.concat(q),b.map(re).concat(b.map(im))).solution;
      if (s) result = rows(a[0].length,i=>z(s[i],s[i+a[0].length]));
    } else result = reduce(numeric(a),b.map(number)).solution;
    if (!result) fail("No solution at the numerical tolerance. Check the rank and the right-hand side.");
    return result;
  }
  function inverse(a) {
    small(a,true);
    if (a.flat().some(complex)) return solve(a,eye(a.length));
    return reduce(numeric(a)).inverse || fail("The matrix is singular at the numerical tolerance. Try NullSpace or RowReduce.");
  }
  function orthogonalize(a) {
    requireMatrix(a);
    const q = [];
    for (const row of a) {
      let r = row;
      for (let pass=0;pass<2;pass++) for (const b of q) r = sub(r,mul(dot(r,b.map(conj)),b));
      const n = length(r);
      q.push(n < 1e-11 ? r.map(()=>0) : div(r,n));
    }
    return q;
  }
  function length(x,option) {
    if (vector(x)) return Math.hypot(...x.map(abs));
    if (matrix(x)) return option === "Frobenius" ? Math.hypot(...x.flat().map(abs)) :
      algebra.svd(numeric(x)).values[0];
    return abs(x);
  }
  function normalize(x) {
    const d = length(x);
    if (!d) return x;
    return div(x,d);
  }
  function decomposition(a) {
    const svd = algebra.svd(numeric(a)), m = a.length, n = a[0].length;
    const columns = [];
    for (let j=0;j<svd.values.length;j++) {
      if (svd.values[j] === 0) break;
      columns.push(algebra.scale(svd.images[j],1/svd.values[j]));
    }
    // Complete an orthonormal basis, including for rectangular matrices of deficient rank.
    for (let r of eye(m)) {
      if (columns.length === m) break;
      for (let pass=0;pass<2;pass++) for (const q of columns)
        r = algebra.minus(r,algebra.scale(q,algebra.dot(q,r)));
      if (norm(r) > 1e-10) columns.push(algebra.scale(r,1/norm(r)));
    }
    const s = rows(m,i=>rows(n,j=>i===j ? svd.values[i] : 0));
    return [T(columns),s,T(svd.axes)];
  }
  function pseudoInverse(a) {
    const [u,s,w] = decomposition(a);
    const tol = 1e-11*Math.max(1,s[0][0]);
    const d = T(s).map(row=>row.map(x=>x>tol ? 1/x : 0));
    return algebra.mul(algebra.mul(w,d),T(u));
  }
  function spectrum(a,valuesOnly=false) {
    numeric(a,true);
    const n = a.length;
    if (!equal(a,T(a))) {
      if (n !== 2) {
        const triangular = [a,T(a)].some(m=>m.every((r,i)=>r.slice(0,i).every(x=>x===0)));
        if (triangular && valuesOnly) return [a.map((r,i)=>r[i]).sort((p,q)=>abs(q)-abs(p))];
        fail("For this eigensystem, use a real symmetric matrix or a real 2 × 2 matrix.");
      }
      const values = algebra.eigen2(a).map(x=>real(x) ? x : z(x.re,x.im)).sort((p,q)=>abs(q)-abs(p));
      const vectors = values.map((w,i)=>{
        if (i && equal(w,values[0])) return [0,0];
        const options = [[a[0][1],sub(w,a[0][0])],[sub(w,a[1][1]),a[1][0]]];
        return normalize(options.sort((x,y)=>length(y)-length(x))[0]);
      });
      return [values,vectors];
    }
    // Jacobi rotations for a real symmetric matrix.
    let d = a.map(r=>r.slice()), u = eye(n);
    const tolerance = 1e-13*Math.max(1,norm(a));
    for (let pass=0;pass<60;pass++) {
      let changed = false;
      for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) {
        if (Math.abs(d[i][j]) <= tolerance) continue;
        const angle = .5*Math.atan2(2*d[i][j],d[j][j]-d[i][i]);
        const c = Math.cos(angle), s = Math.sin(angle);
        const rotate = matrix => {
          for (const row of matrix) {
            const x = row[i], y = row[j];
            row[i] = c*x-s*y;
            row[j] = s*x+c*y;
          }
        };
        rotate(d); d = T(d); rotate(d); d = T(d); rotate(u);
        changed = true;
      }
      if (!changed) break;
    }
    const order = rows(n,i=>i).sort((i,j)=>Math.abs(d[j][j])-Math.abs(d[i][i]));
    return [order.map(i=>d[i][i]),order.map(i=>u.map(row=>row[i]))];
  }
  function matrixPower(a,p) {
    small(a,true);
    if (p === .5) {
      if (!equal(a,T(a))) fail("Square roots here require a real symmetric positive semidefinite matrix.");
      const [values,basis] = spectrum(a);
      if (values.some(d=>d < -1e-10)) fail("This matrix has a negative eigenvalue.");
      return dot(dot(T(basis),diag(values.map(d=>Math.sqrt(Math.max(0,d))))),basis);
    }
    integer(p,-100,100);
    if (p < 0) return matrixPower(inverse(a),-p);
    let product = eye(a.length);
    while (p) {
      if (p%2) product = dot(product,a);
      p = Math.floor(p/2);
      if (p) a = dot(a,a);
    }
    return product;
  }
  const ops = new Map(Object.entries({
    Dot:(a,b)=>dot(a,b), Det:determinant, Inverse:inverse, PseudoInverse:pseudoInverse,
    LinearSolve:solve, LeastSquares:(a,b)=>dot(pseudoInverse(a),b),
    MatrixRank:a=>reduce(numeric(a)).rank, RowReduce:a=>reduce(numeric(a)).rref,
    NullSpace:a=>reduce(numeric(a)).nullBasis, MatrixPower:matrixPower,
    IdentityMatrix:n=>eye(integer(n,1,100)),
    DiagonalMatrix:x=>vector(x) && x.length <= 100 ? diag(x) : fail("Use a vector of up to 100 entries."),
    Diagonal:a=>requireMatrix(a).slice(0,a[0].length).map((row,i)=>row[i]),
    Tr:a=>sum(small(a,true).map((r,i)=>r[i])),
    Transpose:a=>T(requireMatrix(a)), ConjugateTranspose:a=>v.unary("Conjugate",T(requireMatrix(a))),
    Eigenvalues:a=>spectrum(a,true)[0], Eigenvectors:a=>spectrum(a)[1], Eigensystem:a=>spectrum(a),
    CharacteristicPolynomial:(a,x)=>v.expand(determinant(sub(small(a,true),mul(x,eye(a.length))))),
    SingularValueList:a=>algebra.svd(numeric(a)).values.filter(s=>s>0),
    SingularValueDecomposition:decomposition, Norm:length, Normalize:normalize,
    Orthogonalize:orthogonalize,
    Cross:(a,b)=>{
      if (!vector(a) || !vector(b) || a.length!==3 || b.length!==3) fail("Cross needs two three-dimensional vectors.");
      return rows(3,i=>sub(mul(a[(i+1)%3],b[(i+2)%3]),mul(a[(i+2)%3],b[(i+1)%3])));
    },
    Outer:(a,b)=>a.map(s=>mul(s,b))
  }));
  return {ops,dot,small,normalize,determinant};
}
