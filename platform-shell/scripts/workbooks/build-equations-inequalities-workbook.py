"""50-page equations and inequalities workbook with exact solution-set checks and matching teacher pages.
Dependencies: reportlab, Pillow, pypdf, matplotlib and sympy.
"""
from pathlib import Path
import os,sys,math,json,hashlib,zipfile,importlib.util,re,io
os.environ.setdefault('MPLCONFIGDIR','/private/tmp/kaizen-number-mpl')
if Path('/private/tmp/kaizen-trig-math-runtime').is_dir():sys.path.insert(0,'/private/tmp/kaizen-trig-math-runtime')
import sympy as S
from matplotlib import mathtext,rcParams
from matplotlib.font_manager import FontProperties
from PIL import Image,ImageOps
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor,white
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2];spec=importlib.util.spec_from_file_location('style',ROOT/'scripts/workbooks/build-angle-workbook.py');M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
W,H=M.W,M.H;TEAL,PURPLE,INK,GREY,PALE=M.TEAL,M.PURPLE,M.INK,M.GREY,M.PALE;text,wrap=M.text,M.wrap
OUT=ROOT/'output/pdf/equations-inequalities-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/equations-inequalities-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/workbooks').glob('*') if p.is_file()}
rcParams['mathtext.fontset']='stix'
R=S.Rational;checks=0;PLAN=[];CHECKS=[];qn=en=0

def L(x):return S.latex(S.sympify(x),mul_symbol=None)
def eq(a,b):
 global checks
 assert S.simplify(S.sympify(a)-S.sympify(b))==0,(a,b);checks+=1

def dec(value,places=None):
 from decimal import Decimal,localcontext,ROUND_HALF_UP
 value=R(value)
 with localcontext() as context:
  context.prec=70;result=Decimal(int(value.p))/Decimal(int(value.q))
  if places is not None:return format(result.quantize(Decimal(1).scaleb(-places),rounding=ROUND_HALF_UP),'f')
  denominator=int(value.q)
  while denominator%2==0:denominator//=2
  while denominator%5==0:denominator//=5
  assert denominator==1,('nonterminating decimal needs an explicit rounding instruction',value)
  result=format(result,'f');return result.rstrip('0').rstrip('.') if '.' in result else result
def money(x):return '$'+dec(x,2)
def st(t,f=None):return dict(text=t,math=f)
def task(title,prompt,formula,steps,answer,visual=None):return dict(title=title,prompt=prompt,formula=formula,steps=steps,answer=answer,note='',visual=visual)
def frac(n,d):return rf'\frac{{{n}}}{{{d}}}'
def amt(x,unit=''):return L(x)+(r'\ \mathrm{'+unit.replace(' ',r'\ ')+'}' if unit else '')

x,y=S.symbols("x y",real=True)
def problem(title,prompt,formula,steps,answer,visual=None,audit=None):return task(title,prompt,formula,steps,answer,visual)|dict(audit=audit)

def linear(left,right,raw=None,title='Keep both sides equal',prompt='Solve. Show each balanced operation.',extra=None):
 left,right=S.sympify(left),S.sympify(right);diff=S.expand(left-right);roots=S.solve(diff,x)
 audit=dict(kind='linear',left=str(left),right=str(right),roots=[str(r) for r in roots])
 if diff==0:return problem(title,prompt,raw or L(left)+'='+L(right),[st('Expand and collect like terms on both sides.'),st('The same expression remains on each side.',r'0=0'),st('Every real value of x satisfies the equation.')],r'\mathrm{all\ real}\ x',audit=audit)
 if not diff.has(x):return problem(title,prompt,raw or L(left)+'='+L(right),[st('Expand and cancel the matching variable terms.',L(diff)+'=0'),st('This false statement cannot be satisfied by any x.')],r'\mathrm{no\ solution}',audit=audit)
 assert len(roots)==1;sol=roots[0];eq(left.subs(x,sol),right.subs(x,sol))
 denominators=[int(S.denom(v)) for part in [left,right] for v in S.Poly(S.expand(part),x).all_coeffs()]
 for match in re.finditer(r'\\frac(?:\{[^{}]*\}|[0-9A-Za-z])(?:\{(-?\d+)\}|(\d))',raw or ''):denominators.append(abs(int(match.group(1) or match.group(2))))
 denominator=S.ilcm(*denominators);a=S.expand(denominator*diff).coeff(x);b=S.expand(denominator*diff).subs(x,0)
 steps=[]
 if denominator!=1:steps.append(st(f'Multiply every term on both sides by {denominator}.',L(S.expand(denominator*left))+'='+L(S.expand(denominator*right))))
 elif raw and ('(' in raw):steps.append(st('Expand each bracket.',L(S.expand(left))+'='+L(S.expand(right))))
 expanded_left=S.expand(denominator*left);expanded_right=S.expand(denominator*right)
 al=expanded_left.coeff(x);ar=expanded_right.coeff(x);bl=expanded_left.subs(x,0);br=expanded_right.subs(x,0)
 if ar!=0:steps.append(st(('Subtract '+str(ar)+'x' if ar>0 else 'Add '+str(-ar)+'x')+' on both sides.',L((al-ar)*x+bl)+'='+L(br)))
 if bl!=0:steps.append(st(('Subtract '+str(bl) if bl>0 else 'Add '+str(-bl))+' on both sides.',L(a*x)+'='+L(br-bl)))
 steps.extend([st('Divide both sides by '+str(a)+'.' if a!=1 else 'Read the value of x.',r'x='+L(sol)),st('Check in the original equation: both sides agree.',L(left.subs(x,sol))+'='+L(right.subs(x,sol)))])
 if extra:steps.append(st(extra))
 return problem(title,prompt,raw or L(left)+'='+L(right),steps,r'x='+L(sol),audit=audit)

