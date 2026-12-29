"""The class index and the eight investigations in the reader."""
from html import escape as e
from .inquiries import INQUIRIES,more,slug
from .course import LINKS,template,load
STARTERS=load("starters")

def index():
    links=''.join(f'<a href="#class-{n:02}"><b>{n:02}</b><span>{e(a["title"])}<small>{e(a["teaser"])}</small></span><i aria-hidden="true">↗</i></a>' for n,a in INQUIRIES.items())
    return f'''<section id="notebooks" class="nb-index" tabindex="-1">
    <p class="cap">Fall 2026 &nbsp; / &nbsp; MATH 698</p>
    <h2>Eight class investigations</h2>
    <p>Nine teaching notebooks supply these eight investigations. The two October notebooks meet in Chapter 7. Each investigation opens inside its chapter. The numbers refer to book chapters.</p>
    <div>{links}</div></section>'''

def slider(label,start,lo,hi,step=1):
    return f'<label><span>{label}</span><output>{start}</output><input type="range" aria-label="{label}" min="{lo}" max="{hi}" step="{step}" value="{start}"></label>'
def actions(items):
    return '<div class="nb-actions">'+''.join(f'<button type="button" data-do="{key}">{label}</button>' for key,label in items)+'</div>'
def numbers(items):
    return '<div class="nb-slides">'+''.join(slider(*s) for s in items)+'</div>'
def sheet(m):
    return '<div class="nb-display"><span>A = </span><span class="matrix" style="grid-template-columns:repeat('+str(len(m[0]))+',auto)">'+''.join('<span>'+str(v).replace('-','−')+'</span>' for r in m for v in r)+'</span></div>'
def widget(n):
    graph='<svg class="nb-graph" viewBox="0 0 520 254" role="img"></svg>'
    t=['','','','When does the rank drop?','Which outputs can you reach?','','Move the two columns','Change the starting vector','','Make the signed areas cancel','Build a function in V','','Perturb one diagonal entry','Does the form ever turn negative?'][n] if n else 'How close is the projection?'
    if n in (0,10):
        tip='Project φₖ onto the span of φ₁, φ₃, φ₅, φ₇ and φ₉. Try an odd index, then an even one. Switch to the error curve to compare.' if n==0 else 'Set the ten coefficients of v. Try adding φ₁ to φ₂. Does the error change? The vertical scale fits the current view.'
        controls=numbers([('Function index k',2,1,10)]) if n==0 else numbers([('φ'+str(j).translate(str.maketrans('0123456789','₀₁₂₃₄₅₆₇₈₉')),int(j==2),-2,2,0.1) for j in range(1,11)])
        bar=actions([('both','Function and projection'),('residual','Error curve')]+([('odd','Odd terms only'),('zero','Clear')] if n else []))
        if not n:return template('river',graph=graph,bar=bar,controls=controls)
        view=bar+'<div class="nb-legend"></div>'+graph+controls
        if n: view+='<details class="nb-coords"><summary>Inspect the five coefficients and residual tests</summary><div></div></details>'
    if n==3:
        tip='Change the entries of w. Keep their sum fixed, then move across the exceptional value.'
        view=numbers([('w'+j,v,-3,3) for j,v in zip('₁₂₃₄',[1,-2,1,0])])+actions([('singular','Set sum to −1')])
    if n==4:
        tip='Start from the first column. Change only the last coordinate by s. Predict which targets still have a preimage.'
        view=numbers([('Change s',0,-4,4)])+'<div class="nb-math"></div>'
    if n==6:
        tip='Read the columns (a,c) and (b,d) as the images of e₁ and e₂. The dashed lines show real eigendirections when there are only one or two.'
        view=graph+numbers([(j,k,-3,3) for j,k in zip('abcd',[1,2,1,3])])+actions([('rotation','Quarter-turn'),('vertical','Vertical line'),('scalar','Scalar matrix')])
    if n==7:
        tip='Start with the October matrix C. Predict the rank of K before adding e₃. For a new binary draw or the practice matrix, the columns of K are v, Av and A²v.'
        view='<div class="nb-orbit"></div>'+numbers([('v'+j,k,-2,2) for j,k in zip('₁₂₃',[1,0,0])])+actions([('october','October trial'),('restore','Try e₁ + e₃'),('draw','New binary draw'),('practice','Practice matrix'),('short','Short orbit'),('save','Save trial')])
    if n==9:
        tip='The graph shows p(t)(t − a) on [0,1]. Move the root a, then compare your estimate with the exact choice.'
        view=graph+numbers([('Root a',0.25,0,1,0.001)])+actions([('cancel','Use the exact root')])
    if n==12:
        tip='Add a real number s to the lower-right entry of the recorded matrix. Which normality condition can detect this change?'
        view=numbers([('Change s',0,-3,3,.1)])+'<div class="nb-math"></div>'
    if n==13:
        tip='Move θ to test v = (cos θ, sin θ). The curve gives q(θ) = vᵀTv. Predict what happens between the axes, then locate the minimum. S denotes the positive square root when it exists.'
        view='<div class="nb-orbit"></div>'+graph+numbers([('a',5,-5,5),('b',4,-5,5),('d',5,-5,5),('Angle θ (°)',0,0,180,0.1)])+actions([('minimum','Find minimum'),('boundary','Rank one'),('fail','Test the axes'),('nullform','Zero matrix')])
    return f'''<figure class="nb-widget" data-inquiry="{n}">
      <div class="nb-bar"><span class="cap">{'From the homework' if not n else 'Experiment'}</span><button type="button" class="nb-reset{' reset' if n==0 else ''}">↺ Reset</button></div>
      <h3>{t}</h3><p>{tip}</p>{view}
      <figcaption aria-live="polite" aria-atomic="true"><strong></strong><span></span></figcaption>
      </figure>'''
