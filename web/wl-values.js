/* Scalar, list and symbolic arithmetic. Each run owns its budget and values. */
function wlValues() {
  const fail = message => { throw Error(message); };
  let remaining = 2400000;
  function tick(n=1) {
    remaining -= n;
    if (remaining < 0) fail("This calculation is too large. Try fewer terms or a smaller matrix.");
  }
  const list = Array.isArray;
  const real = x => typeof x === "number" && Number.isFinite(x);
  const complex = x => x?.kind === "complex";
  const symbol = x => x?.kind === "symbol";
  const symbolic = x => symbol(x) || x?.kind === "expression";
  const sym = name => ({kind:"symbol",name});
  const expression = (op,a,b) => ({kind:"expression",op,a,b});
  const number = x => real(x) ? x : fail("Expected a finite real number. Check the values and domains.");
  const integer = (x,min,max) => Number.isInteger(x) && x >= min && x <= max ? x :
    fail("Use an integer from "+min+" to "+max+".");
  const z = (re,im) => number(im) === 0 ? number(re) : {kind:"complex",re:number(re),im};
  const re = x => complex(x) ? x.re : number(x);
  const im = x => complex(x) ? x.im : 0;
  const conj = x => complex(x) ? z(x.re,-x.im) : number(x);
  const abs = x => complex(x) ? Math.hypot(x.re,x.im) : Math.abs(number(x));
  const vector = x => list(x) && x.every(v => !list(v));
  const matrix = x => list(x) && x.length > 0 && vector(x[0]) && x[0].length > 0 &&
    x.every(row => vector(row) && row.length === x[0].length);
  function size(value,limit=30000) {
    let count = 0;
    function visit(x,depth) {
      if (++count > limit || depth > 90) fail("This result is too large or deeply nested. Use a smaller example.");
      if (list(x)) for (const v of x) visit(v,depth+1);
      else if (x?.kind === "expression") { visit(x.a,depth+1); visit(x.b,depth+1); }
      else if (x?.kind === "rule") visit(x.value,depth+1);
      else if (x?.kind === "plot") count += 2200;
      else if (typeof x === "string") count += x.length;
    }
    visit(value,0);
    tick(count);
    return count;
  }
  function mapped(x,f) { tick(); return list(x) ? x.map(a => mapped(a,f)) : f(x); }
  function thread(a,b,fn) {
    tick();
    if (list(a) && list(b)) {
      if (a.length !== b.length) fail("The two lists must have matching lengths.");
      return a.map((x,i) => thread(x,b[i],fn));
    }
    if (list(a)) return a.map(x => thread(x,b,fn));
    if (list(b)) return b.map(y => thread(a,y,fn));
    return fn(a,b);
  }
  function binary(op,a,b) {
    return thread(a,b,(x,y) => {
      if (op === "/" && y === 0) fail("Division by zero is undefined.");
      if (symbolic(x) || symbolic(y)) {
        if ((op === "+" || op === "-") && y === 0) return x;
        if (op === "+" && x === 0) return y;
        if (op === "*" && (x === 0 || y === 0)) return 0;
        if (op === "*" && x === 1) return y;
        if (["*","/","^"].includes(op) && y === 1) return x;
        if (op === "^" && y === 0) return 1;
        return expression(op,x,y);
      }
      const u = re(x), v = im(x), w = re(y), t = im(y);
      if (op === "+") return z(u+w,v+t);
      if (op === "-") return z(u-w,v-t);
      if (op === "*") return z(u*w-v*t,u*t+v*w);
      if (op === "/") {
        if (t === 0) return z(u/w,v/w);
        return z((u*w+v*t)/(w*w+t*t),(v*w-u*t)/(w*w+t*t));
      }
      if (op === "^") {
        if (v && !t && Number.isInteger(w) && w >= 1 && w <= 64) {
          let p = x;
          for (let j=1;j<w;j++) p = binary("*",p,x);
          return p;
        }
        if (t) fail("Use a real exponent.");
        if (!u && !v && w <= 0) fail("This power of zero is undefined.");
        if (v === 0 && (u >= 0 || Number.isInteger(w))) return number(Math.pow(u,w));
        if (w === .5 && v === 0) return z(0,Math.sqrt(-u));
        const mag = Math.pow(abs(x),w), angle = w*Math.atan2(v,u);
        return z(mag*Math.cos(angle),mag*Math.sin(angle));
      }
      fail("Unsupported operation.");
    });
  }
  const add = (a,b) => binary("+",a,b);
  const sub = (a,b) => binary("-",a,b);
  const mul = (a,b) => binary("*",a,b);
  const div = (a,b) => binary("/",a,b);
  const pow = (a,b) => binary("^",a,b);
  const sum = xs => xs.reduce(add,0);
  function equal(a,b) {
    tick();
    if (list(a) || list(b)) {
      if (!list(a) || !list(b) || a.length !== b.length) return false;
      const checks = a.map((v,i) => equal(v,b[i]));
      if (checks.includes(false)) return false;
      return checks.every(x=>x===true) ? true : expression("==",a,b);
    }
    if (symbolic(a) || symbolic(b)) return expression("==",a,b);
    if (real(a) || complex(a)) return (real(b) || complex(b)) && abs(sub(a,b)) <= 1e-10*Math.max(1,abs(a),abs(b));
    return a === b;
  }
  const functions = new Map(Object.entries({
    Abs:abs, Re:re, Im:im, Conjugate:conj, Sqrt:x=>pow(x,.5), Sin:Math.sin, Cos:Math.cos,
    Tan:Math.tan, ArcCos:Math.acos, ArcSin:Math.asin, ArcTan:Math.atan, Exp:Math.exp,
    Log:Math.log, Floor:Math.floor, Ceiling:Math.ceil, Round:Math.round, Sign:Math.sign
  }));
  function unary(name,a) {
    return mapped(a,x => {
      if (symbolic(x)) return expression(name,x,null);
      if (complex(x) && !["Re","Im","Conjugate","Sqrt","Abs"].includes(name))
        fail(name+" supports real arguments in this editor.");
      if (!complex(x)) number(x);
      const value = functions.get(name)(x);
      return complex(value) ? value : number(value);
    });
  }
  function rule(name,value) { return {kind:"rule",name,value}; }
  function substitute(x,bindings) {
    tick();
    if (list(x)) return x.map(a => substitute(a,bindings));
    if (symbol(x)) return bindings.has(x.name) ? bindings.get(x.name) : x;
    if (!symbolic(x)) return x;
    const a = substitute(x.a,bindings);
    if (functions.has(x.op)) return unary(x.op,a);
    const b = substitute(x.b,bindings);
    if (x.op === "==") return equal(a,b);
    return binary(x.op,a,b);
  }

  // Ordinary multivariate polynomials use sorted variable names as monomials.
  function polynomial(value) {
    tick();
    if (real(value)) return new Map(value === 0 ? [] : [["",value]]);
    if (symbol(value)) return new Map([[value.name,1]]);
    if (value?.op==="Conjugate" && symbol(value.a)) return new Map([["Conjugate["+value.a.name+"]",1]]);
    if (!symbolic(value)) fail("Expected a real polynomial.");
    let p = polynomial(value.a);
    const insert = (m,k,v) => {
      tick();
      const c = number((m.get(k)||0)+v);
      if (c !== 0) m.set(k,c); else m.delete(k);
      if (m.size > 400 || k.length > 600) fail("Use a smaller polynomial.");
    };
    const product = (left,right) => {
      const out = new Map();
      for (const [s,a] of left) for (const [t,b] of right)
        insert(out,(s+" "+t).split(" ").filter(Boolean).sort().join(" "),a*b);
      return out;
    };
    if (value.op === "^") {
      const n = integer(value.b,0,30);
      let out = new Map([["",1]]);
      for (let i=0;i<n;i++) out = product(out,p);
      return out;
    }
    if (value.op === "/" && real(value.b)) return product(p,new Map([["",1/value.b]]));
    if (!["+","-","*"].includes(value.op)) fail("This command supports real polynomials only.");
    const q = polynomial(value.b);
    if (value.op === "*") return product(p,q);
    for (const [term,n] of q) insert(p,term,value.op === "-" ? -n : n);
    return p;
  }
  function monomial(term) {
    if (!term) return 1;
    const powers = new Map();
    for (const v of term.split(" ")) powers.set(v,(powers.get(v)||0)+1);
    return [...powers].reduce((acc,[v,n]) => mul(acc,pow(v.startsWith("Conjugate[") ? unary("Conjugate",sym(v.slice(10,-1))) : sym(v),n)),1);
  }
  const expand = x => [...polynomial(x)].reduce((a,[key,c]) =>
    (c < 0 ? sub(a,mul(-c,monomial(key))) : add(a,mul(c,monomial(key)))),0);
  function coefficients(x,name) {
    const out = [];
    for (const [term,c] of polynomial(x)) {
      const factors = term.split(" ").filter(Boolean);
      const other = factors.filter(a => a !== name);
      const n = factors.length-other.length;
      while (out.length <= n) out.push(0);
      out[n] = add(out[n],mul(c,monomial(other.join(" "))));
    }
    return out;
  }
  function roots(x,name,onlyReal=false) {
    const c = coefficients(x,name);
    if (c.length < 2) return c.length === 0 ? [[]] : [];
    if (c.length > 3 || !real(c.at(-1))) fail("Solve supports linear and quadratic equations with a numeric leading coefficient.");
    if (c.length === 2) return [[rule(name,expand(mul(-1/c[1],c[0])))]];
    const [d,b,a] = c.map(number), disc = b*b-4*a*d;
    if (onlyReal && disc < 0) return [];
    const delta = pow(disc,.5);
    return (disc === 0 ? [0] : [-1,1]).map(sign => [rule(name,div(add(-b,mul(sign,delta)),2*a))]);
  }
  function factor(x) {
    if (!symbolic(x)) return x;
    if (x.op === "-" && x.a?.op === "^" && x.b?.op === "^" && x.a.b === 2 && x.b.b === 2)
      return mul(sub(x.a.a,x.b.a),add(x.a.a,x.b.a));
    if (x.op === "*") return x;
    x = expand(x);
    const vars = new Set([...polynomial(x).keys()].flatMap(k=>k.split(" ")).filter(Boolean));
    if (vars.size === 1) {
      const name = [...vars][0], c = coefficients(x,name);
      if (c.length === 3) {
        const r = roots(x,name,true);
        if (r.length) return mul(c[2],mul(sub(sym(name),r[0][0].value),sub(sym(name),r.at(-1)[0].value)));
      }
    }
    return x;
  }
  // Split products into zero-factor branches and eliminate one linear variable
  // at a time. Refuse systems outside this narrow real-polynomial family.
  function reduceConditions(condition,names) {
    const and = e => e?.op === "&&" ? [...and(e.a),...and(e.b)] : [e];
    const split = p => p?.op === "*" ? [...split(p.a),...split(p.b)] : [p];
    let branches = [new Map()];
    for (const eq of and(condition)) {
      if (eq === true) continue;
      if (eq === false) return false;
      if (eq.op !== "==") fail("Reduce accepts conjunctions of real polynomial equalities.");
      const parts = split(factor(sub(eq.a,eq.b)));
      const next = [];
      for (const branch of branches) {
        const options = [];
        for (const part of parts) {
          const p = expand(substitute(part,branch));
          if (p === 0) { options.splice(0,options.length,branch); break; }
          if (real(p)) continue;
          let found = false;
          for (const name of [...names].reverse()) {
            if (branch.has(name)) continue;
            const c = coefficients(p,name);
            if (c.length !== 2 || !real(c[1])) continue;
            const value = expand(mul(-1/c[1],c[0]));
            const map = new Map([[name,value]]);
            for (const [k,v] of branch) map.set(k,substitute(v,map));
            options.push(map);
            found = true;
            break;
          }
          if (!found) fail("This system needs a more general symbolic solver.");
        }
        next.push(...options);
        if (next.length > 16) fail("Too many solution branches.");
      }
      branches = next;
    }
    if (branches.some(b=>!b.size)) return true;
    // Drop a branch only when its substitutions imply an earlier result.
    branches = branches.filter((entry,i) => !branches.slice(0,i).some(previous =>
      [...previous].every(([key,value]) => expand(sub(substitute(sym(key),entry),substitute(value,entry))) === 0)));
    const terms = branches.map(b=>[...b].map(([k,v])=>expression("==",sym(k),v))
      .reduce((a,c)=>expression("&&",a,c)));
    return terms.length ? terms.reduce((a,b)=>expression("||",a,b)) : false;
  }
  function format(value) {
    size(value,16000);
    function display(x,precedence=0) {
      if (list(x)) return "{"+x.map(a=>display(a)).join(", ")+"}";
      if (symbol(x)) return x.name;
      if (x?.kind==="plot") return "Plot["+x.name+"]";
      if (x?.kind==="graphics") return "Graphics["+x.arrows.length+" arrows]";
      if (x?.kind === "rule") return x.name+" -> "+display(x.value);
      if (x?.kind === "expression") {
        if (functions.has(x.op)) return x.op+"["+display(x.a)+"]";
        const p = {"||":1,"&&":2,"==":3,">=":3,">":3,"<":3,"<=":3,"+":4,"-":4,"*":5,"/":5,"^":6}[x.op];
        const left = display(x.a,p+(x.op === "^" ? 1 : 0)), right = display(x.b,p+1);
        let s = left + (p < 5 ? " "+x.op+" " : x.op) + right;
        if (x.op === "-" && real(x.b) && x.b < 0) s = display(x.a,4)+" + "+display(-x.b);
        if (x.op === "+" && right.startsWith("-")) s = left+" - "+right.slice(1);
        if (x.a === 0 && x.op === "-") s = "-"+right;
        if (x.op === "*" && x.a === -1) s = "-"+right;
        return p < precedence ? "("+s+")" : s;
      }
      if (complex(x)) {
        const a = Math.abs(x.re) < 1e-13 ? "" : display(x.re);
        const b = Math.abs(x.im);
        if (b < 1e-13) return a || "0";
        const s = a + (a ? (x.im < 0 ? " - " : " + ") : x.im < 0 ? "-" : "") +
          (Math.abs(b-1)<1e-13 ? "" : display(b)+" ")+"I";
        return precedence >= 5 ? "("+s+")" : s;
      }
      if (x === null) return "Null";
      if (typeof x === "boolean") return x ? "True" : "False";
      if (typeof x === "string") return JSON.stringify(x);
      const s = String(Number(number(x).toPrecision(11))).replace(/e\+?/,"*^");
      return x < 0 && precedence >= 6 ? "("+s+")" : s;
    }
    const out = display(value);
    if (out.length > 40000) fail("The displayed result is too long. Request fewer entries.");
    return out;
  }
  return {tick,fail,list,real,complex,symbol,symbolic,sym,expression,number,integer,z,re,im,conj,abs,
    vector,matrix,size,mapped,binary,add,sub,mul,div,pow,sum,equal,functions,unary,rule,substitute,
    expand,coefficients,roots,factor,reduceConditions,format,polynomial,monomial};
}