def one_step(i):
 j=i%15;k=i//15
 cases=[(x+7+k,19+k),(x-9,4+k),(6*x,42+6*k),(x/5,8+k),(17-x,6+k),(-4*x,28+4*k),(x+R(3,4),R(7,4)+k),(x-R('1.7'),R('2.6')+k),(x/R(2,3),9+3*k),(R(1,2)*x,7+k),(x,12+k)]
 if j==10:return linear(5*x,5*(12+k),title='Check a proposed value',prompt=f'A pupil says x = {11+k}. Check that value, then solve the equation.')
 if j==11:return linear(x-(-6),15+k,raw=rf'x-(-6)={15+k}',title='Subtracting a negative')
 if j==12:return linear(8-x,13+k,title='The unknown is subtracted')
 if j==13:return linear(x/(-3),5+k,raw=rf'\frac{{x}}{{-3}}={5+k}',title='A negative divisor')
 if j==14:return linear(x+R('0.85'),R('2.3')+k,raw=rf'x+0.85={dec(R("2.3")+k)}',title='Use an inverse operation')
 a,b=cases[j];raw=None
 if j==7:raw=rf'x-1.7={dec(b)}'
 return linear(a,b,raw,title=['Undo addition','Undo subtraction','Undo multiplication','Undo division','Choose the correct inverse'][j%5])

def two_step(i):
 j=i%15;k=i//15
 a,b,sol=[(3,5,7),(-2,7,-4),(5,-9,3),(R(1,2),4,10),(7,3,-2),(R(3,2),-1,6),(4,-7,R(3,2)),(-3,-8,5),(8,13,-3),(6,-5,R(2,3)),(-5,4,R(-3,5)),(9,-12,2),(4,11,-6),(-7,10,3),(5,8,R(-7,5))][j];sol+=k;rhs=a*sol+b
 if j==10:return linear(a*x+b,rhs,title='Spot the first error',prompt='A pupil subtracts the constant, then divides by 5 instead of -5. Explain why the sign matters and solve correctly.')
 if j==13:return linear(a*x+b,rhs,title='Check a negative coefficient',prompt='Solve and check by substituting into the original equation.')
 return linear(a*x+b,rhs,title='Two inverse operations')

def brackets(i):
 j=i%15;k=i//15
 cases=[(3*(x+4),33+3*k,r'3(x+4)'),(-2*(x-5),18+2*k,r'-2(x-5)'),(4*x+3,2*x+17+k,None),(2*(x+3),5*x-9+k,r'2(x+3)'),(5*(x-2)-3,2*(x+1)+k,r'5(x-2)-3'),(7-3*(x+2),2*x+6+k,r'7-3(x+2)'),(2*(3*x-4),3*(x+1)+k,r'2(3x-4)'),(4*(x+2)-x,2*(x-1)+k,r'4(x+2)-x'),(3*(2-x),4-x+k,r'3(2-x)'),(2*(x+4),2*x+8,None),(3*(x-1),3*x+4,None),(5*x-2*(x+3),x+10+k,r'5x-2(x+3)'),(4*(2*x-1),5*x+17+k,r'4(2x-1)'),(6-x,2*(x+3)+k,None),(-3*(x-2),2*x-9+k,r'-3(x-2)')]
 left,right,raw=cases[j];formula=(raw+'='+L(right)) if raw else None
 return linear(left,right,formula,title='Expand and balance' if j not in [9,10] else 'One, none or infinitely many?',prompt='Solve, or explain why there is no solution or infinitely many solutions.' if j in [9,10] else 'Solve. Expand carefully, then collect the unknown terms.')

