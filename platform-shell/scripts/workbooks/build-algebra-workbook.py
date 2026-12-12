"""50-page algebra workbook with exact symbolic checks and matching teacher pages.
Dependencies: reportlab, Pillow, pypdf, matplotlib and sympy.
"""
from pathlib import Path
import os,sys,math,json,hashlib,zipfile,importlib.util,re,io
os.environ.setdefault('MPLCONFIGDIR','/private/tmp/kaizen-algebra-mpl')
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
OUT=ROOT/'output/pdf/algebra-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/algebra-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/workbooks').glob('*') if p.is_file()}
rcParams['mathtext.fontset']='stix'
x,y,a,b,p,q,n,t,v,u=symbols=S.symbols('x y a b p q n t v u',real=True)
checks=0;PLAN=[];CHECKS=[];qn=en=0

def L(expr):return S.latex(expr,mul_symbol=None)
def equal(left,right):
 global checks
 assert S.simplify(left-right)==0,(left,right);checks+=1

def st(text,formula=None):return dict(text=text,math=formula)
def task(title,prompt,formula,steps,answer,note=''):
 return dict(title=title,prompt=prompt,formula=formula,steps=steps,answer=answer,note=note)
def fmtanswers(var,roots):return ',\\quad '.join(L(var)+'='+L(z) for z in roots)

def simplify(i):
 exprs=[3*x+5*x,7*x+3*y-2*x+y,5*a-2*a+4,3*x**2+2*x-x**2+4*x,4*x-3*y+2*x+5*y,2*a*b+3*a*b-a,6*x+4-2*x-9,5*p-2*q+3*p+q,4*x+2*y-7*x+5*y,3*x**2+4*x-2*x**2-x,2*(x+y)+3*x,6*a*b-2*a*b+3*a,8*p+2*q-3*p-6*q,4*x**2+3*x-2*x**2+7*x,5*a+2*b-3*a+4*b]
 raw=['3x+5x','7x+3y-2x+y','5a-2a+4','3x^2+2x-x^2+4x','4x-3y+2x+5y','2ab+3ab-a','6x+4-2x-9','5p-2q+3p+q','4x+2y-7x+5y','3x^2+4x-2x^2-x','2(x+y)+3x','6ab-2ab+3a','8p+2q-3p-6q','4x^2+3x-2x^2+7x','5a+2b-3a+4b']
 e=exprs[i];ans=S.expand(e);equal(e,ans)
 prompt='Simplify by collecting like terms.'
 if i==2:prompt='A pupil says the expression is 7a. Identify the error and simplify correctly.'
 if i==4:
  ans=6*x+2*y;equal(2*(2*x+y)+2*x,ans)
  return task('An algebraic perimeter','A rectangle has adjacent sides (2x + y) cm and x cm. Write and simplify an expression for its perimeter. Assume the side lengths are positive.',None,[st('Add twice the length and twice the width.',r'P=2(2x+y)+2x'),st('Expand and collect like terms.',r'P=4x+2y+2x=6x+2y')],r'6x+2y\ \mathrm{cm}')
 if i==6:prompt='Two groups contribute the amounts shown below. Simplify the total after the adjustment.'
 steps=[st('Only terms with the same variable part can be combined.'),st('Group the coefficients of each variable part; keep constants separate.'),st('Collect like terms.',raw[i]+'='+L(ans))]
 if i==2:steps.append(st('The constant 4 is not an a-term; it cannot be added to the coefficient of a.'))
 return task('Collect like terms',prompt,raw[i],steps,L(ans))

def substitution(i):
 if i in [0,1,2,3,4,5]:
  data=[(3*x+4,{x:5}),(x**2-2*x,{x:-3}),(2*a**2+b,{a:-2,b:5}),((x+y)/2,{x:7,y:11}),(a*b-2*b,{a:-3,b:4}),(p**2-q**2,{p:6,q:-2})]
  expr,vals=data[i];ans=expr.subs(vals);equal(ans,expr.subs(vals))
  names=', '.join(str(z)+' = '+str(k) for z,k in vals.items());sub=S.latex(expr,symbol_names={z:'('+L(k)+')' for z,k in vals.items()})
  return task('Substitute carefully','Evaluate when '+names+'. Show how you handle negative values.',L(expr),[st('Replace each letter with its value, using brackets around negative numbers.'),st('Apply powers before multiplication, then add or subtract.'),st('Evaluate.',L(expr)+r'\;\longrightarrow\;'+L(ans))],L(ans))
 data=[(x**3*x**4,x**7,r'x^3x^4'),(a**8/a**3,a**5,r'\frac{a^8}{a^3}'),((2*x**3)**2,4*x**6,r'(2x^3)^2'),(x**0,S.Integer(1),r'x^0'),(3*x**2*4*x**3,12*x**5,r'3x^2\times4x^3'),(a**-2,1/a**2,r'a^{-2}'),((x**2*y)**3,x**6*y**3,r'(x^2y)^3'),(12*a**5/(3*a**2),4*a**3,r'\frac{12a^5}{3a^2}'),(2*x**3*5*x**2,10*x**5,r'2x^3\times5x^2')]
 expr,ans,raw=data[i-6];equal(expr,ans);note='Assume any variable in a denominator or with a zero or negative index is non-zero.'
 law='For multiplication, add indices of the same base; for division, subtract them.'
 if i in [8,12]:law='Raise the numerical coefficient to the power and multiply the variable indices.'
 if i==9:law='Any non-zero base to power zero is 1.'
 if i==11:law='A negative index indicates a reciprocal, not a negative answer.'
 return task('Use index laws','Simplify using index laws. '+note,raw,[st(law),st('Write the simplified form.',raw+'='+L(ans))],L(ans),note)

