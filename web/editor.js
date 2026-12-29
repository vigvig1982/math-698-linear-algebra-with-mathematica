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
  let active = "system", job = null, url, lastText = "", errorAt = 0;
  const node = (tag,text) => {
    const e = document.createElement(tag);
    e.textContent = text;
    return e;
  };
  /* Cell notes */
  const messages=node("div","");
  messages.className="wl-parameters";messages.hidden=true;
  output.before(messages);
  function clear(message,keep=false) {
    if(!keep){messages.replaceChildren();messages.hidden=true}
    output.replaceChildren(node("span",message));
    lastText = "";
    copyOut.hidden = locate.hidden = true;
    output.className = "wl-wait";
    status.textContent = "";
  }
  function finish() {
    if (job) job.terminate();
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
    find("prompt").textContent = explanations[key]?.[0] || prompt;
    /* Context link */
    reset.textContent = undo.has(key) ? "Undo reset" : "Reset";
    clear(editor.value.trim() ? "Run the program to see its result here." : "Enter some code first.");
  }
  /* Program menu */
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
  /* Output tools */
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
    lastText=[...result.printed,result.text].filter(Boolean).join("\n");
    copyOut.hidden=!lastText;
    switches(messages,result,values=>compute(values));
    renderAnswer(output,result,active,editor.value===examples.get(active)[0]);
    status.textContent = "Completed";
  }
  function compute(values=null) {
    if(job)finish();
    const source = editor.value;
    if (!source.trim()) { clear("Enter some code first."); editor.focus(); return; }
    clear("Calculating…",!!values);
    status.textContent = "Running";
    output.setAttribute("aria-busy","true");
    run.disabled = true;
    stop.hidden = false;
    const unavailable = ()=>display({error:"This browser blocked the local worker. Open the downloaded HTML in a browser that allows web workers."});
    try {
      const current=startWorker(source,values||{},result=>{if(current===job)display(result)});
      job=current;
    } catch { unavailable(); }
  }
  locate.addEventListener("click",()=>{
    editor.focus();
    editor.setSelectionRange(errorAt,Math.min(errorAt+1,editor.value.length));
  });
  run.addEventListener("click",()=>compute());
  stop.addEventListener("click",cancel);
  editor.addEventListener("keydown",e=>{
    if (e.key!=="Enter") return;
    if (e.shiftKey || e.ctrlKey || e.metaKey) { e.preventDefault(); compute(); }
  });
  open("system");
})();
