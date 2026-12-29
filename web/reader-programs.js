  const notebookMenu=node("optgroup","");notebookMenu.label="Class investigations · 27 cells";
  notebookMenu.id="wl-class";select.append(notebookMenu);
  const studentMenu=node("optgroup","");studentMenu.label="Student workbooks · 8 starters";
  studentMenu.id="wl-starters";select.append(studentMenu);
  root.querySelectorAll(".snippet[data-example],.nb-code[data-cell]").forEach(block => {
    const key = block.dataset.example||block.dataset.cell;
    const title = block.previousElementSibling?.matches("h3,h4") ? block.previousElementSibling.textContent : block.closest(".chapter").querySelector("h2").textContent.slice(2).trim();
    const listing = block.querySelector("code");
    const option = node("option",key+" · "+title);
    option.value = key;
    (key.endsWith("S")?studentMenu:block.dataset.cell?notebookMenu:find("chapters")).append(option);
    examples.set(key,[listing.textContent,"Edit this copy of example "+key+". The chapter keeps its original code.",true]);
    attachCell(key,block,listing);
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
