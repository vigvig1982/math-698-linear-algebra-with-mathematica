/* Run the actual editor and packaged worker with the network disabled. */
const assert = require("node:assert/strict");

module.exports = async function editorTests(page, file, download) {
  const $ = name => page.locator("#wl-"+name);
  const ready = async () => {
    await page.waitForFunction(()=>{
      const state=document.querySelector("#wl-status").textContent;
      return state && state !== "Running";
    });
    return $("output").textContent();
  };
  const calculate = async (source, useButton=false) => {
    if (source !== null) await $("source").fill(source);
    if (useButton) await $("run").click();
    else await $("source").press("Shift+Enter");
    return ready();
  };
  const opened = page.locator("#code-lab");
  const requests = [];
  const watch = request => {
    if (/^https?:/.test(request.url())) requests.push(request.url());
  };
  page.on("request",watch);
  await page.locator("#chapter-01 .wl-edit").first().click();
  assert.ok(await opened.isVisible());
  assert.equal(await $("select").inputValue(),"01A");
  assert.equal(await $("source").inputValue(),await page.locator('[data-example="01A"] code').textContent());
  assert.match(await calculate(null,true),/2 \+ I/);
  await $("return").click();
  assert.ok(await page.locator("#input-01A").isVisible());
  await page.locator("#la-num-01A-0").fill("5");
  await page.locator("#input-01A .wl-edit").click();
  assert.match(await $("source").inputValue(),/z = 5/);
  assert.match(await calculate(null),/5 \+ I/);
  await $("return").click();
  await page.locator("#input-01A .la-again").click();
  await page.locator("#input-01A .wl-edit").click();
  const labels = await page.locator("#wl-chapters option").evaluateAll(options=>options.map(o=>o.value));
  assert.equal(labels.length,28);
  for (const key of labels) {
    await $("select").selectOption(key);
    const code = await page.locator('[data-example="'+key+'"] code').textContent();
    assert.equal(await $("source").inputValue(),code);
    const out = await calculate(null);
    assert.equal(await $("status").textContent(),"Completed",key+" "+out);
    assert.ok(out.length && !/NaN|undefined|Infinity/.test(out), key);
    if (key==="02A") assert.equal(out,"{5*x4 + b, b}");
    if (key==="05A") assert.equal(out,"{-2, {{1, 0}, {0, -1}}, True}");
    if (key==="09B") assert.match(out,/0.171738, 23.8498/);
    if (key==="12A") assert.match(out,/c == b \|\| d == a && c == -b/);
    if (key==="13A") assert.match(out,/True/);
    if (key==="14A") assert.match(out,/1\.5/);
  }
  await $("select").selectOption("own");
  assert.equal(await $("source").inputValue(),"");
  const source = "m = {{2, -1}, {3, 4}};\nx = LinearSolve[m, {3, 10}];\n{Det[m], x, m . x}";
  assert.equal(await calculate(source),"{11, {2, 1}, {3, 10}}");
  const saved = await download(page, "#wl-download", "Linear_Algebra_own.wl");
  assert.equal(saved.toString(),source);
  await $("select").selectOption("curve");
  await calculate(null);
  assert.equal(await $("output").locator("svg").count(),1);
  await page.setViewportSize({width:1280,height:1050});
  const preview = { style: "#vos-la .mast {visibility:hidden!important}" };
  await opened.screenshot({ ...preview,path:file("code-lab.png") });
  await $("select").selectOption("own");
  assert.equal(await $("source").inputValue(),source);
  await $("reset").click();
  assert.equal(await $("source").inputValue(),"");
  await $("reset").click();
  assert.equal(await $("source").inputValue(),source);
  const examples = [
    ["(* user program *) f[x_] := x^2 + 2 x; Table[f[i], {i, 0, 3}]","{0, 3, 8, 15}"],
    ["a = IdentityMatrix[3]; b = a; a[[2,3]] = -4; {a[[2,3]], b[[2,3]]}", "{-4, 0}"],
    ["a=2; f[t_]=a t; g[t_]:=a t; a=4; {f[3],g[3]}", "{6, 12}"],
    ["Dimensions[RandomInteger[{-3, 3}, {3, 4}]]","{3, 4}"],
    ["Det[{{a,b},{c,d}}]","a*d - b*c"],
    ["Sum[k^2,{k,1,10}]","385"], ["-2^2 + 3 (2+2)","8"],
    ["a = {{2,4},{1,2}}; {MatrixRank[a],NullSpace[a]}","{1, {{-2, 1}}}"],
    ["x = {{1,2,3},{4,5,6}}; x[[All,2]]","{2, 5}"],
    ["p = Expand[(t-2)^2]; {p /. t -> 4, CoefficientList[p,t]}","{4, {4, -4, 1}}"],
    ["{I^2, Conjugate[2+3 I], Abs[3+4 I]}","{-1, 2 - 3 I, 5}"],
    ["{Det[{{1,0,2},{0,2,1},{1,0,1}}], Tr[IdentityMatrix[3]]}","{-2, 3}"],
    ["{u,s,v} = SingularValueDecomposition[{{1,2,3},{4,5,6}}]; Chop[u . s . Transpose[v] - {{1,2,3},{4,5,6}}] // MatrixForm","000000"],
    ["a={{1,2,0},{2,3,1},{0,1,4}}; {e,q}=Eigensystem[a]; Chop[a . Transpose[q] - Transpose[q] . DiagonalMatrix[e]]","000000000"],
    ["a=18; a","18"],["a","a"],["Print[\"test\"]; 1+1","test2"]
  ];
  for (const [code,expected] of examples) assert.equal(await calculate(code),expected,code);
  assert.match(await calculate("Normalize[{0,0}]"),/unchanged/);
  await calculate("Plot[1/t, {t, -1, 1}]");
  assert.ok((await $("output").locator("svg path").last().getAttribute("d")).split("M").length>=3);
  for (const [code,pattern] of [
    ["m = {{1,2},{2,4}};\nInverse[m]",/singular/],["1/0",/zero/],["Det[{{1,2}}]",/square/],
    ["1 +",/expression/],["Table[x,{x,1,20000}]",/1,000/],["Det[{{1,2},{3,4}}",/Expected/],
    ["UnknownOperation[42]",/outside/],["f[x_] := f[x]; f[2]",/calls itself/],
    ["Import[\"unavailable\"]",/outside/],["Table[Table[x,{1000}],{1000}]",/smaller|large/]
  ]) {
    assert.match(await calculate(code),pattern,code);
    assert.ok(await $("locate").isVisible());
  }
  await $("locate").click();
  assert.ok(await $("source").evaluate(el=>el===document.activeElement));
  await calculate('Print["<b>Sample</b>"]');
  assert.equal(await $("output").locator("b").count(),0);
  await $("select").selectOption("system");
  assert.equal(await calculate(null,true),"{{3, 1}, True}");
  await page.setViewportSize({ width:390,height:890 });
  await opened.screenshot({ ...preview,path:file("code-390.png") });
  await $("guide").locator("summary").click();
  for (const width of [320,360,390,600,768,940,950,1200]) {
    await page.setViewportSize({width,height:850});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),"width "+width);
  }
  await $("guide").locator("summary").click();
  await page.setViewportSize({width:1310,height:820});
  page.off("request",watch);
  assert.deepEqual(requests,[]);
  await page.locator(".wordmark").click();
  await page.locator("#book .mainbtn").click();
  console.log("Ran 28 editable listings and custom programs offline. Drafts, keyboard, export, plots, errors and limits passed.");
};
