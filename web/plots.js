// The case numbers match the experiments in content/experiments.json.
// Each plot returns a numerical result and a description for the live caption.
const G = '#126159', R = '#983929', B = '#355878', Y = '#92611e', ink = '#302c27', grey = '#736f60', o = [0, 0], pi = Math.PI;
const fmt = x => String(Math.abs(x) < .00005 ? 0: +x.toFixed(4)).replace('-', '−');
const pair = v => '('+v.map(fmt).join(', ')+')';
const plus = (p, q) => p.map((a, i) => a+q[i]), scale = (a, p) => p.map(t => a*t), mag = p => Math.hypot(...p);
const seq = (n, f) => Array.from({length: n}, (_, k) => f(k));
const round = (a, b = 1, c = 1) => [b*Math.cos(a), c*Math.sin(a)];
const ring = (a, b) => seq(161, k => round(2*pi*k/160, a, b));
const ortho = ([x, y]) => [-y, x];
function plot(svg, n, vs, choice) {
  let [a, b, c] = vs, s = '', headline = '', text = '';
  let X = x => x, Yy = y => y;
  const pt = ([x, y]) => [+X(x).toFixed(2), +Yy(y).toFixed(2)];
  const path = (pts, col = G, w = 2, dash = '', fill = 'none') => {
    s += '<polyline points="'+pts.map(v => pt(v).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const dot = (v, col = R, r = 4.8) => {
    let [x, y] = pt(v);
    s += '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="#fffaf0" stroke-width="1.6"/>'
  };
  const label = (x, y, t, color = ink, size = 14, anchor = 'middle') => {
    s += '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" paint-order="stroke" stroke="#fcf9ef" stroke-width="3.5" stroke-linejoin="round">'+t+'</text>'
  };
  const tag = (p, t, color, dx = 12, dy = -11) => {
    let[x, y] = pt(p);
    label(Math.max(23, Math.min(437, x+dx)), Math.max(17, Math.min(260, y+dy)), t, color, 16)
  };
  function vector(v, col = G, dashed = false, base = o) {
    let [x, y] = pt(v), [x0, y0] = pt(base), m = Math.hypot(x-x0, y-y0);
    if (m < 2) {
      dot(v, col);
      return
    }
    const r = Math.min(11, m*.44), t = Math.atan2(y-y0, x-x0);
    path([base, v], col, 3, dashed ? '7 5': '');
    s += '<path fill="'+col+'" d="M'+x+' '+y+' L'+(x-r*Math.cos(t-.45))+' '+(y-r*Math.sin(t-.45))+' L'+(x-r*Math.cos(t+.45))+' '+(y-r*Math.sin(t+.45))+'Z"/>';
  }
  function axes(x0, x1, y0, y1, sx = 1, sy = 1, xname = 'x', yname = 'y', equal = true) {
    let k = 398/(x1-x0), j = 218/(y1-y0);
    if (equal) k = j = Math.min(j, k);
    X = x => 230+k*(x-(x1+x0)/2);
    Yy = y => 133-j*(y-(y1+y0)/2);
    for (let i = Math.ceil(x0/sx); i <= x1/sx; i++) {
      const x = i*sx;
      path([[x, y0], [x, y1]], '#dad9c8', 1);
      if (i) label(X(x), Yy(0)+17, fmt(x), grey, 13)
    }
    for (let i = Math.ceil(y0/sy); i <= y1/sy; i++) {
      const y = i*sy;
      path([[x0, y], [x1, y]], '#dad9c8', 1);
      if (i) label(X(0)-7, Yy(y)+4, fmt(y), grey, 13, 'end')
    }
    path([[x0, 0], [x1, 0]], '#858779', 1.2);
    path([[0, y0], [0, y1]], '#858779', 1.2);
    label(X(x1)+13, Yy(0)+4, xname, ink, 15);
    label(X(0), Yy(y1)-8, yname, ink, 15);
  }
  function matrix(m, xx, yy, caption) {
    const w = m[0].length*43, h = m.length*30;
    s += '<path d="M'+(xx+8)+' '+yy+' h-8 v'+h+' h8 M'+(xx+w-8)+' '+yy+' h8 v'+h+' h-8" fill="none" stroke="'+ink+'" stroke-width="1.8"/>';
    m.forEach((row, i) => row.forEach((x, j) => label(xx+21.5+j*43, yy+20+i*30, fmt(x), x === 0 ? grey: i === j ? R: G, 18)));
    label(xx+w/2, yy+h+24, caption, ink, 16)
  }
  switch (n) {

    // When does a basis collapse?
    case 0: {
      axes(-1.1, 4.1, Math.min(-.62, a-.38), Math.max(1.75, a+1.45));
      const u = [2, 1], v = [1, a], w = plus(u, v), d = 2*a-1;
      path([o, u, w, v, o], G, 1.5, '', d >= 0 ? '#1b756421': '#b0493026');
      for (let j = 1; j < 6; j++) {
        let i = scale(j/6, u), k = scale(j/6, v);
        path([i, plus(i, v)], G, .85);
        path([k, plus(k, u)], G, .85)
      }
      path([u, w, v], B, 1.7, '4 4');
      vector(u, G);
      vector(v, R);
      dot(w, B, 4);
      tag(u, 'u', G, 17, 7);
      tag(v, 'v', R, -15, -7);
      tag(w, 'u + v', B, 26, -7);
      headline = 'det [u  v] = '+fmt(d);
      text = d === 0 ? 'The arrows share a line. The area is zero, so one direction has been lost.': 'The parallelogram has area '+fmt(Math.abs(d))+'. The ordered pair turns '+(d > 0 ? 'counterclockwise.': 'clockwise.');
      break
    }

    // A quarter-turn in the complex plane
    case 1: {
      const z = [a, b];
      let w = z;
      const rad = Math.max(3, Math.ceil(mag(z)+.2));
      axes(-rad, rad, -rad, rad, rad > 4 ? 2: 1, rad > 4 ? 2: 1, 'Re', 'Im');
      path(ring(mag(z), mag(z)), '#b6a77a', 1.6, '5 4');
      for (let j = 0; j < c; j++) {
        const v = ortho(w);
        path([w, v], Y, 1.6, '5 4');
        dot(v, Y, 4);
        w = v
      }
      vector(z, G);
      vector(w, R, true);
      tag(z, 'z', G, -13, 18);
      tag(w, 'iᵏz', R);
      headline = 'iᵏz = '+pair(w);
      text = 'Squared length = '+fmt(a*a+b*b)+'. '+(mag(z) === 0 ? 'Zero stays fixed and has no direction.': 'The dashed arrow has turned '+(c*90)+'° counterclockwise.');
      break
    }

    // A line through the origin
    case 2: {
      axes(-2, 2, -8, 8, .5, 2, 'x₄', 'x₃', false);
      const t0 = (-8-a)/5, t1 = (8-a)/5;
      path([[-1.6, -8], [1.6, 8]], grey, 1.7, '5 4');
      path([[t0, -8], [t1, 8]], G, 3);
      dot(o, ink);
      dot([0, a], R);
      dot([0, 2*a], B, 3.9);
      headline = 'x₃ = 5x₄ '+(a === 0 ? '': a > 0 ? '+ '+a: '− '+Math.abs(a));
      text = a === 0 ? 'The line passes through zero. Linear combinations stay on it.': 'At x₄ = 0, the point has x₃ = '+fmt(a)+'. Doubling gives '+fmt(2*a)+', off this line. The dashed line is the case b = 0.';
      break
    }

    // From differences to running totals
    case 3: {
      let v = [2, a, 3, 1], w = v.map((_, i) => v.slice(0, i+1).reduce((t, x) => t+x, 0));
      axes(0, 4.6, -4, 10, 1, 2, 'j', 'value', false);
      [v, w].forEach((q, j) => {
        let pts = q.map((u, i) => [i+1, u]);
        path(pts, j ? R: G, 2, j ? '6 3': '');
        pts.forEach(p => dot(p, j ? R: G))
      });
      headline = 'B-coordinates = '+pair(w);
      text = 'Solid x = '+pair(v)+'. Dashed running totals give c. The first entry is fixed. The last three totals move together.';
      break
    }

    // Four independent columns?
    case 4: {
      const m = seq(5, i => seq(4, j => (i === 4 || i === j) ? (j === 3 ? a: 1): 0));
      matrix(m, 52, 37, 'Matrix of T');
      matrix(m.map(r => [r[3]]), 331, 37, 'T(e₄)');
      label(266, 118, '→', Y, 32);
      const r = a === 0 ? 3: 4;
      headline = 'Rank '+r+'   ·   Nullity '+(4-r);
      text = 'The target has dimension 5. '+(a === 0 ? 'The last column is zero, so the kernel is the line spanned by e₄.': 'The first four rows already give four pivots. The map is injective and misses at least one direction.');
      break
    }

    // A reflection in two coordinate systems
    case 5: {
      const p = [a+b, a-b], q = [a-b, a+b];
      axes(-4.5, 4.5, -4.5, 4.5, 2, 2);
      path([[-4, -4], [4, 4]], grey, 1.6, '5 5');
      path([p, q], Y, 1.7, '4 3');
      vector(p, G);
      vector(q, R, true);
      tag(p, 'x', G, -13, 16);
      tag(q, 'Tx', R);
      headline = 'x = '+pair(p)+'   ·   Tx = '+pair(q);
      text = 'In B, '+pair([a, b])+' becomes '+pair([a, -b])+'. '+(b === 0 ? 'This vector is fixed.': 'The segment joining the two tips is perpendicular to y = x.');
      break
    }

    // Align an arrow with its image
    case 6: {
      if (choice) a = (1+(choice === 1 ? -1: 1)*Math.sqrt(3))/2;
      const v = [1, a], w = [1+2*a, 1+3*a], d = 1+2*a-2*a*a;
      const lim = Math.max(1.55, Math.max(...w.map(Math.abs))+.45), tick = lim < 2 ? .5 : lim >= 4 ? 2 : 1;
      axes(-lim, lim, -lim, lim, tick, tick);
      const q = scale(.98*lim/mag(v), v);
      path([scale(-1, q), q], grey, 1.5, '5 4');
      if (mag(w) > mag(v)) {
        vector(w, R, true);
        vector(v, G)
      } else {
        vector(v, G);
        vector(w, R, true)
      }
      tag(v, 'v', G, -12, 18);
      tag(w, 'Av', R, 16, -11);
      headline = 'm ≈ '+fmt(a)+'   ·   det[v, Av] ≈ '+fmt(d);
      text = choice ? 'Exact slope (1 '+(choice === 1 ? '−': '+')+' √3)/2. The arrows align, with eigenvalue 2 '+(choice === 1 ? '−': '+')+' √3.': 'Dashed Av = '+pair(w)+'. The condition is 1 + 2m − 2m² = 0. A rounded reading alone cannot prove equality.';
      break
    }

    // A repeated eigenvalue
    case 7: {
      axes(-3.4, 3.4, -1.5, 2, 1, 1);
      vector([0, 1], G);
      tag([0, 1], 'e₂', G);
      vector([a, 0], R, true);
      dot(o, B);
      headline = '(B − 2I)e₂ = '+pair([a, 0]);
      text = 'The second image is (0, 0). '+(a === 0 ? 'B is 2I. The first difference is already the zero map.': 'The dashed image is a nonzero multiple of e₁. The second application kills e₁.');
      break
    }

    // Rotate a real line
    case 8: {
      const w = round(a*pi/180, 2, 2);
      axes(-3, 3, -2.7, 2.7);
      path(ring(2, 2), grey, 1.4, '5 5');
      path([scale(-1, w), w], Y, 1.5, '4 3');
      vector([2, 0], G);
      vector(w, R, true);
      tag(w, 'Rv', R);
      headline = 'Rθ(2,0) ≈ '+pair(w);
      text = a%180 === 0 ? 'The x-axis is invariant. In fact every line through zero is invariant.': 'The image leaves the x-axis. Every real line turns through the same angle, so no real line is invariant.';
      break
    }

    // Angle between two functions
    case 9: {
      const f = t => t*t, g = t => t*Math.cos(a*t);
      axes(0, 1.05, -1, 1, .2, .5, 't', 'value', false);
      [f, g].forEach((k, i) => path(seq(201, j => [j/200, k(j/200)]), i ? R: G, 2.8, i ? '7 4': ''));
      let inner = 0, norm = 0;
      for (let j = 0; j < 2000; j++) {
        let t = (j+.5)/2000;
        inner += f(t)*g(t)/2000;
        norm += g(t)**2/2000
      }
      let angle = Math.acos(Math.max(-1, Math.min(1, inner/Math.sqrt(norm/5))))*180/pi;
      headline = '⟨f,g⟩ ≈ '+fmt(inner)+'   ·   angle ≈ '+fmt(angle)+'°';
      text = 'Solid f(t) = t² and dashed g(t) = t cos('+fmt(a)+'t). Midpoint estimates use 2,000 subintervals on [0,1].';
      break
    }

    // Split a vector into two pieces
    case 10: {
      let u = [-2, 3], v = [a, b], p = scale((-2*a+3*b)/13, u), r = plus(v, scale(-1, p));
      axes(-5, 5, -4.5, 4.5, 1, 1);
      path([scale(-1.45, u), scale(1.45, u)], grey, 1.6, '5 4');
      vector(u, B);
      vector(v, G);
      vector(p, Y);
      vector(v, R, true, p);
      dot(p, Y);
      headline = 'Projection ≈ '+pair(p);
      text = 'v = '+pair(v)+'. The dashed residual v − p ≈ '+pair(r)+'. '+(3*a+2*b === 0 ? 'The residual vanishes. Skip normalization.': 'It is perpendicular to u = (−2, 3).');
      break
    }

    // Fit three observations
    case 11: {
      let h = (5+a)/3, pts = [[-1, 1], [0, a], [1, 4]];
      axes(-1.25, 1.25, -.5, 5.5, .5, 1, 'x', 'y', false);
      path([[-1.2, h-1.8], [1.2, h+1.8]], G, 3);
      pts.forEach(([x, y]) => {
        path([[x, y], [x, h+1.5*x]], R, 2, '4 4');
        dot([x, y], R)
      });
      headline = 'ŷ ≈ '+fmt(h)+' + 1.5x';
      text = 'Sum of squared residuals ≈ '+fmt((2*a-5)**2/6)+'. '+(a === 2.5 ? 'All three points are collinear.': 'Only the intercept changes. The middle observation has x = 0.');
      break
    }

    // Locate the normal matrices
    case 12: {
      let u = 1-a*a, v = (1-b)*(a-1), normal = u === 0 && v === 0;
      matrix([[1, 1], [a, b]], 68, 88, 'A');
      matrix([[u, v], [v, -u]], 296, 88, 'AAᵀ − AᵀA');
      label(223, 125, '→', Y, 32);
      headline = normal ? (a === 1 ? 'Symmetric and normal': 'Normal and nonsymmetric'): 'Not normal';
      text = normal ? 'Both diagonal and off-diagonal conditions hold. '+(a === 1 ? 'Any d works here.': 'The two diagonal entries of A agree.'): 'At least one entry of the commutator survives. Set c = 1 or try c = −1 with d = 1.';
      break
    }

    // Stretch, then rotate
    case 13: {
      axes(-3.6, 3.6, -3.55, 3.55);
      path(ring(1, 1), grey, 1.7);
      path(ring(3, a), R, 2.4, '5 4');
      path(ring(3, a).map(ortho), G, 3);
      const v = round(b*pi/180), w = [3*v[0], a*v[1]];
      vector(w, R, true);
      vector(ortho(w), G);
      headline = '‖Hx‖ = ‖UHx‖ ≈ '+fmt(mag(w));
      text = 'Hx ≈ '+pair(w)+'. The quarter-turn gives '+pair(ortho(w))+'. '+(a === 0 ? 'Both ellipses have collapsed to segments.': 'The two ellipses have the same semiaxis lengths.');
      break
    }

    // Remove the shorter axis
    case 14: {
      const q = Math.sqrt(.5), u = [q, q], v = [q, -q], t = b*pi/180;
      let w = round(t), k = scale(3*q*(w[0]+w[1]), u), z = plus(k, scale(a*q*(w[0]-w[1]), v));
      axes(-3.55, 3.55, -3.55, 3.55);
      path(ring(1, 1), grey, 1.3, '5 4');
      path(ring(3, a).map(([x, y]) => plus(scale(x, u), scale(y, v))), G, 2.7);
      path([scale(-3, u), scale(3, u)], Y, 2.3);
      vector(w, B);
      vector(z, G);
      path([k, z], R, 3, '3 4');
      dot(k, Y);
      dot(z, G);
      headline = 'Loss on this input ≈ '+fmt(mag(plus(z, scale(-1, k))));
      text = 'Unit input ≈ '+pair(w)+'. Full image ≈ '+pair(z)+'. Rank-one image ≈ '+pair(k)+'. The maximum loss over unit inputs is '+fmt(a)+'.';
      break
    }
  }
  svg.innerHTML = s;
  return [headline, text];
}