def fractions_decimals(i):
 j=i%15;k=i//15
 cases=[((x+3)/4,6+k,r'\frac{x+3}{4}'),(x/3+x/2,10+k,r'\frac{x}{3}+\frac{x}{2}'),((x-2)/5,(x+4)/3+k,r'\frac{x-2}{5}'),(R('0.4')*x+R('1.2'),R('3.8')+k,r'0.4x+1.2'),((2*x+1)/3,7+k,r'\frac{2x+1}{3}'),((x+1)/2-(x-3)/4,5+k,r'\frac{x+1}{2}-\frac{x-3}{4}'),(R(3,5)*x-R(1,2),R(7,10)+k,r'\frac35x-\frac12'),(R('1.5')*(x-R('0.2')),R('4.2')+k,r'1.5(x-0.2)'),(x/4+2,x/6+5+k,r'\frac{x}{4}+2'),((3*x-2)/7,(x+1)/2+k,r'\frac{3x-2}{7}'),(R('0.06')*x+R('0.15'),R('0.69')+k,r'0.06x+0.15'),((x-5)/(-2),3+k,r'\frac{x-5}{-2}'),((x+2)/3+(x-1)/6,8+k,r'\frac{x+2}{3}+\frac{x-1}{6}'),(R('0.3')*(x+2),R('0.5')*x-R('1.8')+k,r'0.3(x+2)'),((5*x+1)/4-(x-2)/3,6+k,r'\frac{5x+1}{4}-\frac{x-2}{3}')]
 left,right,raw=cases[j];rhs=L(right)
 if j in [3,7,10]:rhs=dec(right)
 return linear(left,right,raw+'='+rhs,title='Fractions and decimals',prompt='Solve exactly. Multiply every term when clearing denominators.')

def word_problems(i):
 j=i%15;k=i//15
 data=[('Cinema tickets',f'Three tickets at x dollars each plus a $4 booking fee cost ${31+3*k}. Find the price of one ticket.',3*x+4,31+3*k,'dollars'),('A perimeter',f'A rectangle has width x cm and length x + 5 cm. Its perimeter is {38+4*k} cm. Find its width.',4*x+10,38+4*k,'cm'),('Consecutive integers',f'Three consecutive integers have sum {72+3*k}. Let x be the smallest. Find all three.',3*x+3,72+3*k,None),('A taxi journey',f'A taxi charges $5 plus $2.40 per kilometre. The fare is ${dec(R(97,5)+R(12,5)*k)}. Find the journey length.',5+R(12,5)*x,R(97,5)+R(12,5)*k,'km'),('A fraction of a number',f'Two thirds of a number, increased by 5, is {23+2*k}. Find the number.',R(2,3)*x+5,23+2*k,None),('A saving plan',f'Ada starts with $18 and saves $7 each week. Ben starts with $46 and saves $3 each week. After how many weeks will their savings be equal?',18+7*x,46+3*x,'weeks'),('A sale price',f'After a 20% discount a jacket costs ${48+4*k}. Find the original price.',R(4,5)*x,48+4*k,'dollars'),('Sharing a collection',f'An adult has 12 more cards than a child. Together they have {68+2*k} cards. Find the child\'s number.',2*x+12,68+2*k,'cards'),('A data plan',f'Plan A costs $8 plus $3 per unit; plan B costs $20 plus $1 per unit. Find the number of units at which the costs are equal.',8+3*x,20+x,'units'),('A triangle base',f'A triangle has perpendicular height 8 cm and area {52+4*k} square cm. Find its base length.',4*x,52+4*k,'cm'),('A water tank',f'A tank starts with {95+5*k} litres and loses 5 litres each minute. After how many minutes will 35 litres remain?',95+5*k-5*x,35,'minutes'),('A reversed operation',f'I multiply a number by 4, subtract 9, then halve the result. I get {13+k}. Find the starting number.',(4*x-9)/2,13+k,None),('A reading target',f'A book has {184+4*k} pages. After reading 28 pages, Lina reads x pages on each of four days and finishes. Find x.',28+4*x,184+4*k,'pages per day'),('A shared bill',f'Five friends share a bill equally after a $15 voucher. Each pays ${9+k}. What was the original bill?',(x-15)/5,9+k,'dollars'),('Comparing lengths',f'A ribbon of length x cm is cut into a 7 cm piece and two equal pieces of length {11+k} cm. Find x.',x,7+2*(11+k),'cm')]
 title,prompt,left,right,unit=data[j];p=linear(left,right,title=title,prompt=prompt)
 sol=S.solve(left-right,x)[0]
 if j==2:p['answer']=L(sol)+', '+L(sol+1)+', '+L(sol+2);p['steps'].append(st('The other integers are one and two more.',p['answer']))
 elif unit:p['answer']=L(sol)+r'\ \mathrm{'+unit.replace(' ',r'\ ')+'}';p['steps'][-1]=st('Interpret the solution in context.',p['answer'])
 return p

