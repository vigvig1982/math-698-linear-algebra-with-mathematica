  // Both embedded cells and the full editor render the same worker messages.
  function plotFrame(out,width,height,label){
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 "+width+" "+height);
    svg.setAttribute("role","img");svg.setAttribute("aria-label",label);
    function shape(type,attrs,text=""){
      const el=document.createElementNS(ns,type);
      for(const [key,val] of Object.entries(attrs))el.setAttribute(key,String(val));
      el.textContent=text;svg.append(el);
    }
    out.append(svg);
    return shape;
  }
  function arrows(g,out){
    const palette={Blue:"#1661aa",Red:"#ad3929",Black:"#112934",Gray:"#888675",Green:"#1f7857",Orange:"#ba520f",Purple:"#6f3988"};
    const scale=169/g.range,pt=([x,y])=>[200+scale*x,191-scale*y];
    const label=g.arrows.map(a=>a.color+" from "+a.points.map(p=>"("+p.map(t=>+t.toPrecision(5)).join(", ")+")").join(" to ")).join(". ");
    const shape=plotFrame(out,400,390,label);
    out.lastElementChild.classList.add("plane-view");
    for(let j=-4;j <= 4;j++){
      const x=200+169*j/4,y=191-169*j/4;
      shape("path",{d:"M"+x+" 22V360 M31 "+y+"H369",stroke:j?"#ddd8c9":"#716d60"});
      if(j%2===0 && j){
        const v=String(+(g.range*j/4).toPrecision(3));
        shape("text",{x,y:379,"text-anchor":"middle"},v);
        shape("text",{x:26,y:y+4,"text-anchor":"end"},v);
      }
    }
    for(const {color,points,thick} of g.arrows){
      const [x,y]=pt(points[0]),[u,v]=pt(points[1]),a=Math.atan2(v-y,u-x),len=Math.hypot(u-x,v-y);
      const stroke=palette[color],s=Math.min(9+thick,len*.6);
      if(len < .01){shape("circle",{cx:x,cy:y,r:3,fill:stroke});continue}
      const h=t=>[u-s*Math.cos(a+t),v-s*Math.sin(a+t)].join(",");
      shape("path",{d:"M"+x+" "+y+"L"+h(0),stroke,"stroke-width":thick,fill:"none"});
      shape("polygon",{points:[[u,v].join(","),h(.39),h(-.39)].join(" "),fill:stroke});
    }
    out.append(node("small",label));
  }
  function graph(g,out) {
    if(g.kind==="graphics")return arrows(g,out);
    const {a,b,name,curves,labels,tags}=g, colors=["#00675d","#ae4121","#4b4194","#84620d","#82486e","#144682","#602429","#303935"];
    const finite=curves.flat().filter(Number.isFinite).sort((x,y)=>x-y);
    let lo=finite[0],hi=finite.at(-1);
    if(g.fill){lo=Math.min(0,lo);hi=Math.max(0,hi)}
    const q=Math.floor(finite.length*.04),iqr=Math.max(1e-10,finite[finite.length-1-q]-finite[q]);
    const clip=lo < finite[q]-3*iqr || hi>finite[finite.length-1-q]+3*iqr;
    if(clip){lo=Math.max(lo,finite[q]-iqr);hi=Math.min(hi,finite[finite.length-1-q]+iqr)}
    const pad=(hi-lo)*.09||1;lo-=pad;hi+=pad;
    const X=x=>80+531*(x-a)/(b-a),Y=y=>236-214*(y-lo)/(hi-lo),fmt=n=>String(Number(n.toPrecision(3)));
    const txt="Graph for "+name+" from "+fmt(a)+" to "+fmt(b)+". Vertical scale "+fmt(lo)+" to "+fmt(hi)+"."+(clip?" Extreme samples clipped.":"");
    if(curves.length>1){
      const legend=node("div","");legend.className="wl-legend";
      curves.forEach((_,j)=>{const key=node("span",(j%2?"┄ ":"━ ")+(tags[j]||"Curve "+(j+1)));key.style.color=colors[j];legend.append(key)});
      out.append(legend);
    }
    const shape=plotFrame(out,650,286,txt);
    for(let i=0;i <= 4;i++){
      const x=a+(b-a)*i/4,y=lo+(hi-lo)*i/4;
      shape("path",{d:"M"+X(x)+" 22V236 M80 "+Y(y)+"H611",stroke:"#d8d6cb"});
      shape("text",{x:X(x),y:259,"text-anchor":"middle"},fmt(x));
      shape("text",{x:72,y:Y(y)+5,"text-anchor":"end"},fmt(y));
    }
    if(a <= 0 && b >= 0)shape("path",{d:"M"+X(0)+" 22V236",stroke:"#766452"});
    if(lo <= 0 && hi >= 0)shape("path",{d:"M80 "+Y(0)+"H611",stroke:"#766452"});
    shape("text",{x:336,y:282,"text-anchor":"middle"},(labels[0]||name).slice(0,20));
    shape("text",{x:80,y:16},(labels[1]||"y").slice(0,20));
    curves.forEach((ys,j)=>{
      let d="",previous=null;
      ys.forEach((y,i)=>{
        if(y===null||y < lo || y > hi){previous=null;return}
        d+=(previous===null||Math.abs(y-previous)>(hi-lo)*.5?"M":"L")+X(a+(b-a)*i/(ys.length-1)).toFixed(2)+" "+Y(y).toFixed(2);
        previous=y
      });
      if(g.fill && d.indexOf("M",1) < 0)shape("path",{d:d+"L611 "+Y(0)+"H80Z",fill:colors[j],opacity:.17});
      shape("path",{d,fill:"none",stroke:colors[j],"stroke-width":j%2?2.8:3.5,"stroke-dasharray":j%2?"8 5":"none"});
    });
    out.append(node("small",txt));
  }
  function displayTable(rows,out){
    const wrap=node("div","");wrap.className="wl-tablebox";wrap.tabIndex=0;
    const table=node("table","");table.className="la-array";table.setAttribute("aria-label","Output matrix");
    for(const row of rows){
      const tr=table.insertRow();
      for(const entry of row)tr.insertCell().textContent=entry;
    }
    wrap.append(table);out.append(wrap);
    if(rows[0].length>5)out.append(node("small",rows.length+" × "+rows[0].length+" matrix. Scroll sideways inside the matrix to inspect every column."));
  }
  function renderAnswer(out,r,key,original){
    for(const s of r.printed)out.append(node("pre",s));
    const labels=original?explanations[key]?.[1]:null;
    if(r.pieces && labels && labels.length===r.pieces.length){
      r.pieces.forEach((part,j)=>{
        const title=node("strong",(j+1)+"  ·  "+labels[j]);title.className="wl-field";out.append(title);
        if(Number.isInteger(part.graphic))graph(r.visuals[part.graphic],out);
        else if(part.rows)displayTable(part.rows,out);
        else out.append(node("pre",part.text));
      });
    }else{
      if(r.matrix)displayTable(r.matrix,out);
      else if(r.text)out.append(node("pre",r.text));
      for(const g of r.visuals)graph(g,out);
    }
    for(const note of r.notes)out.append(node("small",note));
  }
  function switches(place,r,rerun){
    if(!r.controls.length){place.hidden=true;place.replaceChildren();return}
    place.hidden=false;
    if(place.childElementCount)return;
    let timer;
    for(const {name,value,lo,hi,step} of r.controls){
      const label=node("label",name+" = "),number=node("output",value),slider=node("input","");
      slider.type="range";slider.min=lo;slider.max=hi;slider.step=step;slider.value=value;slider.setAttribute("aria-label",name);slider.dataset.symbol=name;
      label.append(number,slider);place.append(label);
      slider.oninput=()=>{
        number.textContent=+Number(slider.value).toPrecision(5);clearTimeout(timer);
        timer=setTimeout(()=>{
          if(!slider.isConnected)return;
          rerun(Object.fromEntries(Array.from(place.querySelectorAll("input"),el=>[el.dataset.symbol,+el.value])));
        },45);
      };
    }
  }
  function startWorker(source,values,callback){
    if(!url){
      const bytes=Uint8Array.from(atob(wlWorkerCode),ch=>ch.charCodeAt(0));
      url=URL.createObjectURL(new Blob([bytes],{type:"text/javascript"}));
    }
    const current=new Worker(url);
    const finish=data=>{clearTimeout(limit);current.terminate();callback(data)};
    const limit=setTimeout(()=>finish({error:"Time limit reached. Try fewer steps or a smaller matrix."}),4500);
    current.onmessage=e=>finish(e.data);
    current.onerror=e=>{e.preventDefault();finish({error:"The local worker could not start. Check that this browser permits web workers."})};
    current.postMessage({source,controls:values});
    return {terminate(){current.terminate();clearTimeout(limit)}};
  }
