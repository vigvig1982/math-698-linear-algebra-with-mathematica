// Run all three access paths in the actual HTML with the network disconnected.
const fs=require("node:fs"),path=require("node:path"),{pathToFileURL}=require("node:url"),assert=require("node:assert/strict"),{chromium}=require("playwright");
const root=path.resolve(__dirname,'..'), build=path.join(root,'build');
const hosted=process.argv.includes('--wordpress');
const book=path.join(build,hosted?'wordpress-preview.html':'Linear_Algebra_with_Mathematica.html');
if(hosted){
  const block=fs.readFileSync(path.join(build,'wordpress.html'),'utf8');
  fs.writeFileSync(book,'<!doctype html><html lang="en"><meta charset="utf-8"><body>'+block+'</body></html>');
}
const truth=require("./reference.json");
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:["--disable-gpu","--disable-background-networking"]});
  try{
    const p=await browser.newPage({offline:true,reducedMotion:"reduce",viewport:{width:1240,height:980}});
    const issues=[];p.on("pageerror",e=>issues.push(e.message));
    p.on("request",r=>{if(/^https?:/.test(r.url()))issues.push(r.url())});
    const href=pathToFileURL(book).href;const $=s=>p.locator(s);
    p.setDefaultTimeout(6000);await p.goto(href+"#code-lab");
    const done=async()=>{await p.waitForFunction(()=>{const s=document.querySelector("#wl-status").textContent;return s && s!=="Running"});
      assert.equal(await $("#wl-status").textContent(),"Completed",(await $("#wl-select").inputValue())+" "+(await $("#wl-output").textContent()).slice(0,140))};
    const codes=await p.evaluate(()=>Object.fromEntries(Array.from(document.querySelectorAll(".snippet,.nb-code"),b=>[b.id.slice(6),b.querySelector("code").textContent])));
    assert.equal(Object.keys(codes).length,63);assert.equal(await $("#wl-starters option").count(),8);assert.equal(await $("#wl-class option").count(),27);
    const cmds=await $(".wl-definition").evaluateAll(els=>els.map(e=>e.id.slice(4)));
    assert.equal(cmds.length,Object.keys(require("../content/commands.json")).length);
    for(const src of Object.values(codes))for(const [,k] of src.matchAll(/\b([A-Z][A-Za-z]+)\[/g))assert.ok(cmds.includes(k),k);
    const inline=await p.evaluate(async()=>{
      const failures=[];
      for(const cell of document.querySelectorAll(".snippet,.nb-code")){
        const button=cell.querySelector(".wl-inline"),panel=cell.querySelector(".cell-answer");
        button.click();
        await new Promise(resolve=>{const observer=new MutationObserver(()=>{if(button.textContent.includes("again")){observer.disconnect();resolve()}});observer.observe(button,{childList:true})});
        if(!panel.querySelector("strong").textContent.startsWith("Out")||!panel.querySelector(".cell-body").hasChildNodes())failures.push(cell.id);
      }
      return failures;
    });
    assert.deepEqual(inline,[]);
    console.log("55 chapter cells and 8 starters calculated locally.");
    const run=async src=>{if(src)await $("#wl-source").fill(src);await $("#wl-run").click();await done();return $("#wl-output").textContent()};
    const pick=key=>$("#wl-select").selectOption(key);
    for(const [key,src] of Object.entries(codes)){
      await pick(key);assert.equal(await $("#wl-source").inputValue(),src);
      const text=await run();
      assert.ok(text.length&&!/NaN|undefined|Infinity/.test(text),key);
      if(key==="03N3")assert.match(text,/\{47, 25\}/);
      if(key==="06N2")assert.match(text,/3\.7320508/);
      if(key==="07N1")assert.match(text,/1\.25/);
      if(key==="09N3")assert.match(text,/Parallel substitution1/);
      if(key==="10N2"){
        const R=await $("#wl-output table").first().evaluate(e=>Array.from(e.rows,r=>Array.from(r.cells,c=>+c.textContent.replace("*^","e"))));
        assert.equal(R.length,5);
        R.forEach((r,i)=>{assert.equal(r.length,10);r.forEach((x,j)=>assert.ok(Math.abs(x-truth.C[i][j])<1e-7*Math.max(1,Math.abs(x)),[i,j,x,truth.C[i][j]]))});
        assert.equal(await $("#wl-output svg").count(),2);
      }
      if(key==="12N1")assert.match(text,/c == b \|\| d == a && c == -b/);
      if(key==="12N2"){
        const fields=await $("#wl-output pre").allTextContents();
        assert.match(fields.join(" "),/-6\.09556/);
        assert.ok(fields.slice(-2).every(s=>Math.abs(+s.replace("*^","e"))<1e-10));
      }
      if(key==="13N2")assert.equal(await $("#wl-output pre").textContent(),"a >= 0 && d >= 0 && a*d >= b^2");
      if(["06N1","10N4"].includes(key)){
        const sliders=$(".wl-answer .wl-parameters input");assert.equal(await sliders.count(),key==="06N1"?4:3);
        const before=await $("#wl-output svg").innerHTML();await sliders.first().press("End");
        await p.waitForFunction(html=>{const svg=document.querySelector("#wl-output svg");return svg && svg.innerHTML!==html},before);
      }
    }
    console.log("All 63 editable programs, projection coefficients, complex reconstruction, controls and symbolic classifications passed.");
    for(const key of cmds){
      await p.evaluate(k=>document.querySelector("#ref-"+k+" button").click(),key);
      await done();
    }
    console.log(cmds.length,"command guide programs passed.");
    await pick("12N2");
    await run();await $("#wl-return").click();
    const block=$("#input-12N2");
    assert.ok(await block.isVisible());await block.locator(".wl-inline").click();await block.locator(".cell-meta strong").filter({hasText:"Out"}).waitFor();
    const [dl]=await Promise.all([p.waitForEvent('download'),block.getByText("Save result",{exact:true}).click()]);
    const txt=fs.readFileSync(await dl.path(),"utf8");assert.ok(txt.includes(codes["12N2"]) && txt.includes("-6.0955"));
    await block.screenshot({path:path.join(root,"build","offline-complex.png")});
    await block.locator(".wl-edit").click();assert.equal(await $("#wl-select").inputValue(),"12N2");
    await pick("13N3");assert.match(await run(codes["13N3"].replace("{{5,4},{4,5}}","{{1,1},{1,1}}")),/0\.707106/);
    await pick("07N3");assert.match(await run(codes["07N3"].replace("v = {1,0,0}","v = {1,1,1}")),/\}, 1, \{\{/);
    await pick("10N2");await run();
    for(const width of [1360,855,600,390,320]){
      await p.setViewportSize({width,height:900});
      for(const hash of ["#code-lab","#input-10N2","#input-06N3","#input-12N2","#input-09N3","#ref-ConjugateTranspose"]){
        await p.goto(href+hash);
        if(width===390 && hash==="#input-10N2")await $(hash).screenshot({path:path.join(root,"build","offline-projection.png")});
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+" "+hash);
      }
    }
    assert.deepEqual(issues,[]);
    console.log("No HTTP requests, missing chapter inputs or page errors. Mobile layouts, editing, downloads and links passed.");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
