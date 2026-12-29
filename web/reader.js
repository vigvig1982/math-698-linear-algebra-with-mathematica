const $ = (s, e = root) => e.querySelector(s), all = (s, e = root) => Array.from(e.querySelectorAll(s));
const pages = all('.spread>article'), drawer = $('#la-toc'), menu = $('#la-menu'), find = $('#la-find');
const lectures = all('.film video'), tocLinks = all('.navgroup a');
const queryIndex = tocLinks.map(a => document.getElementById(a.hash.slice(1)).textContent.toLowerCase());
const hideMenu = (focus = true) => {
  drawer.hidden = true;
  menu.setAttribute('aria-expanded', 'false');
  if (focus) menu.focus({preventScroll: true})
};
function filter() {
  const q = find.value.toLowerCase().trim();
  tocLinks.forEach((a, i) => {
    a.hidden = !queryIndex[i].includes(q)
  });
  all('.navgroup').forEach(g => {
    g.hidden = !$('a:not([hidden])', g)
  });
  $('#la-empty').hidden = tocLinks.some(a => !a.hidden);
}
find.addEventListener('input', filter);
menu.addEventListener('click', () => {
  drawer.hidden = false;
  find.value = '';
  filter();
  menu.setAttribute('aria-expanded', 'true');
  find.focus()
});
$('.close').addEventListener('click', () => hideMenu());
$('.shade').addEventListener('click', () => hideMenu());
drawer.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    ev.preventDefault();
    hideMenu();
    return
  }
  if (ev.key === 'Enter' && document.activeElement === find && find.value.trim()) {
    ev.preventDefault();
    tocLinks.find(a => !a.hidden)?.click();
    return
  }
  if (ev.key !== 'Tab') return;
  const usable = all('a,button,input', drawer).filter(x => x.getClientRects().length);
  if (ev.shiftKey && document.activeElement === usable[0]) {
    ev.preventDefault();
    usable[usable.length-1].focus()
  }
  else if (!ev.shiftKey && document.activeElement === usable[usable.length-1]) {
    ev.preventDefault();
    usable[0].focus()
  }
});
function show(hash, move = true) {
  const dest = document.getElementById((hash || '#book').slice(1));
  if (dest?.closest('.nb-commands')) dest.closest('.nb-commands').open=true;
  if(dest?.classList.contains("wl-definition")){
    const search=$('#wl-lookup');search.value='';search.dispatchEvent(new Event('input'));dest.open=true;
  }
  const chosen = pages.find(p => p === dest || p.contains(dest)) || pages[0];
  if (chosen.id !== 'recordings') lectures.forEach(v => v.pause());
  pages.forEach(p => p.hidden = p !== chosen);
  all('.mast nav a,.drawer nav a').forEach(a => {
    if (a.hash === '#'+chosen.id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current')
  });
  hideMenu(false);
  root.dispatchEvent(new Event('la-navigate'));
  if (move) {
    const target = dest && chosen.contains(dest) ? dest: chosen;
    target.focus({preventScroll: true});
    target.scrollIntoView({block: 'start', behavior: 'instant'})
  }
}
all('a[href^="#"]').forEach(a => a.addEventListener('click', ev => {
  if (ev.metaKey || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.button !== 0) return;
  ev.preventDefault();
  if (a.hash !== location.hash) try{history.pushState(null, '', a.hash)}catch {
    location.hash = a.hash
  }
  show(a.hash)
}));
window.addEventListener('hashchange', () => show(location.hash));
lectures.forEach(v => v.addEventListener('play', () => lectures.forEach(w => {
  if (w !== v) w.pause()
})));
all('.lab').forEach(l => {
  const ranges = all('input', l), svg = $('svg', l), n = Number(l.dataset.lab);
  let choice = 0;
  function repaint() {
    const vals = ranges.map(el => +el.value);
    ranges.forEach(el => {
      $('output', el.closest('label')).textContent = choice ? 'exact root': fmt(+el.value)
    });
    all('[data-line]', l).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.line === choice)));
    const result = plot(svg, n, vals, choice);
    $('figcaption b', l).textContent = result[0];
    $('figcaption span', l).textContent = result[1];
    l._exactLine=choice;
    l.dispatchEvent(new Event('la-calculated'));
  }
  ranges.forEach(el => el.addEventListener('input', () => {
    choice = 0;
    repaint()
  }));
  all('[data-line]', l).forEach(btn => btn.addEventListener('click', () => {
    choice = +btn.dataset.line;
    ranges[0].value = (1+(choice === 1 ? -1: 1)*Math.sqrt(3))/2;
    repaint()
  }));
  $('.reset', l).addEventListener('click', () => {
    choice = 0;
    ranges.forEach(x => x.value = x.defaultValue);
    repaint()
  });
  repaint();
});
all('.check').forEach(el => all('button', el).forEach(b => b.addEventListener('click', () => {
  const ok = el.dataset.key === b.dataset.option;
  all('button', el).forEach(x => {
    x.setAttribute('aria-pressed', String(x === b));
    x.classList.remove('yes', 'no')
  });
  b.classList.add(ok ? 'yes': 'no');
  $('.feedback', el).textContent = ok ? 'Correct. '+$('.reason', el).textContent: 'Try again. Revisit the equation above and test this choice on the example.';
})));
all('.copy').forEach(b => b.addEventListener('click', async() => {
  const code = $('code', b.closest('.snippet'));
  try {
    await navigator.clipboard.writeText(code.textContent);
    b.textContent = 'Copied'
  }
  catch {
    const selection = window.getSelection(), range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    b.textContent = 'Selected · copy now';
  }
  clearTimeout(b.timer);
  b.timer = setTimeout(() => {
    b.textContent = 'Copy code'
  }, 3600);
}));
all('.export').forEach(b => b.addEventListener('click', () => {
  let t = '# Linear Algebra with Mathematica\n\n';
  all('.chapter').forEach(ch => {
    const note = $('textarea', ch).value.trim();
    if (note) t += '## '+$('h2', ch).innerText.trim()+'\n\n'+note+'\n\n';
  });
  if (!all('.chapter textarea').some(el => el.value.trim())) {
    b.textContent = 'Write a note in a chapter first';
    setTimeout(() => b.textContent = 'Export notes', 3200);
    return
  }
  const url = URL.createObjectURL(new Blob([t], {type: 'text/markdown;charset=utf-8'})), a = document.createElement('a');
  a.href = url;
  a.download = 'My_linear_algebra_notes.md';
  root.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}));
all('a[download]').forEach(link => {
  const [prefix, body] = link.getAttribute('href').split(',');
  const raw = Uint8Array.from(atob(body), q => q.charCodeAt(0));
  link.href = URL.createObjectURL(new Blob([raw], {type: prefix.slice(5, -7)}));
});
all('.print').forEach(b => b.addEventListener('click', () => window.print()));
show(location.hash, false);
root.dataset.ready = 'true';
if (location.hash) document.fonts.ready.then(() => show(location.hash, true));