def inequality(i):
 j=i%15;k=i//15;signs=['<','<=','>','>='];sg=signs[j%4]
 a,b,boundary=[(3,5,4),(-2,7,-3),(5,-4,2),(-4,-3,1),(2,9,-2),(-3,4,5),(6,-2,R(3,2)),(-5,6,R(-2,5)),(4,1,3),(-6,8,2),(7,-3,-1),(-2,-5,R(5,2)),(3,2,5),(-4,9,-2),(5,-7,R(4,5))][j];boundary+=k
 left=a*x+b;right=a*boundary+b;rel={'<':S.Lt,'<=':S.Le,'>':S.Gt,'>=':S.Ge}[sg](left,right);solution=S.solve_univariate_inequality(rel,x);interval=S.solve_univariate_inequality(rel,x,relational=False)
 tex={'<':'<','<=':r'\leq','>':'>','>=':r'\geq'}[sg]
 steps=[st('Subtract the constant from both sides.',L(a*x)+tex+L(right-b)),st('Divide by '+str(a)+('. Reverse the sign because the divisor is negative.' if a<0 else '. Keep the sign because the divisor is positive.')),st('State the complete solution set.',L(solution)),st('Use an open endpoint for a strict inequality; a filled endpoint includes the boundary.')]
 title='Reverse the sign?' if a<0 else 'Solve and show the set'
 prompt='Solve and represent the solution on the number line.'
 if j==10:prompt='A pupil treats this as an equation and gives only the boundary value. Explain why that is incomplete, then solve.'
 return problem(title,prompt,L(left)+tex+L(right),steps,L(solution),visual=dict(kind='numberline',interval=str(interval)),audit=dict(kind='inequality',relations=[str(rel)],solution=str(interval)))

def compound(i):
 j=i%15;k=i//15;lo=[-3,-2,1,-4,0][j%5]+k;hi=lo+4+j%3
 if j in [3,8,13]:
  a=-2;b=3;low=-2*hi+b;high=-2*lo+b;rels=[S.Lt(low,a*x+b),S.Le(a*x+b,high)];raw=L(low)+'<-2x+3'+r'\leq'+L(high)
  steps=[st('Subtract 3 from all three parts.',L(low-3)+'<-2x'+r'\leq'+L(high-3)),st('Divide all parts by -2, reversing both signs.',L(hi)+'>x'+r'\geq'+L(lo))]
 else:
  a=[2,3,4][j%3];b=2+j%4;low=a*lo+b;high=a*hi+b;rels=[S.Ge(a*x+b,low),S.Lt(a*x+b,high)];raw=L(low)+r'\leq'+L(a*x+b)+'<'+L(high)
  steps=[st('Subtract the same constant from every part.',L(low-b)+r'\leq'+L(a*x)+'<'+L(high-b)),st('Divide all parts by the positive coefficient.',L(lo)+r'\leq x<'+L(hi))]
 sol=S.Intersection(*[S.solve_univariate_inequality(r,x,relational=False) for r in rels]);ans=L(sol.start)+(r'<' if sol.left_open else r'\leq ')+'x'+(r'<' if sol.right_open else r'\leq')+L(sol.end);steps.append(st('Show which endpoint is included and which is excluded.',ans))
 return problem('Two boundaries at once','Solve the compound inequality and show the solution on the number line.',raw,steps,ans,visual=dict(kind='numberline',interval=str(sol)),audit=dict(kind='inequality',relations=list(map(str,rels)),solution=str(sol)))

def simultaneous(i):
 j=i%15;k=i//15
 if j in [10,11]:
  a=2*x+y;b=4*x+2*y;right=10 if j==10 else 13
  return problem('One, none or infinitely many?','Classify the system and explain your reasoning.',r'2x+y=5,\quad4x+2y='+str(right),[st('Double the first equation.',r'4x+2y=10'),st('The second equation is identical: one independent condition.' if j==10 else 'The second equation contradicts the first.'),st('There are infinitely many solutions with y = 5 - 2x.' if j==10 else 'There is no solution.')],r'\mathrm{infinitely\ many}' if j==10 else r'\mathrm{no\ solution}',audit=dict(kind='system',equations=[str(a-5),str(b-right)],solution='dependent' if j==10 else 'none'))
 aa,bb,dd,ee=[(1,1,1,-1),(2,1,1,-1),(3,2,1,-2),(2,3,4,-1),(1,2,3,-1)][j%5];xx=2+j%3+k;yy=3-j%4
 if j==12:aa,bb,dd,ee=2,1,1,-1;xx=5+k
 cc=aa*xx+bb*yy;ff=dd*xx+ee*yy
 f1=aa*x+bb*y-cc;f2=dd*x+ee*y-ff;mult1=abs(ee);mult2=abs(bb);combine=S.expand(mult1*f1+mult2*f2 if bb*ee<0 else mult1*f1-mult2*f2);coef=combine.coeff(x)
 steps=[st('Scale the equations to match the y-coefficients.',L(S.expand(mult1*(aa*x+bb*y)))+'='+L(mult1*cc)+r',\quad'+L(S.expand(mult2*(dd*x+ee*y)))+'='+L(mult2*ff)),st('Add or subtract to eliminate y.',L(coef*x)+'='+L(-combine.subs(x,0))),st('Divide, then substitute into the first equation.',rf'x={xx},\quad {bb}y={cc-aa*xx}'),st('Solve for y and check both equations.',rf'x={xx},\quad y={yy}')]
 prompt='Solve the simultaneous equations. Show elimination or substitution.';title='Two equations, two unknowns';answer=rf'x={xx},\ y={yy}'
 if j==12:prompt=f'Two adult tickets and one child ticket cost ${2*xx+yy}; one adult ticket minus one child ticket costs ${xx-yy}. Let x and y be the two prices. Find both.'
 if j==13:prompt=f'A rectangle has length x cm and width y cm. Its semiperimeter is {xx+yy} cm and length exceeds width by {xx-yy} cm. Find x and y.';aa,bb,dd,ee=1,1,1,-1;cc=xx+yy;ff=xx-yy;return simultaneous_context(xx,yy,prompt)
 return problem(title,prompt,L(aa*x+bb*y)+'='+L(cc)+r',\quad'+L(dd*x+ee*y)+'='+L(ff),steps,answer,audit=dict(kind='system',equations=[str(f1),str(f2)],solution=[str(xx),str(yy)]))
