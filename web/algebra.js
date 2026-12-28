/* Small, dependency-free numeric routines. All matrices use row-major arrays. */
const algebra = (() => {
  const rows = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
  const eye = n => rows(n, i => rows(n, j => Number(i === j)));
  const dot = (x, y) => x.reduce((sum, value, i) => sum + value * y[i], 0);
  const scale = (x, a) => x.map(value => a * value);
  const minus = (x, y) => x.map((value, j) => value - y[j]);
  const transpose = a => a[0].map((_, j) => a.map(row => row[j]));
  const apply = (a, v) => a.map(row => dot(row, v));
  const mul = (a, b) => transpose(applyColumns(a, transpose(b)));
  const applyColumns = (a, vectors) => vectors.map(v => apply(a, v));
  const diff = (a, b) => a.map((row, i) => minus(row, b[i]));
  const diag = values => values.map((v, i) => values.map((_, j) => i === j ? v : 0));
  const norm = a => Math.hypot(...a.flat());
  const outer = (x, y) => x.map(s => scale(y, s));
  const add = (a, b) => a.map((row, i) => row.map((v, j) => v + b[i][j]));
  const times = (a, s) => a.map(row => scale(row, s));
  const det2 = a => a[0][0] * a[1][1] - a[0][1] * a[1][0];

  // Gauss–Jordan with partial pivoting. Apply the same operations to I and b.
  function reduce(a, rhs = null) {
    const m = a.length, n = a[0].length, unit = eye(m);
    const tolerance = 1e-11 * Math.max(1, ...a.flat().map(Math.abs));
    const work = a.map((row, i) => [...row, ...unit[i], rhs ? rhs[i] : 0]);
    const pivots = [];
    let product = 1;
    for (let col = 0; col < n; col++) {
      const k = pivots.length;
      if (k === m) break;
      let pivot = k;
      for (let r = k + 1; r < m; r++) {
        if (Math.abs(work[r][col]) > Math.abs(work[pivot][col])) pivot = r;
      }
      if (Math.abs(work[pivot][col]) <= tolerance) continue;
      if (pivot !== k) {
        [work[pivot], work[k]] = [work[k], work[pivot]];
        product = -product;
      }
      const d = work[k][col];
      product *= d;
      work[k] = scale(work[k], 1 / d);
      for (let r = 0; r < m; r++) {
        if (r !== k) work[r] = minus(work[r], scale(work[k], work[r][col]));
      }
      pivots.push(col);
    }
    const rank = pivots.length;
    const rref = work.map(row => row.slice(0, n));
    const nullBasis = [];
    for (let free = 0; free < n; free++) {
      if (pivots.includes(free)) continue;
      const v = rows(n, j => Number(j === free));
      pivots.forEach((col, i) => v[col] = -rref[i][free]);
      nullBasis.push(v);
    }
    const particular = Array(n).fill(0);
    pivots.forEach((col, i) => particular[col] = work[i][n + m]);
    const mismatch = rhs && norm(minus(apply(a, particular), rhs)) >
      1e-9 * Math.max(1, norm(rhs), norm(a) * norm(particular));
    return {
      rank, nullBasis, rref,
      det: m !== n ? null : rank === n ? product : 0,
      inverse: m === n && rank === n ? work.map(row => row.slice(n, n + m)) : null,
      solution: !rhs || mismatch ? null : particular
    };
  }

  // Modified Gram–Schmidt with a second pass for nearly parallel samples.
  function orthonormal(vectors) {
    const q = [];
    for (const v of vectors) {
      let w = v.slice();
      for (let pass = 0; pass < 2; pass++) {
        for (const u of q) w = minus(w, scale(u, dot(u, w)));
      }
      if (norm(w) < 1e-12) throw Error("A zero residual has no unit direction.");
      q.push(scale(w, 1 / norm(w)));
    }
    return q;
  }

  // One-sided Jacobi sweeps. Return the orthogonalized columns Av and right
  // singular vectors v together so reconstruction does not divide by zero.
  function svd(a) {
    const cols = transpose(a), n = cols.length, right = eye(n);
    const floor = 1e-14 * norm(a);
    function turn(vectors, i, j, c, s) {
      const u = vectors[i], v = vectors[j];
      vectors[i] = u.map((x, k) => c*x - s*v[k]);
      vectors[j] = u.map((x, k) => s*x + c*v[k]);
    }
    for (let pass = 0; pass < 60; pass++) {
      let changed = false;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const x = cols[i], y = cols[j];
          const xx = dot(x, x), yy = dot(y, y), xy = dot(x, y);
          if (Math.min(xx, yy) <= floor*floor || Math.abs(xy) <= 1e-14 * Math.sqrt(xx*yy)) continue;
          const theta = .5 * Math.atan2(2*xy, yy - xx);
          const c = Math.cos(theta), s = Math.sin(theta);
          turn(cols, i, j, c, s);
          turn(right, i, j, c, s);
          changed = true;
        }
      }
      if (!changed) break;
    }
    const parts = cols.map((v, i) => ({sigma: norm(v), term: outer(v, right[i]), axis: right[i], image: v}));
    parts.sort((x, y) => y.sigma - x.sigma);
    const keep = parts.slice(0, Math.min(n, a.length));
    return {
      values: keep.map(item => item.sigma <= floor ? 0 : item.sigma),
      axes: parts.map(item => item.axis),
      images: keep.map(item => item.image),
      leading: keep[0].term,
      reconstruction: keep.map(item => item.term).reduce(add)
    };
  }

  const complex = (x, y = 0) => ({re: x, im: y});
  const conjugate = z => complex(z.re, -z.im);
  const cprod = (z, w) => complex(z.re*w.re-z.im*w.im, z.re*w.im+z.im*w.re);
  const csum = (z, w) => complex(z.re+w.re, z.im+w.im);
  const cdot = (u, v) => u.map((z, i) => cprod(z, v[i])).reduce(csum);
  const inner = (u, v) => cdot(u, v.map(conjugate));
  const capply = (a, v) => a.map(row => cdot(row, v));
  const adjoint = a => transpose(a).map(row => row.map(conjugate));

  function eigen2(a) {
    const mean = (a[0][0] + a[1][1]) / 2;
    const disc = ((a[0][0] - a[1][1]) / 2) ** 2 + a[0][1]*a[1][0];
    if (disc < 0) return [complex(mean, Math.sqrt(-disc)), complex(mean, -Math.sqrt(-disc))];
    const first = mean + (mean < 0 ? -1 : 1)*Math.sqrt(disc);
    return [first, first === 0 ? 0 : det2(a) / first].sort((x, y) => y-x);
  }

  function shear(t) {
    const a = [[2, t], [0, 2]], shifted = diff(a, diag([2, 2]));
    return {
      matrix: a, rank: reduce(shifted).rank, square: mul(shifted, shifted),
      gram: mul(transpose(a), a), values: svd(a).values, area: Math.PI * Math.abs(det2(a))
    };
  }

  return {rows, eye, dot, scale, minus, transpose, apply, mul, diff, diag, norm, add,
          times, det2, reduce, orthonormal, svd, complex, conjugate, cprod, cdot,
          inner, capply, adjoint, eigen2, shear};
})();
