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
