"""Write independent student workbooks. These contain inputs and prompts only."""
from src.notebook import text,wl_cell
from src.inquiries import statements,slug,INQUIRIES
from src.validate_cells import balanced
START={
3:'''Module[{w = {1,-2,1,0}, e, j},
  e = IdentityMatrix[4];
  Transpose[Table[Part[e,j] + w,{j,1,4}]]
]''',
4:'''Module[{a},
  a = {{2,2,1,0},{3,2,-3,3},{-2,-3,0,-1},
       {-3,2,1,3},{2,0,0,0}};
  {Dimensions[a], Transpose[a]}
]''',
6:'''Module[{a = {{1,2},{1,3}}, m, v},
  v = {1,m};
  {v,a . v}
]''',
7:'''Module[{m = {{1,1,0},{1,1,0},{0,0,1}}, v = {1,0,0}, j},
  Table[MatrixPower[m,j] . v,{j,0,3}]
]''',
9:'''Module[{p, t, k},
  p = Sum[(-1)^k*t^k,{k,0,9}];
  {p, Plot[p,{t,0,1}]}
]''',
10:'''Module[{s, k, t},
  s = Table[(-1)^k*t^k*Cos[2*Pi*t/k]*Sin[2*Pi*t/k],{k,1,10}];
  Plot[Evaluate[Part[s,{1,2,3}]],{t,0,1},PlotRange -> All]
]''',
12:'''Module[{a,b,c,d,m},
  m = {{a,b},{c,d}};
  {m,Transpose[m],ConjugateTranspose[m]}
]''',
13:'''Module[{a,b,c,d,x,y,m,v},
  m = {{a,b},{c,d}};
  v = {x,y};
  {m - Transpose[m], Expand[(m . v) . v]}
]'''}
def workbook(a):
    n=a['id']
    name=slug(a)
    cells=[text(a['title'],'Title'), text("Linear Algebra with Mathematica · Class investigation "+str(n).zfill(2),'Subtitle'),
       text("Name __________________________       Date __________________"),
       text("Read the questions first. Make a prediction before evaluating the starting cell. Work inside its Module or extend a copy in a new input cell. Record any random draw as a fixed example before testing it."),
       text("Starting question","Section"),text(a['warmup']), text("Investigation","Section")]
    lines=list(statements(a))
    if n==3:lines=[z.replace("moving the control","testing a value of s") for z in lines]
    if n==7:lines[0]=lines[0].replace("The class exercise ends with a challenge. ","")
    cells.extend(text(t) for t in lines)
    cells += [text("My prediction","Section"),text("Which case should be exceptional? Why?"),
        text("My calculations","Section"),wl_cell(START[n]),
        text("Evidence and argument","Section"),
        text("Explain the calculation. State a general claim with its hypotheses. Give a proof or find a counterexample. Distinguish a numerical check from an exact conclusion."),
        text("Reproducibility check","Section"),
        text("Save your work under a new name. Restart the kernel and evaluate the cells in order. Check that every symbol is defined, every plot is labeled and every stated result can be reproduced."),
        text("Adapted from the teaching notebooks of Vignon S. Oussa, Bridgewater State University, MATH 698, Fall 2026.","SmallText")]
    result='(* Content-type: application/vnd.wolfram.mathematica *)\nNotebook[{\n'+',\n'.join(cells)+'\n}, WindowTitle -> "Investigation '+name+'", StyleDefinitions -> "Default.nb"]\n'
    balanced(result)
    assert 'Reference argument' not in result and 'Show a hint' not in result and result.count('Cell[BoxData[')==1
    return result.encode('ascii')

