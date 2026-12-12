"""50-page fractions-to-proportion workbook with exact symbolic checks and matching teacher pages.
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
OUT=ROOT/'output/pdf/fractions-proportion-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/fractions-proportion-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/workbooks').glob('*') if p.is_file()}
rcParams['mathtext.fontset']='stix'
R=S.Rational;checks=0;PLAN=[];CHECKS=[];qn=en=0

def L(x):return S.latex(S.sympify(x),mul_symbol=None)
def eq(a,b):
 global checks
 assert S.simplify(S.sympify(a)-S.sympify(b))==0,(a,b);checks+=1

def dec(x,places=None):
 x=R(x)
 if places is not None:return f'{float(x):.{places}f}'
 d=x.q
 while d%2==0:d//=2
 while d%5==0:d//=5
 assert d==1,('nonterminating decimal',x)
 return format(float(x),'.10f').rstrip('0').rstrip('.')
def money(x):return '$'+dec(x,2)
def st(t,f=None):return dict(text=t,math=f)
def task(title,prompt,formula,steps,answer,visual=None):return dict(title=title,prompt=prompt,formula=formula,steps=steps,answer=answer,note='',visual=visual)
def frac(n,d):return rf'\frac{{{n}}}{{{d}}}'
def amt(x,unit=''):return L(x)+(r'\ \mathrm{'+unit+'}' if unit else '')

def foundations(i):
 if i in [0,1,2,3]:
  pairs=[(6,8),(18,24),(21,35),(42,56)];a,b=pairs[i];v=R(a,b);g=math.gcd(a,b);eq(v,R(a//g,b//g))
  return task('Equivalent fractions','Write the fraction in simplest form. Explain why its value stays the same.',frac(a,b),[st('Divide numerator and denominator by the same common factor.',rf'{frac(a,b)}={frac(str(a)+r"\div"+str(g),str(b)+r"\div"+str(g))}'),st('Use the highest common factor for a simplest fraction.',L(v))],L(v),dict(kind='bar',n=a,d=b) if i==0 else None)
 if i in [4,5,6]:
  aa,bb,cc,dd=[(3,4,5,8),(7,12,5,9),(4,7,3,5)][i-4];a,b=R(aa,bb),R(cc,dd);D=S.ilcm(bb,dd);an=aa*(D//bb);bn=cc*(D//dd);sign='>' if a>b else '<';assert (an>bn)==(a>b)
  return task('Compare equal-sized wholes','Compare using < or >. Show a common denominator.',frac(aa,bb)+r'\quad\mathrm{?}\quad'+frac(cc,dd),[st('Rename both fractions in the same unit.',frac(an,D)+r',\quad '+frac(bn,D)),st('Compare the numerators.',L(a)+sign+L(b))],L(a)+sign+L(b))
 if i==7:
  vals=[R(2,3),R(5,8),R(7,12)];ordered=sorted(vals)
  return task('Order three fractions','Put the fractions in ascending order. Show your common unit.',r'\frac23,\ \frac58,\ \frac7{12}',[st('Use denominator 24.',r'\frac{16}{24},\ \frac{15}{24},\ \frac{14}{24}'),st('Read from the smallest numerator.',r'\frac7{12}<\frac58<\frac23')],r'\frac7{12},\ \frac58,\ \frac23')
 if i in [8,9]:
  a,b=[(17,5),(23,6)][i-8];whole,rem=divmod(a,b);eq(R(a,b),whole+R(rem,b))
  return task('An improper fraction','Write as a mixed number.',frac(a,b),[st('Divide the numerator by the denominator.',rf'{a}={whole}\times {b}+{rem}'),st('Keep the remainder over the original denominator.',rf'{whole}\frac{{{rem}}}{{{b}}}')],rf'{whole}\frac{{{rem}}}{{{b}}}')
 if i==10:
  return task('Parts must be equal','A bar has 3 equal shaded parts and 5 equal unshaded parts. A pupil says the shaded fraction is 3/5. Explain the error and give the correct fraction.',None,[st('The whole has 3 + 5 = 8 equal parts.'),st('Use all the parts in the denominator.',r'\frac38')],r'\frac38',dict(kind='bar',n=3,d=8))
 if i in [11,12]:
  a,b,target=[(5,6,42),(7,9,54)][i-11];factor=target//b;num=a*factor;eq(R(a,b),R(num,target))
  return task('Find the missing numerator','Complete the equivalent fraction.',frac(a,b)+'='+frac(r'\mathrm{?}',target),[st('Find the scale factor on the denominator.',rf'{target}\div {b}={factor}'),st('Multiply the numerator by the same factor.',rf'{a}\times {factor}={num}')],L(num))
 if i==13:
  return task('Reason about the size','Without calculating a decimal, decide whether the fraction is less than, equal to or greater than 1. Explain.',r'\frac{29}{24}',[st('The numerator is greater than the denominator.'),st('It is more than one whole.',r'\frac{29}{24}>1')],r'\frac{29}{24}>1')
 return task('Compare before subtracting','Which fraction is closer to 1? Show the gap from each fraction to 1.',r'\frac78,\qquad\frac56',[st('Find the two gaps.',r'1-\frac78=\frac18,\quad1-\frac56=\frac16'),st('An eighth is smaller than a sixth, so seven eighths is closer.')],r'\frac78')

def fraction_calcs(i):
 if i<8:
  data=[(R(3,4),R(5,8),'+'),(R(7,10),R(1,4),'-'),(R(2,3),R(5,6),'+'),(R(11,12),R(3,8),'-'),(R(3,5),R(10,9),'*'),(R(5,6),R(1,4),'/'),(R(7,8),R(4,7),'*'),(R(3,4),R(3,10),'/')]
  a,b,op=data[i];v={'+':a+b,'-':a-b,'*':a*b,'/':a/b}[op];D=S.ilcm(a.q,b.q);eq(v,{'+':a+b,'-':a-b,'*':a*b,'/':a/b}[op]);symbol={'+':'+','-':'-','*':r'\times','/':r'\div'}[op]
  steps=[]
  if op in ['+','-']:steps=[st('Rename in a common fractional unit.',frac(a.p*(D//a.q),D)+symbol+frac(b.p*(D//b.q),D)),st('Combine numerators; keep the denominator.',frac(a.p*(D//a.q)+(1 if op=='+' else -1)*b.p*(D//b.q),D)),st('Simplify.',L(v))]
  elif op=='*':steps=[st('Multiply numerators and denominators; cancel common factors first if useful.',frac(a.p*b.p,a.q*b.q)),st('Simplify the result.',L(v))]
  else:steps=[st('Multiply by the reciprocal of the divisor.',L(a)+r'\times'+frac(b.q,b.p)),st('Multiply, then simplify.',L(v))]
  prompt='Calculate exactly. Give a simplest fraction or mixed number.'
  if i==2:prompt='A pupil adds the numerators and denominators separately. Explain why that is incorrect, then calculate in a common unit.'
  return task('Calculate with fractions',prompt,L(a)+symbol+L(b),steps,L(v))
 if i in [8,9]:
  f,N=[(R(3,7),84),(R(5,8),72)][i-8];v=f*N;eq(v/f,N)
  return task('A fraction of a quantity',f'Find the fraction of {N} shown below.',L(f)+r'\times'+L(N),[st('Find one denominator-sized part.',rf'{N}\div {f.q}={N//f.q}'),st('Multiply by the numerator.',rf'{N//f.q}\times {f.p}={v}')],L(v))
 if i in [10,11,12]:
  f,part,context=[(R(3,5),42,'Three fifths of a class attended a trip: 42 pupils. How many pupils are in the class?'),(R(7,9),63,'A tank is seven ninths full and contains 63 litres. What is its full capacity?'),(R(5,8),45,'Five eighths of a ribbon is 45 cm. Find the full length.')][i-10];whole=part/f;eq(whole*f,part)
  return task('Work back to the whole',context,None,[st('The given amount represents the numerator count of equal parts.',rf'\mathrm{{one\ part}}={part}\div {f.p}={part//f.p}'),st('Find all the denominator parts.',rf'\mathrm{{whole}}={part//f.p}\times {f.q}={whole}')],amt(whole,'pupils' if i==10 else 'litres' if i==11 else 'cm'))
 if i==13:
  eq(96*(1-R(3,8))*(1-R(1,5)),48)
  return task('A fraction of what remains','A library has 96 new books. Three eighths go to one class. One fifth of the remaining books go to another class. How many books remain?',None,[st('Find the first allocation.',r'96\times\frac38=36'),st('Find the new whole before taking the next fraction.',r'96-36=60'),st('Remove one fifth of the remainder.',r'60-\frac15\times60=48')],r'48\ \mathrm{books}')
 eq(120*(1-R(2,5)),72)
 return task('Reverse a fraction remaining','After two fifths of a stock is sold, 72 items remain. How many items were there originally?',None,[st('The remaining fraction is three fifths.',r'1-\frac25=\frac35'),st('Recover one fifth, then all five fifths.',r'72\div3=24,\quad24\times5=120')],r'120\ \mathrm{items}')

def decimals(i):
 if i in [0,1,2,3,4,5,6,7,8,9]:
  rows=[('2.75','0.8','+'),('8.04','2.675','-'),('3.6','0.45','*'),('287.5','2.5','/'),('18','0.24','/'),('0.84','0.07','/'),('12.5','0.36','*'),('6.003','0.78','+'),('4.5','0.06','/'),('9.2','0.375','-')]
  aa,bb,op=rows[i];a,b=R(aa),R(bb);v={'+':a+b,'-':a-b,'*':a*b,'/':a/b}[op];eq(v,{'+':a+b,'-':a-b,'*':a*b,'/':a/b}[op]);symbol={'+':'+','-':'-','*':r'\times','/':r'\div'}[op];steps=[]
  if op in ['+','-']:steps=[st('Align equal place values; add zeros if needed.'),st('Calculate in columns, keeping the decimal point aligned.',aa+symbol+bb+'='+dec(v))]
  elif op=='*':
   k1=len(aa.split('.')[1]) if '.' in aa else 0;k2=len(bb.split('.')[1]) if '.' in bb else 0;A=a*10**k1;B=b*10**k2
   steps=[st('Multiply the corresponding whole numbers.',L(A)+r'\times'+L(B)+'='+L(A*B)),st(f'There are {k1+k2} decimal places in the two factors altogether.',aa+r'\times'+bb+'='+dec(v))]
  else:
   places=len(bb.split('.')[1]) if '.' in bb else 0;k=10**places
   steps=[st('Scale dividend and divisor by the same power of ten.',aa+r'\div'+bb+'='+dec(a*k)+r'\div'+dec(b*k)),st('Divide, then check by multiplying.',r'\mathrm{answer}='+dec(v)),st('Multiplication recovers the original dividend.',dec(v)+r'\times'+bb+'='+aa)]
  return task('Calculate with decimals','Calculate. Keep the answer exact.',aa+symbol+bb,steps,dec(v))
 if i==10:return task('Decimal ordering','Put the numbers in ascending order.',r'0.6,\quad0.56,\quad0.605,\quad0.065',[st('Compare using three decimal places.',r'0.600,\quad0.560,\quad0.605,\quad0.065'),st('Read from the smallest value.',r'0.065<0.56<0.6<0.605')],r'0.065,\ 0.56,\ 0.6,\ 0.605')
 if i==11:
  eq(R('4.75')*R('2.4'),R('11.4'))
  return task('A shopping total','Fruit costs $4.75 per kg. Find the cost of 2.4 kg.',None,[st('Multiply price per kg by mass.',r'4.75\times2.4=11.4'),st('Write a money amount to two decimal places.')],r'\$11.40')
 if i==12:
  eq(R('27.6')/R('1.2'),23)
  return task('Whole lengths from a reel','A 27.6 m reel is cut into lengths of 1.2 m. How many complete lengths can be made?',None,[st('Divide the total by the size of each piece.',r'27.6\div1.2=276\div12=23')],r'23\ \mathrm{lengths}')
 if i==13:
  eq(R('18.9')/R('0.6'),R('31.5'))
  return task('An answer must fit the context','A container holds 18.9 litres. Each bottle needs 0.6 litres. How many bottles can be filled completely, and how much liquid remains?',None,[st('The numerical quotient is 31.5.',r'18.9\div0.6=31.5'),st('Only 31 bottles can be completely filled.'),st('Subtract the liquid used.',r'18.9-31(0.6)=0.3')],r'31\ \mathrm{bottles};\ 0.3\ \mathrm{litres}')
 eq(R('287.5')/R('3.5'),R(575,7))
 return task('Average speed','A vehicle travels 287.5 km in 3.5 hours. Find its average speed to 1 decimal place.',None,[st('Divide distance by time.',r'287.5\div3.5=2875\div35'),st('Round only the final result.',r'82.142857\ldots\approx82.1')],r'82.1\ \mathrm{km/h}')

def conversions(i):
 if i in [0,1,2,3,4]:
  f=[R(3,4),R(7,8),R(9,20),R(11,25),R(3,16)][i];d=dec(f);pct=dec(f*100);eq(R(d),f);eq(R(pct)/100,f)
  return task('Fraction, decimal and percentage','Write the fraction as a decimal and a percentage.',L(f),[st('Divide numerator by denominator.',rf'{f.p}\div {f.q}={d}'),st('Multiply the decimal by 100 to express it as a percentage.',d+r'\times100='+pct)],d+r',\quad'+pct+r'\%')
 if i in [5,6,7]:
  d=['0.36','0.125','0.045'][i-5];v=R(d);pct=100*v;power=10**len(d.split('.')[1]);eq(v*100,pct)
  return task('Read the decimal unit','Write the decimal as a simplest fraction and a percentage.',d,[st('Write it over its place-value denominator.',frac(int(v*power),power)),st('Simplify the fraction.',L(v)),st('Multiply by 100 for a percentage.',d+r'\times100='+dec(pct))],L(v)+r',\quad'+dec(pct)+r'\%')
 if i in [8,9,10,11]:
  pct=['15','62.5','0.8','125'][i-8];f=R(pct)/100;eq(f*100,R(pct))
  return task('A percentage can be small or large','Write the percentage as a decimal and a simplest fraction.',pct+r'\%',[st('Percent means per hundred.',frac(pct,100)),st('Divide by 100.',dec(f)),st('Simplify the exact fraction.',L(f))],dec(f)+r',\quad'+L(f))
 if i==12:return task('Compare different forms','Put these values in ascending order.',r'0.7,\quad\frac34,\quad72\%,\quad0.705',[st('Convert to decimals.',r'0.700,\quad0.750,\quad0.720,\quad0.705'),st('Order the decimals, then use the original forms.',r'0.7<0.705<72\%<\frac34')],r'0.7,\ 0.705,\ 72\%,\ \frac34')
 if i==13:return task('Spot the conversion error','A pupil says 0.08 is 0.8%. Explain the error and correct the percentage.',None,[st('A decimal becomes a percentage by multiplying by 100.',r'0.08\times100=8'),st('The correct percentage is 8%, not 0.8%.')],r'8\%')
 eq(R(1,3)*100,R(100,3))
 return task('Keep a recurring value exact','Write one third as a recurring decimal and as an exact percentage.',r'\frac13',[st('Divide 1 by 3.',r'0.\overline{3}'),st('Multiply the exact fraction by 100.',r'\frac13\times100=\frac{100}{3}'),st('A rounded 33.3% is close, but is not exactly one third.')],r'0.\overline{3},\quad\frac{100}{3}\%')

def percentages(i):
 if i in [0,1,2,3]:
  pct,N=[(25,180),(15,240),(R('7.5'),320),(R('12.5'),96)][i];v=R(pct)*N/100;eq(v/N,R(pct)/100)
  return task('Find a percentage','Find the stated percentage of the quantity.',L(pct)+r'\%\ \mathrm{of}\ '+L(N),[st('Write the percentage as a fraction of 100.',frac(L(pct),100)+r'\times'+L(N)),st('Multiply and simplify.',L(v))],L(v),dict(kind='percent',n=25,d=100) if i==0 else None)
 if i in [4,5,6]:
  part,whole,context=[(18,60,'A quiz has 60 marks; a pupil earns 18. What percentage is this?'),(42,56,'A club has 56 members and 42 attend a meeting. What percentage attend?'),(27,45,'Of 45 seedlings, 27 survive. What percentage survive?')][i-4];pct=R(part,whole)*100;eq(pct/100,R(part,whole))
  return task('Express one quantity as a percentage',context,None,[st('Divide the part by the whole.',frac(part,whole)),st('Multiply by 100.',frac(part,whole)+r'\times100='+L(pct))],L(pct)+r'\%')
 if i in [7,8,9,10]:
  old,pct,sgn,context=[(80,15,-1,'A jacket costs $80 before a 15% discount. Find the sale price.'),(240,8,1,'A monthly payment of $240 increases by 8%. Find the new payment.'),(150,12,-1,'A tank contains 150 litres and loses 12%. How much remains?'),(360,5,1,'A school has 360 pupils and its roll increases by 5%. Find the new roll.')][i-7];change=R(old*pct,100);new=old+sgn*change;eq(new/old,1+sgn*R(pct,100));unit='dollars' if i in [7,8] else 'litres' if i==9 else 'pupils'
  return task('Percentage change',context,None,[st('Calculate the change using the original quantity.',rf'{old}\times{frac(pct,100)}={L(change)}'),st('Subtract for a decrease; add for an increase.',L(old)+('+' if sgn>0 else '-')+L(change)+'='+L(new))],(r'\$'+dec(new,2)) if i in [7,8] else amt(new,unit))
 if i in [11,12]:
  old,new,context=[(64,80,'A fee rises from $64 to $80. Find the percentage increase.'),(150,114,'A weekly total falls from 150 to 114. Find the percentage decrease.')][i-11];change=abs(new-old);pct=R(change,old)*100;eq(pct*old/100,change)
  return task('Find the rate of change',context,None,[st('Find the absolute change.',L(change)),st('Use the original value as the denominator.',frac(change,old)+r'\times100='+L(pct))],L(pct)+r'\%')
 if i==13:
  eq(R(45,60)*100,75)
  return task('Choose the correct whole','A pupil scores 45 out of 60 and divides by 45 to find the percentage. Explain the error and find the correct percentage.',None,[st('The whole available score is 60, not 45.'),st('Divide the score by the total available.',r'\frac{45}{60}\times100=75')],r'75\%')
 eq(R(48,120)*100,40)
 return task('Same units first','What percentage of 2 hours is 48 minutes?',None,[st('Convert the whole into the same unit.',r'2\ \mathrm{hours}=120\ \mathrm{minutes}'),st('Compare part with whole.',r'\frac{48}{120}\times100=40')],r'40\%')

def reverse_percent(i):
 if i in [0,1,2,3,4,5]:
  final,pct,sign,context=[(72,20,-1,'A bag costs $72 after a 20% discount. Find its original price.'),(230,15,1,'A price is $230 after a 15% increase. Find the original price.'),(153,10,-1,'A tank holds 153 litres after losing 10% of its contents. Find the amount before the loss.'),(378,5,1,'A school roll is 378 after increasing by 5%. Find the previous roll.'),(144,25,-1,'A bicycle costs $144 after a 25% reduction. Find its original price.'),(1296,8,1,'A population is 1296 after an 8% rise. Find its previous value.')][i];mult=1+sign*R(pct,100);old=R(final)/mult;eq(old*mult,final)
  return task('Recover the original amount',context,None,[st('Identify what percentage of the original remains.',rf'100{ "+" if sign>0 else "-"}{pct}={100+sign*pct}'),st('Divide by the multiplier, not by the percentage change.',frac(final,dec(mult))+'='+L(old)),st('Check by applying the original multiplier.',L(old)+r'\times'+dec(mult)+'='+L(final))],(r'\$'+dec(old,2)) if i in [0,1,4] else amt(old,'litres' if i==2 else 'pupils' if i==3 else 'people'))
 if i in [6,7,8,9]:
  start,p1,p2,s1,s2,context=[(200,10,20,-1,-1,'A $200 item receives 10% off, then a further 20% off the reduced price. Find the final price and the overall percentage discount.'),(500,10,10,1,-1,'A value of 500 rises by 10% and then falls by 10%. Find the final value and explain why it does not return to 500.'),(800,5,5,1,1,'An account begins with $800 and earns 5% compound interest each year for two years. Find its balance.'),(120,20,10,1,-1,'A $120 price rises by 20% before a 10% sale discount is applied. Find the final price.')][i-6];m1=1+s1*R(p1,100);m2=1+s2*R(p2,100);inter=start*m1;out=inter*m2;eq(out,start*m1*m2)
  steps=[st('Apply the first change.',L(start)+r'\times'+dec(m1)+'='+L(inter)),st('Apply the second change to the new amount.',L(inter)+r'\times'+dec(m2)+'='+dec(out))];ans=r'\$'+dec(out,2) if i!=7 else L(out)
  if i==6:overall=(1-m1*m2)*100;steps.append(st('Compare the final amount with the original.',r'(1-'+dec(m1*m2)+r')\times100='+L(overall)));ans+=r';\ '+L(overall)+r'\%\ \mathrm{discount}'
  if i==7:steps.append(st('The second 10% is taken from 550, so it is 55 rather than 50.'))
  return task('Successive percentage changes',context,None,steps,ans)
 if i==10:
  eq(90/R('0.75'),120)
  return task('Correct a reverse-percentage method','After 25% off, a coat costs $90. A pupil adds 25% of $90 and claims the original was $112.50. Explain the error and find the original price.',None,[st('The $90 represents 75% of the original, not 100%.'),st('Recover 100% by dividing by 0.75.',r'90\div0.75=120')],r'\$120.00')
 if i==11:
  eq(R('18')/R('0.15'),120)
  return task('The tax amount is given','A 15% tax charge is $18. Find the price before tax and the total price including tax.',None,[st('The tax is 15% of the pre-tax price.',r'18\div0.15=120'),st('Add the tax.',r'120+18=138')],r'\$120.00;\quad\$138.00')
 if i==12:
  eq(R(156)/R('1.04'),150)
  return task('A reverse increase','After increasing by 4%, a club has 156 members. How many members did it have before?',None,[st('The final number represents 104% of the original.'),st('Divide by 1.04.',r'156\div1.04=150')],r'150\ \mathrm{members}')
 if i==13:
  eq(200*R('1.2')*R('1.1'),264)
  return task('Reverse two changes','A price becomes $264 after a 20% increase followed by a 10% increase. Find the original price.',None,[st('Multiply the two change factors.',r'1.20\times1.10=1.32'),st('Divide the final price by the combined factor.',r'264\div1.32=200')],r'\$200.00')
 eq(R(9-6,6)*100,50)
 return task('Percentage points and percent','A rate rises from 6% to 9%. State the change in percentage points and the relative percentage increase.',None,[st('Subtract the two percentages for percentage points.',r'9-6=3\ \mathrm{percentage\ points}'),st('Compare the change with the original rate.',r'\frac{9-6}{6}\times100=50')],r'3\ \mathrm{percentage\ points};\quad50\%')

def ratio(i):
 if i in [0,1,2,3]:
  numbers=[(6,9),(18,30),(24,36,60),(R('1.5'),R('2.25'))][i];den=S.ilcm(*[R(v).q for v in numbers]);ints=[int(R(v)*den) for v in numbers];g=math.gcd(*ints);ans=[v//g for v in ints]
  for a,b in zip(numbers[1:],ans[1:]):eq(R(a)/R(numbers[0]),R(b,ans[0]))
  steps=[st('Express every entry in the same unit and clear decimals if needed.'),st('Divide every entry by their highest common factor.',':'.join(L(v) for v in ans))]
  return task('Simplify a ratio','Write the ratio in simplest whole-number form.',('1.5:2.25' if i==3 else ':'.join(L(v) for v in numbers)),steps,':'.join(L(v) for v in ans),dict(kind='ratio',parts=[2,3]) if i==0 else None)
 if i==4:
  eq(R(150,60),R(5,2))
  return task('Use common units','Simplify the ratio 1.5 m : 60 cm.',None,[st('Use centimetres for both quantities.',r'150:60'),st('Divide both entries by 30.',r'5:2')],r'5:2')
 if i in [5,6,7]:
  parts,total,context=[([2,3],85,'Share $85 in the ratio 2 : 3.'),([3,4,5],144,'Share 144 tokens between three groups in the ratio 3 : 4 : 5.'),([5,7],96,'A ribbon of length 96 cm is split in the ratio 5 : 7. Find both lengths.')][i-5];unit=R(total,sum(parts));out=[unit*p for p in parts];eq(sum(out),total)
  return task('Share a whole in a ratio',context,None,[st('Add the ratio parts.', '+'.join(map(str,parts))+'='+str(sum(parts))),st('Find the value of one part.',rf'{total}\div {sum(parts)}={L(unit)}'),st('Multiply by each part count.',r',\quad'.join(L(unit)+r'\times'+str(p)+'='+L(z) for p,z in zip(parts,out)))],r',\quad'.join((r'\$'+dec(z,2)) if i==5 else amt(z,'tokens' if i==6 else 'cm') for z in out))
 if i in [8,9]:
  aa,bb,known,context=[(3,5,27,'Red and blue counters are in the ratio 3 : 5. There are 27 red counters. Find the blue count and the total.'),(4,7,28,'A drink uses concentrate and water in the ratio 4 : 7. There are 28 litres of water. Find the concentrate volume and the total volume.')][i-8];unit=R(known,aa if i==8 else bb);A=aa*unit;B=bb*unit;eq(A/B,R(aa,bb))
  return task('One component is known',context,None,[st('Match the given amount to its part count.',L(known)+r'\div'+str(aa if i==8 else bb)+'='+L(unit)),st('Find the other component.',L(B if i==8 else A)),st('Add the two amounts for the whole.',L(A)+'+'+L(B)+'='+L(A+B))],amt(B if i==8 else A,'counters' if i==8 else 'litres')+r';\ \mathrm{total}\ '+amt(A+B,'counters' if i==8 else 'litres'))
 if i in [10,11]:
  aa,bb,diff,context=[(5,8,21,'Two amounts are in the ratio 5 : 8 and differ by $21. Find both amounts.'),(3,7,36,'Two classes have pupil numbers in the ratio 3 : 7. The larger has 36 more pupils. Find both class sizes.')][i-10];unit=R(diff,bb-aa);A=aa*unit;B=bb*unit;eq(B-A,diff)
  return task('The difference is known',context,None,[st('The difference represents the difference in ratio parts.',rf'{bb}-{aa}={bb-aa}'),st('Find one part.',rf'{diff}\div {bb-aa}={L(unit)}'),st('Scale each ratio entry.',L(A)+r',\quad'+L(B))],r',\quad'.join((r'\$'+dec(v,2)) if i==10 else amt(v,'pupils') for v in [A,B]))
 if i==12:
  eq(R(4,9),R(4,4+5))
  return task('Part to part is not part to whole','Boys and girls are in the ratio 4 : 5. What fraction of the whole group are boys? Explain why it is not four fifths.',None,[st('The whole has 4 + 5 = 9 parts.'),st('Compare boys with all parts, not just the girls.',r'\frac49')],r'\frac49')
 if i==13:
  eq(R(4,10),R(2,5))
  return task('Link two ratios','A : B = 3 : 4 and B : C = 2 : 5. Find A : B : C and A : C.',None,[st('Give B the same part count in both ratios.',r'A:B=3:4,\quad B:C=4:10'),st('Read the linked ratio.',r'A:B:C=3:4:10'),st('Select A and C.',r'A:C=3:10')],r'3:4:10;\quad3:10')
 eq(R(2,5)+R(3,5),1)
 return task('A ratio with fractions','Simplify the ratio two fifths : three quarters to whole numbers.',r'\frac25:\frac34',[st('Multiply both entries by the same common denominator, 20.',r'8:15'),st('There is no further common factor.')],r'8:15')

def proportion(i):
 if i in [0,1,2,3]:
  known,amount,new,context,unit=[(4,12,7,'Four identical notebooks cost $12. Find the cost of seven at the same unit price.','dollars'),(6,450,10,'A recipe for 6 people uses 450 g of flour. How much flour is needed for 10 people?','g'),(8,20,14,'Eight identical panels cover 20 square metres. What area do 14 panels cover at the same coverage per panel?',r'square\ metres'),(5,18,12,'A machine fills 18 litres in 5 minutes at a steady rate. How much does it fill in 12 minutes?','litres')][i];rate=R(amount,known);out=rate*new;eq(out/new,rate)
  return task('Direct proportion',context,None,[st('Find the amount per one unit.',L(amount)+r'\div'+L(known)+'='+L(rate)),st('Multiply by the required number of units.',L(rate)+r'\times'+L(new)+'='+L(out))],(r'\$'+dec(out,2)) if i==0 else amt(out,unit))
 if i in [4,5]:
  xx,yy,target=[(3,18,8),(5,35,12)][i-4];k=R(yy,xx);out=k*target;eq(out/target,k)
  return task('Find a direct-proportion constant',f'y is directly proportional to x. When x = {xx}, y = {yy}. Find a formula for y and its value when x = {target}.',None,[st('Use y = kx.',rf'k={yy}\div {xx}={L(k)}'),st('Write the formula and substitute.',r'y='+L(k)+r'x,\quad y='+L(out))],r'y='+L(k)+r'x;\quad y='+L(out))
 if i in [6,7,8]:
  a,b,c,context,unit=[(6,10,4,'Six equally productive workers complete a fixed job in 10 days. How long would four workers take at the same individual rate, with no interference?','days'),(8,15,12,'Eight identical taps fill a tank in 15 minutes. How long would 12 taps take at the same flow per tap?','minutes'),(60,3,90,'A fixed journey takes 3 hours at 60 km/h. How long would it take at 90 km/h, ignoring stops?','hours')][i-6];out=R(a*b,c);eq(out*c,a*b)
  return task('Inverse proportion',context,None,[st('The product stays constant for the same fixed task.',rf'{a}\times {b}={a*b}'),st('Divide by the new rate or number.',rf'{a*b}\div {c}={L(out)}')],amt(out,unit))
 if i in [9,10]:
  xx,yy,target=[(4,15,10),(6,8,12)][i-9];k=xx*yy;out=R(k,target);eq(out*target,k)
  return task('Find an inverse-proportion constant',f'y is inversely proportional to x. When x = {xx}, y = {yy}. Find a formula and then y when x = {target}.',None,[st('Use a constant product.',rf'xy=k={xx}\times {yy}={k}'),st('Write the formula and substitute.',r'y='+frac(k,'x')+r',\quad y='+L(out))],r'y='+frac(k,'x')+r';\quad y='+L(out))
 if i==11:
  eq(R('3.6')*25000/100000,R('0.9'))
  return task('A map scale','A map scale is 1 : 25 000. A path is 3.6 cm on the map. Find its real length in km.',None,[st('Use the scale in the same unit.',r'3.6\times25000=90000\ \mathrm{cm}'),st('Convert centimetres to kilometres.',r'90000\div100000=0.9\ \mathrm{km}')],r'0.9\ \mathrm{km}')
 if i==12:
  eq(R('7.2')/100*350,R('25.2'))
  return task('A fuel-use rate','A car uses 7.2 litres per 100 km. At the same rate, how much fuel is needed for 350 km?',None,[st('Find the fuel per kilometre.',r'7.2\div100=0.072'),st('Scale to the new distance.',r'0.072\times350=25.2')],r'25.2\ \mathrm{litres}')
 if i==13:return task('Is this direct proportion?','A taxi fare is $4 plus $3 per km. Is total fare directly proportional to distance? Explain using a zero-distance test.',None,[st('The fare rule is F = 4 + 3d.'),st('At d = 0, the fare is $4 rather than $0.'),st('It is not direct proportion: the ratio of fare to distance is not constant.')],r'\mathrm{not\ directly\ proportional}')
 eq(R(5,8)*24,15)
 return task('A scaled recipe','A recipe for 8 portions uses 5 eggs. At the same recipe ratio, how many eggs are needed for 24 portions?',None,[st('The number of portions is multiplied by 3.',r'24\div8=3'),st('Multiply the ingredient by the same factor.',r'5\times3=15')],r'15\ \mathrm{eggs}')

def applications(i):
 if i==0:
  eq(240*R(3,8)*R('1.2'),108)
  return task('A changing subgroup','A club has 240 members; three eighths are juniors. The junior number increases by 20%, while the adult number stays fixed. Find the new total and the new junior percentage, to 1 decimal place.',None,[st('Find the original juniors and adults.',r'240\times\frac38=90,\quad240-90=150'),st('Increase juniors only.',r'90\times1.20=108'),st('Find the new whole and percentage.',r'108+150=258,\quad\frac{108}{258}\times100\approx41.9')],r'258\ \mathrm{members};\quad41.9\%')
 if i in [1,2]:
  if i==1:
   eq(R('4.8')/R('0.6'),8);eq(R('7.5')/R('1'),R('7.5'))
   return task('Compare unit prices','Pack A contains 600 g for $4.80. Pack B contains 1 kg for $7.50. Which costs less per kg, and by how much?',None,[st('Use kilograms for both masses.',r'600\ \mathrm{g}=0.6\ \mathrm{kg}'),st('Find each price per kg.',r'4.80\div0.6=8.00,\quad7.50\div1=7.50'),st('Compare the same unit.',r'8.00-7.50=0.50')],r'\mathrm{Pack\ B};\quad\$0.50\ \mathrm{per\ kg}')
  eq(80*R('0.85')+6,74)
  return task('A discount and a fixed charge','An $80 order receives 15% off the goods, then a $6 delivery charge is added. Find the total. Explain why delivery should not be discounted.',None,[st('Discount the goods only.',r'80\times0.85=68'),st('Add the fixed delivery charge afterwards.',r'68+6=74')],r'\$74.00')
 if i==3:
  eq(120*R(2,5),48);eq(R(48,120+24),R(1,3))
  return task('Add to one part of a ratio','Red and blue counters total 120 in the ratio 2 : 3. Then 24 blue counters are added. Find the new red : blue ratio and the new fraction that are red.',None,[st('Find each original amount.',r'120\div5=24,\quad R=48,\quad B=72'),st('Only blue changes.',r'B=72+24=96'),st('Simplify the ratio and compare red with the whole.',r'48:96=1:2,\quad\frac{48}{144}=\frac13')],r'1:2;\quad\frac13')
 if i==4:
  eq(R(180)*R('0.7')*R('1.1'),R('138.6'))
  return task('Two different percentage bases','A jacket starts at $180. It is reduced by 30%, then a 10% tax is applied to the sale price. Find the final cost.',None,[st('Find the sale price.',r'180\times0.70=126'),st('Apply tax to the sale price.',r'126\times1.10=138.60')],r'\$138.60')
 if i==5:
  eq(160*R(3,4)*R(5,6),100)
  return task('Successive fractions','A tank holds 160 litres when full. It is three quarters full. Five sixths of that water is used. Find the amount used and the amount left.',None,[st('Find the water actually in the tank.',r'160\times\frac34=120'),st('Use that as the whole for the next fraction.',r'120\times\frac56=100'),st('Find what remains.',r'120-100=20')],r'100\ \mathrm{litres\ used};\quad20\ \mathrm{litres\ left}')
 if i==6:
  eq(R(84)/R(7,12),144)
  return task('A fraction, then a percentage','Seven twelfths of a stock is 84 items. Find the whole stock, then find 25% of the whole.',None,[st('Recover one twelfth.',r'84\div7=12'),st('Recover all twelve parts.',r'12\times12=144'),st('Find a quarter of the whole.',r'144\times0.25=36')],r'144\ \mathrm{items};\quad36\ \mathrm{items}')
 if i==7:
  eq(R('3.75')/R('0.25'),15);eq(15*R('1.6'),24)
  return task('Capacity and takings','A stall has 3.75 litres of juice. It fills 0.25 litre cups and sells each for $1.60. Find the number of full cups and the total takings.',None,[st('Find how many cupfuls are available.',r'3.75\div0.25=15'),st('Multiply the cup count by the price.',r'15\times1.60=24')],r'15\ \mathrm{cups};\quad\$24.00')
 if i==8:
  eq(36*R(4,3),48)
  return task('Ratio with a known saving','Mia and Leo share a bonus in the ratio 3 : 4. Mia saves 25% of her share, which is $9. Find the original bonus.',None,[st('Recover Mia share from her saving.',r'9\div0.25=36'),st('Find one ratio part and then the whole.',r'36\div3=12,\quad12\times7=84')],r'\$84.00')
 if i==9:
  eq(R(540)/R('0.9')/R('1.2'),500)
  return task('Reverse a chain','A value is increased by 20%, then reduced by 10%, finishing at 540. Find the original value.',None,[st('Combine the multipliers.',r'1.20\times0.90=1.08'),st('Undo the combined change.',r'540\div1.08=500')],r'500')
 if i==10:
  eq(R(24)/R(3,5),40);eq(40*R('1.25'),50)
  return task('Scale up a batch','A recipe uses three fifths of a bag of flour for 24 cakes. At the same rate, how many cakes can be made with one and a quarter bags?',None,[st('Find cakes per whole bag.',r'24\div\frac35=40'),st('Scale to 1.25 bags.',r'40\times1.25=50')],r'50\ \mathrm{cakes}')
 if i==11:
  eq(3*R('1.2')*5*R('1.2'),R('21.6'))
  return task('Length and area scale differently','A rectangle measures 3 cm by 5 cm. Both lengths are enlarged by scale factor 1.2. Find the new dimensions and the percentage increase in area.',None,[st('Scale both lengths.',r'3\times1.2=3.6,\quad5\times1.2=6'),st('Area uses the square of the length factor.',r'1.2^2=1.44'),st('The new area is 144% of the original: a 44% increase.')],r'3.6\ \mathrm{cm}\ \mathrm{by}\ 6\ \mathrm{cm};\quad44\%')
 if i==12:
  eq(60*R(2,5)*R('0.75'),18)
  return task('Only part of a group changes','A group has 60 pupils, with boys : girls = 2 : 3. Then 25% of the boys leave. Find the new ratio of boys to girls.',None,[st('Find the original numbers.',r'B=24,\quad G=36'),st('Change the boys only.',r'24\times0.75=18'),st('Simplify the new ratio.',r'18:36=1:2')],r'1:2')
 if i==13:
  eq(8*12,6*16)
  return task('Workers and an added delay','Eight workers would finish a fixed job in 12 days. Six workers do the job at the same individual rate, but first lose 2 whole days to a site closure. Find the total elapsed time. Assume the closure happens before any work starts.',None,[st('Use inverse proportion for the working time.',r'8\times12\div6=16\ \mathrm{days}'),st('Add the separate delay.',r'16+2=18')],r'18\ \mathrm{days}')
 eq(R('4.2')/R('0.35'),12);eq(12*R('2.75'),33)
 return task('A final mixed decision','A shop has 4.2 kg of nuts and packs them into 0.35 kg bags. Each bag sells for $2.75. The nuts cost $24 in total. Find the number of bags and the profit if all are sold.',None,[st('Find the whole bag count.',r'4.2\div0.35=12'),st('Find the takings.',r'12\times2.75=33'),st('Subtract the total cost.',r'33-24=9')],r'12\ \mathrm{bags};\quad\$9.00\ \mathrm{profit}')

DIAG=[
 task('Equivalent fractions','Simplify the fraction.',r'\frac{12}{18}',[st('Divide both parts by 6.',r'\frac{12}{18}=\frac23')],r'\frac23'),
 task('Add fractions','Calculate exactly.',r'\frac14+\frac38',[st('Rename quarters as eighths.',r'\frac28+\frac38=\frac58')],r'\frac58'),
 task('Decimal division','Calculate.',r'4.8\div0.6',[st('Multiply both numbers by 10.',r'48\div6=8')],r'8'),
 task('Different forms','Write 0.2 as a simplest fraction and a percentage.',r'0.2',[st('Read it as two tenths.',r'\frac2{10}=\frac15'),st('There are 20 hundredths in 0.2.',r'0.2=20\%')],r'\frac15,\quad20\%'),
 task('A percentage of a quantity','Find 10% of 250.',None,[st('Ten percent is one tenth.',r'250\div10=25')],r'25'),
 task('Share a ratio','Share 50 counters in the ratio 3 : 2.',None,[st('There are five parts.',r'50\div5=10'),st('Scale each entry.',r'3\times10=30,\quad2\times10=20')],r'30,\quad20'),
 task('Use a unit price','Three pens cost $6. Find the cost of five identical pens.',None,[st('Find the cost per pen.',r'6\div3=2'),st('Scale to five.',r'2\times5=10')],r'\$10.00'),
 task('Recover a price','A sale price of $45 is 90% of the original. Find the original price.',None,[st('Divide by the retained multiplier.',r'45\div0.9=50')],r'\$50.00')]
MIXED=[
 task('Fractions of the same whole','Half of 60 pupils walk to school; a third take a bus. The groups do not overlap. How many do neither?',None,[st('Find the fraction in either named group.',r'\frac12+\frac13=\frac56'),st('Find one sixth of the total.',r'60\times\frac16=10')],r'10\ \mathrm{pupils}'),
 task('Packs and takings','A shop has 13.2 kg of rice, sold in 0.3 kg packs at $2.25 per pack. Find the number of packs and the total takings.',None,[st('Find the pack count.',r'13.2\div0.3=44'),st('Find the takings.',r'44\times2.25=99')],r'44\ \mathrm{packs};\quad\$99.00'),
 task('A percentage score','A pupil earns 27 marks out of 36. Find the percentage score.',None,[st('Divide part by whole, then find the percentage number.',r'\frac{27}{36}\times100=75'),st('The score is 75%.')],r'75\%'),
 task('A difference in shares','Two amounts are in the ratio 6 : 7 and differ by $8. Find both amounts and their total.',None,[st('The one-part difference equals $8.'),st('Scale and add.',r'6\times8=48,\quad7\times8=56,\quad48+56=104')],r'\$48.00,\ \$56.00;\quad\$104.00'),
 task('Scale a recipe','A recipe for four people uses 300 g of rice. Find the amount for seven people.',None,[st('Find the amount per person.',r'300\div4=75'),st('Scale to seven.',r'75\times7=525')],r'525\ \mathrm{g}'),
 task('Undo an increase','A price becomes $171 after a 14% increase. Find the original price.',None,[st('The final price is 114% of the original.'),st('Divide by the increase multiplier.',r'171\div1.14=150')],r'\$150.00'),
 task('Use the original whole','Attendance rises from 36 to 45. Find the percentage increase.',None,[st('Find the increase.',r'45-36=9'),st('Compare it with the original attendance.',r'\frac9{36}\times100=25')],r'25\%'),
 task('Best value','Pack A contains 750 g for $6. Pack B contains 1.2 kg for $9. Which is cheaper per kg, and by how much?',None,[st('Use kilograms, then find unit prices.',r'6\div0.75=8,\quad9\div1.2=7.5'),st('Compare.',r'8-7.5=0.5')],r'\mathrm{Pack\ B};\quad\$0.50\ \mathrm{per\ kg}')]
FINALQ=[
 task('Compare fractions','Use a common denominator to compare.',r'\frac56\quad\mathrm{?}\quad\frac79',[st('Use eighteenth parts.',r'\frac56=\frac{15}{18},\quad\frac79=\frac{14}{18}')],r'\frac56>\frac79'),
 task('A mixed fraction calculation','Calculate exactly.',r'\frac25+\frac3{10}-\frac14',[st('Use denominator 20.',r'\frac8{20}+\frac6{20}-\frac5{20}=\frac9{20}')],r'\frac9{20}'),
 task('Divide by a decimal','Calculate and check by multiplication.',r'6.24\div0.12',[st('Scale both numbers by 100.',r'624\div12=52'),st('Check.',r'52\times0.12=6.24')],r'52'),
 task('Connect the forms','Write 0.375 as a simplest fraction and a percentage.',r'0.375',[st('Use thousandths and simplify.',r'\frac{375}{1000}=\frac38'),st('There are 37.5 hundredths.',r'0.375=37.5\%')],r'\frac38,\quad37.5\%'),
 task('A percentage reduction','A quantity of 460 decreases by 15%. Find its new value.',None,[st('The retained multiplier is 0.85.',r'460\times0.85=391')],r'391'),
 task('Recover a population','After rising by 10%, a population is 1386. Find its original size.',None,[st('Undo the multiplier.',r'1386\div1.10=1260')],r'1260'),
 task('Three shares','Share $180 in the ratio 2 : 3 : 4.',None,[st('Find one of the nine parts.',r'180\div9=20'),st('Scale each ratio entry.',r'2\times20=40,\quad3\times20=60,\quad4\times20=80')],r'\$40.00,\quad\$60.00,\quad\$80.00'),
 task('A ratio and a percentage','Girls : boys = 7 : 3. What percentage of the group are girls?',None,[st('There are ten parts in the whole.',r'\frac7{10}=0.7=70\%')],r'70\%'),
 task('An inverse relationship','Five identical machines take 18 hours to complete a fixed job. How long would nine machines take at the same rate per machine, with no interference?',None,[st('Keep machine-hours constant.',r'5\times18=90'),st('Divide by the new number of machines.',r'90\div9=10')],r'10\ \mathrm{hours}'),
 task('A map measurement','A map scale is 1 : 50 000. Find the real distance represented by 2.8 cm, in km.',None,[st('Find the real centimetres.',r'2.8\times50000=140000'),st('Convert to kilometres.',r'140000\div100000=1.4')],r'1.4\ \mathrm{km}'),
 task('Discount followed by tax','A $250 item receives 20% off, then 15% tax is charged on the sale price. Find the final total.',None,[st('Find the sale price.',r'250\times0.8=200'),st('Apply tax to that new base.',r'200\times1.15=230')],r'\$230.00'),
 task('A changing ratio','Boys : girls = 2 : 7 in a group of 144. Sixteen boys join, with no change in girls. Find the new ratio.',None,[st('Find one part, then each original number.',r'144\div9=16,\quad B=32,\quad G=112'),st('Change only the boys.',r'B=32+16=48'),st('Simplify.',r'48:112=3:7')],r'3:7')]

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Fractions to Proportion','Connect the forms. Choose the whole.',kind='cover')
add('YOUR ROUTE','A manageable path','Move from core number skills to linked problems.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Show the unit or whole you are using, then write one clear calculation per line.',kind='how')
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Choose the reference amount','Try independently. Use your working to choose a starting section.',[entry('diagnostic',p) for p in DIAG[j*4:j*4+4]])
sections=[('01 · FRACTION FOUNDATIONS','Equivalent fractions and comparison',foundations),('02 · FRACTION CALCULATIONS','Fractions: calculate and work backwards',fraction_calcs),('03 · DECIMALS','Decimal calculations',decimals),('04 · CONNECTING THE FORMS','Fractions, decimals and percentages',conversions),('05 · PERCENTAGES','Percentage quantities and change',percentages),('06 · REVERSE PERCENTAGES','Reverse and successive percentages',reverse_percent),('07 · RATIO','Ratio: simplify, share and reason',ratio),('08 · PROPORTION & RATES','Direct and inverse proportion',proportion),('09 · MIXED APPLICATIONS','Linked problems and decisions',applications)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Read the example, then show your own method.',[entry('worked' if i==0 else 'guided',fn(i)) for i in range(4)])
 for k,tt in [(4,'Practise and explain'),(8,'Choose the next step')]:add(sec,tt,'Identify the whole, keep units consistent and check that the result makes sense.',[entry('independent',fn(i)) for i in range(k,k+4)])
 pg=add(sec,'Section checkout','Complete all three independently before checking.',[entry('checkout',fn(i)) for i in range(12,15)],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose a method before calculating. Keep intermediate values exact.',[entry('review',p) for p in MIXED[j*4:j*4+4]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give units and sensible context-based answers.',[entry('review',p) for p in FINALQ[j*4:j*4+4]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition to compare methods.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','A correct answer and a valid reference amount both matter.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next action.',kind='reflection')
assert len(PLAN)==50 and qn==154 and en==9,(len(PLAN),qn,en)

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
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'FRACTIONS TO PROPORTION'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 spec_cover=importlib.util.spec_from_file_location('kaizen_workbook_covers',ROOT/'scripts/workbooks/workbook_covers.py')
 shared=importlib.util.module_from_spec(spec_cover);spec_cover.loader.exec_module(shared)
 shared.draw_cover(c,'fractions-proportion',teacher)

def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from equal parts to linked calculations. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include higher-demand material: reverse percentages, linked ratios, inverse proportion and multi-step applications. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','Identify the whole or reference amount first. Show one calculation per line. Use an equals sign only between equal values.'),('3  Check before choosing a status','Complete the three checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Use the same units before comparing quantities. Ratio parts compare components; a fraction of the whole uses all the parts. For successive changes, identify the new reference amount.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'Keep fractions and intermediate values exact. Round only when requested. Check by estimating, reversing the calculation or applying your answer to the original situation.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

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
 if p.get('visual'):
  v=p['visual'];kind=v['kind'];yy=yp-8
  if kind=='percent':
   cell=5
   for j in range(100):
    c.setFillColor(TEAL if j<v['n'] else white);c.setStrokeColor(GREY);c.setLineWidth(.35);c.rect(xp+(j%10)*cell,yy-(j//10+1)*cell,cell,cell,fill=1,stroke=1)
   wrap(c,'Each square is 1% of the whole.',xp+60,yy-12,width-60,8.5,11);yp=yy-58
  else:
   d=v['d'] if kind=='bar' else sum(v['parts']);n=v['n'] if kind=='bar' else v['parts'][0]
   for j in range(d):
    c.setFillColor(TEAL if j<n else (white if kind=='bar' else PURPLE));c.setStrokeColor(INK);c.setLineWidth(.7);c.rect(xp+j*width/d,yy-18,width/d,18,fill=1,stroke=1)
   yp=yy-26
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
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which methods can you now choose and explain independently? Give a question number as evidence.'),('Explain one distinction','Choose one: ratio and fraction of a whole; percentage and percentage points; forward and reverse change; direct and inverse proportion.'),('Correct one step','Record the first incorrect reference amount, unit or calculation in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def build():
 files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-fractions-proportion-teacher-solutions.pdf' if teacher else 'kaizen-fractions-proportion-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Fractions, Decimals, Percentages, Ratio and Proportion - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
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
 with zipfile.ZipFile(OUT/'kaizen-fractions-proportion-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