def inquiry(n):
    if n not in INQUIRIES:return ''
    a=INQUIRIES[n]
    mat=sheet(a['matrix']) if 'matrix' in a else ''
    after=''.join('<p>'+e(a[k])+'</p>' for k in ('bridge','special') if k in a)
    items=''.join('<li>'+e(q)+'</li>' for q in a['investigation'])
    sol=''.join('<p>'+e(p)+'</p>' for p in a['answer'])
    code=''
    for j,c in enumerate(more(a),1):
        code+=f'''<h4>{e(c['title'])}</h4><div class="nb-code" tabindex="-1" id="input-{n:02}N{j}" data-cell="{n:02}N{j}"><div class="codetop"><span>In [{n:02}N{j}] · Mathematica</span><a href="#code-lab" class="wl-edit" aria-label="Edit and run example {n:02}N{j}">Edit and run</a><button type="button" class="nb-copy">Copy code</button></div>
        <pre tabindex="0"><code>{e(c['code'])}</code></pre></div><p class="expect">{e(c['result'])}</p>'''
    url=LINKS['repository']+'/tree/main/class-notebooks/'
    return f'''<section class="nb-work" id="class-{n:02}" tabindex="-1">
      <div class="nb-bar"><span class="cap">Class notebook &nbsp; / &nbsp; {e(a['source'])}</span><a href="#notebooks">All eight ↑</a></div>
      <h3>{e(a['title'])}</h3>
      <p>{e(a['lead'])}</p>{mat}<div class="equation">{e(a['formula'])}</div>{after}
      <ol>{items}</ol>{widget(n)}
      <p class="nb-deliver"><strong>In your notebook</strong> {e(a['deliver'])}</p>
      <details class="nb-commands nb-start"><summary>Start the student workbook here</summary>
        <p>{e(a['warmup'])}</p><h4>Workbook {n:02} · Starting cell</h4>
        <div class="nb-code wl-starter" tabindex="-1" id="input-{n:02}S" data-cell="{n:02}S">
          <div class="codetop"><span>In [{n:02}S] · Starter</span><a class="wl-edit" href="#code-lab" aria-label="Edit and run starter {n:02}S">Edit and run</a><button type="button" class="nb-copy">Copy code</button></div>
          <pre tabindex="0"><code>{e(STARTERS[f"{n:02}S"])}</code></pre>
        </div>
        <p class="expect">Use <strong>Edit and run</strong> to develop your own calculation. Save your .wl file before closing the tab. Compare with the worked cells after recording your prediction.</p>
      </details>
      <details><summary>Show a hint</summary><p>{e(a['hint'])}</p></details>
      <details class="nb-commands"><summary>Run the Mathematica cells here · {len(more(a))} programs</summary><p>Choose <strong>Run here</strong> to calculate beneath a cell, or <strong>Edit and run</strong> to change its code. Each cell defines its own inputs. The local reader uses approximate arithmetic. The original <a href="#resources">Mathematica files</a> preserve the symbolic and precision settings.</p>{code}</details>
      <details><summary>Read the mathematical argument</summary>{sol}</details>
      <div class="nb-foot"><a href="{url.replace('/tree/','/blob/')+slug(a)}.md" target="_blank" rel="noopener noreferrer">Class notebook on GitHub ↗</a><a href="#resources">Companion files ↓</a></div>
    </section>'''

