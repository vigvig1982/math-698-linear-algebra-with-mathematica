  function attachCell(key,block,listing){
    const head=block.querySelector(".codetop"),action=node("button","▶ Run here"),local=node("section",""),
          summary=node("div",""),state=node("strong",""),result=node("div",""),controls=node("div",""),
          close=node("button","Close"),save=node("button","Save result"),help=node("details","");
    action.type=close.type=save.type="button";
    action.className="wl-inline";action.setAttribute("aria-label","Run here · "+key);
    action.setAttribute("aria-controls","wl-out-"+key);action.setAttribute("aria-expanded","false");
    head.querySelector(".wl-edit").before(action);
    local.className="cell-answer";local.hidden=true;local.id="wl-out-"+key;
    state.setAttribute("role","status");summary.className="cell-meta";
    controls.className="wl-parameters";controls.hidden=true;
    summary.append(state,save,close);result.className="cell-body";
    local.append(summary,controls,result);listing.parentElement.after(local);
    let job=null,report="";
    function hide(){
      if(job)job.terminate();job=null;
      local.hidden=true;save.hidden=true;result.replaceChildren();controls.replaceChildren();controls.hidden=true;
      action.textContent="▶ Run here";action.setAttribute("aria-expanded","false");
    }
    new MutationObserver(hide).observe(listing,{childList:true,subtree:true,characterData:true});
    close.onclick=()=>{hide();action.focus()};
    save.onclick=()=>{
      const a=node("a","");a.download="MATH_698_"+key+"_result.txt";
      a.href=URL.createObjectURL(new Blob([report],{type:"text/plain;charset=utf-8"}));root.append(a);
      a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12000);
    };
    function show(values){
      if(job)job.terminate();
      const source=listing.textContent;
      if(!values){controls.replaceChildren();controls.hidden=true;result.replaceChildren()}
      local.hidden=false;save.hidden=true;action.setAttribute("aria-expanded","true");
      state.textContent="Calculating "+key+"…";action.textContent="■ Stop";
      function answer(r){
        job=null;action.textContent="↻ Run again";
        result.replaceChildren();state.textContent=(r.error?"Check cell ":"Out [")+key+(r.error?"":"]");
        if(r.error){result.append(node("p",r.error));return}
        switches(controls,r,show);
        renderAnswer(result,r,key,source===examples.get(key)[0]);
        report="MATH 698 · "+key+"\n\n"+source+"\n\n"+r.controls.map(s=>s.name+" = "+s.value+"\n").join("")+
          [...r.printed,r.text,...r.notes].join("\n")+"\n";
        for(const g of r.visuals){
          if(g.kind==="graphics")report+="\n"+g.arrows.map(a=>a.color+" "+JSON.stringify(a.points)).join("\n");
          else report+="\n"+g.name+"\t"+g.curves.map((_,j)=>g.tags[j]||"curve "+(j+1)).join("\t")+"\n"+
            g.ys.map((_,j)=>[g.a+(g.b-g.a)*j/(g.ys.length-1),...g.curves.map(c=>c[j])].join("\t")).join("\n")+"\n";
        }
        save.hidden=false;
        if(!values && local.getBoundingClientRect().top>innerHeight*.78 && local.getClientRects().length)local.scrollIntoView({block:"start"});
      }
      try{job=startWorker(source,values||{},answer)}
      catch{answer({error:"The browser blocked the local worker. Open the downloaded book with web workers enabled."})}
    }
    action.onclick=()=>job?hide():show();
    const commands=[...new Set(listing.textContent.match(/\b[A-Z][a-zA-Z]+(?=\[)/g)||[])];
    if(listing.textContent.includes(" . "))commands.push("Dot");
    if(listing.textContent.includes("Degree"))commands.push("Degree");
    if(listing.textContent.includes("[[") && !commands.includes("Part"))commands.push("Part");
    help.className="cell-help";
    help.append(node("summary","Read the code · "+key));
    if(explanations[key])help.append(node("p",explanations[key][0]));
    const dl=node("dl","");
    for(const cmd of new Set(commands)){
      const ref=root.querySelector("#ref-"+cmd);
      if(!ref)continue;
      const desc=node("dd",ref.querySelector("p").textContent);
      desc.append(node("samp",ref.querySelector("samp").textContent));
      dl.append(node("dt",cmd),desc);
    }
    help.append(dl);block.nextElementSibling.after(help);
  }
  const search=root.querySelector("#wl-lookup"),empty=root.querySelector("#wl-no-match");
  const entries=Array.from(root.querySelectorAll(".wl-definition"));
  function searchGuide(){
    const term=search.value.trim().toLowerCase();
    for(const item of entries)item.hidden=!item.textContent.toLowerCase().includes(term);
    empty.hidden=entries.some(e=>!e.hidden);
  }
  search.oninput=searchGuide;
  root.querySelectorAll(".commandlist a").forEach(link=>link.addEventListener("click",()=>{
    search.value="";searchGuide();const item=document.getElementById(link.hash.slice(1));if(item)item.open=true;
  }));
  for(const item of entries){
    const key=item.id.slice(4),example=item.querySelector("samp").textContent,launch=item.querySelector("button");
    launch.onclick=()=>{
      const k="demo-"+key;
      if(!examples.has(k)){
        const o=node("option","Guide · "+key);o.value=k;select.append(o);
        examples.set(k,[example,item.querySelector("p").textContent,false]);
      }
      open(k);back.href="#ref-"+key;back.textContent="Return to "+key+" ↑";
      find("select").scrollIntoView({block:"center"});compute();
    };
  }
