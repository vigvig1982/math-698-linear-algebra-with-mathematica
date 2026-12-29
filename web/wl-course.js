/* Additional operations used by the course notebooks. These functions take
   mathematical values and expressions, never program text or cell identifiers. */
function wlCourse(v,linear,notices) {
  const {fail,tick,real,number,integer,abs,complex,list,sym,symbol,symbolic,expression:E,
    vector,matrix,size,add,sub,mul,div,pow,sum,z,rule,unary,expand,polynomial,coefficients,
    format,substitute,equal,functions,mapped}=v;
  const {small,determinant,normalize}=linear, {rows,eye}=algebra;
  const name=x=>symbol(x) ? x.name : fail("Expected an unassigned variable.");
  const option=(args,key,fallback)=>args.find(r=>r?.kind==="rule" && r.name===key)?.value ?? fallback;
  const dims=(n,f)=>rows(integer(n,1,100),f);
  const oldValues=linear.ops.get("Eigenvalues"), oldNull=linear.ops.get("NullSpace");
  function simplify(x){
    if (!symbolic(x)) return x;
    if (x.op==="/") {
      const a=expand(x.a), b=expand(x.b);
      if (b===0) fail("The denominator vanishes.");
      if (a===0 || expand(sub(a,b))===0) {
        if(symbolic(b)) notices.add("Cancellation assumes the original denominator is nonzero.");
        return a===0?0:1;
      }
      return div(a,b);
    }
    return x.op==="==" ? x : expand(x);
  }
  // Simultaneous linear equations with numeric coefficients and a symbolic RHS.
  function solveSystem(equations,vars){
    if (!vector(vars) || !vars.length || vars.length>12 || equations.length>24) fail("Use up to 12 unknowns and 24 equations.");
    const names=vars.map(name);
    if (new Set(names).size!==names.length) fail("Use different unknowns.");
    const zero=new Map(names.map(s=>[s,0])), domain=[];
    for(const eq of equations){
      if(eq===false)return [];
      if(eq===true)continue;
      if(eq.op!=="==")fail("Solve needs equations with ==.");
      const p=expand(sub(eq.a,eq.b));
      const vals=names.map(k=>number(coefficients(p,k)[1]??0)),c=substitute(p,zero);
      const linearPart=sum(vars.map((s,i)=>mul(s,vals[i])));
      if (expand(sub(p,add(c,linearPart)))!==0)fail("Use equations linear in the listed unknowns.");
      domain.push([...vals,expand(mul(-1,c))]);
    }
    const pivots=[];
    for(let col=0;col<names.length;col++){
      const i=pivots.length,j=domain.findIndex((r,k)=>k>=i && Math.abs(r[col])>1e-12);
      if(j<0)continue;
      [domain[i],domain[j]]=[domain[j],domain[i]];
      const a=domain[i][col];
      domain[i]=domain[i].map(x=>div(x,a));
      domain.forEach((r,k)=>{
        if(k===i || !r[col])return;
        const b=r[col];
        domain[k]=r.map((x,l)=>sub(x,mul(b,domain[i][l])));
      });
      pivots.push(col);
    }
    for(const row of domain.slice(pivots.length)){
      const rhs=expand(row.at(-1));
      if(symbolic(rhs))fail("These equations impose an additional condition on the parameters.");
      if(Math.abs(rhs)>1e-10)return [];
    }
    return [pivots.map((j,i)=>rule(names[j],expand(sub(domain[i].at(-1),
      sum(vars.map((x,k)=>pivots.includes(k)?0:mul(domain[i][k],x)))))))];
  }
  function univariate(expr,key){
    tick();
    if(real(expr)||complex(expr))return [expr];
    if(symbol(expr))return expr.name===key?[0,1]:fail("Use one variable and numeric coefficients.");
    const product=(a,b)=>{
      if(a.length+b.length>5)fail("Use a polynomial of degree at most three.");
      const r=Array(a.length+b.length-1).fill(0);
      a.forEach((x,i)=>b.forEach((y,j)=>r[i+j]=add(r[i+j],mul(x,y))));
      return r;
    };
    const a=univariate(expr.a,key);
    if(expr.op==="^"){
      const n=integer(expr.b,0,3);let r=[1];for(let j=0;j<n;j++)r=product(r,a);return r;
    }
    if(!["+","-","*","/"].includes(expr.op))fail("Use a polynomial equation.");
    const b=univariate(expr.b,key);
    if(expr.op==="*")return product(a,b);
    if(expr.op==="/" && b.length===1)return a.map(x=>div(x,b[0]));
    if(expr.op==="/")fail("Clear the denominator first.");
    return rows(Math.max(a.length,b.length),i=>(expr.op==="+"?add:sub)(a[i]??0,b[i]??0));
  }
  function cubic(c){
    const [d,b,a]=c.slice(0,3).map(x=>number(x)/number(c[3]));
    const p=b-a*a/3,q=d-a*b/3+2*a**3/27,D=(q/2)**2+(p/3)**3;
    const tol=1e-14*Math.max((q/2)**2,Math.abs((p/3)**3),1e-12);
    const finish=x=>Math.abs(x-Math.round(x))<1e-11?Math.round(x):x;
    if(D < -tol){
      const r=2*Math.sqrt(-p/3),theta=Math.acos(Math.max(-1,Math.min(1,-4*q/r**3)))/3;
      return rows(3,j=>finish(r*Math.cos(theta-j*2*Math.PI/3)-a/3));
    }
    const u=Math.cbrt(-q/2+Math.sqrt(Math.max(0,D))),w=Math.cbrt(-q/2-Math.sqrt(Math.max(0,D)));
    const s=D>tol?u+w:2*Math.cbrt(-q/2),h=D>tol?(u-w)*Math.sqrt(3)/2:0;
    return [finish(s-a/3),z(finish(-s/2-a/3),h),z(finish(-s/2-a/3),-h)];
  }
  function solve(eq,key,domain){
    if(list(key)||list(eq))return solveSystem(list(eq)?eq:[eq],list(key)?key:[key]);
    if(typeof eq==="boolean")return eq?[[]]:[];
    if(eq.op!=="==")fail("Solve expects an equation. Use == to compare both sides.");
    const n=name(key),p=sub(eq.a,eq.b);
    let c;
    try{c=coefficients(p,n)}catch(err){
      if(!err.message.includes("real polynomial"))throw err;
      c=univariate(p,n);
    }
    let r;
    if(c.length===4)r=cubic(c);
    else if(c.length===3 && c.some(complex)){
      const [d,b,a]=c,disc=pow(sub(mul(b,b),mul(4,mul(a,d))),.5);
      r=[-1,1].map(s=>div(sub(mul(s,disc),b),mul(2,a)));
    }else return v.roots(p,n,!!domain);
    return r.filter(x=>!domain||real(x)).map(x=>[rule(n,x)]);
  }
  function factor(x){
    if(!symbolic(x))return x;
    if(x.op==="/")return div(v.factor(x.a),x.b);
    const names=new Set([...polynomial(x).keys()].flatMap(k=>k.split(" ")).filter(Boolean));
    if(names.size!==1)return v.factor(x);
    const n=[...names][0],c=coefficients(x,n);
    if(c.length!==4)return v.factor(x);
    // Extract a rational linear factor. Leave irreducible cubics intact.
    for(const r of cubic(c)){
      if(!real(r))continue;
      for(let k=1;k<=64;k++){
        const j=Math.round(r*k),t=j/k;
        if(Math.abs(r-t)>1e-10 || c[0]*k**3+c[1]*j*k*k+c[2]*j*j*k+c[3]*j**3!==0)continue;
        const a=c[3],b=c[2]+a*t,d=c[1]+b*t;
        return mul(sub(sym(n),t),v.factor(add(add(mul(a,pow(sym(n),2)),mul(b,sym(n))),d)));
      }
    }
    return expand(x);
  }
  function eigenvalues(a){
    small(a,true);
    if(a.length===2 && a.flat().some(t=>complex(t)||symbolic(t))){
      const [[w,x],[y,z0]]=a;
      const tr=add(w,z0),root=unary("Sqrt",add(pow(sub(w,z0),2),mul(4,mul(x,y))));
      return [div(add(tr,root),2),div(sub(tr,root),2)];
    }
    if(a.length===3 && a.flat().every(real) && !equal(a,algebra.transpose(a))){
      const t=sym("t");
      return cubic(coefficients(determinant(sub(mul(t,eye(3)),a)),"t")).sort((x,y)=>abs(y)-abs(x));
    }
    return oldValues(a);
  }
  function nullSpace(a,...opts){
    small(a);
    if(!a.flat().some(complex) && !opts.length)return oldNull(a);
    const A=a.map(r=>r.slice()),n=A[0].length,pivots=[];
    const scale=Math.max(...A.flat().map(abs),1);
    const requested=option(opts,"Tolerance",1e-11), eps=Math.max(number(requested),1e-12)*scale;
    if(requested<1e-12)notices.add("The browser uses a relative pivot tolerance of 10⁻¹² for this floating-point null space.");
    for(let j=0;j<n && pivots.length<A.length;j++){
      let i=pivots.length,k=i;
      for(let l=i+1;l<A.length;l++)if(abs(A[l][j])>abs(A[k][j]))k=l;
      if(abs(A[k][j])<=eps)continue;
      [A[i],A[k]]=[A[k],A[i]];
      A[i]=div(A[i],A[i][j]);
      for(let s=0;s<A.length;s++)if(s!==i)A[s]=sub(A[s],mul(A[s][j],A[i]));
      pivots.push(j);
    }
    return eye(n).flatMap((e,j)=>{
      if(pivots.includes(j))return [];
      pivots.forEach((k,i)=>e[k]=mul(-1,A[i][j]));
      return [e];
    });
  }
  function rank(a){
    small(a);
    if(a.flat().some(symbolic)){
      const entries=a.flat();
      if(!entries.every(symbol)||new Set(entries.map(name)).size!==entries.length)
        fail("For symbolic rank, use a matrix of distinct independent entries.");
      notices.add("Generic rank assumes independent symbolic entries. Special values can lower it.");
      return Math.min(a.length,a[0].length);
    }
    return a[0].length-nullSpace(a).length;
  }
  function reduce(condition,vars,domain){
    if(domain?.name!=="Reals" || !vector(vars))fail("Use Reduce[condition, {variables}, Reals].");
    if(condition?.kind==="all"){
      const [x,y]=condition.vars.map(name),ineq=condition.test;
      if(condition.vars.length!==2 || x===y || ![">=","<="].includes(ineq?.op))
        fail("Use a non-strict inequality for a homogeneous real quadratic form in two variables.");
      const q=ineq.op===">="?sub(ineq.a,ineq.b):sub(ineq.b,ineq.a);
      const [d=0,lin=0,a=0]=coefficients(q,x);
      const b=expand(div(coefficients(lin,y)[1]??0,2)),c=coefficients(d,y)[2]??0;
      const xx=sym(x),yy=sym(y);
      const check=add(add(mul(a,pow(xx,2)),mul(mul(2,b),mul(xx,yy))),mul(c,pow(yy,2)));
      if(expand(sub(q,check))!==0)fail("The expression must be homogeneous of degree two in the quantified variables.");
      const test=(l,r)=>real(l)&&real(r)? l>=r : E(">=",l,r);
      const tests=[test(a,0),test(c,0),test(mul(a,c),pow(b,2))];
      notices.add("A real symmetric 2 × 2 form is nonnegative in every direction exactly when its two diagonal entries and its determinant are nonnegative.");
      return tests.includes(false)?false:tests.filter(x=>x!==true).reduce((x,y)=>x===true?y:E("&&",x,y),true);
    }
    if(["<",">","<=",">="].includes(condition?.op)){
      notices.add("This is one inequality with the direction variables still free. ForAll is needed to test every direction.");
      return condition;
    }
    if(!list(condition))return v.reduceConditions(condition,vars.map(name));
    // Factor differences of squares and products of two linear forms before elimination.
    function split(p){
      if(!symbolic(p))return p;
      const terms=[...polynomial(p)];
      if(terms.length===2 && terms.every(([s,c])=>Math.abs(c)===1 && s.split(" ").length===2 && s.split(" ")[0]===s.split(" ")[1]) && terms[0][1]!==terms[1][1]){
        const [a,b]=terms.sort((a,b)=>b[1]-a[1]).map(([s])=>sym(s.split(" ")[0]));
        return mul(sub(a,b),add(a,b));
      }
      if(terms.length===4 && terms.every(([s])=>s.split(" ").length===2)){
        const [a,b]=terms[0][0].split(" ");
        const others=terms.slice(1);
        for(const [k,t] of others){
          if(!k.split(" ").includes(a))continue;
          const l=add(mul(terms[0][1],sym(b)),mul(t,sym(k.split(" ").find(x=>x!==a)??a)));
          for(const [u,c] of others){
            if(!u.split(" ").includes(b))continue;
            const r=add(sym(a),mul(c/terms[0][1],sym(u.split(" ").find(x=>x!==b)??b)));
            if(expand(sub(p,mul(l,r)))===0)return mul(l,r);
          }
        }
      }
      return p;
    }
    const seen=new Set(),qs=[];
    for(const eq of condition){
      if(eq===false)return false;
      if(eq===true)continue;
      if(eq.op!=="==")fail("Use a list of equalities.");
      const p=expand(sub(eq.a,eq.b));
      if(p===0)continue;
      if(real(p))return false;
      const key=c=>JSON.stringify([...polynomial(c)].sort());
      if(seen.has(key(p))||seen.has(key(mul(-1,p))))continue;
      seen.add(key(p));
      qs.push(E("==",split(p),0));
    }
    qs.sort((a,b)=>polynomial(a.a).size-polynomial(b.a).size);
    return v.reduceConditions(qs.reduce((a,b)=>a===true?b:E("&&",a,b),true),vars.map(name));
  }
  function commonFactor(expr){
    const terms=[...polynomial(expr)];
    if(!terms.length)return 0;
    const entries=terms.map(([s,c])=>[s.split(" ").filter(Boolean),c]);
    const common=[];
    for(const t of [...entries[0][0]]){
      if(entries.every(([keys])=>keys.includes(t))){
        common.push(t);entries.forEach(([keys])=>keys.splice(keys.indexOf(t),1));
      }
    }
    const gcd=(a,b)=>b===0?Math.abs(a):gcd(b,a%b);
    const scale=entries.every(([,c])=>Number.isSafeInteger(c)) ? entries.reduce((g,[,c])=>gcd(g,c),0) : 1;
    const inside=sum(entries.map(([keys,c])=>mul(c/scale,v.monomial(keys.join(" ")))));
    return mul(mul(scale,v.monomial(common.join(" "))),inside);
  }
  function derivative(x,k){
    tick();
    if(real(x)||complex(x))return 0;
    if(symbol(x))return Number(name(x)===k);
    const {op,a,b}=x,A=derivative(a,k);
    if(op==="^" && real(b))return b===0?0:mul(mul(b,pow(a,b-1)),A);
    if(op==="Sin")return mul(unary("Cos",a),A);
    if(op==="Cos")return mul(mul(-1,unary("Sin",a)),A);
    if(op==="Exp")return mul(x,A);
    if(!["+","-","*","/"].includes(op))fail("Differentiate a polynomial, rational function, sine, cosine or exponential.");
    const B=derivative(b,k);
    if(op==="+")return add(A,B);
    if(op==="-")return sub(A,B);
    if(op==="*")return add(mul(A,b),mul(a,B));
    // Keep the useful factors in derivatives of squared cosines.
    if(a?.op==="^" && a.b===2 && b?.op==="*"){
      const sides=[b.a,b.b],ds=sides.map(u=>expand(derivative(u,k)));
      const i=ds[0]===0?1:0;
      if(ds[1-i]===0){
        const u=a.a,top=sub(mul(2,mul(derivative(u,k),sides[i])),mul(u,ds[i]));
        return div(mul(u,commonFactor(top)),mul(pow(sides[i],2),sides[1-i]));
      }
    }
    return div(sub(mul(A,b),mul(B,a)),pow(b,2));
  }
  // Prepare numeric functions by walking the expression tree once. No code generation.
  function scalar(x,k){
    tick();
    if(real(x))return ()=>x;
    if(symbol(x))return name(x)===k ? t=>t : fail("Give "+name(x)+" a number before sampling.");
    if(!symbolic(x))fail("Use a real-valued function of "+k+".");
    const u=scalar(x.a,k);
    if(functions.has(x.op)){
      const fn=functions.get(x.op);
      return t=>fn(u(t));
    }
    const w=scalar(x.b,k);
    switch(x.op){
      case "+":return t=>u(t)+w(t);
      case "-":return t=>u(t)-w(t);
      case "*":return t=>u(t)*w(t);
      case "/":return t=>u(t)/w(t);
      case "^":return t=>u(t)**w(t);
      default:fail("Use an arithmetic expression in the integration or plot variable.");
    }
  }
  const nodes=new Map();
  function gauss(n){
    if(nodes.has(n))return nodes.get(n);
    const data=[];
    for(let j=0;j<n/2;j++){
      let x=Math.cos(Math.PI*(j+.75)/(n+.5)),dp;
      for(let i=0;i<12;i++){
        let u=1,y=x;
        for(let k=2;k<=n;k++){const next=((2*k-1)*x*y-(k-1)*u)/k;u=y;y=next}
        dp=n*(x*y-u)/(x*x-1);
        const step=y/dp;x-=step;if(Math.abs(step)<2e-16)break;
      }
      const w=2/((1-x*x)*dp*dp);
      data.push([x,w],[-x,w]);
    }
    nodes.set(n,data);return data;
  }
  function integrate(value,spec,...opts){
    if(!list(spec)||spec.length!==3)fail("Use finite bounds, for example {t,0,1}.");
    const k=name(spec[0]),a=number(spec[1]),b=number(spec[2]);
    if(opts.length)notices.add("Precision settings stay in the Mathematica source. This local numerical check uses double precision and two quadrature orders.");
    notices.add("Gauss–Legendre quadrature estimates the integral. A tiny residual is numerical evidence. Use the accompanying argument to prove zero.");
    function single(x){
      if(list(x))return x.map(single);
      const f=scalar(x,k);
      function integral(n){
        tick(n);
        let s=0,c=0;
        for(const [u,w] of gauss(n)){
          const y=number(f((a+b)/2+(b-a)*u/2))*w-c,r=s+y;c=(r-s)-y;s=r;
        }
        return s*(b-a)/2;
      }
      const first=integral(32),second=integral(64);
      if(Math.abs(first-second)>1e-9*Math.max(1,Math.abs(second)))fail("The integral did not settle. Check for a discontinuity or split the interval.");
      return number(second);
    }
    return single(value);
  }
  function curve(value,spec,opts){
    if(!list(spec)||spec.length!==3)fail("Use Plot[f,{t,a,b}].");
    const k=name(spec[0]),a=number(spec[1]),b=number(spec[2]);
    if(!(a<b)||Math.max(Math.abs(a),Math.abs(b))>1e6)fail("Use increasing finite plot bounds between −1,000,000 and 1,000,000.");
    const series=list(value)?value:[value];
    if(!series.length || series.length>8)fail("Use one to eight curves.");
    const curves=series.map(expr=>{
      const f=scalar(expr,k);
      tick(321);
      return rows(321,i=>{
        const y=f(a+(b-a)*i/320);
        return real(y)&&Math.abs(y)<=1e12?y:null;
      });
    });
    if(curves.flat().filter(real).length<2)fail("No real curve was found.");
    const tags=option(opts,"PlotLegends",[]),labels=option(opts,"AxesLabel",[]);
    notices.add("Curves use 321 sample points. Inspect the formula separately near gaps or steep changes.");
    return {kind:"plot",name:k,a,b,ys:curves[0],curves,fill:option(opts,"Filling",null)?.name==="Axis",
      tags:list(tags)?tags.filter(t=>typeof t==="string"):[],labels:list(labels)?labels.filter(t=>typeof t==="string"):[]};
  }
  function graphics(items,...opts){
    const arrows=[];
    function visit(xs,color="Black",thick=2){
      if(!list(xs))fail("Use a list of arrows and styles.");
      for(const t of xs){
        if(list(t))visit(t,color,thick);
        else if(t?.kind==="arrow")arrows.push({points:t.points,color,thick});
        else if(t?.name==="Thick"||t?.name==="Thin")thick=t.name==="Thick"?4:1.8;
        else if(["Gray","Blue","Red","Black","Green","Orange","Purple"].includes(t?.name))color=t.name;
        else fail("For Graphics use Arrow, Thin, Thick and the course colors.");
      }
    }
    visit(items);
    if(!arrows.length||arrows.length>80)fail("Draw between one and 80 arrows.");
    const range=option(opts,"PlotRange",null);
    return {kind:"graphics",arrows,range:real(range)&&range>0?range:Math.max(1,...arrows.flatMap(a=>a.points.flat().map(Math.abs)))*1.15};
  }
  function arrow(points){
    if(!matrix(points)||points.length!==2||points[0].length!==2||!points.flat().every(real))fail("Use two planar points in each Arrow.");
    return {kind:"arrow",points};
  }
  function drawComplex(bounds,dims0){
    if(!vector(bounds)||bounds.length!==2)fail("Give opposite corners of a rectangle.");
    const [a,b]=bounds, shape=list(dims0)?dims0:[dims0];
    if(shape.length>2)fail("Choose a vector or matrix.");
    const gen=(a,b)=>a+(b-a)*Math.random();
    function draw(j){return j===shape.length?z(gen(v.re(a),v.re(b)),gen(v.im(a),v.im(b))):dims(shape[j],()=>draw(j+1))}
    return draw(0);
  }
  return {factor,simplify,solve,reduce,eigenvalues,nullSpace,rank,integrate,curve,graphics,arrow,drawComplex,
    diff:(x,s)=>list(s)?s[0].map(k=>derivative(x,name(k))):derivative(x,name(s))};
}
