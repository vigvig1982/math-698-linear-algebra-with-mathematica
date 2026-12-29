"""Curated course work. Each experiment is shared by the reader, notebook and script."""
from pathlib import Path
import json,re,unicodedata

BASE_FOLDER = Path(__file__).resolve().parents[1]
INQUIRIES = {v['id']:v for v in [json.loads(p.read_text('utf8')) for p in sorted((BASE_FOLDER/'content/inquiries').glob('*.json'))]}
assert list(INQUIRIES)==[3,4,6,7,9,10,12,13]
def slug(a):
    return f"{a['id']:02}-{a['slug']}"
def more(a):
    return a['cells'] + a['followup']
def code_order(chapters,examples):
    d={}
    for ch in chapters:
        n=ch['id']
        for tag in "AB":
            key=f"{n:02}{tag}"
            d[key]=examples[key]
        if n in INQUIRIES:
            for k,item in enumerate(more(INQUIRIES[n]),1):
                d[f'{n:02}N{k}']=item['code']
    return d
def ascii_label(s):
    return unicodedata.normalize('NFKD',s.replace('×','x').replace('–','-').replace('−','-').replace('’',"'")).encode('ascii','ignore').decode('ascii')
def listing(key,c):
    return f'(* {ascii_label(c["title"])} *)\nPrint["{key}   ",\n'+c['code']+'\n];\n'
def additions():
    body=['\n(* Class notebooks | Additional Mathematica investigations *)']
    for n,a in INQUIRIES.items():
        body.append(f'\n(* {n:02} | '+ascii_label(a['title'])+' *)')
        for j,c in enumerate(more(a),1):
            body.append(listing(f'{n:02}N{j}',c))
    return '\n'.join(body)
def matrix_str(a):
    return '\n'.join('  '.join(f'{v:>3}' for v in r) for r in a['matrix'])
def statements(a):
    yield a['lead']
    yield a['formula']
    if a.get('matrix'): yield 'A =\n'+matrix_str(a)
    if a.get('bridge'): yield a['bridge']
    if a.get('special'): yield a['special']
    for i,task in enumerate(a['investigation'],1):
        yield f'{i}. {task}'
    yield 'In your notebook   '+a['deliver']

