"""50-page sequences, indices and standard form workbook with exact symbolic checks and matching teacher pages.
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
OUT=ROOT/'output/pdf/sequences-indices-standard-form-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/sequences-indices-standard-form-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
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
def amt(x,unit=''):return L(x)+(r'\ \mathrm{'+unit+'}' if unit else '')

# Exact symbolic values and normalised powers of ten; letters are positive unless stated otherwise.
n=S.Symbol('n',integer=True,positive=True);x,a,b=S.symbols('x a b',positive=True)
def series(xs):return r',\ '.join(L(z) for z in xs)
def problem(title,prompt,formula,steps,answer,visual=None,audit=None):return task(title,prompt,formula,steps,answer,visual)|dict(audit=audit)
def sfparts(value):
 value=R(value);assert value!=0;coeff=abs(value);exponent=0
 while coeff>=10:coeff/=10;exponent+=1
 while coeff<1:coeff*=10;exponent-=1
 return (-coeff if value<0 else coeff),exponent
def sf(value):
 coeff,exponent=sfparts(value);return dec(coeff)+r'\times10^{'+str(exponent)+'}'
def sfaudit(value):
 coeff,exponent=sfparts(value);return dict(kind='standard',value=str(value),coefficient=str(coeff),exponent=exponent)
def terms(expr,count=5):return [int(expr.subs(n,j)) for j in range(1,count+1)]
def seqaudit(expr,first):return dict(kind='sequence',expression=str(expr),first=list(map(str,first)))
def nth_latex(expr):return r'u_n='+L(S.expand(expr))

def patterns(i):
 j=i%15;k=i//15
 if j in [0,1,2]:
  start,d=[(3,4),(18,-3),(R('0.5'),R('0.75'))][j];start+=k;first=[start+t*d for t in range(4)];nexts=[start+t*d for t in [4,5]];expr=start+(n-1)*d
  return problem('Continue a constant difference','The sequence has a constant difference. Write the next two terms and state the term-to-term rule.',series(first),[st('Subtract one term from the next.',rf'd={L(first[1])}-{L(first[0])}={L(d)}'),st('Apply the same change twice.',series(nexts))],series(nexts)+r';\ d='+L(d),audit=seqaudit(expr,first))
 if j in [3,4,5]:
  start,r=[(2,3),(64,R(1,2)),(3,-2)][j-3];start+=k;first=[start*r**t for t in range(4)];out=[start*r**t for t in [4,5]]
  return problem('Continue a constant ratio','The sequence has a constant ratio. State the multiplier and write the next two terms.',series(first),[st('Divide a term by the previous term.',rf'r=\frac{{{L(first[1])}}}{{{L(first[0])}}}={L(r)}'),st('Multiply each new term by this ratio.',series(out))],series(out)+r';\ r='+L(r),audit=dict(kind='geometric',first=list(map(str,first)),ratio=str(r)))
 if j==6:
  first=[2+k,3+k];first+=[first[0]+first[1]];first+=[first[1]+first[2]];out=[first[-1]+first[-2]];out.append(first[-1]+out[0]);eq(out[1]-out[0],first[-1])
  return problem('Use the two preceding terms','Each term after the first two is their sum. Find the next two terms. Do not use a constant-difference rule.',series(first),[st('Add the final two given terms.',rf'{first[-2]}+{first[-1]}={out[0]}'),st('Use the newest two terms for the next sum.',rf'{first[-1]}+{out[0]}={out[1]}')],series(out),audit=dict(kind='recurrence',first=first,next=out,rule='sum'))
 if j==7:
  first=[q*q+k for q in range(1,5)];out=[25+k,36+k]
  return problem('Square-number structure',f'Term n is n squared plus {k}. Find the next two terms and the tenth term.',series(first),[st('Use the next two position numbers.',rf'u_5=5^2+{k}={25+k},\quad u_6=6^2+{k}={36+k}'),st('Substitute the required position.',rf'u_{{10}}=10^2+{k}={100+k}')],series(out)+r';\ u_{10}='+L(100+k),audit=seqaudit(n*n+k,first))
 if j==8:
  expr=n*(n+1)/2;first=terms(expr,4)
  return problem('Triangular numbers','The triangular numbers count 1 + 2 + ... + n. Find terms 5 and 6, and give the increase from term 6 to term 7.',series(first),[st('The next row adds the next position number.',r'u_5=10+5=15,\quad u_6=15+6=21'),st('Moving from term 6 to term 7 adds 7.')],r'15,21;\ \mathrm{increase}\ 7',audit=seqaudit(expr,first))
 if j==9:
  start=4+k;expr=start+5*(n-1);first=[start,'?',start+10,start+15]
  return problem('A missing internal term','This sequence is arithmetic. Find the missing second term and the common difference.',series([start])+r',\ ?,\ '+series([start+10,start+15]),[st('The final adjacent terms differ by 5.',r'd=5'),st('Add 5 to the first term.',rf'u_2={start}+5={start+5}')],L(start+5)+r';\ d=5',audit=seqaudit(expr,terms(expr,4)))
 if j==10:
  A=3+k;expr=2*n+A
  return problem('Difference is not a term number','A pupil says the common difference is the third term because it is found using two consecutive terms. Explain the difference between position, term and common difference.',series(terms(expr,4)),[st('Positions are 1, 2, 3, 4; terms are the displayed values.'),st('The common difference is the change between adjacent terms.',r'd=2'),st('The third term is found at position 3.',rf'u_3={6+A}')],rf'd=2;\ u_3={6+A}',audit=seqaudit(expr,terms(expr,4)))
 if j==11:
  vals=[3+k,6+2*k,12+4*k,24+8*k]
  return problem('Arithmetic or geometric?','Classify the sequence as arithmetic, geometric or neither. Justify the classification using differences and ratios.',series(vals),[st('The differences are not constant.',series([vals[z+1]-vals[z] for z in range(3)])),st('Every ratio of consecutive terms is 2.'),st('It is geometric, not arithmetic.')],r'\mathrm{geometric};\ r=2',audit=dict(kind='geometric',first=list(map(str,vals)),ratio='2'))
 if j==12:
  vals=[1,2,4,7,11];out=[16,22]
  return problem('Increasing differences','Continue this pattern by increasing the amount added by 1 each time. Find the next two terms and state the two additions used.',series(vals),[st('The existing additions are 1, 2, 3, 4.'),st('Next add 5, then add 6.',r'11+5=16,\quad16+6=22')],r'16,22;\ +5,+6',audit=seqaudit(1+n*(n-1)/2,vals))
 if j==13:
  first=[10+k]
  for _ in range(3):first.append(2*first[-1]-3)
  out=2*first[-1]-3
  return problem('A two-operation recursive rule',f'The first term is {10+k}. To find each new term, multiply the previous term by 2, then subtract 3. Find terms 2 to 5.',None,[st('Apply both operations in the given order.',rf'u_2=2({first[0]})-3={first[1]},\quad u_3=2({first[1]})-3={first[2]}'),st('Continue with the newest term.',rf'u_4={first[3]},\quad u_5=2({first[3]})-3={out}')],series(first[1:]+[out]),audit=dict(kind='recurrence',first=first,next=[out],rule='double_minus3'))
 return problem('A finite list does not force one rule','Two rules below agree at n = 1, 2, 3, 4. Find each fifth term. Explain why a few terms alone cannot prove a unique rule.',r'u_n=n,\quad v_n=n+(n-1)(n-2)(n-3)(n-4)',[st('For the first four positions, one of the product factors is zero.'),st('At n = 5 the product is 4 times 3 times 2 times 1.',r'u_5=5,\quad v_5=5+24=29'),st('Different rules can share a finite initial list.')],r'5,29',audit=dict(kind='finite_rules',first=[1,2,3,4],fifth=[5,29]))

def arithmetic(i):
 j=i%15;k=i//15;d=3+k;c=2-k;expr=d*n+c;first=terms(expr,5)
 if j in [0,1,2]:
  dd,cc=[(4,1),(-3,20),(R(1,2),3)][j];cc+=k;expr=dd*n+cc;given=[expr.subs(n,t) for t in range(1,5)];target=10 if j!=1 else 8
  return problem('Find an arithmetic nth term','Find an nth-term rule, then calculate the term at the position shown.',series(given)+rf';\ n={target}',[st('The constant difference is the coefficient of n.',rf'd={L(dd)}'),st('Compare the first term with d times 1.',rf'c={L(given[0])}-({L(dd)})={L(cc)}'),st('Use the rule at the required position.',nth_latex(expr)+rf',\quad u_{{{target}}}={L(expr.subs(n,target))}')],nth_latex(expr)+r';\ '+L(expr.subs(n,target)),audit=seqaudit(expr,list(map(str,given))))
 if j in [3,4,5]:
  pos=[7,25,50][j-3];value=expr.subs(n,pos)
  return problem('Use a position, not a previous term',f'Find term {pos} using the nth-term rule.',nth_latex(expr),[st('Substitute the position number for n.',rf'u_{{{pos}}}={d}({pos})+{c}'),st('Multiply, then add.',rf'u_{{{pos}}}={value}')],L(value),audit=seqaudit(expr,first))
 if j in [6,7]:
  pos=12;target=int(expr.subs(n,pos))+(1 if j==7 else 0);sol=R(target-c,d);member=sol.q==1 and sol>0
  return problem('Is it a term?','Decide whether the target is a term of this sequence. If it is, give its position.',nth_latex(expr)+rf';\ \mathrm{{target}}={target}',[st('Set the nth term equal to the target.',rf'{d}n+{c}={target}'),st('Solve for the position.',rf'n=\frac{{{target}-{c}}}{{{d}}}={L(sol)}'),st('A sequence position must be a positive integer.'+( ' This position is valid.' if member else ' This is not a valid position.'))],(rf'\mathrm{{yes}},\ n={L(sol)}') if member else r'\mathrm{no}',audit=dict(kind='member',expression=str(expr),target=target,position=str(sol),member=bool(member)))
 if j==8:
  expr=18+k-3*n;
  return problem('When do terms stop being positive?','Find the first term that is zero or negative. Give its position and value.',nth_latex(expr),[st('Find when the rule is no longer positive.',rf'{18+k}-3n\leq0\quad\Rightarrow\quad n\geq{L(R(18+k,3))}'),st('Use the smallest integer at or above this value.',rf'n={S.ceiling(R(18+k,3))},\quad u_n={L(expr.subs(n,S.ceiling(R(18+k,3))))}')],rf'n={S.ceiling(R(18+k,3))};\ '+L(expr.subs(n,S.ceiling(R(18+k,3)))),audit=seqaudit(expr,terms(expr,4)))
 if j==9:
  return problem('Correct an off-by-one rule','The sequence begins 7, 11, 15, 19. A pupil writes u_n = 7 + 4n. Explain and correct the rule.',r'7,11,15,19',[st('The first term is at n = 1; only n - 1 jumps have occurred.'),st('Add four for each jump after the first term.',r'u_n=7+4(n-1)=4n+3'),st('Check the first term.',r'u_1=4(1)+3=7')],r'u_n=4n+3',audit=seqaudit(4*n+3,[7,11,15,19]))
 if j==10:
  t3=14+k;t8=34+k;dd=4;cc=t3-12;expr=4*n+cc
  return problem('Two non-adjacent terms',f'An arithmetic sequence has third term {t3} and eighth term {t8}. Find its common difference and nth-term rule.',None,[st('There are five steps between positions 3 and 8.',rf'd=\frac{{{t8}-{t3}}}{{8-3}}=4'),st('Use the third term to recover the constant.',rf'{t3}=4(3)+c\quad\Rightarrow\quad c={cc}'),st('State the rule.',nth_latex(expr))],r'd=4;\ '+nth_latex(expr),audit=seqaudit(expr,terms(expr,5)))
 if j==11:
  expr=5*n-2+k;other=2*n+10+k;intersection=4;value=expr.subs(n,intersection);eq(value,other.subs(n,intersection))
  return problem('Two sequences share a term at one position','At what common position do the two rules give the same value? Find that value.',nth_latex(expr)+r',\quad v_n='+L(other),[st('Equate values at the same position.',rf'5n{L(k-2) if k<2 else "+"+L(k-2)}=2n+{10+k}'),st('Solve the linear equation.',r'3n=12\quad\Rightarrow\quad n=4'),st('Substitute back.',rf'u_4=v_4={value}')],rf'n=4;\ {value}',audit=dict(kind='intersection',expressions=[str(expr),str(other)],position=4,value=str(value)))
 if j==12:
  A=4*n+1+k;B=4*n+9+k
  return problem('Equal differences, different sequences','The two arithmetic sequences have the same common difference. Find v_n - u_n, and explain whether their values can coincide at the same position.',nth_latex(A)+r',\quad v_n='+L(B),[st('Subtract the expressions.',rf'v_n-u_n=(4n+{9+k})-(4n+{1+k})=8'),st('The difference is always 8, never zero.')],r'8;\ \mathrm{never\ at\ the\ same\ position}',audit=dict(kind='difference',expressions=[str(A),str(B)],difference='8'))
 if j==13:
  expr=3*n-1+k;target=40+k;sol=(target+1-k)//3+1
  return problem('The first term above a boundary','Find the first term greater than the target and give its position.',nth_latex(expr)+rf';\ \mathrm{{target}}={target}',[st('Use a strict inequality.',rf'3n{str(k-1) if k<1 else "+"+str(k-1)}>{target}\quad\Rightarrow\quad n>\frac{{41}}{{3}}'),st('The smallest valid integer position is 14.',rf'u_{{14}}={41+k}')],rf'n=14;\ {41+k}',audit=seqaudit(expr,terms(expr,4)))
 expr=R(3,2)*n-R(1,2)+k
 return problem('Half-integer differences','Find an nth-term rule for the sequence, then find term 20.',series([expr.subs(n,z) for z in range(1,5)]),[st('The common difference is three halves.',r'd=\frac32'),st('Compare the first term with three halves.',rf'c={L(k-R(1,2))}'),st('Use the nth-term rule.',nth_latex(expr)+rf',\quad u_{{20}}={L(expr.subs(n,20))}')],nth_latex(expr)+r';\ '+L(expr.subs(n,20)),audit=seqaudit(expr,list(map(str,[expr.subs(n,z) for z in range(1,5)]))))

def geometric_quadratic(i):
 j=i%15;k=i//15
 if j in [0,1,2]:
  aa,r=[(3,2),(81,R(1,3)),(2,-3)][j];aa+=k;target=6 if j!=2 else 5;expr=aa*r**(n-1);first=[aa*r**z for z in range(4)]
  return problem('A geometric nth term','State the constant ratio, write an nth-term rule, and find the term at the given position.',series(first)+rf';\ n={target}',[st('Divide a term by its predecessor.',r'r='+L(r)),st('There are n - 1 multiplications after term 1.',rf'u_n={aa}({L(r)})^{{n-1}}'),st('Substitute the required position.',rf'u_{{{target}}}={aa}({L(r)})^{{{target-1}}}={L(expr.subs(n,target))}')],rf'u_n={aa}({L(r)})^{{n-1}};\ '+L(expr.subs(n,target)),audit=dict(kind='geometric',first=list(map(str,first)),ratio=str(r)))
 if j==3:
  return problem('Recover a geometric first term','A geometric sequence has ratio 3 and fourth term 162. Find its first term and fifth term.',None,[st('Three multiplications connect the first and fourth terms.',r'a\times3^3=162'),st('Undo them by division.',r'a=162\div27=6'),st('Multiply the fourth term once more.',r'u_5=162\times3=486')],r'6;\ 486',audit=dict(kind='identity',left='6*3**3',right='162'))
 if j==4:
  return problem('Find a geometric position','The nth term is given. At which position does the term equal 384?',r'u_n=3\times2^{n-1}',[st('Remove the first-term factor.',r'2^{n-1}=384\div3=128'),st('Recognise a power of 2.',r'128=2^7'),st('Equate exponents.',r'n-1=7\quad\Rightarrow\quad n=8')],r'n=8',audit=dict(kind='identity',left='3*2**7',right='384'))
 if j in [5,6,7,8]:
  A,B,C=[(1,2,1),(2,1,3),(1,-3,4),(3,0,-2)][j-5];C+=k;expr=A*n*n+B*n+C;first=terms(expr,5);rem=[first[z-1]-A*z*z for z in range(1,6)]
  return problem('Find a quadratic nth term','The sequence is quadratic. Find its nth-term rule using second differences.',series(first),[st('The constant second difference is twice the quadratic coefficient.',rf'\Delta^2u={2*A}\quad\Rightarrow\quad a={A}'),st('Subtract a times n squared. The remaining terms are linear.',series(rem)),st('The remaining linear rule has the difference as its n-coefficient.',r'v_n='+L(B*n+C)),st('Combine the quadratic and linear parts.',nth_latex(expr))],nth_latex(expr),audit=seqaudit(expr,first))
 if j==9:
  expr=2*n*n+3*n+1+k;pos=10;value=expr.subs(n,pos)
  return problem('Evaluate a quadratic term',f'Find term {pos}. Show the square before multiplying.',nth_latex(expr),[st('Substitute the position.',rf'u_{{10}}=2(10)^2+3(10)+{1+k}'),st('Square first, then combine.',rf'u_{{10}}=200+30+{1+k}={value}')],L(value),audit=seqaudit(expr,terms(expr,4)))
 if j==10:return problem('Geometric is not quadratic','A pupil says 2, 4, 8, 16, 32 is quadratic because the terms grow quickly. Use differences or ratios to correct the classification.',r'2,4,8,16,32',[st('The second differences are not constant.',r'\Delta u:2,4,8,16;\quad\Delta^2u:2,4,8'),st('The ratio of consecutive terms is always 2.'),st('It is geometric, with rule shown.',r'u_n=2^n')],r'\mathrm{geometric};\ u_n=2^n',audit=dict(kind='geometric',first=['2','4','8','16','32'],ratio='2'))
 if j==11:
  expr=n*(n+1);first=terms(expr,4)
  return problem('A rectangular dot pattern','Pattern n has n rows and n + 1 dots in each row. Find the dot count in pattern 4 and write an nth-term rule.',None,[st('Multiply rows by dots per row.',r'u_n=n(n+1)'),st('Expand if useful.',r'u_n=n^2+n'),st('Use four rows of five dots.',r'u_4=4\times5=20')],r'20;\ u_n=n(n+1)',dict(kind='dots'),audit=seqaudit(expr,first))
 if j==12:
  expr=n*n+2*n;target=48
  return problem('Membership in a quadratic sequence','Is 48 a term? Give its position if it is.',nth_latex(expr),[st('Set the rule equal to 48.',r'n^2+2n-48=0'),st('Factorise.',r'(n+8)(n-6)=0'),st('Reject the negative position and retain the positive integer.',r'n=6')],r'\mathrm{yes};\ n=6',audit=dict(kind='identity',left='6**2+2*6',right='48'))
 if j==13:return problem('Reject a non-integer position','Is 50 a square-number term u_n = n squared? Explain using the neighbouring squares.',r'u_n=n^2',[st('Compare neighbouring squares.',r'7^2=49,\quad8^2=64'),st('50 lies strictly between them, so no positive integer position gives 50.')],r'\mathrm{no}',audit=dict(kind='identity',left='7**2',right='49'))
 return problem('A wrong geometric exponent','For 5, 15, 45, 135, a pupil writes u_n = 5 times 3 to the power n. Explain the error and correct the rule.',r'5,15,45,135',[st('At n = 1 the proposed formula gives 15, not 5.'),st('Only n - 1 multiplications by 3 are required.',r'u_n=5\times3^{n-1}'),st('Check the first term.',r'u_1=5\times3^0=5')],r'u_n=5\times3^{n-1}',audit=dict(kind='geometric',first=['5','15','45','135'],ratio='3'))

def positive_indices(i):
 j=i%15;k=i//15
 if j in [0,1,2]:
  base=[x,a,S.Integer(3)][j];p=3+k;q=4;out=base**(p+q);eq(base**p*base**q,out)
  return problem('Multiply equal bases','Simplify as one power. State the index law you use.',L(base)+rf'^{{{p}}}\times '+L(base)+rf'^{{{q}}}',[st('Keep the base and add the exponents.',L(base)+rf'^{{{p}+{q}}}'),st('Combine the exponents.',L(base)+rf'^{{{p+q}}}')],L(base)+rf'^{{{p+q}}}',audit=dict(kind='identity',left=str(base**p*base**q),right=str(out)))
 if j in [3,4]:
  p=9+k;q=4;base=x if j==3 else S.Integer(5);out=base**(p-q);eq(base**p/base**q,out)
  return problem('Divide equal non-zero bases','Simplify using the division law.',frac(L(base)+rf'^{{{p}}}',L(base)+rf'^{{{q}}}'),[st('Subtract the denominator exponent from the numerator exponent.',L(base)+rf'^{{{p}-{q}}}'),st('Simplify.',L(out))],L(out),audit=dict(kind='identity',left=str(base**p/base**q),right=str(out)))
 if j in [5,6]:
  p=3+k;q=4;base=x if j==5 else a*b;out=base**(p*q);eq((base**p)**q,out)
  return problem('A power raised to a power','Simplify. Be careful to multiply the exponents rather than add them.',r'\left('+L(base)+rf'^{{{p}}}\right)^{{{q}}}' if j==5 else r'\left((ab)^{'+str(p)+r'}\right)^{'+str(q)+'}',[st('Each of the repeated groups contributes the same power.',rf'{p}\times{q}={p*q}'),st('Use the power-of-a-power law.',L(out))],L(out),audit=dict(kind='identity',left=str((base**p)**q),right=str(out)))
 if j==7:
  out=8*x**6;eq((2*x**2)**3,out)
  return problem('Apply a power to every factor','Expand the power, then simplify.',r'(2x^2)^3',[st('Cube the coefficient and multiply the variable exponent.',r'2^3(x^2)^3'),st('Evaluate and combine.',r'8x^6')],r'8x^6',audit=dict(kind='identity',left='(2*x**2)**3',right='8*x**6'))
 if j==8:
  out=12*a**5*b**4;eq(3*a*a*b**3*4*a**3*b,out)
  return problem('Collect coefficients and powers','Simplify completely.',r'3a^2b^3\times4a^3b',[st('Multiply coefficients; group matching bases.',r'(3\times4)a^{2+3}b^{3+1}'),st('Simplify the exponents.',r'12a^5b^4')],r'12a^5b^4',audit=dict(kind='identity',left='3*a**2*b**3*4*a**3*b',right='12*a**5*b**4'))
 if j==9:
  out=3*x**5;eq(18*x**8/(6*x**3),out)
  return problem('Divide coefficients and powers','Simplify the fraction.',r'\frac{18x^8}{6x^3}',[st('Divide the coefficients and subtract exponents.',r'\frac{18}{6}x^{8-3}'),st('Simplify.',r'3x^5')],r'3x^5',audit=dict(kind='identity',left='18*x**8/(6*x**3)',right='3*x**5'))
 if j==10:return problem('Addition is not multiplication','Simplify both expressions and explain why they give different results.',r'x^3+x^3,\qquad x^3\times x^3',[st('Addition collects two like terms.',r'x^3+x^3=2x^3'),st('Multiplication combines equal bases by adding exponents.',r'x^3\times x^3=x^6')],r'2x^3;\ x^6',audit=dict(kind='identity',left='x**3+x**3',right='2*x**3'))
 if j==11:return problem('Correct a power-of-a-power error','A pupil simplifies (x cubed) to the power 4 as x to the power 7. Explain and correct the mistake.',r'(x^3)^4',[st('The outer power means four copies of x cubed.',r'x^3x^3x^3x^3'),st('Add four exponents, or multiply 3 by 4.',r'x^{3\times4}=x^{12}')],r'x^{12}',audit=dict(kind='identity',left='(x**3)**4',right='x**12'))
 if j==12:return problem('Different bases need care','Can the index multiplication law be used to turn this into 10 to the power 6? Simplify correctly and justify.',r'2^3\times5^3',[st('The bases differ, but the exponents are the same.'),st('Group corresponding factors.',r'2^3\times5^3=(2\times5)^3=10^3'),st('There is no reason to add exponents with different bases.')],r'10^3=1000',audit=dict(kind='identity',left='2**3*5**3',right='1000'))
 if j==13:return problem('A missing exponent','Find the missing integer exponent.',r'7^p\times7^3=7^{11}',[st('Add exponents for the equal base.',r'p+3=11'),st('Solve.',r'p=8')],r'p=8',audit=dict(kind='identity',left='7**8*7**3',right='7**11'))
 return problem('Combine several laws','Simplify completely.',r'\frac{(2a^3)^2a^4}{4a^5}',[st('Evaluate the bracket power.',r'(2a^3)^2=4a^6'),st('Combine the numerator, then divide.',r'\frac{4a^{6+4}}{4a^5}=a^{10-5}'),st('Simplify.',r'a^5')],r'a^5',audit=dict(kind='identity',left='(2*a**3)**2*a**4/(4*a**5)',right='a**5'))

def zero_negative(i):
 j=i%15;k=i//15
 if j in [0,1,2]:
  base=[7,12,3][j]+k;expr=base**0
  if j==0:return problem('A zero exponent','Evaluate and explain using division of equal powers. The base is non-zero.',rf'{base}^0',[st('Divide a power by itself.',rf'\frac{{{base}^4}}{{{base}^4}}=1'),st('The division law gives exponent zero.',rf'{base}^{{4-4}}={base}^0=1')],r'1',audit=dict(kind='identity',left=f'{base}**0',right='1'))
  if j==1:return problem('A zero power in a sum','Evaluate the whole expression.',rf'{base}^0+4^0+2^3',[st('Each non-zero base to power zero equals 1.',r'1+1+8'),st('Add the values.',r'10')],r'10',audit=dict(kind='identity',left=f'{base}**0+4**0+2**3',right='10'))
  return problem('A zero exponent on a bracket','Evaluate. The power acts on the complete non-zero bracket.',rf'({base}+5)^0',[st('The bracket is a non-zero number.'),st('Its zeroth power is 1.')],r'1',audit=dict(kind='identity',left=f'({base}+5)**0',right='1'))
 if j in [3,4,5]:
  base,p=[(2,4),(5,3),(10,5)][j-3];p+=k;value=R(1,base**p)
  return problem('Negative means reciprocal','Evaluate exactly as a fraction. A negative exponent does not make the result negative.',rf'{base}^{{-{p}}}',[st('Use the reciprocal of the positive power.',rf'{base}^{{-{p}}}=\frac1{{{base}^{{{p}}}}}'),st('Evaluate the denominator.',L(value))],L(value),audit=dict(kind='identity',left=f'Rational({base})**(-{p})',right=str(value)))
 if j==6:return problem('A fractional base with a negative exponent','Evaluate exactly.',r'\left(\frac23\right)^{-2}',[st('Invert the entire base and use a positive power.',r'\left(\frac32\right)^2'),st('Square numerator and denominator.',r'\frac94')],r'\frac94',audit=dict(kind='identity',left='(Rational(2,3))**(-2)',right='9/4'))
 if j==7:return problem('Write with positive exponents','Simplify and write the answer with positive indices.',r'\frac{x^3}{x^8}',[st('Subtract exponents.',r'x^{3-8}=x^{-5}'),st('Rewrite the negative power as a reciprocal.',r'\frac1{x^5}')],r'\frac1{x^5}',audit=dict(kind='identity',left='x**3/x**8',right='1/x**5'))
 if j==8:return problem('Combine negative and positive powers','Simplify, writing positive exponents only.',r'x^{-3}x^7',[st('Add the signed exponents.',r'x^{-3+7}'),st('Simplify.',r'x^4')],r'x^4',audit=dict(kind='identity',left='x**(-3)*x**7',right='x**4'))
 if j==9:return problem('Dividing by a negative power','Simplify.',r'\frac{a^2}{a^{-4}}',[st('Subtract the denominator exponent, including its sign.',r'a^{2-(-4)}'),st('Simplify.',r'a^6')],r'a^6',audit=dict(kind='identity',left='a**2/a**(-4)',right='a**6'))
 if j==10:return problem('A product inside a negative power','Write with positive exponents and simplify.',r'(3x^2)^{-2}',[st('Invert the complete product.',r'\frac1{(3x^2)^2}'),st('Apply the power to coefficient and variable.',r'\frac1{9x^4}')],r'\frac1{9x^4}',audit=dict(kind='identity',left='(3*x**2)**(-2)',right='1/(9*x**4)'))
 if j==11:return problem('Brackets change a negative base','Evaluate both expressions. Explain the role of the brackets.',r'(-3)^2,\qquad-3^2',[st('With brackets, both factors are -3.',r'(-3)^2=(-3)(-3)=9'),st('Without brackets, square 3 before applying the leading minus.',r'-3^2=-(3^2)=-9')],r'9,-9',audit=dict(kind='identity',left='(-3)**2',right='9'))
 if j==12:return problem('An odd power of a negative base','Evaluate and compare with a negative exponent on a positive base.',r'(-2)^3,\qquad2^{-3}',[st('Three negative factors give a negative product.',r'(-2)^3=-8'),st('The negative exponent gives a positive reciprocal.',r'2^{-3}=\frac18')],r'-8,\ \frac18',audit=dict(kind='identity',left='(-2)**3',right='-8'))
 if j==13:return problem('Correct a reciprocal error','A pupil writes 4 to the power -2 as -16. Correct the value and explain the mistake.',r'4^{-2}',[st('The minus is in the exponent, not in front of the power.'),st('Use the reciprocal of the square.',r'4^{-2}=\frac1{4^2}=\frac1{16}')],r'\frac1{16}',audit=dict(kind='identity',left='Rational(4)**(-2)',right='1/16'))
 return problem('Check a forbidden zero base','Can 0 to the power -1 be evaluated as a real number? Justify your answer using the reciprocal rule.',r'0^{-1}',[st('A negative exponent would require dividing by the base.',r'\frac10\ \mathrm{is\ undefined}'),st('Division by zero is undefined; the negative-power rule needs a non-zero base.')],r'\mathrm{undefined}',audit=dict(kind='undefined_zero'))

def fractional_indices(i):
 j=i%15;k=i//15
 bases=[16,27,81,32,64,125];exps=[R(1,2),R(1,3),R(3,4),R(2,5),R(2,3),R(2,3)]
 if j<6:
  base=bases[j];p=exps[j].p;q=exps[j].q;root=S.integer_nthroot(base,q)[0];value=root**p;eq(S.Integer(base)**R(p,q),value)
  return problem('Roots and fractional powers','Evaluate exactly. Use the denominator of the exponent to choose the root.',rf'{base}^{{{frac(p,q)}}}',[st('Take the indicated root first.',(rf'\sqrt{{{base}}}={root}' if q==2 else rf'\sqrt[{q}]{{{base}}}={root}')),st('Raise the root to the numerator power.' if p!=1 else 'The numerator is 1, so no further power is needed.',rf'{root}^{{{p}}}={value}' if p!=1 else L(value))],L(value),audit=dict(kind='identity',left=f'Integer({base})**Rational({p},{q})',right=str(value)))
 if j in [6,7]:
  base,p,q=[(16,-3,4),(27,-2,3)][j-6];root=S.integer_nthroot(base,q)[0];value=R(1,root**abs(p));eq(S.Integer(base)**R(p,q),value)
  return problem('Negative fractional powers','Evaluate exactly as a fraction.',rf'{base}^{{{frac(p,q)}}}',[st('Use the root from the denominator of the exponent.',(rf'\sqrt{{{base}}}={root}' if q==2 else rf'\sqrt[{q}]{{{base}}}={root}')),st('The negative sign calls for a reciprocal.',rf'\frac1{{{root}^{{{abs(p)}}}}}={L(value)}')],L(value),audit=dict(kind='identity',left=f'Integer({base})**Rational({p},{q})',right=str(value)))
 if j==8:return problem('A fractional base and a fractional index','Evaluate exactly.',r'\left(\frac{81}{16}\right)^{\frac34}',[st('Take the fourth root of numerator and denominator.',r'\left(\frac{81}{16}\right)^{\frac14}=\frac32'),st('Cube the result.',r'\left(\frac32\right)^3=\frac{27}{8}')],r'\frac{27}{8}',audit=dict(kind='identity',left='Rational(81,16)**Rational(3,4)',right='27/8'))
 if j==9:return problem('A root is not division by the index','A pupil evaluates 25 to the power one half as 12.5 by dividing 25 by 2. Explain and correct the method.',r'25^{\frac12}',[st('The exponent one half means square root, not half the base.'),st('Choose the non-negative square root.',r'25^{\frac12}=\sqrt{25}=5')],r'5',audit=dict(kind='identity',left='Integer(25)**Rational(1,2)',right='5'))
 if j==10:return problem('Combine fractional indices','Simplify to one power.',r'x^{\frac23}x^{\frac56}',[st('Use a common denominator when adding indices.',r'\frac23+\frac56=\frac46+\frac56=\frac96=\frac32'),st('Keep the base.',r'x^{\frac32}')],r'x^{\frac32}',audit=dict(kind='identity',left='x**Rational(2,3)*x**Rational(5,6)',right='x**Rational(3,2)'))
 if j==11:return problem('Divide fractional powers','Simplify with positive exponents.',r'\frac{a^{\frac54}}{a^{\frac12}}',[st('Subtract the indices.',r'\frac54-\frac12=\frac34'),st('Write the resulting power.',r'a^{\frac34}')],r'a^{\frac34}',audit=dict(kind='identity',left='a**Rational(5,4)/a**Rational(1,2)',right='a**Rational(3,4)'))
 if j==12:return problem('Solve for a positive base','Find the positive value of x.',r'x^{\frac32}=27',[st('Write the power as square root, then cube.',r'(\sqrt{x})^3=27'),st('Take the cube root, then square.',r'\sqrt{x}=3\quad\Rightarrow\quad x=9')],r'x=9',audit=dict(kind='identity',left='Integer(9)**Rational(3,2)',right='27'))
 if j==13:return problem('A square-root power on a positive variable','Simplify. The variable x is positive.',r'(x^{\frac12})^6',[st('Multiply the exponents.',r'x^{\frac12\times6}'),st('Simplify.',r'x^3')],r'x^3',audit=dict(kind='identity',left='(x**Rational(1,2))**6',right='x**3'))
 return problem('Translate a radical into index notation','Write using one fractional exponent, then evaluate.',r'\sqrt[3]{64^2}',[st('The cube root contributes exponent one third.',r'(64^2)^{\frac13}=64^{\frac23}'),st('Take the cube root before squaring.',r'(\sqrt[3]{64})^2=4^2=16')],r'64^{\frac23}=16',audit=dict(kind='identity',left='Integer(64)**Rational(2,3)',right='16'))

def standard_numbers(i):
 j=i%15;k=i//15
 cases=['720000','48000000','6050000000','0.00056','0.000000048','0.0072']
 if j<6:
  value=R(cases[j])*10**k;coef,e=sfparts(value)
  return problem('Write in standard form','Write the number in standard form.',dec(value),[st('Place the decimal point so the positive coefficient is at least 1 and less than 10.',rf'a={dec(coef)}'),st('Count the place-value changes; the power compensates.',rf'n={e}'),st('State the standard form.',sf(value))],sf(value),audit=sfaudit(value))
 if j in [6,7,8]:
  coef,e=[(R('3.84'),6),(R('6.07'),-5),(R('8.25'),0)][j-6];value=coef*S.Integer(10)**e
  return problem('Return to an ordinary number','Write as an ordinary decimal number.',sf(value),[st('Use the sign of the exponent to determine the place value.'),st('Move the decimal point; include placeholder zeros.',dec(value))],dec(value),audit=sfaudit(value))
 if j in [9,10]:
  coef,e=[(R('47.2'),5),(R('0.063'),-4)][j-9];value=coef*S.Integer(10)**e;norm,ne=sfparts(value)
  return problem('Normalise the coefficient','The expression has the right value but is not in standard form. Rewrite it correctly.',dec(coef)+rf'\times10^{{{e}}}',[st('The coefficient magnitude must be at least 1 and less than 10.'),st('Change the coefficient and compensate with the power of ten.',sf(value))],sf(value),audit=sfaudit(value))
 if j==11:
  values=[R('3.2')*10**5,R('4.1')*10**4,R('2.9')*10**5];ordered=sorted(values)
  return problem('Order large standard-form values','Put the three numbers in ascending order. Show how you compare the powers of ten first.',r',\quad'.join(sf(z) for z in values),[st('The value with power 4 is smaller than either value with power 5.'),st('For equal powers, compare the coefficients.',r'2.9<3.2'),st('Write the order.',r'<'.join(sf(z) for z in ordered))],r'<'.join(sf(z) for z in ordered),audit=dict(kind='order',values=list(map(str,values)),ordered=list(map(str,ordered))))
 if j==12:
  values=[R(9,10**5),R(12,10**5),R(65,10**6)];ordered=sorted(values)
  return problem('Compare small quantities','Put these positive values in ascending order. Do not compare the coefficients without their powers.',r',\quad'.join(sf(z) for z in values),[st('Rewrite all values with the same power.',r'6.5\times10^{-5},\quad9\times10^{-5},\quad12\times10^{-5}'),st('Now compare the coefficients.',r'<'.join(sf(z) for z in ordered))],r'<'.join(sf(z) for z in ordered),audit=dict(kind='order',values=list(map(str,values)),ordered=list(map(str,ordered))))
 if j==13:
  value=R('-0.00072')
  return problem('A signed standard-form value','Write the negative number in standard form. Keep the coefficient sign and normalise its magnitude.',dec(value),[st('The magnitude of the coefficient is 7.2.'),st('The negative sign belongs to the coefficient, not the exponent.',r'-7.2\times10^{-4}')],sf(value),audit=sfaudit(value))
 value=R('0.00062874');rounded=R('6.29')*S.Integer(10)**-4
 return problem('Round the coefficient','Write the number in standard form to 3 significant figures.',dec(value),[st('First convert without rounding.',r'6.2874\times10^{-4}'),st('Retain three significant digits and use the next digit to round.',r'6.29\times10^{-4}')],sf(rounded),audit=dict(kind='rounded_standard',value=str(value),rounded=str(rounded),digits=3))

def standard_operations(i):
 j=i%15;k=i//15
 if j in [0,1,2,3]:
  a1,e1,a2,e2=[('2.4',5,'3',4),('6',5,'4',7),('3.2',-4,'2.5',-3),('8',8,'5',-6)][j];A=R(a1)*S.Integer(10)**e1;B=R(a2)*S.Integer(10)**e2;value=A*B
  return problem('Multiply standard-form numbers','Calculate and give the answer in standard form.',r'('+sf(A)+r')('+sf(B)+')',[st('Multiply the coefficients and add the powers.',dec(R(a1)*R(a2))+rf'\times10^{{{e1}+({e2})}}'),st('Simplify the power and normalise the coefficient.',sf(value))],sf(value),audit=dict(kind='standard_operation',left=str(A),right=str(B),operation='*',result=str(value)))
 if j in [4,5,6,7]:
  a1,e1,a2,e2=[('8.4',7,'2.1',3),('3',5,'6',8),('7.2',-3,'9',2),('9',-6,'3',-2)][j-4];A=R(a1)*S.Integer(10)**e1;B=R(a2)*S.Integer(10)**e2;value=A/B
  return problem('Divide standard-form numbers','Calculate and give the answer in standard form.',frac(sf(A),sf(B)),[st('Divide coefficients and subtract the entire denominator exponent.',frac(a1,a2)+rf'\times10^{{{e1}-({e2})}}'),st('Simplify and normalise.',sf(value))],sf(value),audit=dict(kind='standard_operation',left=str(A),right=str(B),operation='/',result=str(value)))
 if j in [8,9,10]:
  a1,e1,a2,e2,op=[('2.4',6,'3.5',6,'+'),('7.2',5,'4.8',4,'-'),('3.6',-4,'7.5',-5,'+')][j-8];A=R(a1)*S.Integer(10)**e1;B=R(a2)*S.Integer(10)**e2;value=A+B if op=='+' else A-B;aligned=B/S.Integer(10)**e1
  return problem('Add or subtract matching place values','Calculate in standard form. First express both values using the same power of ten.',sf(A)+op+sf(B),[st('Align the powers before combining coefficients.',rf'({a1}{op}{dec(aligned)})\times10^{{{e1}}}'),st('Calculate and normalise.',sf(value))],sf(value),audit=dict(kind='standard_operation',left=str(A),right=str(B),operation=op,result=str(value)))
 if j==11:
  A=R('3.5')*10**4;value=A*A
  return problem('Square a standard-form number','Evaluate the square and normalise the result.',r'(3.5\times10^4)^2',[st('Square the coefficient and multiply the exponent by 2.',r'3.5^2\times10^{4\times2}=12.25\times10^8'),st('Normalise the coefficient.',r'1.225\times10^9')],sf(value),audit=sfaudit(value))
 if j==12:return problem('Correct an addition error','A pupil adds 2 times 10 cubed and 3 times 10 to the fourth as 5 times 10 to the seventh. Explain and correct the calculation.',r'2\times10^3+3\times10^4',[st('The product index law does not apply to addition.'),st('Use a common power of ten.',r'(0.2+3)\times10^4'),st('Add the coefficients.',r'3.2\times10^4')],r'3.2\times10^4',audit=dict(kind='standard_operation',left='2000',right='30000',operation='+',result='32000'))
 if j==13:
  A=R('2.5')*10**7;B=R('4.5')*10**6;C=R('5')*10**2;value=(A+B)/C
  return problem('A multi-step standard-form expression','Evaluate the numerator before dividing. Give the final answer in standard form.',frac(r'2.5\times10^7+4.5\times10^6',r'5\times10^2'),[st('Add using matching powers.',r'2.5\times10^7+0.45\times10^7=2.95\times10^7'),st('Divide the coefficient and subtract exponents.',r'\frac{2.95}{5}\times10^{7-2}=0.59\times10^5'),st('Normalise.',r'5.9\times10^4')],sf(value),audit=dict(kind='identity',left='(25000000+4500000)/500',right='59000'))
 return problem('How many times as large?','How many times as large is A as B? Give the factor in standard form and as an ordinary number.',r'A=6.4\times10^8,\quad B=8\times10^4',[st('Divide A by B.',r'\frac{6.4}{8}\times10^{8-4}=0.8\times10^4'),st('Normalise and convert.',r'8\times10^3=8000')],r'8\times10^3=8000',audit=dict(kind='identity',left='640000000/80000',right='8000'))

def applications(i):
 j=i%15;k=i//15
 if j==0:
  expr=3*n+1
  return problem('Joined matchstick squares','Pattern n consists of n unit squares joined in one row, sharing sides. Find the matchsticks in pattern 30 and an nth-term rule.',None,[st('The first square uses 4 sticks; each additional square shares one side.',r'u_n=4+3(n-1)'),st('Simplify the rule and substitute.',r'u_n=3n+1,\quad u_{30}=91')],r'u_n=3n+1;\ 91',dict(kind='sticks'),audit=seqaudit(expr,terms(expr,4)))
 if j==1:return problem('Work back from a pattern count','The joined-square pattern uses 3n + 1 matchsticks. Can a pattern use exactly 100 sticks? Find its position if possible.',r'u_n=3n+1',[st('Equate the count to 100.',r'3n+1=100'),st('Subtract 1, then divide by 3.',r'n=99\div3=33'),st('33 is a positive integer position.')],r'\mathrm{yes};\ n=33',dict(kind='sticks'),audit=dict(kind='identity',left='3*33+1',right='100'))
 if j==2:return problem('Rows of seats','A theatre has 12 seats in row 1, with 3 more seats in each successive row. Find the seats in row 20 and the row containing 60 seats.',None,[st('Model the seats in a row, not the cumulative total.',r'u_n=12+3(n-1)=3n+9'),st('Substitute row 20.',r'u_{20}=69'),st('Solve for the row with 60 seats.',r'3n+9=60\quad\Rightarrow\quad n=17')],r'69;\ \mathrm{row}\ 17',audit=seqaudit(3*n+9,[12,15,18,21]))
 if j==3:return problem('Deposits are not the balance','A pupil deposits $5 in month 1, $8 in month 2, $11 in month 3, continuing arithmetically. Find the deposit in month 10. Is this the total balance after ten months?',None,[st('The question asks for one deposit.',r'd_n=5+3(n-1)=3n+2'),st('Substitute month 10.',r'd_{10}=32'),st('The total balance would require adding all deposits; it is not $32.')],r'\$32;\ \mathrm{not\ the\ total\ balance}',audit=seqaudit(3*n+2,[5,8,11,14]))
 if j==4:return problem('Doubling from time zero','A model starts with 200 cells at hour 0 and doubles every hour. Find the model count at hour 5, in ordinary notation and standard form.',None,[st('Five hours means five doublings from the initial count.',r'N=200\times2^5'),st('Evaluate, then convert.',r'N=6400=6.4\times10^3')],r'6400=6.4\times10^3',audit=dict(kind='identity',left='200*2**5',right='6400'))
 if j==5:return problem('Recover a doubling time','A model has 200 cells at hour 0 and doubles every hour. After how many whole hours will it first reach 25 600 cells?',None,[st('Divide by the starting count.',r'2^t=25600\div200=128'),st('Recognise the power of 2.',r'128=2^7\quad\Rightarrow\quad t=7')],r'7\ \mathrm{hours}',audit=dict(kind='identity',left='200*2**7',right='25600'))
 if j==6:return problem('A repeated halving interval','A model quantity starts at 80 g and halves every 6 hours. Find the quantity after 18 hours.',None,[st('Count the number of halving intervals.',r'18\div6=3'),st('Apply the factor one half three times.',r'80\left(\frac12\right)^3=10')],r'10\ \mathrm{g}',audit=dict(kind='identity',left='80*Rational(1,2)**3',right='10'))
 if j==7:
  amount=1000*R('1.05')**3
  return problem('A power in compound growth','An account starts with $1000 and earns 5% interest each year, compounded annually. No money is added or withdrawn. Find the balance after 3 years, to the nearest cent.',None,[st('A 5% increase uses multiplier 1.05.'),st('Apply the multiplier once per year.',r'A=1000(1.05)^3=1157.625'),st('Round money only at the end.',r'A=\$1157.63')],r'\$1157.63',audit=dict(kind='identity',left='1000*Rational(105,100)**3',right=str(amount)))
 if j==8:return problem('Travel time in a model','A model journey uses the distance and speed below. Find the travel time in seconds, in standard form.',r'd=1.5\times10^{11}\ \mathrm{m},\quad v=3\times10^8\ \mathrm{m/s}',[st('Time is distance divided by speed.',r't=\frac{1.5\times10^{11}}{3\times10^8}'),st('Divide coefficients and subtract powers.',r't=0.5\times10^3'),st('Normalise.',r't=5\times10^2\ \mathrm{s}')],r'5\times10^2\ \mathrm{s}',audit=dict(kind='identity',left='150000000000/300000000',right='500'))
 if j==9:return problem('Storage capacity','A device has capacity C bytes and each file uses f bytes. Ignoring overhead, how many complete files fit?',r'C=2.4\times10^9,\quad f=4\times10^6',[st('Divide capacity by file size.',r'\frac{2.4\times10^9}{4\times10^6}'),st('Simplify and convert to a count.',r'0.6\times10^3=600')],r'600\ \mathrm{files}',audit=dict(kind='identity',left='2400000000/4000000',right='600'))
 if j==10:return problem('A microscope image','An object has length l and magnification factor M as given. Find the image length in metres and centimetres.',r'l=2.5\times10^{-6}\ \mathrm{m},\quad M=4\times10^3',[st('Multiply actual length by magnification.',r'(2.5\times10^{-6})(4\times10^3)=10\times10^{-3}'),st('Normalise.',r'1\times10^{-2}\ \mathrm{m}'),st('Use 100 cm per metre.',r'0.01\times100=1\ \mathrm{cm}')],r'1\times10^{-2}\ \mathrm{m};\ 1\ \mathrm{cm}',audit=dict(kind='identity',left='Rational(25,10**7)*4000',right='1/100'))
 if j==11:return problem('Count equal-mass particles','A model has sample mass m grams and mass p grams per particle. Estimate the number of equal-mass particles in standard form.',r'm=7.2\times10^{-3},\quad p=4.8\times10^{-23}',[st('Divide total mass by mass per particle.',r'\frac{7.2\times10^{-3}}{4.8\times10^{-23}}'),st('Subtract the negative denominator exponent.',r'1.5\times10^{-3-(-23)}=1.5\times10^{20}')],r'1.5\times10^{20}',audit=sfaudit(R('7.2')*S.Integer(10)**-3/(R('4.8')*S.Integer(10)**-23)))
 if j==12:return problem('A tiny cube','A cube has the side length below. Find its volume in cubic metres, in standard form.',r's=2\times10^{-3}\ \mathrm{m}',[st('Cube the complete side length.',r'V=(2\times10^{-3})^3'),st('Cube the coefficient and multiply the exponent by 3.',r'V=8\times10^{-9}\ \mathrm{m^3}')],r'8\times10^{-9}\ \mathrm{m^3}',audit=dict(kind='identity',left='(Rational(2,1000))**3',right='8/10**9'))
 if j==13:return problem('Area from two standard-form lengths','A rectangular region has the lengths below. Find its area in square metres, in standard form.',r'a=3\times10^4\ \mathrm{m},\quad b=2\times10^3\ \mathrm{m}',[st('Multiply length by width.',r'A=(3\times10^4)(2\times10^3)'),st('Multiply coefficients and add exponents.',r'A=6\times10^7\ \mathrm{m^2}')],r'6\times10^7\ \mathrm{m^2}',audit=dict(kind='identity',left='30000*2000',right='60000000'))
 return problem('A positive side from a volume','A cube has volume 125 cubic cm. Use a fractional power to find its positive side length, then find its surface area.',None,[st('Take the cube root of the volume.',r's=125^{\frac13}=5\ \mathrm{cm}'),st('There are six square faces.',r'S=6(5)^2=150\ \mathrm{cm^2}')],r'5\ \mathrm{cm};\ 150\ \mathrm{cm^2}',audit=dict(kind='identity',left='Integer(125)**Rational(1,3)',right='5'))

# Fresh starting, retrieval and final checks use separate values and contexts.
DIAG=[
 problem('A constant-difference pattern','The common difference is constant. Give the next two terms.',r'6,11,16,21',[st('Find and repeat the difference.',r'd=5'),st('Continue.',r'26,31')],r'26,31',audit=seqaudit(5*n+1,[6,11,16,21])),
 problem('Use an nth-term rule','Find the fifteenth term.',r'u_n=2n+7',[st('Substitute n = 15.',r'u_{15}=2(15)+7=37')],r'37',audit=dict(kind='identity',left='2*15+7',right='37')),
 problem('Multiply powers','Simplify as one power.',r'x^2x^5',[st('Add the exponents.',r'x^{2+5}=x^7')],r'x^7',audit=dict(kind='identity',left='x**2*x**5',right='x**7')),
 problem('A reciprocal power','Evaluate exactly.',r'3^{-2}',[st('Rewrite as a reciprocal.',r'3^{-2}=\frac1{3^2}=\frac19')],r'\frac19',audit=dict(kind='identity',left='Rational(3)**(-2)',right='1/9')),
 problem('A square-root power','Evaluate.',r'49^{\frac12}',[st('The exponent one half means square root.',r'\sqrt{49}=7')],r'7',audit=dict(kind='identity',left='Integer(49)**Rational(1,2)',right='7')),
 problem('A large ordinary number','Write in standard form.',r'3600000',[st('Normalise the coefficient and count places.',r'3.6\times10^6')],r'3.6\times10^6',audit=sfaudit(3600000)),
 problem('A small standard-form number','Write as an ordinary decimal.',r'4.2\times10^{-3}',[st('Use thousandths.',r'0.0042')],r'0.0042',audit=sfaudit(R('0.0042'))),
 problem('A geometric multiplier','The sequence has a constant ratio. Give the next term and the ratio.',r'4,12,36,108',[st('Each term is three times the previous one.',r'108\times3=324')],r'324;\ r=3',audit=dict(kind='geometric',first=['4','12','36','108'],ratio='3'))]
MIXED=[
 problem('Arithmetic membership','Is 83 a term of this sequence? Find its position if so.',r'u_n=7n-1',[st('Set the rule equal to 83.',r'7n-1=83'),st('Solve for n.',r'n=84\div7=12')],r'\mathrm{yes};\ n=12',audit=dict(kind='identity',left='7*12-1',right='83')),
 problem('Fractional powers in a quotient','Simplify with positive exponents.',r'\frac{x^{\frac74}}{x^{\frac12}}',[st('Subtract with a common denominator.',r'\frac74-\frac12=\frac54'),st('Keep the base.',r'x^{\frac54}')],r'x^{\frac54}',audit=dict(kind='identity',left='x**Rational(7,4)/x**Rational(1,2)',right='x**Rational(5,4)')),
 problem('A standard-form difference','Calculate in standard form.',r'5.6\times10^{-3}-8\times10^{-4}',[st('Align powers.',r'(5.6-0.8)\times10^{-3}'),st('Subtract.',r'4.8\times10^{-3}')],r'4.8\times10^{-3}',audit=dict(kind='standard_operation',left='56/10000',right='8/10000',operation='-',result='48/10000')),
 problem('A later geometric term','Find the seventh term.',r'u_n=5\times2^{n-1}',[st('Substitute the position and evaluate the exponent.',r'u_7=5\times2^6'),st('Calculate.',r'u_7=320')],r'320',audit=dict(kind='identity',left='5*2**6',right='320')),
 problem('Normalise a product','Calculate and give standard form.',r'(7.5\times10^4)(4\times10^{-2})',[st('Multiply coefficients and add exponents.',r'30\times10^2'),st('Normalise.',r'3\times10^3')],r'3\times10^3',audit=dict(kind='standard_operation',left='75000',right='1/25',operation='*',result='3000')),
 problem('A mixed index fraction','Simplify with positive exponents.',r'\frac{(3a^2)^2}{9a^7}',[st('Expand the numerator.',r'\frac{9a^4}{9a^7}'),st('Subtract exponents, then use a reciprocal.',r'a^{-3}=\frac1{a^3}')],r'\frac1{a^3}',audit=dict(kind='identity',left='(3*a**2)**2/(9*a**7)',right='1/a**3')),
 problem('A shifted square sequence','Find the nth-term rule. The sequence is quadratic.',r'4,7,12,19,28',[st('The second difference is 2, so the coefficient of n squared is 1.'),st('Subtract the square-number sequence.',r'3,3,3,3,3'),st('Combine.',r'u_n=n^2+3')],r'u_n=n^2+3',audit=seqaudit(n*n+3,[4,7,12,19,28])),
 problem('A negative fractional power','Evaluate exactly.',r'32^{-\frac25}',[st('Take the fifth root, then square.',r'(\sqrt[5]{32})^2=2^2=4'),st('Take the reciprocal.',r'32^{-\frac25}=\frac14')],r'\frac14',audit=dict(kind='identity',left='Integer(32)**Rational(-2,5)',right='1/4'))]
FINALQ=[
 problem('An arithmetic rule','Find an nth-term rule, then term 30.',r'8,13,18,23',[st('The difference is 5, and the offset from 5n is 3.',r'u_n=5n+3'),st('Substitute.',r'u_{30}=5(30)+3=153')],r'u_n=5n+3;\ 153',audit=seqaudit(5*n+3,[8,13,18,23])),
 problem('Reject an invalid position','Is 70 a term of u_n = 4n + 3? Justify.',r'u_n=4n+3',[st('Solve for the position.',r'n=\frac{70-3}{4}=\frac{67}{4}'),st('This is not a positive integer position.')],r'\mathrm{no}',audit=dict(kind='member',expression='4*n+3',target=70,position='67/4',member=False)),
 problem('A geometric rule','Find the fifth term and the constant ratio.',r'u_n=4\times3^{n-1}',[st('Read the multiplier, then substitute n = 5.',r'r=3,\quad u_5=4\times3^4'),st('Evaluate.',r'u_5=324')],r'324;\ r=3',audit=dict(kind='identity',left='4*3**4',right='324')),
 problem('A quadratic sequence','Find an nth-term rule for this quadratic sequence.',r'5,11,21,35,53',[st('Second differences are 4, giving coefficient 2 for n squared.'),st('Subtract 2n squared to obtain a linear sequence.',r'3,3,3,3,3'),st('Combine.',r'u_n=2n^2+3')],r'u_n=2n^2+3',audit=seqaudit(2*n*n+3,[5,11,21,35,53])),
 problem('Index laws combined','Simplify fully.',r'\frac{(2x^3)^3}{4x^5}',[st('Evaluate the numerator power.',r'\frac{8x^9}{4x^5}'),st('Divide coefficients and subtract exponents.',r'2x^4')],r'2x^4',audit=dict(kind='identity',left='(2*x**3)**3/(4*x**5)',right='2*x**4')),
 problem('Negative powers in a quotient','Simplify with positive exponents.',r'\frac{a^{-2}}{a^3}',[st('Subtract the denominator exponent.',r'a^{-2-3}=a^{-5}'),st('Use a reciprocal.',r'\frac1{a^5}')],r'\frac1{a^5}',audit=dict(kind='identity',left='a**(-2)/a**3',right='1/a**5')),
 problem('A negative root power','Evaluate as an exact fraction.',r'64^{-\frac23}',[st('The cube root is 4, and its square is 16.'),st('Use the reciprocal.',r'64^{-\frac23}=\frac1{16}')],r'\frac1{16}',audit=dict(kind='identity',left='Integer(64)**Rational(-2,3)',right='1/16')),
 problem('Convert a small number','Write in standard form.',r'0.000000915',[st('Normalise the coefficient and use the compensating negative power.',r'9.15\times10^{-7}')],r'9.15\times10^{-7}',audit=sfaudit(R('0.000000915'))),
 problem('A standard-form quotient','Calculate in standard form.',r'\frac{6.3\times10^9}{9\times10^{-3}}',[st('Divide coefficients and subtract the negative exponent.',r'0.7\times10^{9-(-3)}'),st('Normalise.',r'7\times10^{11}')],r'7\times10^{11}',audit=dict(kind='standard_operation',left='6300000000',right='9/1000',operation='/',result='700000000000')),
 problem('A standard-form sum','Calculate in standard form.',r'4.8\times10^5+3.5\times10^4',[st('Use the same power.',r'(4.8+0.35)\times10^5'),st('Add coefficients.',r'5.15\times10^5')],r'5.15\times10^5',audit=dict(kind='standard_operation',left='480000',right='35000',operation='+',result='515000')),
 problem('A different joined-square count','A row of n joined squares uses 3n + 1 sticks. Find the largest complete pattern possible with 80 sticks and the number left over.',None,[st('Do not exceed the available count.',r'3n+1\leq80\quad\Rightarrow\quad n\leq\frac{79}{3}'),st('The largest integer position is 26.',r'u_{26}=79'),st('Subtract the used sticks.',r'80-79=1')],r'n=26;\ 1\ \mathrm{left}',audit=dict(kind='identity',left='3*26+1',right='79')),
 problem('A length from scientific data','Use distance d and time t below to find the constant speed in metres per second, in standard form.',r'd=9.6\times10^6\ \mathrm{m},\quad t=3.2\times10^3\ \mathrm{s}',[st('Divide distance by time.',r'v=\frac{9.6\times10^6}{3.2\times10^3}'),st('Divide coefficients and subtract powers.',r'v=3\times10^3\ \mathrm{m/s}')],r'3\times10^3\ \mathrm{m/s}',audit=dict(kind='standard_operation',left='9600000',right='3200',operation='/',result='3000'))]

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Sequences, Indices & Standard Form','From patterns to powers and scale.',kind='cover')
add('YOUR ROUTE','A manageable path','Build rules, use powers and compare scales.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Identify the rule or index law, then show one calculation per line.',kind='how')
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Check the position or the power','Try independently. Use your working to choose a starting section.',[entry('diagnostic',p) for p in DIAG[j*4:j*4+4]])
sections=[('01 · SEQUENCE STRUCTURE','Patterns and term-to-term rules',patterns),('02 · ARITHMETIC SEQUENCES','Arithmetic nth terms and membership',arithmetic),('03 · GEOMETRIC & QUADRATIC RULES','Geometric and quadratic nth terms',geometric_quadratic),('04 · POSITIVE INDEX LAWS','Products, quotients and powers',positive_indices),('05 · ZERO & NEGATIVE INDICES','Zero powers and reciprocals',zero_negative),('06 · FRACTIONAL INDICES','Roots and fractional powers',fractional_indices),('07 · STANDARD-FORM REPRESENTATIONS','Writing, comparing and rounding',standard_numbers),('08 · STANDARD-FORM OPERATIONS','Calculations with powers of ten',standard_operations),('09 · MIXED APPLICATIONS','Patterns, growth and scientific quantities',applications)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Read the example, then show your own method.',[entry('worked' if i==0 else 'guided',fn(i)) for i in range(4)])
 for k,tt in [(4,'Practise and explain'),(8,'Choose the next step')]:add(sec,tt,'Identify the position, the base or the power of ten. Check the result.',[entry('independent',fn(i)) for i in range(k,k+4)])
 pg=add(sec,'Section checkout','Complete all three independently before checking.',[entry('checkout',fn(i)) for i in range(12,15)],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose a method before calculating. Keep intermediate values exact.',[entry('review',p) for p in MIXED[j*4:j*4+4]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give units and sensible context-based answers.',[entry('review',p) for p in FINALQ[j*4:j*4+4]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition to compare methods.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Check the rule, the law and the final form.',kind='finalkeys')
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
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'SEQUENCES, INDICES & STANDARD FORM'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 spec_cover=importlib.util.spec_from_file_location('kaizen_workbook_covers',ROOT/'scripts/workbooks/workbook_covers.py')
 shared=importlib.util.module_from_spec(spec_cover);spec_cover.loader.exec_module(shared)
 shared.draw_cover(c,'sequences-indices-standard-form',teacher)

def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from sequence patterns to index laws and calculations across scales. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include quadratic nth terms, negative and fractional indices, and multi-step standard-form applications. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','A term is a value; its position is an input. For index laws, identify the base and the operation. Use an equals sign only between equal expressions.'),('3  Check before choosing a status','Complete the three checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Sequence positions start at 1 unless a context states time zero. For index simplification, a, b and x represent positive real numbers unless stated otherwise. This keeps denominators non-zero and fractional powers real.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'Check a proposed sequence rule against every given term. A finite list alone does not force a unique continuation; use the stated pattern. A negative index means reciprocal. In standard form the coefficient magnitude is at least 1 and less than 10. Round only when asked.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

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
 if p.get('visual'):
  v=p['visual'];yy=yp-7;group=width/3
  for stage in range(1,4):
   centre=xp+(stage-.5)*group
   if v['kind']=='dots':
    gap=7;left=centre-stage*gap/2
    for row in range(stage):
     for col in range(stage+1):c.setFillColor(TEAL);c.circle(left+col*gap,yy-row*gap,2.1,fill=1,stroke=0)
   elif v['kind']=='sticks':
    side=12;left=centre-stage*side/2;c.setStrokeColor(TEAL);c.setLineWidth(1.3)
    for col in range(stage):
     for dy in [0,-side]:c.line(left+col*side,yy+dy,left+(col+1)*side,yy+dy)
    for col in range(stage+1):
     c.line(left+col*side,yy,left+col*side,yy-side)
     for dy in [0,-side]:c.setFillColor(TEAL);c.circle(left+col*side,yy+dy,1.4,fill=1,stroke=0)
   else:raise AssertionError(v['kind'])
   label=f'n = {stage}';tw=M.pdfmetrics.stringWidth(label,'Body',8);text(c,centre-tw/2,yy-29,label,8,color=GREY)
  yp=yy-36
 yp-=6
 if teacher or mode=='worked':
  for size in [9.8,9.5,9.2]:
   dummy=canvas.Canvas(io.BytesIO());low=solution(dummy,p,xp,yp,width,size)
   if low>bottom+8:break
  assert low>bottom+8,(it['id'],'solution overflow',low,bottom)
  solution(c,p,xp,yp,width,size)
 else:
  if mode=='guided':yp=wrap(c,'Show each calculation and label what it represents.',xp,yp,width,9.2,12,color=TEAL)-9
  for k in range(max(2,min(8,int((yp-bottom-33)/24)))):line(c,xp,yp-k*24,width)
  text(c,xp,bottom+11,'Answer:',9.4,True)

def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=164 if pg['kind']=='checkout' else 60;gap=22;w=(W-64-gap)/2;rh=(top-low)/2
 for j,it in enumerate(pg['items']):
  col=j%2;row=j//2;bottom=top-(row+1)*rh+10;slot(c,it,(32+col*(w+gap),bottom,w,rh-19),teacher)
 line(c,32,top-rh,W-64);M.C.seg(c,(W/2,low+10),(W/2,top-12),.5,PALE)
 if pg['kind']=='checkout':
  xx=32+w+gap;yy=top-rh-18;text(c,xx,yy,'CHECK YOUR METHOD',10,True,PURPLE)
  yy=wrap(c,'Choose one of your three answers. How can you check it using estimation, an inverse operation or the original context?',xx,yy-24,w,10.3,14,serif=True)-14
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
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which methods can you now choose and explain independently? Give a question number as evidence.'),('Explain one distinction','Choose one: term and position; arithmetic and geometric; adding and multiplying powers; a negative base and a negative exponent; an exact value and a rounded standard-form value.'),('Correct one step','Record the first incorrect position, exponent, coefficient or calculation in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def verify_tasks():
 verified=0;local=dict(n=n,x=x,a=a,b=b,Integer=S.Integer,Rational=S.Rational)
 def parse(z):return S.sympify(z,locals=local)
 def same(A,B):
  nonlocal verified
  assert S.simplify(parse(A)-parse(B))==0,(A,B);verified+=1
 for pg in PLAN:
  for it in pg['items']:
   audit=it['p'].get('audit');assert audit,('missing audit',it['id']);kind=audit['kind']
   if kind=='sequence':
    expr=parse(audit['expression'])
    for index,want in enumerate(audit['first'],1):same(expr.subs(n,index),want)
   elif kind=='identity':same(audit['left'],audit['right'])
   elif kind=='geometric':
    first=list(map(R,audit['first']));ratio=R(audit['ratio'])
    for u,v in zip(first,first[1:]):same(u*ratio,v)
   elif kind=='recurrence':
    values=audit['first']+audit['next']
    for index in range(2 if audit['rule']=='sum' else 1,len(values)):
     want=values[index-1]+values[index-2] if audit['rule']=='sum' else 2*values[index-1]-3;same(values[index],want)
   elif kind=='member':
    expr=parse(audit['expression']);index=R(audit['position']);same(expr.subs(n,index),audit['target']);assert bool(index>0 and index.q==1)==audit['member'];verified+=1
   elif kind=='intersection':
    for expr in audit['expressions']:same(parse(expr).subs(n,audit['position']),audit['value'])
   elif kind=='difference':same(parse(audit['expressions'][1])-parse(audit['expressions'][0]),audit['difference'])
   elif kind=='finite_rules':
    second=n+(n-1)*(n-2)*(n-3)*(n-4)
    for pos,want in enumerate(audit['first'],1):same(second.subs(n,pos),want)
    same(second.subs(n,5),audit['fifth'][1]);same(5,audit['fifth'][0])
   elif kind=='standard':
    coeff=R(audit['coefficient']);assert 1<=abs(coeff)<10 and isinstance(audit['exponent'],int);same(coeff*S.Integer(10)**audit['exponent'],audit['value'])
   elif kind=='standard_operation':
    A=R(audit['left']);B=R(audit['right']);got={'+':A+B,'-':A-B,'*':A*B,'/':A/B}[audit['operation']];same(got,audit['result']);coeff,power=sfparts(got);assert 1<=abs(coeff)<10
   elif kind=='rounded_standard':
    coeff,power=sfparts(audit['value']);places=audit['digits']-1;rounded=R(dec(coeff,places))*S.Integer(10)**power;same(rounded,audit['rounded'])
   elif kind=='order':assert list(map(R,audit['ordered']))==sorted(map(R,audit['values']));verified+=1
   elif kind=='undefined_zero':assert S.Integer(0)**-1==S.zoo;verified+=1
   else:raise AssertionError(kind)
 return verified

def build():
 audited=verify_tasks();files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-sequences-indices-standard-form-teacher-solutions.pdf' if teacher else 'kaizen-sequences-indices-standard-form-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Sequences, Indices and Standard Form - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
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
 with zipfile.ZipFile(OUT/'kaizen-sequences-indices-standard-form-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