def simultaneous_context(xx,yy,prompt):
 return problem('Dimensions from two facts',prompt,rf'x+y={xx+yy},\quad x-y={xx-yy}',[st('Add the equations to eliminate y.',rf'2x={2*xx}'),st('Divide by 2.',rf'x={xx}'),st('Substitute into the sum.',rf'y={xx+yy}-{xx}={yy}'),st('Both lengths are positive.',rf'x={xx}\ \mathrm{{cm}},\quad y={yy}\ \mathrm{{cm}}')],rf'x={xx},\ y={yy}',audit=dict(kind='system',equations=[str(x+y-xx-yy),str(x-y-xx+yy)],solution=[str(xx),str(yy)]))

def quadratics(i):
 j=i%15;k=i//15
 exprs=[(x-3-k)*(x+2),(x-5-k)**2,x*(x+4+k),2*x**2-7*x+3,x**2-25,3*x**2+2*x-1,(x+1)**2-7,x**2-6*x+2,x**2+9,x**2+5*x+6,2*x**2-8,4*x**2-12*x+9,x**2-7*x+10,x**2-2*x-8,3*x**2-5*x-2]
 expr=S.expand(exprs[j]);roots=S.solve(expr,x);real=[r for r in roots if r.is_real];factor=S.factor(expr);aa,bb,cc=S.Poly(expr,x).all_coeffs();disc=bb**2-4*aa*cc
 if j in [6,7]:
  shift=-bb/(2*aa);rhs=shift**2-cc/aa
  steps=[st('Complete the square.',r'(x'+('+' if -shift>=0 else '')+L(-shift)+r')^2='+L(rhs)),st('Take both square roots.',r'x='+L(shift)+r'\pm'+L(S.sqrt(rhs))),st('State both exact solutions.',r'x='+r'\ \mathrm{or}\ x='.join(L(r) for r in real))]
 elif not real:steps=[st('Find the discriminant.',rf'b^2-4ac={L(disc)}'),st('A negative discriminant gives no real roots.')]
 else:steps=[st('Factorise the expression.',L(factor)+'=0'),st('At least one factor must be zero.'),st('Solve each factor and check in the original equation.',r'x='+r'\ \mathrm{or}\ x='.join(L(r) for r in real))]
 title='Factorise, then solve';prompt='Solve over the real numbers. Give all roots exactly.'
 if j==2:prompt='A pupil divides both sides by x and finds only one root. Explain which solution is lost, then solve correctly.'
 if j==5:prompt='Solve. Keep the fractional root as an exact fraction.'
 if j in [6,7]:title='Complete the square'
 if j==8:title='Are there real solutions?'
 return problem(title,prompt,L(expr)+'=0',steps,r'x='+r',\ '.join(L(r) for r in real) if real else r'\mathrm{no\ real\ solution}',audit=dict(kind='quadratic',expression=str(expr),roots=list(map(str,real))))

