/* Execute parsed expressions against a closed set of mathematical operations.
   A fresh lexical environment and a fresh budget are created for every run. */
function evaluateWL(source,settings={}) {
  const tree = parseWL(source);
  const v = wlValues(), linear = wlLinear(v);
  const {tick,fail,list,real,complex,symbol,symbolic,sym,expression,number,integer,z,re,im,
    vector,matrix,size,mapped,binary,add,sub,mul,div,sum,equal,functions,unary,rule,substitute,
    expand,coefficients,roots,factor,reduceConditions,format} = v;
  const constants = new Map(Object.entries({
    Pi:Math.PI, E:Math.E, Degree:Math.PI/180, I:z(0,1), True:true, False:false, Null:null
  }));
  const global = new Map();
  const definitions = new Map(), printed = [], notices = new Set();
  const requireList = x => list(x) ? x : fail("This function expects a list in braces.");
  const truth = x => typeof x === "boolean" ? x : fail("Use a condition that evaluates to True or False.");
  const nameOf = x => symbol(x) ? x.name : fail("Use an unassigned variable here.");
  const symbolName = node => node?.op === "symbol" ? node.v : fail("An unassigned name is required here.");
  const branch = env => { const child = new Map(); child.parent = env; return child; };
  function locate(env,name) {
    for (let scope=env;scope;scope=scope.parent) if (scope.has(name)) return scope;
    return global;
  }
  function arity(name,n,min,max=min) {
    if (n < min || n > max) fail(name+" needs "+min+(min===max ? "" : " to "+max)+" argument"+(max===1 ? "" : "s")+" here.");
  }
  function assign(target,value,env) {
    size(value);
    if (target.op === "part") {
      const [variable,...indices] = target.args;
      const key = symbolName(variable), scope = locate(env,key);
      if (!scope.has(key) || !indices.length) fail("Assign a list to the variable before changing an entry.");
      // Copy each changed row to keep previously assigned lists independent.
      function update(original,level) {
        if (level === indices.length) return value;
        const copy = requireList(original).slice();
        const i = run(indices[level],env);
        if (!Number.isInteger(i) || !i || Math.abs(i)>copy.length)
          fail("Use an existing, nonzero integer index to change one entry.");
        const j = i>0 ? i-1 : copy.length+i;
        copy[j] = update(copy[j],level+1);
        return copy;
      }
      const updated = update(scope.get(key),0);
      size(updated);
      scope.set(key,updated);
    } else if (target.op === "list") {
      if (!list(value) || target.args.length !== value.length) fail("The assignment needs the same number of names and results.");
      target.args.forEach((node,i)=>assign(node,value[i],env));
    } else {
      const key = symbolName(target);
      if (constants.has(key)) fail(key+" is reserved. Choose a lowercase variable name.");
      locate(env,key).set(key,value);
    }
    return value;
  }
  function sequence(a,b,step=1) {
    [a,b,step].forEach(number);
    if (!step) fail("The step cannot be zero.");
    const n = Math.max(0,Math.floor((b-a)/step+1e-12)+1);
    if (n > 1000) fail("Use at most 1,000 steps per iterator.");
    tick(n);
    return algebra.rows(n,i=>a+i*step);
  }
  function dimensions(x) {
    const out = [];
    let rows = [x];
    while (rows.length && list(rows[0]) && rows.every(r=>list(r) && r.length === rows[0].length)) {
      out.push(rows[0].length);
      rows = rows.flat();
    }
    return out;
  }
  function part(x,subscripts) {
    if (!subscripts.length) return x;
    requireList(x);
    const [i,...tail] = subscripts;
    if (symbol(i) && i.name === "All") return x.map(r=>part(r,tail));
    if (list(i)) return i.map(j=>part(x,[j,...tail]));
    if (!Number.isInteger(i) || i===0 || Math.abs(i)>x.length)
      fail("Part indices start at 1. This list has "+x.length+" entries.");
    return part(x.at(i>0 ? i-1 : i),tail);
  }
  function replace(a,rules) {
    if (list(rules) && rules.length && rules.every(list)) return rules.map(r=>replace(a,r));
    const map = new Map();
    for (const item of list(rules) ? rules : [rules]) {
      if (item?.kind !== "rule") fail("Use a rule such as x -> 2 after /.");
      map.set(item.name,item.value);
    }
    return substitute(a,map);
  }
  const course=wlCourse(v,linear,notices),controls=[];
  function numeric(x,n=11){
    integer(n,1,100);
    if(n>15)notices.add("This browser retains machine precision (about 15 significant digits). Higher Wolfram precision settings carry over when you save the source.");
    const round=t=>Number(t.toPrecision(Math.min(16,n)));
    return mapped(x,t=>real(t)?round(t):complex(t)?z(round(t.re),round(t.im)):t);
  }
  function takeItems(x,n) {
    const a=requireList(x);
    integer(n,-a.length,a.length);
    return n<0?a.slice(n):a.slice(0,n);
  }
  function union(x){
    const unique=new Map();
    for (const y of requireList(x))unique.set(format(y),y);
    return [...unique.values()].sort((a,b)=>real(a)&&real(b)?a-b:format(a).localeCompare(format(b)));
  }
  const other = new Map(Object.entries({
    Length:x=>requireList(x).length, First:x=>part(x,[1]), Last:x=>part(x,[-1]), Dimensions:dimensions,
    Append:(a,b)=>[...requireList(a),b], Prepend:(a,b)=>[b,...requireList(a)],
    Join:(a,b)=>[...requireList(a),...requireList(b)], Reverse:x=>requireList(x).slice().reverse(),
    Flatten:x=>requireList(x).flat(Infinity), Sort:x=>requireList(x).map(number).sort((a,b)=>a-b),
    Min:x=>Math.min(...requireList(x).map(number)), Max:x=>Math.max(...requireList(x).map(number)),
    Total:x=>sum(requireList(x)), Mean:x=>div(sum(requireList(x)),x.length),
    Accumulate:x=>{ let total=0; return requireList(x).map(t=>total=add(total,t)); },
    Range:(...a)=>a.length===1 ? sequence(1,a[0]) : sequence(...a),
    RandomInteger:(bounds=1,dims=[])=>{
      const pair = list(bounds) ? bounds : [0,bounds];
      if (pair.length!==2) fail("Give a maximum or the pair {min,max}.");
      const a=integer(pair[0],-1000000,1000000), b=integer(pair[1],a,1000000);
      const shape = list(dims) ? dims : [dims];
      if (shape.length>2 || shape.reduce((n,d)=>n*integer(d,1,1000),1)>10000)
        fail("Use a vector or matrix of at most 10,000 entries.");
      function sample(i) {
        return i===shape.length ? a+Math.floor(Math.random()*(b-a+1)) :
          algebra.rows(shape[i],()=>sample(i+1));
      }
      return sample(0);
    },
    ConstantArray:(x,n)=>{
      const dims = list(n) ? n : [n];
      arity("ConstantArray dimensions",dims.length,1,3);
      const total = dims.reduce((a,b)=>a*integer(b,0,1000),1);
      if (total*size(x)>12000) fail("Use a smaller array.");
      return dims.reduceRight((value,d)=>Array(d).fill(value),x);
    },
    Expand:x=>mapped(x,expand), Factor:x=>mapped(x,course.factor),
    Part:(x,...ii)=>part(x,ii), Rest:x=>requireList(x).slice(1),Take:takeItems,Union:union,
    UnitVector:(n,k)=>algebra.rows(integer(n,1,500),i=>Number(i+1===integer(k,1,n))),
    FullSimplify:(x,...opts)=>{
      if(opts.length)notices.add("Check the stated assumptions before cancelling common factors.");
      return mapped(x,course.simplify);
    },
    Evaluate:x=>x, RandomComplex:course.drawComplex, D:course.diff,
    Graphics:course.graphics,Arrow:course.arrow,Darker:x=>x,
    GreaterEqual:(x,y)=>real(x)&&real(y)?x>=y:expression(">=",x,y),
    ForAll:(vars,test)=>({kind:"all",vars:requireList(vars),test}),
    MatrixRank:course.rank, NullSpace:course.nullSpace, Eigenvalues:course.eigenvalues,
    CoefficientList:(x,s)=>coefficients(x,nameOf(s)),
    Coefficient:(x,s,n=1)=>coefficients(x,nameOf(s))[integer(n,0,100)]??0,
    Simplify:x=>mapped(x,a=>symbolic(a) && a.op!=="==" ? expand(a) : a),
    N:numeric,
    Chop:(x,eps=1e-10)=>mapped(x,t=>{
      const trim = n=>Math.abs(n)<number(eps) ? 0 : n;
      return complex(t) ? z(trim(t.re),trim(t.im)) : real(t) ? trim(t) : t;
    }),
    Integrate:course.integrate,NIntegrate:course.integrate,
    Solve:(equation,s,domain)=>{
      if(domain && domain.name!=="Reals")fail("Only the optional domain Reals is supported.");
      return course.solve(equation,s,domain);
    },
    Reduce:course.reduce,
    MatrixForm:x=>x, TableForm:x=>x, InputForm:x=>x,
    Missing:x=>"Missing ("+String(x)+")",
    Print:(...args)=>{
      if (printed.length>=30) fail("Keep Print to at most 30 lines.");
      printed.push(args.map(a=>typeof a==="string" ? a : format(a)).join(""));
      if (printed.join("").length > 40000) fail("Print produced too much output.");
      return null;
    }
  }));
  const limits = new Map();
  for (const key of ["Dot","LinearSolve","LeastSquares","MatrixPower","CharacteristicPolynomial","Cross",
    "Append","Prepend","Join","CoefficientList","Integrate","NIntegrate","ConstantArray"]) limits.set(key,[2,2]);
  for (const key of ["N","Norm","Chop"]) limits.set(key,[1,2]);
  for (const key of ["Coefficient","Solve"]) limits.set(key,[2,3]);
  limits.set("RandomInteger",[0,2]);
  limits.set("Range",[1,3]); limits.set("Reduce",[3,3]); limits.set("Print",[0,24]);
  for(const k of ["Take","RandomComplex","UnitVector","ForAll","GreaterEqual","D"])limits.set(k,[2,2]);
  for(const k of ["Graphics","FullSimplify","NullSpace"])limits.set(k,[1,8]);
  for(const k of ["Part","Integrate","NIntegrate"])limits.set(k,[2,8]);
  function invoke(key,args,env) {
    tick();
    if (definitions.has(key)) {
      const {params,body,immediate,value} = definitions.get(key);
      arity(key,args.length,params.length);
      const local = branch(env);
      params.forEach((p,i)=>local.set(p,args[i]));
      return immediate ? substitute(value,local) : run(body,local);
    }
    const fn = other.get(key) || linear.ops.get(key) || (functions.has(key) && (x=>unary(key,x)));
    if(!fn && /^[a-z]/.test(key) && !key.includes("_") && args.length && args.length<=3 && args.every(Number.isInteger)
      && symbol(locate(env,key).get(key)))return sym(key+"["+args.join(",")+"]");
    if (!fn || key==="Outer") fail(key+" is outside this editor’s supported commands. Check capitalization and the offline command guide.");
    arity(key,args.length,...(limits.get(key)||[1,1]));
    if (key==="Norm" && args.length===2 && args[1]!=="Frobenius" && args[1]!==2)
      fail("Choose the default norm or the Frobenius norm.");
    const value = fn(...args);
    if (key==="Normalize" && linear.ops.get("Norm")(args[0])===0)
      notices.add("Normalize left the zero vector unchanged. It has no unit direction.");
    size(value);
    return value;
  }
  function iterator(key,args,env) {
    if (args.length===1) return run(args[0],env);
    const spec = args[1];
    if (spec.op!=="list" || spec.args.length<1 || spec.args.length>4)
      fail("Use an iterator such as {i, 1, 4}.");
    const name = spec.args.length===1 ? null : symbolName(spec.args[0]);
    const a = spec.args.slice(name ? 1 : 0).map(n=>run(n,env));
    const range = a.length===1 ? (list(a[0]) ? a[0] : sequence(1,a[0])) : sequence(...a);
    const local = branch(env), values=[];
    let count=0;
    for (const x of range) {
      if (name) local.set(name,x);
      const result=iterator(key,[args[0],...args.slice(2)],local);
      count+=size(result);
      if (count>24000) fail("Request a smaller table or fewer iterations.");
      values.push(result);
    }
    if (key==="Sum") return sum(values);
    if (key==="Product") return values.reduce(mul,1);
    return values;
  }
  function call(node,env) {
    const key = node.v, args = node.args;
    if (key==="Module" || key==="With") {
      arity(key,args.length,2);
      if (args[0].op!=="list") fail("Use a list of local variables.");
      const local = branch(env);
      for (const n of args[0].args) {
        const name = symbolName(n.op==="=" ? n.args[0] : n);
        local.set(name,n.op==="=" ? run(n.args[1],env) : sym(name));
      }
      return run(args[1],local);
    }
    if (["Table","Sum","Product"].includes(key)) {
      arity(key,args.length,2,4);
      return iterator(key,args,env);
    }
    if (key==="Plot") {
      arity(key,args.length,2,9);
      const spec=args[1];
      if(spec.op!=="list" || spec.args.length!==3)fail("Use Plot[f,{t,a,b}].");
      const n=symbolName(spec.args[0]),local=branch(env);local.set(n,sym(n));
      return course.curve(run(args[0],local),run(spec,local),args.slice(2).map(a=>run(a,local)));
    }
    if (key==="Thread") {
      arity(key,args.length,1);
      const eq=args[0];
      if(eq.op!=="==")fail("Use Thread[left == right] with equal-length lists.");
      const [a,b]=eq.args.map(x=>requireList(run(x,env)));
      if(a.length!==b.length)fail("Give Thread equal-length lists.");
      return a.map((x,j)=>equal(x,b[j]));
    }
    if (key==="Manipulate") {
      arity(key,args.length,2,9);
      const local=branch(env);
      for (const spec of args.slice(1)){
        const [init,lo,hi,by]=requireList(run(spec,env)),[variable,start]=requireList(init);
        const name=nameOf(variable),step=by===undefined?(number(hi)-number(lo))/120:number(by);
        if(!(number(lo)<number(hi)) || !(step>0) || number(start)<lo || start>hi)fail("Use {{a,start},minimum,maximum} with the start inside the interval.");
        const value=Object.hasOwn(settings,name)?Math.min(hi,Math.max(lo,number(settings[name]))):start;
        local.set(name,value);controls.push({name,value,lo,hi,step});
      }
      return run(args[0],local);
    }
    if (key==="If") {
      arity(key,args.length,2,3);
      const next = args[truth(run(args[0],env)) ? 1 : 2];
      return next ? run(next,env) : null;
    }
    if (key==="Clear" || key==="ClearAll") {
      for (const item of args) {
        const name=symbolName(item);
        locate(env,name).delete(name);
        definitions.delete(name);
      }
      return null;
    }
    if (key==="Map") {
      arity(key,args.length,2);
      const fn=symbolName(args[0]);
      return requireList(run(args[1],env)).map(x=>invoke(fn,[x],env));
    }
    if (key==="Outer") {
      arity(key,args.length,3);
      if (symbolName(args[0])!=="Times") fail("Use Outer[Times, u, v].");
      const a=run(args[1],env),b=run(args[2],env);
      if (!vector(a) || !vector(b) || a.length*b.length>10000) fail("Use two short vectors.");
      return linear.ops.get("Outer")(a,b);
    }
    return invoke(key,args.map(n=>run(n,env)),env);
  }
  let depth=0;
  function run(node,env) {
    tick();
    if (++depth>160) fail("This program calls itself too often or has too many nested steps.");
    try {
      const op = node.op, [a,b] = node.args || [];
      const get = n=>run(n,env);
      if (op==="null") return null;
      if (op==="number") return number(node.v);
      if (op==="string") return node.v;
      if (op==="symbol") {
        if (node.v.endsWith("_")) fail("Use an underscore only in a function definition such as f[x_] := x^2.");
        if (constants.has(node.v)) return constants.get(node.v);
        const scope=locate(env,node.v);
        return scope.has(node.v) ? scope.get(node.v) : sym(node.v);
      }
      if (op===";") { get(a); return get(b); }
      if (op==="list") { const xs=node.args.map(get); size(xs); return xs; }
      if (op==="part") return part(get(a),node.args.slice(1).map(get));
      if (op==="call") return call(node,env);
      if (op==="=" && a.op!=="call") return assign(a,get(b),env);
      if (op===":=" || op==="=") {
        if (a.op!=="call" || [...functions.keys(),...other.keys(),...linear.ops.keys()].includes(a.v))
          fail("Define your own function, for example f[x_] := x^2.");
        const params=a.args.map(t=>{
          const name=symbolName(t);
          if (!name.endsWith("_")) fail("Use a pattern such as x_ in the definition.");
          return name.slice(0,-1);
        });
        if (new Set(params).size!==params.length) fail("Use different parameter names.");
        const immediate=op==="=";
        const value=immediate ? get(b) : null;
        definitions.set(a.v,{params,body:b,immediate,value});
        return value;
      }
      if (op==="unary-") return mul(-1,get(a));
      if (op==="unary+") return get(a);
      if (op==="unary!") return !truth(get(a));
      if (op==="->") return rule(symbolName(a),get(b));
      if (op==="/.") return replace(get(a),get(b));
      const x=get(a);
      if (op==="&&" && x===false) return false;
      if (op==="||" && x===true) return true;
      const y=get(b);
      if (op==="&&" || op==="||") {
        if (typeof x==="boolean") return y;
        if (typeof y==="boolean") return op==="&&" ? (y ? x : false) : (y ? true : x);
        return expression(op,x,y);
      }
      if (op==="==") return equal(x,y);
      if (op==="!=") return !truth(equal(x,y));
      if (["<",">",">=","<="].includes(op) && (symbolic(x)||symbolic(y)))return expression(op,x,y);
      if (op==="<") return number(x)<number(y);
      if (op===">") return number(x)>number(y);
      if (op==="<=") return number(x)<=number(y);
      if (op===">=") return number(x)>=number(y);
      if (op===".") return linear.dot(x,y);
      const result=binary(op,x,y);
      if (symbolic(result)) size(result);
      return result;
    } catch (error) {
      if (!Number.isInteger(error.at)) error.at=node.at;
      throw error;
    } finally { depth--; }
  }
  const result=run(tree,global);
  const visuals=[];
  function scan(x){
    if(list(x))x.forEach(scan);
    if(x?.kind==="plot" || x?.kind==="graphics")visuals.push(x);
  }
  scan(result);
  if(visuals.length>8)fail("Use up to eight graphics per output.");
  const response={printed,notes:[...notices],text:"",visuals,controls};
  if (result!==null && !visuals.includes(result)) {
    response.text=format(result);
    if (matrix(result) && result.length<=12 && result[0].length<=12 && !visuals.length)
      response.matrix=result.map(r=>r.map(format));
  }
  if (!response.text && !visuals.length && !printed.length)
    response.notes.push("No visible output. End with an expression without a semicolon.");
  if(list(result) && result.length<=12){
    response.pieces=result.map(x=>{
      if(x?.kind==="plot"||x?.kind==="graphics")return {graphic:visuals.indexOf(x)};
      if(matrix(x) && x.length<=12 && x[0].length<=12 && x.flat().every(t=>real(t)||complex(t)||symbolic(t)))
        return {rows:x.map(r=>r.map(format)),text:format(x)};
      return {text:format(x)};
    });
  }
  return response;
}

function runWL(source,settings) {
  try { return evaluateWL(source,settings); }
  catch (error) {
    const at = Number.isInteger(error.at) ? error.at : 0;
    const lines = source.slice(0,at).split("\n");
    const message = error instanceof TypeError || error instanceof RangeError ?
      "Check the argument types and the size of the expression." : error.message;
    return {error:message,at,line:lines.length,column:lines.at(-1).length+1};
  }
}
