/* Editable scratch space. Nothing is evaluated on load or sent to a service. */
(function () {
  const find = id => root.querySelector("#wl-"+id);
  const select = find("select"), editor = find("source"), output = find("output");
  const run = find("run"), stop = find("stop"), reset = find("reset"), status = find("status");
  const back = find("return"), copy = find("copy"), copyOut = find("copy-out"), locate = find("locate");
  const examples = new Map([
    ["own", ["", "Start with a short expression. Try a 2 × 2 determinant, then change one entry."]],
    ["system", ["a = {{2, 1}, {1, 2}};\nb = {7, 5};\nx = LinearSolve[a, b];\n{x, a . x == b}", "What pair solves the system? Change b and check that multiplying by a recovers it."]],
    ["spectrum", ["a = {{4, 1}, {1, 4}};\np = CharacteristicPolynomial[a, t];\n{p, Solve[p == 0, t], Eigenvalues[a]}", "Predict the roots. How do they compare with the eigenvalues?"]],
    ["function", ["b[t_] := {{2, t}, {0, 2}};\nTable[{t, Det[b[t]], SingularValueList[b[t]]}, {t, -2, 2}]", "Which quantity stays fixed as the shear changes?"]],
    ["random", ["a = RandomInteger[{-3, 3}, {3, 4}];\nPrint[a];\nRowReduce[a] // MatrixForm", "How many pivots do you expect? Run again for a new matrix."]],
    ["curve", ["a[t_] := {{2, 1}, {1, t}};\nPlot[Det[a[t]], {t, -1, 2}]", "At which height do the two columns become dependent? Look for a zero of the determinant."]]
  ]);
  const drafts = new Map(), undo = new Map();
  let active = "system", job = null, timeout, url, lastText = "", errorAt = 0;
  const node = (tag,text) => {
    const e = document.createElement(tag);
    e.textContent = text;
    return e;
  };
  function clear(message) {
    output.replaceChildren(node("span",message));
    lastText = "";
    copyOut.hidden = locate.hidden = true;
    output.className = "wl-wait";
    status.textContent = "";
  }
  function finish() {
    if (job) job.terminate();
    clearTimeout(timeout);
    job = null;
    stop.hidden = true;
    run.disabled = false;
    output.removeAttribute("aria-busy");
  }
  function cancel() { finish(); clear("Calculation stopped. Change your program or run it again."); }
  function buttonLabel(el,text,base) {
    clearTimeout(el.timer);
    el.textContent = text;
    el.timer = setTimeout(()=>{ el.textContent = base; },2200);
  }
  function open(key) {
    finish();
    active = key;
    select.value = key;
    const [source,prompt,chapter] = examples.get(key);
    editor.value = drafts.has(key) ? drafts.get(key) : source;
    editor.rows = Math.min(17,Math.max(5,editor.value.split("\n").length+1));
    editor.scrollTop = 0;
    find("prompt").textContent = prompt;
    back.href = chapter ? "#input-"+key : "#contents";
    back.textContent = chapter ? "Return to example "+key+" ↑" : "Back to chapters ↑";
    reset.textContent = undo.has(key) ? "Undo reset" : "Reset";
    clear(editor.value.trim() ? "Run the program to see its result here." : "Enter some code first.");
  }
  root.querySelectorAll(".snippet[data-example]").forEach(block => {
    const key = block.dataset.example;
    const title = block.closest(".chapter").querySelector("h2").textContent.slice(2).trim();
    const listing = block.querySelector("code");
    const option = node("option",key+" · "+title);
    option.value = key;
    find("chapters").append(option);
    examples.set(key,[listing.textContent,"Edit this copy of example "+key+". The chapter keeps its original code.",true]);
    block.querySelector(".wl-edit").addEventListener("click",e=>{
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const item = examples.get(key);
      item[0] = listing.textContent;
      if (drafts.has(key)) {
        item[1] = "Your draft of "+key+" is open. Reset loads the current example from the chapter.";
      } else item[1] = "Edit this copy of "+key+" and run it. Changes leave the chapter intact.";
      open(key);
    });
  });
  editor.addEventListener("input",()=>{
    finish();
    drafts.set(active,editor.value);
    undo.delete(active);
    reset.textContent = "Reset";
    clear("Run the edited program to update the result.");
  });
  select.addEventListener("change",()=>open(select.value));
  reset.addEventListener("click",()=>{
    if (undo.has(active)) {
      drafts.set(active,undo.get(active));
      undo.delete(active);
    } else {
      if (editor.value !== examples.get(active)[0]) undo.set(active,editor.value);
      drafts.delete(active);
    }
    open(active);
  });
  async function copyText(text,button,label) {
    try {
      await navigator.clipboard.writeText(text);
      buttonLabel(button,"Copied",label);
    } catch {
      if (button === copy) { editor.focus(); editor.select(); }
      else {
        const selection = getSelection(), range = document.createRange();
        range.selectNodeContents(output);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      buttonLabel(button,"Selected · copy now",label);
    }
  }
  copy.addEventListener("click",()=>copyText(editor.value,copy,"Copy code"));
  copyOut.addEventListener("click",()=>copyText(lastText,copyOut,"Copy result"));
  find("download").addEventListener("click",()=>{
    const link = node("a","");
    link.download = "Linear_Algebra_"+active+".wl";
    link.href = URL.createObjectURL(new Blob([editor.value],{type:"text/plain;charset=utf-8"}));
    root.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),15000);
  });
  function graph({a,b,ys,name}) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    const finite = ys.filter(Number.isFinite).sort((x,y)=>x-y);
    let lo = finite[0], hi = finite.at(-1);
    const q = Math.floor(finite.length*.04);
    const iqr = Math.max(1e-6,finite[finite.length-1-q]-finite[q]);
    const low = Math.max(lo,finite[q]-iqr), high = Math.min(hi,finite[finite.length-1-q]+iqr);
    const clipped = low > lo || high < hi;
    const pad = (high-low)*.09 || 1;
    lo = low-pad; hi = high+pad;
    const X = x=>66+544*(x-a)/(b-a), Y = y=>236-214*(y-lo)/(hi-lo);
    const fmt = n=>String(Number(n.toPrecision(4)));
    const label = "Graph for "+name+" from "+fmt(a)+" to "+fmt(b)+". Vertical scale "+fmt(lo)+" to "+fmt(hi)+
      ". Gaps mark undefined, clipped or rapidly changing samples."+(clipped ? " Extreme values are clipped." : "");
    svg.setAttribute("viewBox","0 0 650 286");
    svg.setAttribute("role","img"); svg.setAttribute("aria-label",label);
    function shape(type,attrs,text="") {
      const element = document.createElementNS(svg.namespaceURI,type);
      for (const [key,val] of Object.entries(attrs)) element.setAttribute(key,String(val));
      element.textContent=text; svg.append(element);
    }
    for (let i=0;i<=4;i++) {
      const x = a+(b-a)*i/4, y = lo+(hi-lo)*i/4;
      shape("path",{d:"M"+X(x)+" 22V236 M66 "+Y(y)+"H610",stroke:"#ddd6c4"});
      shape("text",{x:X(x),y:259,"text-anchor":"middle"},fmt(x));
      shape("text",{x:58,y:Y(y)+5,"text-anchor":"end"},fmt(y));
    }
    if (!(a>0 || b<0)) shape("path",{d:"M"+X(0)+" 22V236",stroke:"#766452"});
    if (!(lo>0 || hi<0)) shape("path",{d:"M66 "+Y(0)+"H610",stroke:"#766452"});
    shape("text",{x:336,y:282,"text-anchor":"middle"},name.slice(0,20));
    shape("text",{x:66,y:16},"y");
    let d="", previous=null;
    ys.forEach((y,i)=>{
      if (y===null || y<lo || y>hi) { previous=null; return; }
      const command=previous===null || Math.abs(y-previous)>(hi-lo)*.5 ? "M" : "L";
      d+=command+X(a+(b-a)*i/(ys.length-1)).toFixed(2)+" "+Y(y).toFixed(2);
      previous=y;
    });
    shape("path",{d,fill:"none",stroke:"#14574e","stroke-width":3});
    output.append(svg,node("small",label));
  }
  function display(result) {
    finish();
    output.className = "";
    output.replaceChildren();
    if (result.error) {
      status.textContent = result.line ? "Line "+result.line+", column "+result.column : "Paused";
      output.className = "wl-error";
      output.textContent = result.error;
      errorAt = result.at || 0;
      locate.hidden = !result.line;
      return;
    }
    for (const s of result.printed) output.append(node("pre",s));
    lastText = [...result.printed,result.text].filter(Boolean).join("\n");
    copyOut.hidden = !lastText;
    if (result.plot) graph(result.plot);
    else if (result.matrix) {
      const table = node("table","");
      table.className = "la-array";
      table.setAttribute("aria-label","Output matrix");
      for (const row of result.matrix) {
        const tr = table.insertRow();
        for (const entry of row) tr.insertCell().textContent = entry;
      }
      output.append(table);
    } else if (result.text) output.append(node("pre",result.text));
    for (const note of result.notes) output.append(node("small",note));
    status.textContent = "Completed";
  }
  function compute() {
    if (job) return;
    const source = editor.value;
    if (!source.trim()) { clear("Enter some code first."); editor.focus(); return; }
    clear("Calculating…");
    status.textContent = "Running";
    output.setAttribute("aria-busy","true");
    run.disabled = true;
    stop.hidden = false;
    const unavailable = ()=>display({error:"This browser blocked the local worker. Open the downloaded HTML in a browser that allows web workers."});
    try {
      if (!url) {
        const bytes = Uint8Array.from(atob(wlWorkerCode),ch=>ch.charCodeAt(0));
        url = URL.createObjectURL(new Blob([bytes],{type:"text/javascript"}));
      }
      const current = new Worker(url);
      job = current;
      current.onmessage = e=>{ if (current===job) display(e.data); };
      current.onerror = e=>{ e.preventDefault(); if (current===job) unavailable(); };
      timeout = setTimeout(()=>{ if (job===current) display({error:"Time limit reached. Try fewer steps or a smaller matrix."}); },3500);
      current.postMessage(source);
    } catch { unavailable(); }
  }
  locate.addEventListener("click",()=>{
    editor.focus();
    editor.setSelectionRange(errorAt,Math.min(errorAt+1,editor.value.length));
  });
  run.addEventListener("click",compute);
  stop.addEventListener("click",cancel);
  editor.addEventListener("keydown",e=>{
    if (e.key!=="Enter") return;
    if (e.shiftKey || e.ctrlKey || e.metaKey) { e.preventDefault(); compute(); }
  });
  open("system");
})();
