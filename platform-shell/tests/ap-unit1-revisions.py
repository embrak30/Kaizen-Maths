"""Focused independent checks for AP 1.11 / 1.13 / 1.14 worksheet revisions."""
import json,re,sys,os
from pathlib import Path
sys.path.insert(0,os.environ.get('KAIZEN_AP_PYTHON_MODULES','/tmp/kaizen-ap-fix-python'))
import sympy as s
root=Path(__file__).resolve().parents[1]
packs={p['id']:p for p in json.loads((root/'data/ap-calculus/print-questions.json').read_text())['packs']};x=s.symbols('x',real=True)
for index,at,left,right,expected in [(4,5,x*x+5,5*x+5,30),(5,6,2*x+3,x*x-21,15)]:
 q=packs['1.11']['questions'][index];assert q['questionText']==q['question'];assert q['question'].count('\\\\')==2;assert f'x<{at}' in q['question'] and f'x>{at}' in q['question'];assert s.limit(left,x,at,dir='-')==expected==s.limit(right,x,at,dir='+');assert q['answer']==f'$c={expected}$';assert len(q['criteria'])==q['marks']==3
cases=[(x*x-1,x-1,1,2),(x*x-4,x-2,2,4),(x*x+x-6,x-2,2,5),(2*x*x-5*x-3,x-3,3,7),(x**3-8,x-2,2,12),(x**3+27,x+3,-3,27),((x-3)**2,x-3,3,0)]
for q,(num,den,at,expected) in zip(packs['1.13']['questions'],cases):
 assert num.subs(x,at)==0==den.subs(x,at);assert s.limit(num/den,x,at)==expected;assert q['answer']==f'$f({at})={expected}$';assert 'x^3' in packs['1.13']['questions'][4]['question'] and 'x^3' in packs['1.13']['questions'][5]['question']
for k,q in enumerate(packs['1.14']['questions'][:6],1):
 power=int(re.search(r'\^(\d+)',q['question'])[1]);assert power>1;at=k-3;expr=k/(x-at)**power;left=s.limit(expr,x,at,dir='-');right=s.limit(expr,x,at,dir='+');assert right==s.oo;assert left==(-s.oo if power%2 else s.oo);assert ('Left:' in q['answer'])==bool(power%2)
for id in ['1.11','1.13','1.14']:
 assert len(packs[id]['questions'])==8
print('PASS: three-piece continuity joins, varied removable factors and cubic limits, odd/even asymptote signs, and eight-question format.')
