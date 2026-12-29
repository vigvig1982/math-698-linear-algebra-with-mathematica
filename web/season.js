// The opening graph is the very same projection model used in Chapter 10.
(() => {
 const fig=$('.river'),scene=$('.river-stage'),film=$('#la-film'),toggle=$('#la-motion'),map=$('#la-curve'),switcher=$('#la-graph-switch'),wrap=$('.river-inspect'),svg=$('.nb-graph',fig),input=$('input',fig),shelf=$('.river-ten'),labels=all('.river-readout span');
 $('.river-target').append($('figcaption',fig));
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const sub=i=>'φ'+String(i).replace(/\d/g,x=>'₀₁₂₃₄₅₆₇₈₉'[+x]);
 const fmt=(x,n=4)=>Math.abs(x)<1e-13?'0':String(+x.toPrecision(n)).replace(/-/g,'−');
 const phi=(k,t)=>Math.pow(-t,k)*Math.cos(2*Math.PI*t/k)*Math.sin(2*Math.PI*t/k);
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ns='http://www.w3.org/2000/svg';
 function mark(tag,attrs){
  const a=document.createElementNS(ns,tag);for(const k in attrs)a.setAttribute(k,attrs[k]);svg.append(a);return a
 }
 const th=$('#la-transfer');
 let animate=!mq.matches&&!navigator.connection?.saveData, visible=false, held=false, t=.69, raf=0, prior=0, probe, one,two, down=false,print=false;
 const run=()=>animate&&visible&&!document.hidden&&!$('#book').hidden&&!print&&$('#la-toc').hidden;
 function light(){
  if(!one)return;
  const {err,coef,limit,norm}=fig._samples,k=+input.value,v=phi(k,t),p=norm===0?v:coef.reduce((s,x,j)=>s+x*phi(j*2+1,t),0);
  const x=69+t*431, y=a=>217-(a+limit)*97/limit;
  probe.setAttribute('x1',x);probe.setAttribute('x2',x);
  one.setAttribute('cx',x);one.setAttribute('cy',y(err?v-p:v));
  two.setAttribute('cx',x);two.setAttribute('cy',y(p));
  labels[0].textContent='t = '+t.toFixed(3);labels[1].textContent='v = '+fmt(v);
  labels[2].textContent=(err?'v − Pv = ':'Pv = ')+fmt(err?v-p:p);
  wrap.setAttribute('aria-valuenow',t.toFixed(4));
  wrap.setAttribute('aria-valuetext',labels.map(n=>n.textContent).join(', '));
 }
 function draw(){
  const {err}=fig._samples;
  for(let p of all('polyline',svg)){
   const c=p.cloneNode(false);c.setAttribute('class','curve-shadow');c.setAttribute('stroke','#170c2080');c.setAttribute('stroke-width',+p.getAttribute('stroke-width')+3);
   p.before(c);p.setAttribute('stroke',err?'#ffce67':p.getAttribute('stroke-dasharray')?'#ffdd8e':'#c2fff5')
  }
  probe=mark('line',{y1:23,y2:217,stroke:'#ffecc2','stroke-width':1.5,'stroke-dasharray':'3 3'});
  one=mark('circle',{r:6.3,fill:err?'#ffce67':'#98f8e7',stroke:'#11282a','stroke-width':1.8,class:'light-bead'});
  two=mark('circle',{r:3.4,fill:'#ffce67',stroke:'#31172a','stroke-width':1.2,opacity:err?0:1});
  for(let b of all('button',shelf))b.setAttribute('aria-pressed',String(+b.dataset.k===+input.value));
  th.textContent='Try '+sub(input.value)+' in Chapter 10 →';
  input.style.setProperty('--track',((input.value-1)/9)*100+'%');light();
 }
 function reveal(on){
  map.hidden=!on;switcher.setAttribute('aria-expanded',String(on));$('span',switcher).textContent=on?'Hide graph':'Show graph';drive()
 }
 function step(now){
  if(!run()||held||map.hidden){prior=raf=0;return}
  if(now-prior>=32){if(prior)t=(t+Math.min(90,now-prior)/12000)%1;prior=now;light()}
  raf=requestAnimationFrame(step)
 }
 function drive(){
  if(raf)cancelAnimationFrame(raf);
  prior=raf=0;if(run()&&!held&&!map.hidden)raf=requestAnimationFrame(step);
  $('.river-inspect').classList.toggle('held',held)
 }
 function playback(){
  toggle.classList.toggle('on',animate);
  $('span',toggle).textContent=animate?'Pause scene':'Play scene';
  if(!run())film.pause();
  else if(!film.hidden)film.play()?.catch(e=>{if(e.name!=='AbortError'&&run()){animate=false;playback()}});
  drive();
 }
 function still(){film.hidden=true;scene.dataset.playback='poster';drive()}
 film.muted=true;film.addEventListener('error',still);film.onplaying=()=>scene.dataset.playback='playing';film.onpause=()=>scene.dataset.playback='paused';
 if(film.error||!film.canPlayType('video/mp4'))still();
 toggle.onclick=()=>{animate=!animate;visible=true;held=false;playback()};
 switcher.onclick=()=>reveal(map.hidden);
 mq.addEventListener('change',()=>{animate=!mq.matches;playback()});
 root.addEventListener('la-navigate',playback);document.addEventListener('visibilitychange',playback);
 addEventListener('pagehide',()=>film.pause());addEventListener('pageshow',playback);
 addEventListener('beforeprint',()=>{print=true;playback()});addEventListener('afterprint',()=>{print=false;playback()});
 new MutationObserver(playback).observe($('#la-toc'),{attributeFilter:['hidden']});
 if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;playback()}).observe(scene);else visible=true;
 function scrub(ev){
  const p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;
  t=clamp((p.matrixTransform(svg.getScreenCTM().inverse()).x-69)/431);held=true;light();drive()
 }
 wrap.onpointerdown=ev=>{if(ev.button!==0)return;down=true;wrap.setPointerCapture(ev.pointerId);scrub(ev)};
 wrap.onpointermove=ev=>{if(down||ev.pointerType==='mouse')scrub(ev)};
 wrap.onpointerleave=()=>{if(!down){held=false;drive()}};
 wrap.onlostpointercapture=()=>{down=false};
 wrap.onfocus=()=>{held=true;drive()};wrap.onblur=()=>{held=false;drive()};
 wrap.onkeydown=ev=>{
  let value={ArrowLeft:t-.01,ArrowDown:t-.01,ArrowRight:t+.01,ArrowUp:t+.01,Home:0,End:1,PageDown:t-.1,PageUp:t+.1}[ev.key];
  if(value===undefined)return;
  ev.preventDefault();held=true;t=clamp(value);light();drive()
 };
 for(let k=1;k<=10;k++){
  const button=document.createElement('button');button.type='button';button.dataset.k=k;
  const a=Array.from({length:91},(_,j)=>phi(k,j/90)),m=Math.max(...a.map(Math.abs));
  button.setAttribute('aria-label','Select function '+sub(k));
  button.innerHTML='<svg viewBox="0 0 75 36" aria-hidden="true"><path d="M1 18h73" stroke="currentColor" opacity=".35"/><polyline fill="none" stroke="currentColor" stroke-width="2.15" points="'+a.map((v,i)=>(i*.8+1.5).toFixed(2)+','+(18-15*v/m).toFixed(2)).join(' ')+'"/></svg>'+sub(k);
  button.onclick=()=>{input.value=k;input.dispatchEvent(new Event('input',{bubbles:true}));if(700 > innerWidth)if(!mq.matches)if(130 > scene.getBoundingClientRect().bottom)wrap.scrollIntoView({block:'center'})};
  shelf.appendChild(button)
 }
 fig.addEventListener('la-calculated',()=>{held=false;draw();reveal(true)});
 th.addEventListener('click',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const w=$('#class-10 .nb-widget'),c=all('.nb-slides input',w);
  c.forEach((a,j)=>a.value=Number(j+1===+input.value));$('[data-do="'+(fig._samples.err?'residual':'both')+'"]',w).click()
 },true);
 draw();playback();
})();