# A stable 50-page route with worked, guided, independent and checkout tasks.
def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Equations & Inequalities','From balanced operations to complete solution sets.',kind='cover')
add('YOUR ROUTE','A manageable path','Choose a method. Keep each step valid. Check the result.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Write one equivalent equation or inequality on each line.',kind='how')
DIAG=[one_step(0),two_step(2),brackets(2),fractions_decimals(3),word_problems(1),inequality(1),simultaneous(1),quadratics(4)]
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Choose a method','Try independently. Use the working to decide where to begin.',[entry('diagnostic',p) for p in DIAG[j*4:j*4+4]])
sections=[('01 · EQUALITY & INVERSE OPERATIONS','Equality and inverse operations',one_step),('02 · TWO-STEP EQUATIONS','Two-step equations and negative values',two_step),('03 · BRACKETS & BOTH SIDES','Brackets and unknowns on both sides',brackets),('04 · FRACTIONS & DECIMALS','Fractional and decimal equations',fractions_decimals),('05 · FORMING EQUATIONS','Word problems and modelling',word_problems),('06 · LINEAR INEQUALITIES','Inequalities and negative coefficients',inequality),('07 · COMPOUND INEQUALITIES','Two boundaries and number lines',compound),('08 · SIMULTANEOUS EQUATIONS','Two equations and two unknowns',simultaneous),('09 · QUADRATIC EQUATIONS','Quadratic equations and exact roots',quadratics)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Read the example, then show your own balanced steps.',[entry('worked' if i==0 else 'guided',fn(i)) for i in range(4)])
 for k,tt in [(4,'Practise and explain'),(8,'Choose the next step')]:add(sec,tt,'Keep every step equivalent. Check solutions in the original problem.',[entry('independent',fn(i)) for i in range(k,k+4)])
 pg=add(sec,'Section checkout','Complete all three independently before checking.',[entry('checkout',fn(i)) for i in range(12,15)],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
MIXED=[brackets(18),fractions_decimals(21),word_problems(20),inequality(18),compound(17),simultaneous(19),quadratics(15),two_step(22)]
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose the method before calculating. Explain any special case.',[entry('review',p) for p in MIXED[j*4:j*4+4]])
FINALQ=[one_step(29),two_step(30),brackets(31),fractions_decimals(32),word_problems(33),inequality(34),compound(35),simultaneous(36),quadratics(30),brackets(40),word_problems(42),quadratics(37)]
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give a complete solution set and interpret contexts.',[entry('review',p) for p in FINALQ[j*4:j*4+4]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition to compare methods.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Check operations, boundary points and all roots.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next action.',kind='reflection')
assert len(PLAN)==50 and qn==154 and en==9,(len(PLAN),qn,en)

# High-resolution mathematical notation; prose remains embedded Georgia/Arial.
def mathdraw(c,formula,xp,yp,size=12,width=240):
 formula=re.sub(r'\\frac([0-9])([0-9A-Za-z])',r'\\frac{\1}{\2}',formula)
 formula=re.sub(r'\\frac([0-9])(?=\{)',r'\\frac{\1}',formula)
 formula=re.sub(r'\\sqrt([0-9])',r'\\sqrt{\1}',formula)
 formula=re.sub(r'\\frac(\{[^{}]*\})([0-9])',r'\\frac\1{\2}',formula)
 key=hashlib.sha256((formula+str(size)).encode()).hexdigest()[:20];file=TMP/'formulae'/f'{key}.png'
 if not file.exists():mathtext.math_to_image('$'+formula+'$',str(file),dpi=450,format='png',color='#1c2939',prop=FontProperties(size=size))
 im=Image.open(file).convert('RGB');mask=ImageOps.invert(im.getchannel('R')).point(lambda z:min(255,round(z*255/227)));rgba=Image.new('RGBA',im.size,(28,41,57));rgba.putalpha(mask);im=rgba;w,h=im.size;dw=w*.16;dh=h*.16
 if dw>width:dh*=width/dw;dw=width
 c.drawImage(ImageReader(im),xp,yp-dh,dw,dh,mask='auto');return yp-dh-7

def line(c,xp,yp,width):M.C.seg(c,(xp,yp),(xp+width,yp),.5,PALE)
def footer(c,page,teacher):
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'EQUATIONS & INEQUALITIES'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 spec_cover=importlib.util.spec_from_file_location('kaizen_workbook_covers',ROOT/'scripts/workbooks/workbook_covers.py')
 shared=importlib.util.module_from_spec(spec_cover);spec_cover.loader.exec_module(shared)
 shared.draw_cover(c,'equations-inequalities',teacher)

def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from inverse operations to complete solution sets. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include compound inequalities, simultaneous systems, repeated roots and irrational quadratic roots. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','Keep both sides equal by applying the same operation. Use one equivalent equation per line. For inequalities, reversing the sign is necessary when multiplying or dividing by a negative number.'),('3  Check before choosing a status','Complete the three checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Unknowns are real unless a context restricts them. A length or count cannot be negative. Dividing by an expression that might be zero can lose solutions; consider all roots before cancelling.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'Check an equation by substitution. Check an inequality using values on both sides of the boundary. Open endpoints exclude a value; filled endpoints include it. Keep fractions and square roots exact unless rounding is requested.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

def solution(c,p,xp,yp,width,size):
 for j,s in enumerate(p['steps'],1):
  yp=wrap(c,f'{j}. '+s['text'],xp,yp,width,size,size*1.3,serif=True)-2
  if s['math']:yp=mathdraw(c,s['math'],xp+8,yp,size+1.8,width-8)
  yp-=4
 return yp

def slot(c,it,box,teacher):
 xp,bottom,width,height=box;top=bottom+height;p=it['p'];mode=it['mode']
 heading=it['id']+'  '+('WORKED EXAMPLE' if mode=='worked' else p['title']);heading_size=9.2
 while M.pdfmetrics.stringWidth(heading,'Bold',heading_size)>width-12:heading_size-=.2
 assert heading_size>=7.8,('question title too long',it['id'])
 text(c,xp,top,heading,heading_size,True,PURPLE if mode=='worked' else TEAL)
 yp=wrap(c,p['prompt'],xp,top-20,width,10.5,14,serif=True)
 if p['formula']:yp=mathdraw(c,p['formula'],xp+3,yp-2,14,width-6)
 if p.get('visual'):yp=numberline(c,p['visual'],xp,yp,width,teacher or mode=='worked')
 yp-=6
 if teacher or mode=='worked':
  for size in [9.8,9.5,9.2]:
   dummy=canvas.Canvas(io.BytesIO());low=solution(dummy,p,xp,yp,width,size)
   if low>bottom+8:break
  assert low>bottom+8,(it['id'],'solution overflow',low,bottom)
  solution(c,p,xp,yp,width,size)
 else:
  if mode=='guided':yp=wrap(c,'Write one balanced operation on each line.',xp,yp,width,9.2,12,color=TEAL)-9
  for k in range(max(2,min(8,int((yp-bottom-33)/24)))):line(c,xp,yp-k*24,width)
  text(c,xp,bottom+11,'Answer:',9.4,True)

def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=(148 if teacher else 164) if pg['kind']=='checkout' else 60;gap=22;w=(W-64-gap)/2;rh=(top-low)/2
 for j,it in enumerate(pg['items']):
  col=j%2;row=j//2;bottom=top-(row+1)*rh+10;slot(c,it,(32+col*(w+gap),bottom,w,rh-19),teacher)
 line(c,32,top-rh,W-64);M.C.seg(c,(W/2,low+10),(W/2,top-12),.5,PALE)
 if pg['kind']=='checkout':
  xx=32+w+gap;yy=top-rh-18;text(c,xx,yy,'CHECK YOUR METHOD',10,True,PURPLE)
  yy=wrap(c,'Choose one of your three answers. How can you check it using substitution, boundary tests or the original context?',xx,yy-24,w,10.3,14,serif=True)-14
  for k in range(5):line(c,xx,yy-k*25,w)
  line(c,32,143,W-64);text(c,32,125,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
  for xx,label in [(32,'Independent'),(197,'Needed a reminder'),(398,'Need help')]:c.setStrokeColor(PALE);c.rect(xx,103,9,9);text(c,xx+15,105,label,9)
  text(c,32,83,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.2);text(c,32,63,'Correction / next action:',9,True);line(c,156,61,W-188)

def keys(c,pg,teacher,final=False):
 header(c,pg,teacher);width=(W-84)/2
 if not final:
  for j,ch in enumerate(CHECKS):
   xx=32+(j//5)*(width+20);yy=H-137-(j%5)*124;yy=wrap(c,ch['title']+f' | p.{ch["page"]}',xx,yy,width,10.1,14,bold=True,color=TEAL)-5
   for it in ch['items']:
    text(c,xx,yy,it['id'],8.7,True,TEAL);yy=mathdraw(c,it['p']['answer'],xx+35,yy+8,11,width-35)-8
   yy=wrap(c,f'Revisit pp.{ch["revisit"]}-{ch["page"]-1}.',xx,yy,width,8,10,color=GREY)
   assert yy>52,('key overflow',j,yy)
 else:
  groups=[('Starting check (pp.4-5)',[it for p in PLAN[3:5] for it in p['items']]),('Final check (pp.44-46)',FINAL)]
  for col,(title,items) in enumerate(groups):
   xx=32+col*(width+20);yy=H-137;text(c,xx,yy,title,11,True,TEAL);yy-=25
   for it in items:text(c,xx,yy,it['id'],9,True,TEAL);yy=mathdraw(c,it['p']['answer'],xx+35,yy+8,11,width-35)-10
   assert yy>58,('final key overflow',col,yy)

def progress(c,pg,teacher):
 header(c,pg,teacher);yy=H-190
 for ch in CHECKS:
  c.setStrokeColor(PALE);c.rect(32,yy-51,W-64,64);text(c,42,yy-3,ch['title'],10.1,True,TEAL);text(c,42,yy-21,'Independent / Needed a reminder / Need help',8.9);text(c,42,yy-39,'Evidence: '+', '.join(i['id'] for i in ch['items'])+'   Date: _________   Note: ___________________',8.3);yy-=66
 assert yy>40

def reflection(c,pg,teacher):
 header(c,pg,teacher);yy=H-141
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which methods can you now choose and explain independently? Give a question number as evidence.'),('Explain one distinction','Choose one: an equation and an inequality; one root and two roots; no solution and infinitely many solutions; an included and an excluded endpoint.'),('Correct one step','Record the first incorrect operation, sign, boundary point or lost root in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def numberline(c,v,xp,yp,width,teacher):
 interval=S.sympify(v['interval']);lo,hi=interval.start,interval.end
 finite=[float(t) for t in [lo,hi] if t.is_finite];mn=min(-6,math.floor(min(finite))-2);mx=max(8,math.ceil(max(finite))+2)
 left=xp+10;right=xp+width-10;yy=yp-22
 def pos(value):return left+(float(value)-mn)/(mx-mn)*(right-left)
 c.setStrokeColor(GREY);c.setLineWidth(.8);c.line(left,yy,right,yy)
 for px,direction in [(left,1),(right,-1)]:c.line(px,yy,px+direction*4,yy+3);c.line(px,yy,px+direction*4,yy-3)
 for value in range(mn,mx+1):
  px=pos(value);c.line(px,yy-3,px,yy+3)
  if value%2==0:text(c,px-3,yy-15,str(value),6.8,color=GREY)
 if teacher:
  c.setStrokeColor(TEAL);c.setLineWidth(2.4);c.line(left if lo == -S.oo else pos(lo),yy,right if hi == S.oo else pos(hi),yy)
  for value,opened in [(lo,interval.left_open),(hi,interval.right_open)]:
   if value.is_finite:
    px=pos(value);c.setFillColor(white if opened else TEAL);c.circle(px,yy,3.5,fill=1,stroke=1)
    if value.q!=1:text(c,px-8,yy+11,str(value),7,color=TEAL)
 return yy-28

def verify_tasks():
 count=0
 for pg in PLAN:
  for it in pg['items']:
   p=it['p'];a=p['audit'];kind=a['kind'];count+=1
   if kind=='linear':
    left,right=S.sympify(a['left'],locals={'x':x}),S.sympify(a['right'],locals={'x':x});diff=S.expand(left-right);sol=S.solve(diff,x)
    assert set(sol)==set(S.sympify(r) for r in a['roots'])
    for r in sol:assert S.simplify(diff.subs(x,r))==0
    if not sol:assert diff==0 or not diff.has(x)
   elif kind=='inequality':
    relations=[S.sympify(r,locals={'x':x}) for r in a['relations']];expected=S.sympify(a['solution']);actual=S.Intersection(*[S.solve_univariate_inequality(r,x,relational=False) for r in relations]);assert expected==actual
    candidates={R(-10),R(0),R(10)}
    for boundary in [actual.start,actual.end]:
     if boundary.is_finite:candidates.update([boundary-1,boundary,boundary+1])
    for t in candidates:assert all(bool(r.subs(x,t)) for r in relations)==bool(expected.contains(t))
   elif kind=='system':
    equations=[S.sympify(r,locals={'x':x,'y':y}) for r in a['equations']];sol=S.linsolve(equations,(x,y));expected=a['solution']
    if expected=='none':assert sol==S.EmptySet
    elif expected=='dependent':assert sol!=S.EmptySet and any(z.free_symbols for pair in sol for z in pair)
    else:assert sol==S.FiniteSet(tuple(S.sympify(t) for t in expected))
   elif kind=='quadratic':
    expr=S.sympify(a['expression'],locals={'x':x});actual={r for r in S.solve(expr,x) if r.is_real};assert actual==set(S.sympify(r) for r in a['roots'])
   else:raise AssertionError(kind)
 return count

def build():
 audited=verify_tasks();files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-equations-inequalities-teacher-solutions.pdf' if teacher else 'kaizen-equations-inequalities-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Equations and Inequalities - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
  for pg in PLAN:
   kind=pg['kind']
   if kind=='cover':cover(c,teacher)
   elif kind=='contents':contents(c,pg,teacher)
   elif kind=='how':how(c,pg,teacher)
   elif kind=='keys':keys(c,pg,teacher)
   elif kind=='finalkeys':keys(c,pg,teacher,True)
   elif kind=='progress':progress(c,pg,teacher)
   elif kind=='reflection':reflection(c,pg,teacher)
   else:questions(c,pg,teacher)
   c.showPage()
  c.save();r=PdfReader(file);assert len(r.pages)==50
  for pg,pdf in zip(PLAN,r.pages):
   body=pdf.extract_text()
   for it in pg['items']:assert it['id'] in body
   assert '\ufffd' not in body
  print(file)
 for path,h in ORIGINAL.items():assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==h,('existing workbook changed',path)
 (OUT/'source/page-plan.json').write_text(json.dumps(PLAN,indent=2,ensure_ascii=False))
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=9,symbolic_checks=checks,independent_task_checks=audited,existing_workbooks_unchanged=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-equations-inequalities-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
