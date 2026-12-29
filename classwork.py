"""Build the standalone, edited class notebooks without touching the original files."""
import re,json
from pathlib import Path
from src.course import CHAPTERS,EXAMPLES,ROOT
from src.inquiries import INQUIRIES,slug,matrix_str,more,statements,listing,ascii_label
from src.notebook import text,wl_cell
from src.validate_cells import balanced
from build import package
from starter import workbook

OUT=ROOT/'class-notebooks'
SITE='https://vignonoussa.com/linear-algebra-with-mathematica/'
REPO='https://github.com/vigvig1982/math-698-linear-algebra-with-mathematica'
RAW=REPO+'/raw/refs/heads/main/class-notebooks/'
BY='Vignon S. Oussa · Bridgewater State University · MATH 698 · Fall 2026'
ACK='From the teaching notebooks of Vignon S. Oussa. The companion book was developed in collaboration with Emma Williams.'
def starter(n):
    ch=CHAPTERS[n-1]
    return [dict(title=ch['title_'+key],code=EXAMPLES[f'{n:02}'+key.upper()],result=ch['result_'+key]) for key in 'ab']
def output(a):
    n=a['id']
    name=slug(a)
    title=a['title']
    nbname=name+'.nb'
    wlname=name+'.wl'
    nb=[text(title,"Title"),text(BY,"Subtitle"),text(a['context']),
        text("Use a fresh kernel. Evaluate each input with Shift+Enter. The examples are independent. Keep a copy of any random draw used in your argument. The reference argument is at the end."),
        text("Starting experiment","Section"),text(a["warmup"])]
    md=['# '+title,'**'+BY+'**',f'[Download the Mathematica notebook]({RAW+nbname}) · [Wolfram Language source]({wlname}) · [Book chapter {n}]({SITE}#chapter-{n:02}) · [All eight notebooks](README.md)',a['context'],'## Starting experiment',a['warmup']]
    wl=['(* MATH 698 | Fall 2026 | Vignon S. Oussa | Bridgewater State University *)',
        '(* '+ascii_label(title)+' *)',
        '(* Run one Module at a time. See the paired notebook for the questions and arguments. *)\n']
    expected=[]
    def render(c,i):
        tag=f'{n:02}.{i}'
        nb.extend([text(c["title"],"Subsection"),wl_cell(c['code']),text(c['result'])])
        md.extend(['### '+c['title'],'~~~wolfram\n'+c['code']+'\n~~~', c['result']])
        wl.append(listing(tag,c))
        expected.append(c['code'])
    for i,c in enumerate(starter(n),1): render(c,i)
    nb.append(text("Class investigation","Section"))
    nb.extend(text(x) for x in statements(a))
    nb.append(text("Record a prediction and explain the first step of your solution here."))
    md.extend(['## Class investigation',a['lead'],'**'+a['formula']+'**'])
    if 'matrix' in a: md.append('~~~text\nA =\n'+matrix_str(a)+'\n~~~')
    if a.get('bridge'): md.append(a['bridge'])
    if a.get('special'): md.append(a['special'])
    md.extend([str(i)+'. '+x for i,x in enumerate(a['investigation'],1)])
    md.append('**In your notebook**  '+a['deliver'])
    md.extend(['<details><summary>Show a hint</summary>',a['hint'],'</details>'])
    nb.extend([text("A hint","Subsection"),text(a['hint']),text("Calculations and checks","Section")])
    md.append('## Calculations and checks')
    for i,c in enumerate(more(a),3): render(c,i)
    nb.extend([text("Reference argument","Section"),*[text(x) for x in a['answer']],text(ACK,"SmallText")])
    md.extend(['<details><summary>Read the mathematical argument</summary>',*a['answer'],'</details>','---',ACK])
    notebook='(* Content-type: application/vnd.wolfram.mathematica *)\nNotebook[{\n'+',\n'.join(nb)+'\n}, WindowTitle -> "MATH 698 - '+name+'", StyleDefinitions -> "Default.nb"]\n'
    code='\n'.join(wl)
    markdown='\n\n'.join(s.replace('A*','A∗').replace('Q*','Q∗') if not s.startswith('~~~') else s for s in md)+'\n'
    balanced(notebook)
    balanced(code)
    ncells=[line for line in notebook.splitlines() if line.startswith("Cell[BoxData[")]
    assert len(ncells)==len(expected)
    for s,c in zip(ncells,expected):
        strings=re.findall(r'"(?:[^"\\]|\\.)*"',s)
        assert ''.join(json.loads(t) for t in strings[:-1])==''.join(c.split())
        assert c in code and c in markdown
    return {nbname:notebook.encode('ascii'),wlname:code.encode('ascii'),name+'.md':markdown.encode('utf8')}
