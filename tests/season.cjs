// Exercise the full offline opening, model transfers and comparison tools in Chromium.
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--disable-gpu','--disable-background-networking']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:1350,height:955},acceptDownloads:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5500);
  const href=pathToFileURL(path.resolve(__dirname,'../build/Linear_Algebra_with_Mathematica.html')).href;
  await p.goto(href);await p.evaluate(()=>document.fonts.ready);
  await p.waitForSelector('[data-playback="playing"]');
  const $=s=>p.locator(s),film=$('#la-film'),trace=$('.river-inspect');
  assert.deepEqual(await film.evaluate(v=>[v.videoWidth,v.videoHeight,Math.round(v.duration),v.loop,v.muted,v.playsInline]),[1600,760,15,true,true,true]);
  await film.evaluate(v=>v.currentTime=14.7);
  await p.waitForFunction(()=>{const v=document.querySelector('#la-film');return !v.seeking&&v.currentTime>0&&v.currentTime<2});
  await $('#la-motion').click();assert.ok(await film.evaluate(v=>v.paused));
  await $('#la-graph-switch').click();assert.equal(await trace.isVisible(),false);
  await $('#la-graph-switch').click();await trace.press('End');assert.equal(+(await trace.getAttribute('aria-valuenow')),1);
  await trace.press('Home');assert.equal(+(await trace.getAttribute('aria-valuenow')),0);
  await trace.press('ArrowRight');assert.equal(+(await trace.getAttribute('aria-valuenow')),.01);
  for(let j=1;j<=10;j++){
   await $('.river-ten [data-k="'+j+'"]').click();
   assert.equal(+await $('.river input').inputValue(),j);
   assert.equal((await $('.river-target strong').textContent()).endsWith('= 0'),!!(j%2));
   assert.equal(await $('.river .nb-graph polyline:not(.curve-shadow)').count(),2);
  }
  await $('.river [data-do=residual]').click();
  assert.equal(await $('.river .nb-graph polyline:not(.curve-shadow)').count(),1);
  await $('#la-motion').click();await p.waitForSelector('[data-playback="playing"]');
  await $('#la-transfer').click();
  await p.waitForSelector('#class-10 .nb-widget');
  assert.equal(await p.evaluate(()=>location.hash),'#class-10');
  assert.ok(await film.evaluate(v=>v.paused));
  assert.deepEqual(await $('#class-10 .nb-slides input').evaluateAll(rr=>rr.map(r=>+r.value)),[0,0,0,0,0,0,0,0,0,1]);
  assert.equal(await $('#class-10 [data-do=residual]').getAttribute('aria-pressed'),'true');
  const [dl]=await Promise.all([p.waitForEvent('download'),$('.save-samples').click()]);
  const csv=fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/);
  assert.equal(csv.shift(),'t,input,projection,residual');assert.equal(csv.length,513);
  csv.forEach((row,j)=>{const [t,x,y,r]=row.split(',').map(Number);assert.equal(t,j/512);
   assert.ok(Math.abs(x-(-t)**10*Math.sin(2*Math.PI*t/10)*Math.cos(2*Math.PI*t/10))<1e-12);assert.ok(Math.abs(x-y-r)<1e-13)});
  const errs=await p.evaluate(()=>{
   const figs=Array.from(document.querySelectorAll('.chapter .lab,.chapter .nb-widget')),bad=[];
   if(figs.length!==23)bad.push('number of labs '+figs.length);
   for(const f of figs){
    const find=sel=>f.querySelector(sel),click=sel=>find(sel).click(),pad=f.closest('.chapter').querySelector('.scratch textarea');
    const check=(ok,msg)=>{if(!ok)bad.push(find('h3').textContent+' '+msg)};
    click('.reset,.nb-reset');
    const special={9:'cancel',13:'minimum',7:'draw'}[f.dataset.inquiry];
    if(special)click('[data-do='+special+']');
    if(find('[data-line="1"]')) click('[data-line="1"]');
    const read=()=>[Array.from(f.querySelectorAll('input[type=range]'),r=>r.value).join(','),find('figcaption').textContent,JSON.stringify(f._model),find('.math-view')?.textContent].join('|');
    const first=read(),old=pad.value;
    click('.pin-run');
    const slider=find('input[type=range]');slider.value=slider.value===slider.min?slider.max:slider.min;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
    check(!find('.run-pair').hidden&&f.querySelectorAll('.run-cell').length===2,'comparison');
    check(read()!==first,'unchanged');
    click('.capture-run');check(/Pinned .*[\s\S]*Current /.test(pad.value.slice(old.length)),'notes');
    if(special==='draw')click('[data-do=october]');
    click('.restore-run');check(read()===first,'restore');
    click('.reset,.nb-reset');check(find('.run-pair').hidden&&find('.restore-run').hidden,'clear');
   }
   return bad
  });
  assert.deepEqual(errs,[]);
  const at=async (sel,x,y)=>{
   const svg=$(sel);await svg.scrollIntoViewIfNeeded();
   return svg.evaluate((s,[x,y])=>{const u=s.createSVGPoint();u.x=x;u.y=y;const v=u.matrixTransform(s.getScreenCTM());return [v.x,v.y]},[x,y])
  };
  const visit=async n=>{await p.goto(href+'#class-'+n);await p.waitForSelector('#class-'+n+' .nb-graph')};
  await visit('06');
  const arrow='#class-06 .nb-graph',r6=$('#class-06 .nb-slides input').first();
  const start=await at(arrow,287.5,99.5),end=await at(arrow,205,99.5);
  await p.mouse.move(...start);await p.mouse.down();await p.mouse.move(...end,{steps:8});await p.mouse.up();
  assert.equal(+await r6.inputValue(),-2);
  const play=$('#class-06 .play-lab');await play.click();assert.equal(await play.getAttribute('aria-pressed'),'true');
  assert.equal(await r6.inputValue(),await r6.getAttribute('min'));
  await p.waitForFunction(()=>{const r=document.querySelector('#class-06 .nb-slides input');return r.value!==r.min});
  await play.click();assert.equal(await play.getAttribute('aria-pressed'),'false');
  await visit('09');await p.mouse.click(...await at('#class-09 .nb-graph',284.5,110));
  assert.ok(Math.abs((+await $('#class-09 .nb-slides input').first().inputValue())-.5)<.005);
  await visit('13');await p.mouse.click(...await at('.unit-dial',92,12));
  assert.ok(Math.abs((+await $('#class-13 .nb-slides input').last().inputValue())-90)<=1);
  await p.emulateMedia({reducedMotion:'reduce'});await p.goto(href);await p.reload();await p.waitForSelector('#vos-la[data-ready]');
  assert.ok(await film.evaluate(v=>v.paused&&getComputedStyle(v).opacity==='0'));
  assert.ok(await $('.river-film').evaluate(x=>getComputedStyle(x).backgroundImage.includes('data:image/webp')));
  await p.setViewportSize({width:360,height:780});await $('.river-ten [data-k="4"]').click();
  await $('#la-transfer').click();await $('#class-10 .pin-run').click();await $('#class-10 .run-shortcuts button').nth(1).click();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('PASS: offline loop, pause, reduced motion, 10 targets, transfer, 513 CSV samples, 23 compare/restore/notes/reset panels, sweep, direct manipulation and mobile.');
 } finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