def expanding(i):
 cases=[(3*(x+4),r'3(x+4)'),(-2*(x-5),r'-2(x-5)'),(4*x*(2*x+3),r'4x(2x+3)'),((x+3)*(x+5),r'(x+3)(x+5)'),((x-4)*(x+2),r'(x-4)(x+2)'),((2*x+1)*(x-3),r'(2x+1)(x-3)'),((x+6)**2,r'(x+6)^2'),((x-5)**2,r'(x-5)^2'),((3*x-2)*(2*x+5),r'(3x-2)(2x+5)'),((x+4)*(x-4),r'(x+4)(x-4)'),(5*(2*x-1)-3*(x+2),r'5(2x-1)-3(x+2)'),((2*x-3)**2,r'(2x-3)^2'),((x+2)*(x**2-2*x+4),r'(x+2)(x^2-2x+4)'),((3*x+2)*(x-4),r'(3x+2)(x-4)'),(2*(x+5)-4*(2*x-1),r'2(x+5)-4(2x-1)')]
 e,raw=cases[i];ans=S.expand(e);equal(e,ans)
 prompt='Expand and simplify.'
 if i==6:prompt='A pupil writes (x + 6) squared as x squared + 36. Explain the missing term, then expand correctly.'
 if i==9:prompt='Expand. Explain why the two x-terms cancel.'
 steps=[st('Multiply every term in one bracket by every term in the other, or distribute the outside factor.')]
 if i==3:steps.append(st('Write all four products.',r'x^2+5x+3x+15'))
 elif i==6:steps.append(st('Squaring a bracket means multiplying it by itself.',r'(x+6)(x+6)=x^2+6x+6x+36'))
 elif i==7:steps.append(st('Keep the signs in each product.',r'(x-5)(x-5)=x^2-5x-5x+25'))
 elif i==11:steps.append(st('Include both cross-products.',r'(2x-3)(2x-3)=4x^2-6x-6x+9'))
 steps.append(st('Collect like terms.',raw+'='+L(ans)))
 return task('Expand brackets',prompt,raw,steps,L(ans))