def main():
    OUT.mkdir(exist_ok=True)
    files={}
    (OUT/'starters').mkdir(exist_ok=True)
    starter_intro = ['# Student notebooks','Open one notebook per investigation. Each has the question, a starting cell and space for a prediction, calculation and argument. The worked examples and answers are separate.','The numbers correspond to chapters in *Linear Algebra with Mathematica*. Each activity is self-contained. Open a copy in Mathematica and evaluate an input with Shift+Enter.','## Investigations']
    readme=['# Eight investigations from MATH 698', '**'+BY+'**',
        'What can a single vector tell us about a matrix? When can five functions reproduce a sixth? These questions come from the Mathematica work in *Exploring Linear Algebra with Mathematica*. Each investigation includes the setup, an experiment, a problem to pursue independently and a mathematical argument for comparison.',
        '[Download all eight notebooks and source files]('+RAW+'MATH_698_Class_Notebooks.zip) · [Open the interactive book]('+SITE+') · [Fall 2026 syllabus](https://vignonoussa.com/math-698-001-advanced-topics-in-math-fall-2026/)',
        'For a new class, use the [student notebooks](starters). Each contains a starting cell and questions, with the worked arguments kept in the reference edition. The solutions are public, so change the data or the task for an unseen assessment.',
        '## Choose an investigation',
        'The chapter numbers follow the book. Select a question to read the lesson on GitHub. The reference notebook contains editable inputs. The plain source contains the same calculations.',
        '| Chapter | Question | Student | Reference | Source |\n| --- | --- | --- | --- | --- |']
    for n,a in INQUIRIES.items():
        name=slug(a)
        files.update(output(a))
        files["starters/"+name+".nb"]=workbook(a)
        starter_intro.append(f"- [{a['title']}]({name}.nb)")
        readme[-1]+=f'\n| {n:02} | [{a["title"]}]({name}.md) | [Start .nb]({RAW}starters/{name}.nb) | [Download .nb]({RAW+name}.nb) | [Read .wl]({name}.wl) |'
    readme.extend(['## Work through a notebook',
        '1. Start an activated Mathematica session and open a downloaded .nb file. Evaluate one input at a time with Shift+Enter. If you use the .wl file, evaluate one complete Module expression at a time.\n2. Before changing an input, predict an outcome. Keep a copy of any random matrix or polynomial you use so the calculation can be repeated.\n3. Compare your calculation with the argument at the end. A small numerical residual shows agreement to a tolerance. Supply a proof when the question asks for an identity.',
        '## About this edition',
        'These are edited teaching materials. They retain the examples and problems from nine source notebooks. Chapter 7 combines two versions of the operator lesson. Chapter 13 begins with the positive operator problem and extends the study to polar decomposition. The challenge to recover eigenvalues of a random 3 × 3 matrix and the assignment on projecting ten functions onto five come directly from class. The warm-ups, sample runs, hints and reference arguments include new material for independent study.',
        'The edits replace previous-output references with named quantities, separate fresh draws from fixed examples and correct algebra where needed. In particular, a polynomial relation for one vector need not hold on the full space. Chapter 7 retains the October calculation that produces −2/3, explains the discrepancy and recovers the missing eigenvalue 1. Chapter 13 introduces a universal quantifier to test the quadratic form in every direction.',
        'The notebook inputs were checked against the paired source files. Key calculations were checked independently. The new Mathematica cells still need a run in an activated Wolfram kernel. The browser lab in the book supports a smaller set of commands.',
        ACK+' OpenAI Codex assisted with transcription, organization, additional examples and checks.'])
    files['starters/README.md']=('\n\n'.join(starter_intro)+'\n').encode('utf8')
    files['README.md']=('\n\n'.join(readme)+'\n').encode()
    for name,data in files.items():
        for token in [b'ExpressionUUID',b'CellChangeTimes',b'NotebookFileOutline',b'file://',b'Users\\',b'%159',b'%180',b'CellLabel',b'CellID',b'FrontEndVersion',b'@bridgew.edu']:
            assert token not in data,(name,token)
        (OUT/name).write_bytes(data)
    (OUT/'MATH_698_Class_Notebooks.zip').write_bytes(package(files))
    print('Checked',len(files),'text files and',sum(d.count(b'Cell[BoxData[') for p,d in files.items() if p.endswith('.nb')),'Mathematica inputs')
if __name__=='__main__': main()

