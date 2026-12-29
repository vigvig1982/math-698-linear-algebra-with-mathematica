// Small, self-contained numerical models for the classroom investigations.
const classroomModels = (() => {
  const range = n => Array.from({length:n},(_,j)=>j);
  const dot = (a,b)=>a.reduce((s,x,j)=>s+x*b[j],0);
  const times = (a,x)=>a.map(row=>dot(row,x));
  const transpose = a=>a[0].map((_,j)=>a.map(row=>row[j]));
  const det = m => {
    const [[a,b,c],[d,e,f],[g,h,i]]=m;
    return a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
  };
  const cross = ([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  function orbit(a,v){
    const b=times(a,v), d=times(a,b), f=times(a,d);
    const k=[v,b,d], determinant=det(k);
    const rank=determinant ? 3 : cross(v,b).some(Boolean) ? 2 : v.some(Boolean) ? 1 : 0;
    const c=rank===3 ? k.map((_,i)=>det(k.map((z,j)=>i===j?f:z))/determinant):null;
    return {K:transpose(k),rank,c,determinant};
  }
  // Use the same ten functions as the homework. Simpson weights approximate
  // the continuous inner product. Two passes keep the sampled basis orthogonal.
  const phi = (j,t)=> Math.pow(-t,j)*Math.cos(2*Math.PI*t/j)*Math.sin(2*Math.PI*t/j);
  const n=4096, grid=range(n+1);
  const weight=grid.map(i=>(i===0||i===n?1:(i%2?4:2))/(3*n));
  const ip=(u,v)=>{let s=0;for(let i=0;i<=n;i++)s+=weight[i]*u[i]*v[i];return s;};
  const sampled=range(10).map(j=>grid.map(i=>phi(j+1,i/n)));
  const odd=[0,2,4,6,8], Q=[], coords=[];
  for (let j=0;j<5;j++){
    const temp=sampled[2*j].slice(), coeff=range(5).map(i=>+(j===i));
    for (let pass=0;pass<2;pass++) {
      Q.forEach((q,i)=>{
        const a=ip(temp,q);
        for(let k=0;k<=n;k++)temp[k]-=q[k]*a;
        for(let k=0;k<5;k++)coeff[k]-=coords[i][k]*a;
      });
    }
    const l=Math.sqrt(ip(temp,temp));
    Q.push(temp.map(x=>x/l));coords.push(coeff.map(x=>x/l));
  }
  const C=transpose(sampled.map((s,j)=>j%2===0?odd.map(i=>+(i===j)):
    times(transpose(coords),Q.map(q=>ip(s,q)))));
  function projection(x){
    const coef=times(C,x);
    const diff=x.slice();
    odd.forEach((q,j)=>diff[q]-=coef[j]);
    function combine(v,i){let s=0;for(let j=0;j<10;j++)s+=sampled[j][i]*v[j];return s}
    const residual=grid.map(i=>combine(diff,i));
    const norm=Math.sqrt(ip(residual,residual));
    const errors=odd.map(j=>ip(residual,sampled[j]));
    const dots=range(513).map(j=>{
      const val=combine(x,8*j),r=residual[8*j];
      return [j/512,val,val-r,r]
    });
    return {coef,errors,norm,dots};
  }
  // Integer sliders make the minor test exact. Use the spectral extrema
  // to decide the sign, even when no plotted point attains the minimum.
  function positive(a,b,d){
    const det=a*d-b*b, tr=a+d, rad=Math.hypot(a-d,2*b);
    const lo=(tr-rad)/2, hi=(tr+rad)/2;
    const ok=[a,d,det].every(x=>x>=0);
    const theta=rad===0?0:((Math.atan2(2*b,a-d)+Math.PI)/2)%Math.PI;
    const q=t=>a*Math.cos(t)**2+b*Math.sin(2*t)+d*Math.sin(t)**2;
    let S=null;
    if(ok){
      const h=Math.sqrt(det), k=Math.sqrt(tr+2*h);
      S=k?[[(a+h)/k,b/k],[b/k,(d+h)/k]]:[[0,0],[0,0]];
    }
    return {det,lo,hi,ok,theta,q,S};
  }
  const october=[[1,1,0],[1,1,0],[0,0,1]];
  function visible([x,y,z]){
    return [x-y,z,x+y].flatMap((v,i)=>v?[i]:[]);
  }
  return {orbit,projection,C,positive,october,visible};
})();
(() => {
  const $=(s,p)=>p.querySelector(s), $$=(s,p)=>Array.from(p.querySelectorAll(s));
  const N=(x,d=6)=>Math.abs(x)<1e-13?'0':String(+x.toPrecision(d)).replace(/-/g,'−');
  const V=x=>'('+x.map(t=>N(t)).join(', ')+')';
  const sub=x=>String(x).replace(/[0-9]/g,c=>'₀₁₂₃₄₅₆₇₈₉'[+c]);
  const create=(tag,t='',cl='')=>{const a=document.createElement(tag);a.textContent=t;a.className=cl;return a;};
  const mtx=(name,a,operator=' = ')=>{
    const row=create('div','','nb-display'),grid=create('span','','matrix');
    grid.style.gridTemplateColumns='repeat('+a[0].length+',auto)';
    for(const r of a) for(const x of r) grid.append(create('span',N(x)));
    row.append(create('span',name+operator),grid);return row;
  };
  // Screen coordinates are rebuilt on each change so no paths accumulate.
  function axes(svg,label,min,max,plane=false,angle=false){
    svg.replaceChildren();svg.setAttribute('aria-label',label);
    const W=520,H=254,x0=plane?260:69,w=plane?27.5:431,y0=plane?127:217;
    const x=t=>x0+w*t, y=v=>plane?y0-w*v:y0-(v-min)/(max-min)*194;
    function add(tag,props,val=''){
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for (const [k,v] of Object.entries(props))el.setAttribute(k,v);
      if(val)el.textContent=val;svg.appendChild(el);return el;
    }
    const line=(x1,y1,x2,y2,color,width=1,extra={})=>add('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,...extra});
    const word=(x,y,t,anchor='middle',color='#4c5c54')=>add('text',{x,y,fill:color,'text-anchor':anchor,'font-size':16,'font-weight':'560'},t);
    if(plane){
      for(let i=-4;i<=4;i++){
        line(x(i),y(-4),x(i),y(4),i?'#dedacb':'#716c61');
        line(x(-4),y(i),x(4),y(i),i?'#dedacb':'#716c61');
        if([-4,-2,2,4].includes(i)){word(x(i),y(-4)+15,N(i));word(x(-4)-11,y(i)+5,N(i),'end')}
      }
      word(x(4)+18,y(0)+5,'x');word(x(0),15,'y');
    } else {
      for (let t=0;t<=4;t++){
        const p=t/4;
        line(x(p),y(min),x(p),y(max),'#e4e0d2');
        word(x(p),242,angle?N(180*p)+'°':N(p));
      }
      for(const z of [min,min/2,0,max/2,max]){
        line(x(0),y(z),x(1),y(z),z?'#dfdccd':'#827967',z?1:1.35);
        word(x(0)-8,y(z)+5,N(z,2),'end');
      }
      if(angle)word(x(1),20,'θ','end');else word(x(1)+14,242,'t');
    }
    const point=(u,v)=>x(u).toFixed(2)+','+y(v).toFixed(2);
    const curve=(a,i,color,dash='',sw=3)=>add('polyline',{points:a.map(z=>point(z[0],z[i])).join(' '),
      fill:'none',stroke:color,'stroke-width':sw,'stroke-dasharray':dash,'stroke-linecap':'round','stroke-linejoin':'round'});
    const arrow=(u,v,color,width=3)=>{
      const a=x(u),b=y(v),θ=Math.atan2(b-y(0),a-x(0));
      if(!u&&!v){add('circle',{cx:a,cy:b,r:4,fill:color});return}
      line(x(0),y(0),a,b,color,width);
      const tip=t=>(a-11*Math.cos(θ+t))+','+(b-11*Math.sin(θ+t));
      add('polygon',{points:a+','+b+' '+tip(-.43)+' '+tip(.43),fill:color});
    };
    return {line,add,x,y,word,curve,point,arrow};
  }
  const scale=vals=>{
    const m=Math.max(...vals.map(Math.abs));
    if(m<1e-12)return .1;
    const d=Math.pow(10,Math.floor(Math.log10(m)));
    return Math.ceil(10.5*m/d)*d/10;
  };
  function polynomial(c){
    const lead=['','t','t²'];
    let out='q(t) = t³';
    for(let j=2;j>=0;j--){
      if(!c[j]) continue;
      out+=(c[j]>0?' − ':' + ')+(j&&Math.abs(c[j])===1?'':N(Math.abs(c[j])))+lead[j];
    }
    return out;
  }
  const green='#095c53',red='#922f26',gold='#a36317';
  $$('.nb-widget',root).forEach(fig=>{
    const n=+fig.dataset.inquiry, inputs=$$('input',fig),svg=$('svg.nb-graph',fig);
    const info=(a,b)=>{$('figcaption strong',fig).textContent=a;$('figcaption span',fig).textContent=b};
    const ready=v=>inputs.forEach((el,j)=>el.value=v[j]);
    const practice=[[1,1,2],[1,2,1],[2,1,1]], start=classroomModels.october;
    let a=start, mode='both', exact=false;
    const show=()=>{
      const vals=inputs.map(x=>+x.value);
      fig._model={matrix:a.map(row=>row.slice()),recorded:a===start,vals,exact,mode};
      inputs.forEach((el,i)=>$('output',el.parentElement).textContent=(n===9&&exact)?'7303/17897':N(vals[i]));
      if(n===0||n===10){
        const x=n?vals:Array.from({length:10},(_,j)=>+(j+1===vals[0]));
        const {coef,errors,norm,dots}=classroomModels.projection(x);
        const err=mode==='residual',limit=scale(err?dots.map(p=>p[3]):dots.flatMap(p=>[p[1],p[2]]));
        fig._samples={dots,limit,err,norm,coef,errors};
        const chart=axes(svg,err?'Difference between the function and its projection':'Function and projection onto the span of the odd-indexed functions',-limit,limit);
        if(err)chart.curve(dots,3,gold);
        else {chart.curve(dots,1,green,'',4);chart.curve(dots,2,red,'8 6',2.8)}
        const key=$('.nb-legend',fig);
        key.replaceChildren();
        if(err)key.append(create('span','Error  v − Pv','nb-amber'));
        else key.append(create('span','Input  v','nb-solid'),create('span','Projection  Pv','nb-dash'));
        for(const item of ['both','residual'])$('[data-do="'+item+'"]',fig).setAttribute('aria-pressed',String(mode===item));
        if(n){
          const tbl=create('table'),header=create('tr'),labels=['Direction','Coefficient','Residual inner product'];
          for(const label of labels){const h=create('th',label);h.scope='col';header.append(h)}
          tbl.append(header);
          coef.forEach((v,j)=>{
            const row=create('tr'),h=create('th','φ'+sub(2*j+1));h.scope='row';
            row.append(h,create('td',N(v,7)),create('td',errors[j]===0?'0':errors[j].toExponential(2).replace(/-/g,'−')));tbl.append(row)
          });
          $('.nb-coords div',fig).replaceChildren(tbl,create('p','Composite Simpson quadrature on 4,096 intervals approximates the integral. Two passes of Gram–Schmidt build the orthonormal basis. The table gives coordinates in the original odd-indexed basis.'));
        }
        info((n?'':'v = φ'+sub(vals[0])+'   ·   ')+(norm===0?'‖v − Pv‖ = 0':'‖v − Pv‖ ≈ '+N(norm,6)),norm===0?'The input belongs to the target space. Projection leaves it fixed.':(err?'The vertical scale now fits the error.':'The solid and dashed curves differ. Inspect the error on its own scale.'));
      }
      if(n===3) {
        const h=vals.reduce((s,v)=>s+v,0),d=h+1;
        info('det B = '+N(d)+'   ·   rank = '+(d?4:3),d?'The coordinate sum of w is '+N(h)+'. The columns still form a basis.':'The columns have a dependence with coefficients '+V(vals)+'. Each column now has sum zero.');
      }
      if(n===4){
        const s=vals[0],b=[2,3,-2,-3,2+s];
        $('.nb-math',fig).textContent='b = '+V(b);
        info('y · b = '+N(-19*s),s?'No preimage exists. The target fails the equation of the range.':'This is the first column. The unique preimage is e₁. The test uses y = (28, 9, 24, −1, −19).');
      }
      if(n===6){
        const [a,b,c,d]=vals,trace=a+d,disc=(a-d)**2+4*b*c,scalar=a===d&&!b&&!c;
        const {line,word,x,y,arrow}=axes(svg,'Images of the standard basis under the current 2 by 2 matrix',0,0,true);
        if(disc>=0 && !scalar){
          for(const L of new Set([(trace+Math.sqrt(disc))/2,(trace-Math.sqrt(disc))/2])){
            let [u,v]=Math.abs(b)+Math.abs(L-a)>=Math.abs(L-d)+Math.abs(c)?[b,L-a]:[L-d,c];
            const q=4/Math.max(Math.abs(u),Math.abs(v));u*=q;v*=q;
            line(x(-u),y(-v),x(u),y(v),'#a67c47',2,{'stroke-dasharray':'6 4'});
          }
        }
        arrow(1,0,'#9f9c8f',2);arrow(0,1,'#9f9c8f',2);
        arrow(a,c,green,4);arrow(b,d,red,2.8);
        word(117,66,'Ae₁','end',green);word(117,90,V([a,c]),'end',green);
        word(400,164,'Ae₂','start',red);word(400,188,V([b,d]),'start',red);
        info(scalar?'Every line is invariant':disc<0?'No real eigenline':disc===0?'One real eigenline':'Two real eigenlines',
          'Discriminant = '+N(disc)+'. '+(disc<0?'The eigenvalues form a complex conjugate pair.':'Eigenvalues '+V([(trace+Math.sqrt(disc))/2,(trace-Math.sqrt(disc))/2])+'.')+(!b?' The vertical line is invariant.':''));
      }
      if(n===7){
        const {K,rank,c,determinant}=classroomModels.orbit(a,vals);
        const recorded=a===start;
        $('.nb-orbit',fig).replaceChildren(mtx(recorded?'C':'A',a),mtx('K',K));
        const row='det K = '+N(determinant)+'   ·   rank = '+rank;
        if(recorded){
          const found=classroomModels.visible(vals);
          const lost=[0,1,2].filter(u=>!found.includes(u));
          const note='p(C)v = '+V([0,0,5*vals[2]/4])+'. ';
          info(row,!rank?'Choose a nonzero starting vector.':note+
            (rank===3?polynomial(c)+'. All three eigenvalues appear.':
            'The orbit detects '+found.join(' and ')+' and misses '+lost.join(' and ')+'.')+
            (vals[2]?' The October polynomial no longer kills this vector.':' The extra root −2/3 comes from the factor 3t + 2.'));
        }else info(row,
          c?polynomial(c)+'. Factor this polynomial and check the roots.':
          rank===0?'Choose a nonzero starting vector.':
          rank===1?'The orbit stays on a single line. This vector reveals only one eigenvalue.':
          'The orbit spans an invariant plane. The third eigenvalue is not determined by this orbit alone.');
      }
      if(n===9){
        const a=exact?7303/17897:vals[0];
        const pts=Array.from({length:401},(_,i)=>{const t=i/400;return [t,(t-a)*(1-t**10)/(1+t)]});
        pts.splice(1+Math.floor(400*a),0,[a,0]);
        const lim=scale(pts.map(p=>p[1]));
        const {point,curve,add}=axes(svg,'Signed contributions to the integral of p times t minus a',-lim,lim);
        for(const s of [1,-1]) {
          const patch=pts.filter(p=>s*(p[0]-a)>=0);
          const points=[point(patch[0][0],0),...patch.map(p=>point(...p)),point(patch.at(-1)[0],0)];
          add('polygon',{points:points.join(' '),fill:s===1?green:red,opacity:.17});
        }
        curve(pts,1,green);const total=(7303-17897*a)/27720;
        info(exact?'⟨p, t − a⟩ = 0 exactly':'⟨p, t − a⟩ ≈ '+N(total),exact?'The signed areas cancel. Derive this fraction by integrating the polynomial.':(total>0?'The positive area is larger. Increase a.':'The negative area is larger. Decrease a.'));
      }
      if(n===13){
        const [a,b,d,degrees]=vals;
        const {det,lo,hi,ok,theta,q,S}=classroomModels.positive(a,b,d);
        const t=exact?theta:degrees*Math.PI/180, value=exact?lo:q(t);
        if(exact)$('output',inputs[3].parentElement).textContent=N(180*t/Math.PI,5);
        const parts=[mtx('T',[[a,b],[b,d]])];
        if(S){
          const rounded=S.map(row=>row.map(v=>+v.toFixed(4)));
          parts.push(mtx('S',rounded,S.flat().every(Number.isInteger)?' = ':' ≈ '));
        }
        $('.nb-orbit',fig).replaceChildren(...parts);
        const lim=Math.max(Math.abs(lo),Math.abs(hi))===0?1:scale([lo,hi]);
        const {line,x,y,curve,add,word}=axes(svg,'Quadratic form on unit vectors from zero to 180 degrees. The dot marks the selected direction.',-lim,lim,false,true);
        const pts=Array.from({length:361},(_,i)=>[i/360,q(i*Math.PI/360)]);
        word(x(0),18,'q(θ)','start',green);
        curve(pts,1,green);
        if(lo<0){
          let negative=[];
          for(const dot of pts.concat([[1,1]])){
            if(dot[1]<0)negative.push(dot);
            else if(negative.length){
              curve(negative,1,red,'5 5',3.5);
              negative=[];
            }
          }
        }
        const xx=x(t/Math.PI),yy=y(value);
        line(xx,y(0),xx,yy,'#716c61',1.4,{'stroke-dasharray':'4 3'});
        add('circle',{cx:xx,cy:yy,r:5.5,fill:value < -1e-10?red:green,stroke:'white','stroke-width':2});
        const kind=ok?(det?'Positive definite':'Positive semidefinite · singular'):'Fails positivity';
        const stats='det T = '+N(det)+'   ·   q(θ) ≈ '+N(value,5)+'   ·   min q ≈ '+N(lo,5);
        info(kind,stats+'. '+(ok?(hi?'The square root is rounded to four decimal places when needed.':'Every direction gives zero.'):'A negative value occurs at θ ≈ '+N(180*theta/Math.PI,5)+'°. No positive square root exists.'));
      }
      if(n===12){
        const s=vals[0],r=Math.sqrt(233);
        $('.nb-math',fig).textContent='|b|² − |c|² = 0     ·     d ≈ '+N(3+s)+' − '+N(148+3*(r+8)/13)+'i';
        const re=-(8+r)*s,im=-13*s;
        info(s?'Normality fails':'Normal and not self-adjoint',s?'The upper-right entry of AA* − A*A is approximately '+N(re)+(im<0?' − ':' + ')+N(Math.abs(im))+'i. Equal off-diagonal moduli alone do not suffice.':'The commutator vanishes. The first diagonal entry is imaginary.');
      }
      fig.dispatchEvent(new Event('la-calculated'));
    };
    fig._loadModel=saved=>{
      a=saved.recorded?start:saved.matrix.map(r=>r.slice());
      mode=saved.mode;exact=saved.exact;ready(saved.vals);show()
    };
    inputs.forEach(el=>el.addEventListener('input',()=>{
      if(n===13)if(exact)if(el!==inputs[3]){
        const v=inputs.map(t=>+t.value);
        inputs[3].value=180*classroomModels.positive(...v).theta/Math.PI;
        show();return;
      }
      exact=false;show()
    }));
    $('.nb-reset',fig).addEventListener('click',()=>{a=start;mode='both';exact=false;inputs.forEach(el=>el.value=el.defaultValue);show()});
    $$('[data-do]',fig).forEach(b=>b.addEventListener('click',()=>{
      const act=b.dataset.do;
      if(act==='both'||act==='residual')mode=act;
      if(act==='zero')ready(Array(10).fill(0));
      if(act==='odd')ready([1,0,-.5,0,1,0,0,0,.5,0]);
      if(act==='singular') {
        const s=inputs.slice(0,3).reduce((s,x)=>s+Number(x.value),0);
        if(Math.abs(-1-s)>3)ready([1,-2,1,-1]);else inputs[3].value=-1-s;
      }
      if(act==='rotation')ready([0,-1,1,0]);
      if(act==='vertical')ready([1,0,1,1]);
      if(act==='scalar')ready([2,0,0,2]);
      if(act==='draw')a=start.map(row=>row.map(()=>Math.floor(2*Math.random())));
      if(act==='october'){a=start;ready([1,0,0])}
      if(act==='restore'){a=start;ready([1,0,1])}
      if(act==='practice'){a=practice;ready([1,0,0])}
      if(act==='short'){a=practice;ready([1,1,1])}
      if(act==='minimum'){
        const v=inputs.map(t=>+t.value);
        inputs[3].value=180*classroomModels.positive(...v).theta/Math.PI;
        exact=true;
      }
      if(act==='boundary'){ready([1,1,1,135]);exact=false}
      if(act==='fail'){ready([1,2,1,0]);exact=false}
      if(act==='nullform'){ready([0,0,0,0]);exact=false}
      if(act==='save'){
        const v=inputs.map(i=>Number(i.value));
        const text='m = '+JSON.stringify(a).replace(/\[/g,'{').replace(/\]/g,'}')+';\nv = {'+v.join(',')+'};\n'+
          'k = Transpose[{v, m . v, m . m . v}];\n{Det[k], MatrixRank[k], NullSpace[k], Eigenvalues[m]}\n(* '+$('figcaption strong',fig).textContent+'   '+$('figcaption span',fig).textContent+' *)\n';
        const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
        const link=create('a');link.download='Orbit_trial.wl';link.href=u;link.click();setTimeout(()=>URL.revokeObjectURL(u),15000);
      }
      if(act==='cancel'){ready([7303/17897]);exact=true}
      show();
    }));
    show();
  });
  $$('.nb-copy',root).forEach(b=>b.addEventListener('click',async()=>{
    const c=$('code',b.closest('.nb-code'));
    try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}
    catch{const r=document.createRange();r.selectNodeContents(c);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected for copying'}
    setTimeout(()=>b.textContent='Copy code',2400);
  }));
})();