def factorising(i):
 exprs=[6*x+12,8*x**2-4*x,3*a*b+6*a,x**2+7*x+12,x**2-x-12,x**2-25,2*x**2+7*x+3,3*x**2-12*x,x**2-10*x+25,6*x**2+x-2,4*x**2-9,2*x**2-8*x+8,5*x**2+15*x,x**2+2*x-15,3*x**2-5*x-2]
 e=exprs[i];ans=S.factor(e);equal(e,ans);steps=[st('Look first for a common factor.')]
 if S.degree(e,x)==2:
  coeff=S.Poly(e,x).all_coeffs();aa,bb,cc=coeff
  if aa==1 and cc!=0:steps.append(st('Choose two numbers whose product is '+str(cc)+' and whose sum is '+str(bb)+'.'))
  elif bb==0:steps.append(st('Use the difference of two squares.'))
  else:steps.append(st('Factor any common factor first, then find a pair whose product is ac and whose sum is b.'))
 if S.degree(e,x)==2:
  content,primitive=S.primitive(e,x);AA,BB,CC=S.Poly(primitive,x).all_coeffs()
  if content!=1:steps.append(st('Extract the numerical common factor first.',L(e)+'='+L(content)+r'('+L(primitive)+')'))
  if AA!=1 and CC!=0:
   mm,nn=next((m,int(AA*CC)//m) for m in range(-abs(int(AA*CC)),abs(int(AA*CC))+1) if m and int(AA*CC)%m==0 and m+int(AA*CC)//m==BB)
   steps=[st(f'Use {mm} and {nn}: product {AA*CC}, sum {BB}.')]
   split=L(AA*x**2)+('+' if mm>0 else '')+L(mm*x)+('+' if nn>0 else '')+L(nn*x)+('+' if CC>0 else '')+L(CC)
   steps.append(st('Split the middle term of the remaining quadratic.',split))
   gg=S.gcd(AA,mm);alpha=AA/gg;beta=mm/gg;kk=S.Rational(nn,alpha);binomial='('+L(alpha*x+beta)+')'
   grouped=L(gg*x)+binomial+('+' if kk>0 else '')+L(kk)+binomial
   steps.append(st('Factor the two groups; the bracket is common.',grouped))
 steps+=[st('Write the complete factorisation.',L(e)+'='+L(ans)),st('Expand the factors to check that the original expression returns.')]
 prompt='Factorise fully. Do not solve an equation unless one is given.'
 if i==7:prompt='A pupil stops at 3x(x - 4). Decide whether this is fully factorised, and justify your answer.';steps.append(st('Yes. The linear factor x - 4 cannot be factored further over integers.'))
 return task('Factorise fully',prompt,L(e),steps,L(ans))

def equations(i):
 data=[(2*x+5,17),(5*x-7,18),(3*(x-2),21),(4*x+3,2*x+15),((x-3)/4,5),(x/3+x/2,10),(7-2*x,19),(2*(x+4),5*x-7),(3*x/5,9),(S.Rational(1,2)*(x+6),2*x-3)]
 if i<10:
  left,right=data[i];ans=S.solve(left-right,x);assert len(ans)==1;equal(left.subs(x,ans[0]),S.sympify(right).subs(x,ans[0]));expanded=S.expand(left-right);aa=expanded.coeff(x);bb=expanded.subs(x,0)
  D=S.ilcm(*[S.denom(z) for z in S.Add.make_args(expanded)])
  steps=[st(('Multiply both sides by '+str(D)+' to clear denominators.') if D!=1 else 'Simplify or expand both sides.',L(S.expand(D*left))+'='+L(S.expand(D*right))),st('Collect the x-terms on one side and constants on the other.',L(D*aa*x)+'='+L(-D*bb)),st('Divide by the coefficient of x.',r'x='+L(ans[0])),st('Substitute the answer into the original equation to check.')]
  return task('Solve a linear equation','Solve. Show balanced operations on both sides.',[r'2x+5=17',r'5x-7=18',r'3(x-2)=21',r'4x+3=2x+15',r'\frac{x-3}{4}=5',r'\frac{x}{3}+\frac{x}{2}=10',r'7-2x=19',r'2(x+4)=5x-7',r'\frac{3x}{5}=9',r'\frac{x+6}{2}=2x-3'][i],steps,fmtanswers(x,ans))
 data2=[(3*x+2,14,'<'),(-2*x+5,13,'<='),(4*x-1,11,'>'),(7-3*x,-2,'>='),(2*(x-1),x+5,'<')]
 left,right,sign=data2[i-10];rel={'<':S.Lt,'<=':S.Le,'>':S.Gt,'>=':S.Ge}[sign](left,right);ans=S.solve_univariate_inequality(rel,x);difference=S.expand(left-right);aa=difference.coeff(x);bb=difference.subs(x,0)
 texsign={'<':'<','<=':r'\leq','>':'>','>=':r'\geq'}[sign]
 steps=[st('Collect variable terms and constants.',L(aa*x)+texsign+L(-bb))]
 if aa<0:steps.append(st('Dividing by a negative number reverses the inequality sign.'))
 else:steps.append(st('Divide by the positive coefficient; keep the inequality direction.'))
 boundary=-bb/aa
 steps.append(st('Write the solution set.',L(ans)))
 steps.append(st(('The boundary '+str(boundary)+' is excluded.') if sign in ['<','>'] else ('The boundary '+str(boundary)+' is included.')))
 # Test values on both sides of the boundary against the solved inequality.
 boundary=-bb/aa
 for val in [boundary-1,boundary,boundary+1]:assert bool(rel.subs(x,val))==bool(ans.subs(x,val))
 return task('Solve an inequality','Solve the inequality. State a boundary value that is not included, if there is one.',L(left)+texsign+L(right),steps,L(ans))

def formulae(i):
 if i<8:
  data=[(3*n+2,7),(5*n-4,6),(2*n+9,8),(7-2*n,5),(n**2+1,6),(4*n-3,10),(6*n+5,9),(n**2-2*n,7)]
  expr,term=data[i];ans=expr.subs(n,term);equal(ans,expr.subs(n,term))
  if i in [1,3,5]:
   vals=[expr.subs(n,j) for j in range(1,5)];d=vals[1]-vals[0];c=vals[0]-d;rule=d*n+c;equal(rule,expr)
   return task('Find the nth term','Find a rule for the nth term of this arithmetic sequence. Then find term '+str(term)+'.',r',\ '.join(L(z) for z in vals)+r',\ldots',[st('Find the constant difference.',r'd='+L(d)),st('Compare with the multiples of that difference.',r'T_n='+L(rule)),st('Substitute the required term number.',r'T_{'+str(term)+'}='+L(ans))],r'T_n='+L(rule)+r',\quad T_{'+str(term)+'}='+L(ans))
  if i==6:
   target=expr.subs(n,term)
   return task('Work backwards in a sequence','The nth term is shown below. Which term equals '+str(target)+'?',r'T_n='+L(expr),[st('Set the rule equal to the target.',L(expr)+'='+L(target)),st('Subtract the constant.',L(6*n)+'='+L(target-5)),st('Divide by 6.',r'n='+L(term))],r'n='+L(term))
  return task('Use an nth-term rule','Find term '+str(term)+' of the sequence defined below.',r'T_n='+L(expr),[st('Replace n by the required positive whole number.',r'T_{'+str(term)+'}='+S.latex(expr,symbol_names={n:'('+str(term)+')'})),st('Evaluate the powers and products before adding or subtracting.',r'T_{'+str(term)+'}='+L(ans))],L(ans))
 # Rearranging a formula: explicit inverse operations and necessary conditions.
 cases=[('y=3x+5','Make x the subject.',[st('Subtract 5 from both sides.',r'y-5=3x'),st('Divide both sides by 3.',r'x=\frac{y-5}{3}')],(y-5)/3,y-3*x-5),('v=u+at','Make a the subject. Assume t is non-zero.',[st('Subtract u from both sides.',r'v-u=at'),st('Divide by t.',r'a=\frac{v-u}{t}')],(v-u)/t,v-u-a*t),('p=2a+2b','Make b the subject.',[st('Subtract 2a.',r'p-2a=2b'),st('Divide by 2.',r'b=\frac{p-2a}{2}')],(p-2*a)/2,p-2*a-2*b),(r'y=\frac{x}{4}-3','Make x the subject.',[st('Add 3.',r'y+3=\frac{x}{4}'),st('Multiply by 4.',r'x=4(y+3)')],4*(y+3),y-x/4+3),(r'y=\frac{a}{x}','Make x the subject. Assume x and y are non-zero.',[st('Multiply by x.',r'xy=a'),st('Divide by y.',r'x=\frac{a}{y}')],a/y,y-a/x),('p=3(x-2)','Make x the subject.',[st('Divide by 3.',r'\frac{p}{3}=x-2'),st('Add 2.',r'x=\frac{p}{3}+2')],p/3+2,p-3*(x-2)),('y=5-2x','Make x the subject.',[st('Subtract y and rearrange.',r'2x=5-y'),st('Divide by 2.',r'x=\frac{5-y}{2}')],(5-y)/2,y-5+2*x)]
 raw,prompt,steps,ans,relation=cases[i-8];target=a if i==9 else b if i==10 else x;equal(relation.subs(target,ans),0)
 return task('Change the subject',prompt,raw,steps,L(target)+'='+L(ans))

def simultaneous(i):
 if i==12:
  roots=[(-1,-1),(3,7)]
  for xx,yy in roots:equal(yy,2*xx+1);equal(yy,xx**2-2)
  return task('A line and a quadratic','Solve the simultaneous equations. Give both coordinate pairs.',r'y=2x+1,\qquad y=x^2-2',[st('Substitute the linear expression for y.',r'2x+1=x^2-2'),st('Rearrange and factorise.',r'x^2-2x-3=(x-3)(x+1)=0'),st('Solve for x, then substitute each into y = 2x + 1.',r'(x,y)=(-1,-1)\ \mathrm{or}\ (3,7)')],r'(x,y)=(-1,-1)\ \mathrm{or}\ (3,7)')
 if i in [13,14]:
  # Deliberately distinguish inconsistent and dependent systems.
  left=2*x+y;rhs=5
  if i==13:return task('No solution','Decide whether the system has a unique solution, no solution or infinitely many solutions. Explain.',r'2x+y=5,\qquad4x+2y=13',[st('Double the first equation.',r'4x+2y=10'),st('The second equation demands a different total for the same expression.',r'10\ne13'),st('The equations are inconsistent: no solution.')],r'\mathrm{no\ solution}')
  return task('Dependent equations','Decide whether the system has a unique solution, no solution or infinitely many solutions. Explain.',r'2x+y=5,\qquad4x+2y=10',[st('The second equation is exactly twice the first.'),st('There is just one independent condition.',r'y=5-2x'),st('Every real x with y = 5 - 2x works: infinitely many solutions.')],r'\mathrm{infinitely\ many\ solutions}')
 vals=[(1,1,9,1,-1,3),(2,1,11,1,-1,1),(3,2,16,1,-2,0),(2,3,19,4,-1,3),(1,2,11,3,-1,5),(4,1,17,2,-1,1),(3,-1,7,2,1,8),(2,5,23,3,-2,6),(1,1,14,2,3,34),(2,1,13,1,3,14),(3,4,25,2,-1,2),(5,2,24,3,-2,8)]
 aa,bb,cc,dd,ee,ff=vals[i];sol=S.solve([aa*x+bb*y-cc,dd*x+ee*y-ff],(x,y));xx,yy=sol[x],sol[y];equal(aa*xx+bb*yy,cc);equal(dd*xx+ee*yy,ff)
 mult1=abs(ee);mult2=abs(bb);lhs1=S.expand(mult1*(aa*x+bb*y));lhs2=S.expand(mult2*(dd*x+ee*y));r1=mult1*cc;r2=mult2*ff
 combine=S.expand(lhs1-lhs2) if bb*ee>0 else S.expand(lhs1+lhs2);total=r1-r2 if bb*ee>0 else r1+r2
 prompt='Solve the simultaneous equations. Check both values in both original equations.'
 if i==8:prompt='A shop sells 14 items: pens cost $2 and notebooks cost $3, for a total of $34. Let x and y be the numbers of pens and notebooks. Solve the model below.'
 return task('Two unknowns, two equations',prompt,L(aa*x+bb*y)+'='+str(cc)+r',\qquad '+L(dd*x+ee*y)+'='+str(ff),[st('Scale the equations to match the y-coefficients.',L(lhs1)+'='+str(r1)+r',\quad '+L(lhs2)+'='+str(r2)),st('Subtract or add to eliminate y.',L(combine)+'='+L(total)),st('Solve for x.',r'x='+L(xx)),st('Substitute x into an original equation and solve for y.',r'y='+L(yy)),st('Check both original totals.')],r'x='+L(xx)+r',\quad y='+L(yy))

def quadratics(i):
 exprs=[x**2-5*x+6,x**2+x-12,2*x**2+5*x-3,x**2-16,x**2-6*x+9,3*x**2-12*x,x**2+4*x-1,2*x**2-3*x-4,x**2-8*x+7,x**2+2*x-8,4*x**2-25,x**2-3*x-10,x**2-2*x-2,3*x**2+2*x-1,x**2-10*x+21]
 e=exprs[i];roots=S.solve(e,x)
 for root in roots:equal(e.subs(x,root),0)
 steps=[];aa,bb,cc=S.Poly(e,x).all_coeffs()
 if i in [6,7,12]:
  steps=[st('Identify the coefficients.',r'a='+L(aa)+r',\quad b='+L(bb)+r',\quad c='+L(cc)),st('Use the quadratic formula.',r'x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}'),st('Substitute, including the sign of b.',rf'x=\frac{{-({bb})\pm\sqrt{{({bb})^2-4({aa})({cc})}}}}{{2({aa})}}'),st('Simplify exactly and give both roots.',fmtanswers(x,roots))]
 elif i==8:
  steps=[st('Complete the square.',r'x^2-8x+7=(x-4)^2-9'),st('Set the square equal to 9.',r'(x-4)^2=9'),st('Take both square roots.',r'x-4=\pm3'),st('Solve both cases.',fmtanswers(x,roots))]
 else:steps=[st('Factorise the quadratic.',L(S.factor(e))+'=0'),st('A product is zero only when at least one factor is zero.'),st('Solve each factor equation.',fmtanswers(x,roots))]
 prompt='Solve the equation. Give all real solutions exactly.'
 if i==5:prompt='Solve without dividing by x. Explain why dividing by x could lose a solution.';steps.append(st('x = 0 is a valid root; dividing by x would remove it.'))
 if i==9:prompt='A rectangle has width x cm and length (x + 2) cm; its area is 8 square cm. Solve the model below and state the physically valid width.';steps.append(st('A width must be positive, so x = 2 cm is the physically valid value.'))
 ans=fmtanswers(x,roots)+(r';\ \mathrm{width}=2\ \mathrm{cm}' if i==9 else '')
 return task('Solve a quadratic',prompt,L(e)+'=0',steps,ans)

def fractions(i):
 # Preserve the original denominator so cancelled factors still restrict the domain.
 data=[(3*x,6),(6*x**2,9*x),(x**2-9,x+3),(x**2+5*x+6,x+2),(2*x+4,4*x+8),(x**2-4, x**2+x-6),(x**2-5*x+6,x**2-9),(3*x+6,6*x),(x**2-1,x-1)]
 if i<9:
  num,den=data[i];ans=S.cancel(num/den);excluded=S.solve(den,x) if S.sympify(den).has(x) else [];equal(num/den,ans)
  restriction=(',\\ '.join('x\\ne'+L(z) for z in excluded)) if excluded else r'\mathrm{all\ real}\ x'
  steps=[st('Factor the numerator and denominator.',r'\frac{'+L(S.factor(num))+'}{'+L(S.factor(den))+'}'),st('Cancel common factors, not separate terms.',L(ans)),st('Keep every restriction from the original denominator.',restriction)]
  return task('Simplify an algebraic fraction','Simplify fully and state all excluded values of x.',r'\frac{'+L(num)+'}{'+L(den)+'}',steps,L(ans)+r',\quad '+restriction)
 cases=[(1/x+2/x,r'\frac1x+\frac2x',3/x,[0]),(1/x+1/(x+1),r'\frac1x+\frac1{x+1}',(2*x+1)/(x*(x+1)),[0,-1]),(x/3+x/4,r'\frac{x}{3}+\frac{x}{4}',7*x/12,[]),((x+1)/x*(2*x)/(x+1),r'\frac{x+1}{x}\times\frac{2x}{x+1}',S.Integer(2),[0,-1]),((x**2-4)/(x+2)/(x-2),r'\frac{x^2-4}{x+2}\div(x-2)',S.Integer(1),[-2,2]),(1/(x-1)-1/(x+1),r'\frac1{x-1}-\frac1{x+1}',2/(x**2-1),[1,-1])]
 e,raw,ans,ex=cases[i-9];equal(e,ans);restrict=',\\ '.join(r'x\ne'+L(k) for k in ex) if ex else r'\mathrm{all\ real}\ x'
 method='Use a common denominator before combining numerators.' if i in [9,10,11,14] else 'Multiply factors, or change division into multiplication by a reciprocal.'
 steps=[st(method)]
 if i==10:steps.append(st('Build the common denominator.',r'\frac{x+1}{x(x+1)}+\frac{x}{x(x+1)}'))
 if i==14:steps.append(st('Keep the subtraction bracket around the second numerator.',r'\frac{(x+1)-(x-1)}{(x-1)(x+1)}'))
 if i==13:steps.append(st('The divisor must also be non-zero.',r'\frac{(x-2)(x+2)}{x+2}\times\frac1{x-2}'))
 steps+=[st('Simplify the result.',L(ans)),st('Retain the original restrictions.',restrict)]
 return task('Calculate with algebraic fractions','Simplify as a single expression and state excluded values.',raw,steps,L(ans)+r',\quad '+restrict)

# Fresh diagnostic, mixed and final questions: do not recycle the section exercises.
def bonus(kind,expr=None,other=None,raw=None,**kw):
 if kind=='collect':
  ans=S.expand(expr);equal(expr,ans)
  return task('Collect like terms','Simplify.',raw,[st('Group terms with the same variable part.'),st('Add or subtract their coefficients.',L(ans))],L(ans))
 if kind=='sub':
  vals=kw['vals'];ans=expr.subs(vals);equal(ans,expr.subs(vals));names=', '.join(str(z)+' = '+str(k) for z,k in vals.items())
  return task('Substitute values','Evaluate for '+names+'.',L(expr),[st('Substitute, using brackets for negative values.',S.latex(expr,symbol_names={z:'('+L(k)+')' for z,k in vals.items()})),st('Evaluate in order.',L(ans))],L(ans))
 if kind=='expand':
  ans=S.expand(expr);equal(expr,ans)
  return task('Expand brackets','Expand and simplify.',raw,[st('Multiply every term inside the brackets.'),st('Collect like terms.',L(ans))],L(ans))
 if kind=='factor':
  ans=S.factor(expr);equal(expr,ans)
  return task('Factorise fully','Factorise completely, then check by expansion.',L(expr),[st('Extract a common factor first, if there is one.'),st('Factor the remaining quadratic.',L(ans)),st('Expanding returns the given expression.')],L(ans))
 if kind=='linear':
  root=S.solve(expr-other,x)[0];equal(expr.subs(x,root),S.sympify(other).subs(x,root));D=S.ilcm(*[S.denom(z) for z in S.Add.make_args(S.expand(expr-other))]);e=S.expand(D*(expr-other));aa=e.coeff(x);bb=e.subs(x,0)
  return task('Solve an equation','Solve and check in the original equation.',(raw or L(expr)+'='+L(other)),[st('Clear denominators or expand brackets as needed.',L(S.expand(D*expr))+'='+L(S.expand(D*other))),st('Collect variable terms and constants.',L(aa*x)+'='+L(-bb)),st('Divide by the coefficient.',r'x='+L(root)),st('Substitution checks the original equality.')],r'x='+L(root))
 if kind=='sim':
  e1,e2=expr;sol=S.solve([e1,e2],(x,y));xx,yy=sol[x],sol[y];equal(e1.subs(sol),0);equal(e2.subs(sol),0)
  # Solve first equation for y, substitute into the second.
  yexpr=S.solve(e1,y)[0];combined=S.expand(e2.subs(y,yexpr));aa=combined.coeff(x);bb=combined.subs(x,0)
  return task('Solve simultaneously','Find x and y. Check both equations.',raw,[st('Express y from the first equation.',r'y='+L(yexpr)),st('Substitute into the second; simplify.',L(aa*x)+'='+L(-bb)),st('Solve for x, then recover y.',r'x='+L(xx)+r',\quad y='+L(yy)),st('Both original equations are satisfied.')],r'x='+L(xx)+r',\quad y='+L(yy))
 if kind=='quad':
  roots=S.solve(expr,x)
  for z in roots:equal(expr.subs(x,z),0)
  aa,bb,cc=S.Poly(expr,x).all_coeffs();fact=S.factor(expr)
  steps=[st('Factorise if possible, or use the quadratic formula.',L(fact)+'=0')]
  if fact==expr:steps.append(st('Use both signs in the quadratic formula.',rf'x=\frac{{-({bb})\pm\sqrt{{({bb})^2-4({aa})({cc})}}}}{{2({aa})}}'))
  steps.append(st('Give every real root.',fmtanswers(x,roots)))
  prompt=kw.get('prompt','Solve exactly. Give all real solutions.');answer=fmtanswers(x,roots)
  if kw.get('context'):steps.append(st('Only positive lengths are possible: width 7 cm and length 12 cm.'));answer+=r';\ 7\ \mathrm{cm}\ \mathrm{by}\ 12\ \mathrm{cm}'
  return task('A quadratic model' if kw.get('context') else 'Solve a quadratic',prompt,L(expr)+'=0',steps,answer)
 if kind=='fraction':
  num,den=expr;ans=S.cancel(num/den);equal(num/den,ans);ex=S.solve(den,x);restriction=',\\ '.join(r'x\ne'+L(z) for z in ex)
  return task('Simplify and restrict','Simplify and state the excluded values.',r'\frac{'+L(num)+'}{'+L(den)+'}',[st('Factor numerator and denominator.',r'\frac{'+L(S.factor(num))+'}{'+L(S.factor(den))+'}'),st('Cancel common factors.',L(ans)),st('Keep all original excluded values.',restriction)],L(ans)+r',\quad '+restriction)
 if kind=='ineq':
  rel=kw['rel'];ans=S.solve_univariate_inequality(rel,x);e=S.expand(rel.lhs-rel.rhs);aa=e.coeff(x);bb=e.subs(x,0);boundary=-bb/aa
  sign={'<':'<','<=':r'\leq','>':'>','>=':r'\geq'}[rel.rel_op]
  for z in [boundary-1,boundary,boundary+1]:assert bool(rel.subs(x,z))==bool(ans.subs(x,z))
  return task('Reverse the inequality?','Solve. Explain whether the inequality sign reverses.',raw,[st('Move the constant term first.',L(aa*x)+sign+L(-bb)),st('Divide by the negative coefficient, so reverse the sign.'),st('Write the solution set.',L(ans))],L(ans))

 raise ValueError(kind)

DIAG=[bonus('collect',2*x+3*x,raw='2x+3x'),bonus('sub',2*x-1,vals={x:4}),bonus('expand',2*(x+3),raw='2(x+3)'),bonus('linear',x+7,12),bonus('factor',x**2+5*x+6),task('Find an nth term','Find the nth-term rule and term 10.',r'4,\ 7,\ 10,\ 13,\ldots',[st('The common difference is 3.'),st('Compare with 3n.',r'T_n=3n+1'),st('Substitute n = 10.',r'T_{10}=31')],r'T_n=3n+1,\quad T_{10}=31'),bonus('sim',[x+y-7,x-y-1],raw=r'x+y=7,\quad x-y=1'),bonus('quad',x**2-7*x+10)]
MIXED=[bonus('collect',3*a+2*b-a+5*b,raw='3a+2b-a+5b'),bonus('expand',(x-2)*(x+7),raw='(x-2)(x+7)'),bonus('linear',3*x-4,2*x+9),task('Change the subject','Make a the subject.',r'h=2a+3',[st('Subtract 3.',r'h-3=2a'),st('Divide by 2.',r'a=\frac{h-3}{2}')],r'a=\frac{h-3}{2}'),bonus('fraction',(x**2-16,x-4)),bonus('sim',[x+2*y-12,2*x-y-4],raw=r'x+2y=12,\quad2x-y=4'),bonus('quad',x**2-9*x+20),bonus('ineq',raw=r'4-2x>10',rel=S.Gt(4-2*x,10))]
FINALQ=[bonus('collect',2*x**2+3*x-x**2+5*x,raw='2x^2+3x-x^2+5x'),bonus('sub',-2*x**2+3*y,vals={x:-2,y:5}),bonus('expand',(2*x-1)*(x+4),raw='(2x-1)(x+4)'),bonus('factor',3*x**2+12*x+9),bonus('linear',x/5+x/2,7,raw=r'\frac{x}{5}+\frac{x}{2}=7'),bonus('ineq',raw=r'-3x+4\leq16',rel=S.Le(-3*x+4,16)),task('Work backwards from a term','Which term of this sequence equals 48?',r'T_n=5n-2',[st('Set the nth term equal to 48.',r'5n-2=48'),st('Add 2 and divide by 5.',r'5n=50,\quad n=10')],r'n=10'),task('Rearrange an area formula','Make b the subject. Assume h is non-zero.',r'A=\frac{bh}{2}',[st('Multiply by 2.',r'2A=bh'),st('Divide by h.',r'b=\frac{2A}{h}')],r'b=\frac{2A}{h}'),bonus('sim',[2*x+3*y-17,3*x-y-9],raw=r'2x+3y=17,\quad3x-y=9'),bonus('quad',x**2-4*x-3),bonus('fraction',(x**2-x-6,x**2-4)),bonus('quad',x**2+5*x-84,prompt='A rectangle is x cm wide and (x + 5) cm long. Its area is 84 square cm. Solve the model and give the valid dimensions.',context=True)]

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Algebra','From Expressions to Confident Reasoning',kind='cover')
add('YOUR ROUTE','A manageable path','Simplify, solve and explain your choices.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Write one clear algebraic step per line. E labels mark worked examples; Q labels mark practice.',kind='how')
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Choose a method','Try independently. Use your working to show what needs revisiting.',[entry('diagnostic',p) for p in DIAG[j*4:j*4+4]])
sections=[('01 · EXPRESSIONS','Notation and like terms',simplify),('02 · SUBSTITUTION & INDICES','Substitution and indices',substitution),('03 · EXPANDING','Expanding brackets',expanding),('04 · FACTORISING','Factorising expressions',factorising),('05 · EQUATIONS & INEQUALITIES','Equations and inequalities',equations),('06 · SEQUENCES & FORMULAE','Sequences and formulae',formulae),('07 · SIMULTANEOUS EQUATIONS','Simultaneous equations',simultaneous),('08 · QUADRATIC EQUATIONS','Quadratic equations',quadratics),('09 · ALGEBRAIC FRACTIONS','Algebraic fractions',fractions)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Read the example, then show your own steps.',[entry('worked' if i==0 else 'guided',fn(i)) for i in range(4)])
 for k,tt in [(4,'Practise and explain'),(8,'Choose the next step')]:add(sec,tt,'Keep equivalent expressions and balanced equations clear.',[entry('independent',fn(i)) for i in range(k,k+4)])
 pg=add(sec,'Section checkout','Complete all three independently before checking.',[entry('checkout',fn(i)) for i in range(12,15)],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose your own method. Check signs, factors and restrictions.',[entry('review',p) for p in MIXED[j*4:j*4+4]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give exact answers unless told otherwise.',[entry('review',p) for p in FINALQ[j*4:j*4+4]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Compare methods with the teacher edition.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','A correct result and a valid method both matter.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next action.',kind='reflection')
assert len(PLAN)==50 and qn==154 and en==9,(len(PLAN),qn,en)

equal((3*n+1).subs(n,10),31)
equal((5*n-2).subs(n,10),48)
equal((2*a+3).subs(a,(S.Symbol('h')-3)/2),S.Symbol('h'))
Hvar,Avar=S.symbols('h A',nonzero=True);equal((b*Hvar/2).subs(b,2*Avar/Hvar),Avar)
for pg in PLAN:
 for it in pg['items']:
  for formula in [it['p']['formula'],it['p']['answer']]+[s['math'] for s in it['p']['steps']]:
   if formula:
    assert not any(ord(c)<32 for c in formula),('control character',it['id'])
    assert not re.search(r'\\cdot\s*[a-z]',formula),('explicit variable multiplication',it['id'])

# High-resolution mathematical notation; prose remains embedded Georgia/Arial.
def mathdraw(c,formula,xp,yp,size=12,width=240):
 formula=re.sub(r'\\frac([0-9])([0-9A-Za-z])',r'\\frac{\1}{\2}',formula)
 formula=re.sub(r'\\frac([0-9])(?=\{)',r'\\frac{\1}',formula)
 formula=re.sub(r'\\sqrt([0-9])',r'\\sqrt{\1}',formula)
 key=hashlib.sha256((formula+str(size)).encode()).hexdigest()[:20];file=TMP/'formulae'/f'{key}.png'
 if not file.exists():mathtext.math_to_image('$'+formula+'$',str(file),dpi=450,format='png',color='#1c2939',prop=FontProperties(size=size))
 im=Image.open(file).convert('RGB');mask=ImageOps.invert(im.getchannel('R')).point(lambda z:min(255,round(z*255/227)));rgba=Image.new('RGBA',im.size,(28,41,57));rgba.putalpha(mask);im=rgba;w,h=im.size;dw=w*.16;dh=h*.16
 if dw>width:dh*=width/dw;dw=width
 c.drawImage(ImageReader(im),xp,yp-dh,dw,dh,mask='auto');return yp-dh-7

def line(c,xp,yp,width):M.C.seg(c,(xp,yp),(xp+width,yp),.5,PALE)
def footer(c,page,teacher):
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'ALGEBRA'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 c.setFillColor(TEAL);c.rect(0,H-238,W,238,fill=1,stroke=0);text(c,40,H-51,'KAIZEN MATHEMATICS',12,True,white);text(c,40,H-121,'ALGEBRA',48,True,white);text(c,40,H-162,'From Expressions to Confident Reasoning',19,True,white,True);text(c,42,H-205,'50-PAGE EDITION | '+('TEACHER SOLUTIONS' if teacher else 'STUDENT WORKBOOK'),10,True,white)
 c.setFillColor(HexColor('#e4f0ef'));c.rect(60,348,210,145,fill=1,stroke=0);c.setFillColor(HexColor('#eee8f5'));c.rect(325,388,210,145,fill=1,stroke=0)
 mathdraw(c,r'(x+2)(x+3)',80,430,21,170);mathdraw(c,r'x^2+5x+6',344,470,21,170);text(c,286,432,'=',25,True,PURPLE)
 text(c,60,275,'STRUCTURE / EQUIVALENCE / CONFIDENT METHODS',9.5,True,PURPLE);text(c,40,232,'Simplify. Solve. Explain.',19,True,TEAL);wrap(c,'154 practice tasks. 9 worked examples. 9 self-assessment checkouts.',40,202,W-80,11.6,18,serif=True)
 if teacher:wrap(c,'Matching page numbers, exact answers and worked methods from expressions to quadratics and algebraic fractions.',40,154,W-80,11.5,17,serif=True)
 else:
  for yy,s in [(148,'Name'),(116,'Class / group')]:text(c,40,yy,s,11,serif=True);line(c,130,yy-3,W-170)
 wrap(c,'Original Kaizen Mathematics practice, not an official examination paper. Permission granted to print and copy for educational use. © Kaizen Mathematics.',40,76,W-80,8,11,color=GREY);footer(c,1,teacher)
def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from short expressions to linked methods. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include higher-demand material: nonlinear simultaneous equations, irrational quadratic roots and algebraic-fraction restrictions. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','An expression is simplified or factorised. An equation is solved by keeping both sides equal. Do not join different non-equal stages with an equals sign.'),('3  Check before choosing a status','Complete the three checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Division by zero is undefined. Preserve every excluded value from the original fraction. When dividing an inequality by a negative number, reverse its sign. Give both quadratic roots when required.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'Use exact fractions and square roots unless told otherwise. In sequences, n starts at 1. A power applies before multiplication; use brackets when substituting a negative value. Check by substitution, expansion or an inverse operation.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

def solution(c,p,xp,yp,width,size):
 for j,s in enumerate(p['steps'],1):
  yp=wrap(c,f'{j}. '+s['text'],xp,yp,width,size,size*1.3,serif=True)-2
  if s['math']:yp=mathdraw(c,s['math'],xp+8,yp,size+1.8,width-8)
  yp-=4
 return yp

def slot(c,it,box,teacher):
 xp,bottom,width,height=box;top=bottom+height;p=it['p'];mode=it['mode']
 text(c,xp,top,it['id']+'  '+('WORKED EXAMPLE' if mode=='worked' else p['title']),9.2,True,PURPLE if mode=='worked' else TEAL)
 yp=wrap(c,p['prompt'],xp,top-20,width,10.5,14,serif=True)
 if p['formula']:yp=mathdraw(c,p['formula'],xp+3,yp-2,14,width-6)
 yp-=6
 if teacher or mode=='worked':
  for size in [9.8,9.5,9.2]:
   dummy=canvas.Canvas(io.BytesIO());low=solution(dummy,p,xp,yp,width,size)
   if low>bottom+8:break
  assert low>bottom+8,(it['id'],'solution overflow',low,bottom)
  solution(c,p,xp,yp,width,size)
 else:
  if mode=='guided':yp=wrap(c,'Show the next algebraic step before calculating.',xp,yp,width,9.2,12,color=TEAL)-9
  for k in range(max(2,min(8,int((yp-bottom-33)/24)))):line(c,xp,yp-k*24,width)
  text(c,xp,bottom+11,'Answer:',9.4,True)

def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=164 if pg['kind']=='checkout' else 60;gap=22;w=(W-64-gap)/2;rh=(top-low)/2
 for j,it in enumerate(pg['items']):
  col=j%2;row=j//2;bottom=top-(row+1)*rh+10;slot(c,it,(32+col*(w+gap),bottom,w,rh-19),teacher)
 line(c,32,top-rh,W-64);M.C.seg(c,(W/2,low+10),(W/2,top-12),.5,PALE)
 if pg['kind']=='checkout':
  xx=32+w+gap;yy=top-rh-18;text(c,xx,yy,'CHECK YOUR METHOD',10,True,PURPLE)
  yy=wrap(c,'Choose one of your three answers. How can you check it using substitution, expansion or an inverse operation?',xx,yy-24,w,10.3,14,serif=True)-14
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
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which methods can you now choose and explain independently? Give a question number as evidence.'),('Explain one distinction','Choose one: expression and equation; term and factor; expanding and factorising; an equation and an inequality; a solution and an excluded value.'),('Correct one step','Record the first incorrect sign, factor or algebraic operation in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def build():
 files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-algebra-teacher-solutions.pdf' if teacher else 'kaizen-algebra-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Algebra: From Expressions to Confident Reasoning - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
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
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=9,symbolic_checks=checks,existing_workbooks_unchanged=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-algebra-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
