// The schedule has no chapter DOM. Load only titles and original Wolfram code.
  for (const [key,title,source] of wlPrograms) {
    const option = node("option",key+" · "+title);
    option.value = key;
    find("chapters").append(option);
    examples.set(key,[source,"Edit this copy of "+key+". Your changes stay in this tab.",true]);
  }
