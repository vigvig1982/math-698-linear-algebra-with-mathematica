const {chromium}=require('playwright'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const dir=path.resolve(__dirname,'../build'), url=pathToFileURL(path.join(dir,'Linear_Algebra_with_Mathematica.html')).href;
const file=f=>path.join(dir,f);
const code=fs.readFileSync(path.join(__dirname,'../web/classroom.js'),'utf8');
const vm=require('node:vm');
const m=vm.runInNewContext(code.split('\n(() => {')[0]+'\nclassroomModels;');
const truth=require('./reference.json');
for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)for(let d=-5;d<=5;d++){
  const t=m.positive(a,b,d);
  assert.equal(t.ok,t.lo>=0);
  assert.ok(Math.abs(t.q(t.theta)-t.lo)<1e-11);
  if(t.ok){
    const [[r,s],[v,u]]=t.S;
    assert.equal(s,v);
    assert.ok(Math.abs(r*r+s*s-a)<1e-11);
    assert.ok(Math.abs(u*u+s*s-d)<1e-11);
    assert.ok(Math.abs((r+u)*s-b)<1e-11);
    assert.ok(r>=0 && u>=0 && r*u-s*s>=-1e-11);
  }else assert.equal(t.S,null);
}
for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
  const v=[x,y,z], t=m.orbit(m.october,v);
  assert.equal(t.rank,m.visible(v).length);
  if(t.c)assert.equal(t.c.join(','),'0,-2,3');
}
console.log('All 1,331 symmetric matrices and 125 October starting vectors passed.');
for(let k=0;k<10;k++){
  const r=m.projection(Array.from({length:10},(_,j)=>+(j===k)));
  assert(Math.abs(r.norm-truth.residual[k])<2e-10);
  r.coef.forEach((x,j)=>assert(Math.abs(x-truth.C[j][k])<2e-7));
  assert(Math.max(...r.errors.map(Math.abs))<1e-11);
}
for(let i=0;i<150;i++){
  const x=Array.from({length:10},(_,j)=>Math.cos((i+1)*(j+1)/2)),z=m.projection(x);
  const d=x.map((v,k)=>v-(k%2?0:x.reduce((a,y,j)=>a+y*truth.C[k/2][j],0)));
  const squared=d.reduce((a,u,j)=>a+u*d.reduce((b,v,k)=>b+v*truth.G[j][k],0),0);
  assert(Math.abs(z.norm**2-squared)<1e-10);
  assert(Math.max(...z.errors.map(Math.abs))<1e-11);
}
const A=[[1,1,2],[1,2,1],[2,1,1]];
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
  const z=m.orbit(A,[i,j,k]);assert.equal(z.rank,[i+j+k,i-k,i-2*j+k].filter(Boolean).length);
  if(z.c)assert.equal(z.c.join(','),'-4,1,4');
}
console.log('All ten columns, 150 mixtures, residual tests and 125 orbits passed.');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
 try{
 const p=await browser.newPage({offline:true,acceptDownloads:true,viewport:{width:1280,height:880}});
 p.setDefaultTimeout(5500);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const $=s=>p.locator(s);
 const shot=async (sel,out)=>$(sel).screenshot({path:file(out+'.png')});
 await $('#book [data-do=residual]').click();assert.ok((await $('#book figcaption').innerText()).includes('vertical scale'));
 await $('#book input').press('Home');assert.match(await $('#book figcaption').innerText(),/= 0/);
 await $('#book .nb-reset').click();
 await $('#book .front [href="#notebooks"]').click();
 await shot('#notebooks','class-index');
 for(const id of ['03','04','06','07','09','10','12','13']){
   const s='#class-'+id,within=t=>$(s+' '+t);
   await $('#notebooks [href="'+s+'"]').click();
   const cap=()=>within('figcaption').innerText();
   const init=await cap();
   const check=await within('.nb-widget').evaluate(fig=>{
     const issues=[];
     for(const el of fig.querySelectorAll('input')){
       for(const v of [el.min,0,el.max]){
         el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
         if(/NaN|Infinity|undefined/.test(fig.outerHTML))issues.push([v,el.ariaLabel]);
       }
     }return issues;
   });
   assert.deepEqual(check,[]);await within('.nb-reset').click();assert.equal(await cap(),init);
   for (const k of await within('details summary').all()){await k.click();assert.ok(await k.evaluate(s=>s.parentElement.open))}
   if(id==='03'){await within('[data-do=singular]').click();assert.match(await cap(),/rank = 3/)}
   if(id==='04'){await within('input').fill('1');assert.match(await cap(),/No preimage/)}
   if(id==='06'){
    for (const [act,expected] of [['vertical',/One real/],['rotation',/No real/],['scalar',/Every line/]]){
      await within('[data-do='+act+']').click();assert.match(await cap(),expected)
    }
   }
   if(id==='07'){
    assert.match(init,/rank = 2/);assert.match(init,/misses 1/);
    await within('[data-do=restore]').click();assert.match(await cap(),/rank = 3/);
    assert.match(await cap(),/1.25/);assert.match(await cap(),/t³ − 3t² \+ 2t/);
    await within('[data-do=october]').click();assert.equal(await cap(),init);
    await within('[data-do=practice]').click();assert.match(await cap(),/det K = −5/);
    await within('[data-do=short]').click();assert.match(await cap(),/rank = 1/);
    await within('[data-do=draw]').click();
    const [dl]=await Promise.all([p.waitForEvent('download'),within('[data-do=save]').click()]);
    assert.match(fs.readFileSync(await dl.path(),'utf8'),/v = \{1,1,1\}/);
   }
   if(id==='09'){await within('[data-do=cancel]').click();assert.match(await cap(),/exactly/)}
   if(id==='10'){
    await within('[data-do=odd]').click();assert.match(await cap(),/= 0/);
    await within('[data-do=zero]').click();assert.match(await cap(),/= 0/);
    await within('.nb-reset').click();assert.equal(await within('tbody tr,table>tr').count(),6);
    await within('[data-do=residual]').click();await shot(s+' .nb-widget','projection');
   }
   if(id==='13'){
    assert.match(init,/Positive definite/);
    await within('[data-do=fail]').click();assert.match(await cap(),/Fails positivity/);
    await within('[data-do=minimum]').click();assert.match(await cap(),/q\(θ\) ≈ −1/);
    await shot(s+' .nb-widget','indefinite');
    await within('[data-do=boundary]').click();assert.match(await cap(),/semidefinite/);
    await within('[data-do=nullform]').click();assert.match(await cap(),/Every direction/);
    await within('.nb-reset').click();await within('input').nth(1).press('ArrowRight');
    assert.match(await cap(),/singular/);
   }
   if(id==='12'){await within('input').fill('-1');assert.match(await cap(),/fails/)}
   await within('.nb-reset').click();assert.equal(await cap(),init);
   if(id==='07'||id==='06'||id==='09'||id==='13')await shot(s+' .nb-widget','widget-'+id);
   for(const width of [320,390,801,1250]){
     await p.setViewportSize({width,height:840});
     const bad=await within('.nb-widget').evaluate(el=>[el,...el.closest('.nb-work').querySelectorAll('p,details,table,.nb-display,.nb-bar,.nb-actions,pre')].filter(t=>t.clientWidth>0&&t.scrollWidth>t.clientWidth+2).map(t=>[t.className,t.nodeName,t.clientWidth,t.scrollWidth]));
     assert.deepEqual(bad,[],id+' overflow at '+width+' '+JSON.stringify(bad));
     if(id==='13'&&width===390)await shot(s+' .nb-widget','positive-mobile');
     if(id==='10'&&width===390)await shot(s+' .nb-widget','projection-mobile');
   }
   await within('a[href="#notebooks"]').click();
 }
 await p.goto(url+'#class-10');await $('#class-10:visible').waitFor();
 await p.emulateMedia({media:'print'});assert.equal(await $('.nb-work details:visible').count(),0);
 assert.equal(await $('.nb-work:visible').count(),8);
 await p.emulateMedia({media:'screen'});
 await p.goto(url+'#book');await p.setViewportSize({width:390,height:844});await shot('.opening','front-mobile');
 assert.deepEqual(errors,[]);console.log('All eight inquiries passed. Keyboard, edge cases, notes, downloads, deep links, narrow and print views checked.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
