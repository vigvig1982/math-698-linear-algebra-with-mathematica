// Browser experiments use the same inputs, exact cases and model state as the reader.
(() => {
 const val=(z,n=5)=>Math.abs(z)<1e-12?'0':String(+z.toPrecision(n)).replace(/-/g,'−');
 const Vec=v=>'('+v.map(x=>val(x)).join(', ')+')';
 const dot=(a,b)=>a.reduce((s,x,i)=>s+b[i]*x,0);
 const matrix=(a,v)=>a.map(row=>dot(row,v));
 const sub=i=>String(i).replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[+c]);
 function el(kind,c='',s=''){let n=document.createElement(kind);n.className=c;n.textContent=s;return n}
 function button(txt,fn,c=''){const b=el('button',c,txt);b.type='button';b.onclick=fn;return b}
 function stopSweep(){if(timer!==null){clearInterval(timer);timer=null;active.textContent='▶ Sweep';active.setAttribute('aria-pressed','false');active=null}}
 let timer=null,active=null,writing=false;
 root.addEventListener('la-navigate',stopSweep);addEventListener('beforeprint',stopSweep);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSweep()});
 $('#la-menu').addEventListener('click',stopSweep);
 const emit=x=>x.dispatchEvent(new Event('input',{bubbles:true}));
 function download(name,text){
  const u=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'})),a=el('a');
  a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),12000)
 }
 const tile=(cap,value)=>'<div><small>'+cap+'</small><strong>'+value+'</strong></div>';
 const cells=(name,a)=>'<div class="run-grid" style="--columns:'+a[0].length+'"><b>'+name+'</b><div>'+a.map(row=>row.map(x=>'<span>'+val(x)+'</span>').join('')).join('')+'</div></div>';
 function consume(f,n,vs,m){
  const display=$('.math-view',f);if(!display)return;
  let body='';
  if(n===3){
   const M=vs.map((w,i)=>vs.map((_,j)=>w+Number(i===j)));
   body=cells('B',M)+'<div class="view-lines">'+tile('Multiply by w', 'Bw = '+Vec(matrix(M,vs)))+tile('Sum of each column',val(1+vs.reduce((x,y)=>x+y,0)))+'</div>';
  }
  if(n===4){
   const y=[28,9,24,-1,-19],b=[2,3,-2,-3,2+vs[0]],terms=y.map((x,i)=>x*b[i]);
   body='<div class="view-lines">'+tile('Products yᵢ bᵢ',Vec(terms))+tile('Running sum',Vec(terms.map((_,i)=>terms.slice(0,i+1).reduce((x,y)=>x+y,0))))+'</div>';
  }
  if(n===6){
   let [a,b,c,d]=vs;
   body=cells('A',[[a,b],[c,d]])+'<div class="view-lines">'+tile('Column 1',Vec([a,c]))+tile('Column 2',Vec([b,d]))+tile('Signed area',val(a*d-b*c))+'</div>';
  }
  if(n===7){
   let z=vs.slice();
   body='<div class="view-lines orbit-list">'+['v','Av','A²v','A³v'].map(name=>{
    let s=tile(name.replace('A',m.recorded?'C':'A'),Vec(z));z=matrix(m.matrix,z);return s
   }).join('')+'</div>';
   if(m.recorded){
    body+='<div class="view-lines modes">'+[vs[0]-vs[1],vs[2],vs[0]+vs[1]].map((v,i)=>tile('λ = '+i,(v?'Present':'Missing')+' · '+['x − y','z','x + y'][i]+' = '+val(v))).join('')+'</div>'
   }
  }
  if(n===9){
   const a=m.exact?7303/17897:vs[0],neg=-Array.from({length:10},(_,i)=>(-1)**i*a**(i+2)/((i+1)*(i+2))).reduce((u,v)=>u+v,0);
   const total=m.exact?0:(7303-17897*a)/27720,pos=total-neg,w=-neg/(pos-neg)*100;
   body='<div class="signed-areas"><div class="balance"><i style="width:'+w+'%"></i></div><div class="view-lines">'+tile('Below the axis',val(neg,7))+tile('Above the axis',val(pos,7))+tile('Net integral',val(total,7))+'</div></div>'
  }
  if(n===10){
   const {coef,errors}=f._samples,nonzero=vs.filter(x=>x!==0).length;
   body='<div class="view-lines">'+tile('Nonzero inputs',nonzero+' of 10')+tile('Largest |⟨v − Pv, φ₂ⱼ₋₁⟩|',Math.max(...errors.map(Math.abs)).toExponential(2).replace('e-','e−'))+tile('Projection coefficients',Vec(coef))+'</div>'
  }
  if(n===12){
   const re=-(8+Math.sqrt(233))*vs[0],im=-13*vs[0];
   body='<div class="view-lines">'+tile('Re of entry (1, 2)',val(re))+tile('Im of entry (1, 2)',val(im))+tile('Frobenius norm',val(Math.SQRT2*Math.hypot(re,im)))+'</div>';
   body+='<div class="comm-track"><i style="width:'+100*Math.abs(vs[0])/3+'%"></i></div><small>Length shows the norm of AA* − A*A relative to its value at s = 3.</small>'
  }
  if(n===13){
   const mtx=classroomModels.positive(...vs),t=m.exact?mtx.theta:vs[3]*Math.PI/180;
   const x=Math.cos(t),y=Math.sin(t);
   body='<svg class="unit-dial" role="img" aria-label="Test direction on the upper unit semicircle" viewBox="0 0 184 112"><path d="M12 92a80 80 0 0 1 160 0" stroke="#a15b27" stroke-width="2.2" fill="none"/><path d="M6 92H178M92 5V103" fill="none" stroke="#a39988"/><path d="M92 92 L'+(92+80*x)+' '+(92-80*y)+'" stroke="#096258" stroke-width="3"/><circle cx="'+(92+80*x)+'" cy="'+(92-80*y)+'" r="6" fill="#982c1e"/></svg><div class="view-lines">'+tile('Unit vector',Vec([x,y]))+tile('Smallest q',val(mtx.lo))+tile('Largest q',val(mtx.hi))+'</div>'
  }
  display.innerHTML=body
 }
 // Handle-screen coordinates are those of the chapter's existing viewBox.
 function dragChart(f,id,ranges){
  if(![6,9,13].includes(id))return;
  const svg=$('.nb-graph',f);
  let which=null;
  const coord=ev=>{let p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
  const help=el('p','touch-help',id===6?'Drag either arrow tip to a grid point. Use the sliders to separate overlapping tips.':id===9?'Drag across the graph to move the root.':'Select a direction on the semicircle or drag across the plot.');
  svg.before(help);svg.classList.add('sensitive');
  function move(ev){
   if(which===null)return;
   const p=coord(ev);
   if(id===6){
    ranges[which].value=Math.round((p.x-260)/27.5);ranges[which+2].value=Math.round((127-p.y)/27.5);emit(ranges[which]);
   }else{let z=ranges[id===9?0:3];z.value=(p.x-69)/431*(id===9?1:180);emit(z)}
  }
  svg.onpointerdown=e=>{
   if(e.button!==0)return;which=0;
   if(id===6){
    const p=coord(e),d=[0,1].map(j=>Math.hypot(p.x-260-27.5*ranges[j].value,p.y-127+27.5*ranges[j+2].value));
    if(Math.min(...d)>24){which=null;return}
    which=d[1]<d[0]?1:0
   }
   stopSweep();svg.setPointerCapture(e.pointerId);move(e)
  };
  svg.onpointermove=move;svg.onlostpointercapture=()=>which=null;
  if(id===13) $('.math-view',f).addEventListener('click',e=>{
   const s=e.target.closest('.unit-dial');if(!s)return;
   const p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
   const q=p.matrixTransform(s.getScreenCTM().inverse());ranges[3].value=Math.atan2(Math.max(0,92-q.y),q.x-92)*180/Math.PI;emit(ranges[3])
  });
 }
 function install(f){
  const n=+(f.dataset.inquiry||0),ch=f.closest('.chapter'),ranges=all('input[type=range]',f),title=$('h3',f).textContent;
  const names=ranges.map(x=>$('label span',x.parentElement)?.textContent||x.getAttribute('aria-label')||$('span',x.parentElement).textContent);
  const cap=$('figcaption',f),reset=$(n?'.nb-reset':'.reset',f);
  let base=null;
  const controls=el('div','run-tools'),comparison=el('div','run-pair'),message=el('div','run-note');
  comparison.hidden=true;message.setAttribute('role','status');
  let pick=null;
  if(ranges.length>1){
   pick=el('select');pick.setAttribute('aria-label','Variable to sweep');
   names.forEach((name,j)=>{let a=el('option','',name);a.value=j;pick.append(a)});
   pick.value=n===3?3:n===10?1:n===13?3:!n&&ranges.length>1?ranges.length-1:0;
   pick.onchange=stopSweep;controls.append(pick)
  }
  function run(){
   if(go===active){stopSweep();return}
   stopSweep();let r=ranges[pick?+pick.value:0],lo=+r.min,hi=+r.max,step=+r.step,frames=Math.min(80,Math.round((hi-lo)/step));
   let i=0;
   const change=()=>{writing=true;try{r.value=lo+(hi-lo)*i/frames;emit(r)}finally{writing=false}if(i++>=frames)stopSweep()};
   active=go;go.textContent='Ⅱ Pause';go.setAttribute('aria-pressed','true');
   timer=setInterval(change,Math.max(72,Math.round(5600/frames)));change()
  }
  const go=button('▶ Sweep',run,'play-lab');
  go.title='Run from the smallest to largest slider value';go.setAttribute('aria-pressed','false');
  const read=()=>{
   const text=names.map((name,j)=>name+' = '+$('output',ranges[j].parentElement).textContent).join(' · ');
   const plots=all('.nb-graph,.labbody svg',f);
   let caption=Array.from(cap.children).map(x=>x.textContent).join(' · ');
   const svg=plots[0]?.cloneNode(true);
   if(svg){svg.removeAttribute('class');svg.removeAttribute('aria-describedby');svg.removeAttribute('id');svg.classList.add('snapshot')}
   const model=f._model;
   const extra=n===7?'Matrix rows '+model.matrix.map(Vec).join(' '):n===10?'View · '+(model.mode==='both'?'function and projection':'residual'):'';
   return {text:[text,extra].filter(Boolean).join(' · '),caption,svg,model,vs:ranges.map(x=>x.value),choice:f._exactLine}
  };
  const pane=(name,a)=>{
   let row=el('div','run-cell');row.append(el('strong','',name),el('small','',a.text));
   if(a.svg)row.append(a.svg.cloneNode(true));row.append(el('div','',a.caption));return row
  };
  function draw(){
   if(n)consume(f,n,f._model.vals,f._model);
   comparison.hidden=!base;restore.hidden=!base;
   if(base)comparison.replaceChildren(pane('Pinned',base),pane('Current',read()));
   pin.textContent=base?'Unpin':'Pin to compare';
   pin.setAttribute('aria-pressed',String(!!base));note.textContent=base?'Add both to notes':'Add to notes'
  }
  const pin=button('Pin to compare',()=>{stopSweep();base=base?null:read();draw();message.textContent=base?'Change a setting to compare the results.':''},'pin-run');
  const restore=button('Restore pinned',()=>{
   stopSweep();if(!base)return;
   if(n)f._loadModel(base.model);
   else if(base.choice)$('[data-line="'+base.choice+'"]',f).click();
   else {ranges.forEach((r,i)=>r.value=base.vs[i]);emit(ranges[0])}
   message.textContent='Pinned settings restored.'
  },'restore-run');
  const note=button('Add to notes',()=>{
   stopSweep();const pad=$('.scratch textarea',ch),current=read();
   let content=title+'\n'+(base?'Pinned · '+base.text+'\n'+base.caption+'\nCurrent · ':'')+current.text+'\n'+current.caption;
   pad.value+=(pad.value.trim()?'\n\n':'')+content+'\n';pad.closest('details').open=true;
   message.replaceChildren(document.createTextNode('Added to this chapter. '),button('Review notes',()=>{pad.focus({preventScroll:true});pad.scrollIntoView({block:'center'})}))
  },'capture-run');
  controls.append(go,pin,restore,note);
  f.insertBefore(controls,cap);f.insertBefore(comparison,cap);f.insertBefore(message,cap);
  if(n){
   const display=el('div','math-view math-'+n);
   controls.before(display);dragChart(f,n,ranges);
   if(n===10){
    let p=el('div','run-shortcuts');
    for(let [label,v] of [['φ₂',[0,1]],['φ₁ + φ₂',[1,1]],['φ₁ − φ₂',[1,-1]]]){
     p.append(button(label,()=>{stopSweep();ranges.forEach((x,j)=>x.value=v[j]||0);emit(ranges[0])}))
    }
    p.append(button('Download samples ↓',()=>download('MATH-698-projection.csv','t,input,projection,residual\r\n'+f._samples.dots.map(row=>row.join(',')).join('\r\n')),'save-samples'));
    $('.nb-slides',f).before(p)
   }
  }
  f.addEventListener('input',()=>{if(!writing)stopSweep()},true);
  f.addEventListener('click',ev=>{if(ev.target.closest('[data-do],[data-line],.reset,.nb-reset'))stopSweep()},true);
  f.addEventListener('la-calculated',draw);
  reset.addEventListener('click',()=>{base=null;message.textContent='';draw()});draw()
 }
 all('.chapter .lab,.chapter .nb-widget').forEach(install)
})();
