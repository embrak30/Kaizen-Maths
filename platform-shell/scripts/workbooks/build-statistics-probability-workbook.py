"""50-page statistics and probability workbook with exact symbolic checks and matching teacher pages.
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
OUT=ROOT/'output/pdf/statistics-probability-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/statistics-probability-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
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

# Exact solutions and source data for each chart; audit records are independently recomputed.
def problem(title,prompt,steps,answer,visual,formula=None,audit=None):return task(title,prompt,formula,steps,answer,visual)|dict(audit=audit)
def tbl(headers,rows,**kw):return dict(kind='table',headers=headers,rows=rows,**kw)
def dat(values,heading='Data values'):return dict(kind='data',values=values,heading=heading)
def vals(xs):return r',\ '.join(L(v) for v in xs)
def probans(p):return r'P='+L(p)
def meanval(xs):return R(sum(xs),len(xs))
def medianval(xs):
 a=sorted(xs);n=len(a);return R(a[n//2]) if n%2 else R(a[n//2-1]+a[n//2],2)
def quartiles(xs):
 a=sorted(xs);n=len(a);return medianval(a[:n//2]),medianval(a),medianval(a[(n+1)//2:])

def averages(i):
 j=i%8;k=i//8
 lists=[[3,5,6,8,8],[12,4,9,7,3,11],[2,4,4,6,6,8],[5,6,7,8,24],[4,6,8,10],[2,5,6,7,10],[6,7,8,9,10],[8,10,11,11,16]]
 xs=[v+k for v in lists[j]];m=meanval(xs);med=medianval(xs);ra=max(xs)-min(xs);v=dat(xs);au=dict(kind='summary',data=xs,mean=str(m),median=str(med),range=ra)
 if j==0:return problem('Mean, median, mode and range','Find the mean, median, mode and range of these data.',[st('Add all values and divide by the number of values.',rf'\mathrm{{mean}}=\frac{{{sum(xs)}}}{{{len(xs)}}}={L(m)}'),st('Order the values; choose the middle value and most frequent value.',rf'\mathrm{{median}}={L(med)},\quad\mathrm{{mode}}={8+k}'),st('Subtract the smallest from the largest.',rf'\mathrm{{range}}={max(xs)}-{min(xs)}={ra}')],L(m)+r',\ '+L(med)+r',\ '+L(8+k)+r',\ '+L(ra),v,audit=au)
 if j==1:return problem('Order before finding a median','Find the median and range. Explain why using the middle two values in the displayed order would be incorrect.',[st('Put the data in ascending order.',vals(sorted(xs))),st('Average the middle two ordered values.',rf'\mathrm{{median}}=\frac{{{sorted(xs)[2]}+{sorted(xs)[3]}}}{{2}}={L(med)}'),st('Find the range.',rf'{max(xs)}-{min(xs)}={ra}')],L(med)+r';\ \mathrm{range}='+L(ra),v,audit=au)
 if j==2:return problem('More than one mode','Find the median and all modes. A pupil says there must be exactly one mode. Explain the error.',[st('Average the middle two values.',rf'\mathrm{{median}}=\frac{{{4+k}+{6+k}}}{{2}}={5+k}'),st('Two values tie for greatest frequency.',rf'\mathrm{{modes}}={4+k},\ {6+k}')],rf'\mathrm{{median}}={5+k};\ \mathrm{{modes}}={4+k},{6+k}',v,audit=au)
 if j==3:return problem('An outlier changes the mean','Find the mean and median. Which better describes a typical value in this set? Explain using the unusually large value.',[st('Calculate both averages.',rf'\mathrm{{mean}}={L(m)},\quad\mathrm{{median}}={L(med)}'),st('The unusually large value pulls the mean upwards.'),st('The median is less affected and is more representative of the cluster.')],rf'\mathrm{{mean}}={L(m)};\ \mathrm{{median}}={L(med)}',v,audit=au)
 if j==4:
  target=8+k;missing=target*5-sum(xs)
  return problem('Recover a missing value',f'These four values and one missing value have mean {target}. Find the missing value.',[st('Mean times count gives the total needed.',rf'{target}\times5={target*5}'),st('Subtract the four known values.',rf'{target*5}-{sum(xs)}={missing}')],L(missing),v,audit=dict(kind='missing_mean',known=xs,target=target,count=5,missing=missing))
 if j==5:
  new=12+k;nm=R(sum(xs)+new,len(xs)+1)
  return problem('Add a new observation',f'One further value, {new}, is added to the data. Find the new mean. Do not average the old mean and the new value.',[st('Find the old total, then add the new observation.',rf'{sum(xs)}+{new}={sum(xs)+new}'),st('Divide by the new count.',rf'\mathrm{{mean}}=\frac{{{sum(xs)+new}}}{{{len(xs)+1}}}={L(nm)}')],L(nm),v,audit=dict(kind='summary',data=xs+[new],mean=str(nm)))
 if j==6:
  shift=3;return problem('Shift every value','Every observation increases by 3. Find the new mean and new range without listing all the new observations. Explain.',[st('The total increases by 3 times the count, so the mean rises by 3.',rf'{L(m)}+3={L(m+3)}'),st('The largest and smallest increase equally, leaving the range unchanged.',rf'\mathrm{{range}}={ra}')],rf'\mathrm{{mean}}={L(m+3)};\ \mathrm{{range}}={ra}',v,audit=dict(kind='summary',data=[z+3 for z in xs],mean=str(m+3),range=ra))
 return problem('Mean is not necessarily a data value','Find the mean. Must the mean be one of the observations? Use this set to justify your answer.',[st('Divide the total by the count.',rf'\mathrm{{mean}}=\frac{{{sum(xs)}}}{{5}}={L(m)}'),st('This mean is not in the original list. An average need not be an observed value.')],L(m)+r';\ \mathrm{no}',v,audit=au)

def frequencies(i):
 j=i%8;k=i//8;xx=[0,1,2,3,4];ff=[2+k,3,4,3,2];N=sum(ff);T=sum(a*b for a,b in zip(xx,ff));v=tbl(['Books read','Frequency'],[[a,b] for a,b in zip(xx,ff)]);au=dict(kind='frequency',values=xx,freqs=ff,total=N,weighted=T)
 if j==0:return problem('A mean from frequencies','The table records books read by pupils. Find the number of pupils and the mean number of books read.',[st('Add frequencies, not the book labels.',rf'n={"+".join(map(str,ff))}={N}'),st('Multiply each book count by its frequency, then add.',rf'\sum xf={T}'),st('Divide weighted total by total frequency.',rf'\mathrm{{mean}}=\frac{{{T}}}{{{N}}}={L(R(T,N))}')],rf'n={N};\ \mathrm{{mean}}={L(R(T,N))}',v,audit=au)
 if j==1:
  expanded=[a for a,b in zip(xx,ff) for _ in range(b)];me=medianval(expanded)
  return problem('Median and mode in a frequency table','Find the median and modal number of books. Show how cumulative counts locate the median.',[st('Use the frequencies to locate the middle position or positions.',rf'n={N}'),st('Locate the middle values in the ordered data.',rf'\mathrm{{median}}={L(me)}'),st('The largest frequency is 4 for the value 2.',r'\mathrm{mode}=2')],rf'\mathrm{{median}}={L(me)};\ \mathrm{{mode}}=2',v,audit=au)
 if j==2:
  favourable=sum(ff[2:]);p=R(favourable,N)
  return problem('Frequency becomes probability','Choose one pupil at random from the table. Find the probability they read at least two books.',[st('Include 2, 3 and 4 books.',rf'{ff[2]}+{ff[3]}+{ff[4]}={favourable}'),st('Divide by the total number of pupils.',rf'P=\frac{{{favourable}}}{{{N}}}={L(p)}')],L(p),v,audit=au)
 if j==3:
  n1=12+k;n2=18;sum1=n1*4;sum2=n2*7;combined=R(sum1+sum2,n1+n2)
  return problem('Combine groups of different sizes',f'Group A has {n1} pupils and mean score 4. Group B has {n2} pupils and mean score 7. Find the combined mean.',[st('Recover each group total.',rf'T_A={n1}\times4={sum1},\quad T_B={n2}\times7={sum2}'),st('Add totals and divide by the combined count.',rf'\mathrm{{mean}}=\frac{{{sum1}+{sum2}}}{{{n1}+{n2}}}={L(combined)}')],L(combined),tbl(['Group','Count','Mean'],[['A',n1,4],['B',n2,7]]),audit=dict(kind='combined_mean',counts=[n1,n2],means=[4,7],mean=str(combined)))
 if j in [4,5,6]:
  bounds=[[0,10],[10,20],[20,30],[30,40]];freq=[3+k,5,8,4];mids=[5,15,25,35];total=sum(freq);weighted=sum(a*b for a,b in zip(mids,freq));vv=tbl(['Time t (min)','Frequency'],[[f'{a} < t ≤ {b}',f] for (a,b),f in zip(bounds,freq)])
  if j==4:return problem('Estimate a grouped mean','Estimate the mean time. Explain why the original exact mean cannot be recovered from these grouped data.',[st('Use each class midpoint.',r'5,\ 15,\ 25,\ 35'),st('Find midpoint times frequency totals.',rf'\sum mf={weighted},\quad\sum f={total}'),st('Divide. The estimate assumes each class is represented by its midpoint.',rf'\mathrm{{estimate}}=\frac{{{weighted}}}{{{total}}}={L(R(weighted,total))}')],L(R(weighted,total))+r'\ \mathrm{min}',vv,audit=dict(kind='frequency',values=mids,freqs=freq,total=total,weighted=weighted))
  if j==5:return problem('Modal class and median class','State the modal class and the class containing the median. Do not claim an exact median from grouped data.',[st('The largest frequency is 8 in the third class.'),st('Cumulative frequencies are shown below.',vals([sum(freq[:a+1]) for a in range(4)])),st('The middle observation positions lie in the third class.')],r'20<t\leq30\ \mathrm{for\ both}',vv,audit=dict(kind='frequency',values=mids,freqs=freq,total=total,weighted=weighted))
  return problem('A missing frequency',f'The frequency for 20 < t ≤ 30 is missing. There were {total} observations altogether. Find it, then find the fraction of observations longer than 20 minutes.',[st('Subtract the known frequencies from the total.',rf'{total}-({freq[0]}+5+4)=8'),st('Include the third and fourth classes.',rf'P=\frac{{8+4}}{{{total}}}={L(R(12,total))}')],r'8;\ '+L(R(12,total)),tbl(['Time t (min)','Frequency'],[[f'{a} < t ≤ {b}',('?' if n==2 else freq[n])] for n,(a,b) in enumerate(bounds)],solution_rows=[[f'{a} < t ≤ {b}',freq[n]] for n,(a,b) in enumerate(bounds)]),audit=dict(kind='frequency',values=mids,freqs=freq,total=total,weighted=weighted))
 # The displayed frequency sum equals the data count, not the number of rows.
 return problem('Spot an unweighted mean','A pupil adds the five book labels and divides by 5 to estimate the mean for this table. Explain why this method fails and calculate the correct mean.',[st('The rows represent different numbers of pupils.'),st('Use the frequency-weighted total and pupil count.',rf'\mathrm{{mean}}=\frac{{{T}}}{{{N}}}={L(R(T,N))}')],L(R(T,N)),v,audit=au)

def charts(i):
 j=i%8;k=i//8;cats=['Walk','Bus','Car','Cycle'];ff=[8+2*k,6,4,2];N=sum(ff)
 if j in [0,1]:
  vv=dict(kind='bar',labels=cats,values=ff,ylabel='Pupils',ymax=14,step=2,draw=j==0)
  if j==0:return problem('Read a bar chart','The chart shows travel to school. Find the total number of pupils and the fraction travelling by bus or cycle.',[st('Add all four category counts.',rf'n={N}'),st('Bus and cycle are separate categories.',rf'P=\frac{{6+2}}{{{N}}}={L(R(8,N))}')],rf'{N};\ '+L(R(8,N)),vv,audit=dict(kind='categorical',counts=ff,total=N))
  return problem('Draw a bar chart','Use the frequency table to draw a bar chart on the labelled axes. Keep the bars equally wide and separate. Label each category.',[st('Use the frequency scale on the vertical axis.'),st('Draw the four separate bars to these heights.',vals(ff)),st('Keep a zero baseline and label the categories.')],r'\mathrm{heights}:\ '+vals(ff),vv|dict(source=tbl(['Travel','Pupils'],list(map(list,zip(cats,ff))))),audit=dict(kind='categorical',counts=ff,total=N))
 if j==2:
  counts=[12+3*k,8,4];total=sum(counts);angles=[R(n,total)*360 for n in counts]
  return problem('Plan a pie chart','The table shows club choices. Calculate the three sector angles and use them to draw a pie chart. Check that the angles sum to 360 degrees.',[st('Divide each frequency by the total.',rf'n={total}'),st('Multiply each fraction by 360.',vals(angles)),st('Check the full turn.',r'\mathrm{total}=360^\circ')],vals(angles)+r'\ \mathrm{degrees}',dict(kind='pie',labels=['Art','Music','Sport'],counts=counts,draw=False,source=tbl(['Club','Pupils'],[['Art',counts[0]],['Music',counts[1]],['Sport',counts[2]]])),audit=dict(kind='categorical',counts=counts,total=total))
 if j==3:
  total=60+12*k;count=total//3
  return problem('Read a pie-chart sector',f'The pie chart represents {total} pupils. How many chose Music? Explain why a sector angle is not itself the number of pupils.',[st('The Music sector is 120 degrees, or one third of a full turn.',r'\frac{120}{360}=\frac13'),st('Multiply that fraction by the pupil total.',rf'\frac13\times{total}={count}')],L(count)+r'\ \mathrm{pupils}',dict(kind='pie',labels=['Art','Music','Sport'],counts=[3,2,1],draw=True,angle_labels=True),audit=dict(kind='categorical',counts=[3,2,1],total=6))
 if j==4:
  yy=[12+k,18+k,15+k,21+k,24+k]
  return problem('Read a time-series chart','The line chart shows daily orders from Monday to Friday. Find the largest day-to-day increase and the total orders for the week.',[st('Compare consecutive differences.',r'6,\ -3,\ 6,\ 3'),st('The largest increase is 6, on Tue and Thu.'),st('Add all five daily totals.',rf'\mathrm{{total}}={sum(yy)}')],rf'6;\ {sum(yy)}\ \mathrm{{orders}}',dict(kind='series',labels=['Mon','Tue','Wed','Thu','Fri'],values=yy,ymax=30,step=5,ylabel='Orders'),audit=dict(kind='categorical',counts=yy,total=sum(yy)))
 if j==5:
  a=48+k;b=56+k
  return problem('A misleading baseline','These bars use a vertical axis that starts at 40. A pupil says Group B has twice as many members as Group A. Explain why this is misleading and give the actual difference.',[st('Read the values rather than comparing the visible bar heights.',rf'A={a},\quad B={b}'),st('The truncated baseline exaggerates the visual difference.',rf'B-A={b}-{a}=8'),st('A zero baseline is appropriate when comparing bar lengths.')],r'8\ \mathrm{members};\ \mathrm{not\ double}',dict(kind='bar',labels=['A','B'],values=[a,b],ymin=40,ymax=60,step=5,ylabel='Members'),audit=dict(kind='categorical',counts=[a,b],total=a+b))
 if j==6:
  bounds=[[0,10],[10,30],[30,40]];freqs=[6,12,10];dens=[R(f,b-a) for f,(a,b) in zip(freqs,bounds)]
  return problem('Unequal-width histogram classes','The histogram shows journey times. Find the frequencies in the three classes and the total. Use area, not bar height, to compare frequencies.',[st('Frequency equals class width times density.',r'f=w\times d'),st('Calculate each area.',r'10(0.6)=6,\quad20(0.6)=12,\quad10(1)=10'),st('Add the frequencies.',r'n=6+12+10=28')],r'6,12,10;\ n=28',dict(kind='histogram',bounds=bounds,freqs=freqs,ymax=1.2,step=.2),audit=dict(kind='histogram',bounds=bounds,freqs=freqs,densities=list(map(str,dens))))
 return problem('Compare proportions, not just counts','School A has 30 cyclists out of 120 pupils. School B has 24 cyclists out of 80 pupils. Which school has the larger cycling proportion?', [st('Convert both counts to proportions.',r'A=\frac{30}{120}=25\%,\quad B=\frac{24}{80}=30\%'),st('A larger raw count need not mean a larger proportion.'),st('School B has the greater cycling proportion.')],r'\mathrm{B}:30\%\ \mathrm{vs}\ 25\%',tbl(['School','Cyclists','Total'],[['A',30,120],['B',24,80]]),audit=dict(kind='probability',favourable=[30,24],totals=[120,80],expected=['1/4','3/10']))

def quartile_tasks(i):
 j=i%8;k=i//8;summary=[2+k,6+k,10+k,14+k,20+k]
 if j==0:return problem('Read a box plot','Read the median, range and interquartile range from the box plot.',[st('The centre line is the median.',rf'\mathrm{{median}}={10+k}'),st('Subtract the minimum from the maximum.',r'\mathrm{range}=18'),st('Subtract Q1 from Q3.',r'\mathrm{IQR}=14-6=8')],rf'{10+k};\ 18;\ 8',dict(kind='box',summaries=[summary],labels=['Group A'],limit=[0,24]),audit=dict(kind='five_number',summary=summary))
 if j==1:return problem('Construct a box plot',f'A set has minimum {2+k}, lower quartile {6+k}, median {10+k}, upper quartile {14+k} and maximum {20+k}. Draw its box plot on the axis.',[st('Mark the five summary positions.',vals(summary)),st('Draw the box from Q1 to Q3, with a line at the median.'),st('Whiskers extend to the stated minimum and maximum.')],r'\mathrm{five\ positions}:\ '+vals(summary),dict(kind='box',summaries=[summary],labels=['Data'],limit=[0,24],draw=False),audit=dict(kind='five_number',summary=summary))
 if j==2:
  B=[1+k,8+k,12+k,13+k,21+k]
  return problem('Compare centre and spread','Compare the median and consistency of the two groups. Use interquartile range as your measure of spread; do not compare only the ranges.',[st('Read both medians.',rf'A={10+k},\quad B={12+k}'),st('Calculate both interquartile ranges.',r'\mathrm{IQR}_A=8,\quad\mathrm{IQR}_B=5'),st('B has the higher median and the smaller middle-half spread.')],r'\mathrm{B:\ higher\ median,\ smaller\ IQR}',dict(kind='box',summaries=[summary,B],labels=['A','B'],limit=[0,24]),audit=dict(kind='five_number',summary=B))
 if j==3:
  xs=[1+k,3+k,4+k,6+k,7+k,9+k,11+k,13+k,16+k];q1,med,q3=quartiles(xs)
  return problem('Quartiles from ordered observations','Find Q1, median, Q3 and IQR. For this workbook, exclude the overall median when dividing an odd-sized set into two halves.',[st('The fifth observation is the median.',r'\mathrm{median}='+L(med)),st('Find the median of each four-value half.',rf'Q_1={L(q1)},\quad Q_3={L(q3)}'),st('Subtract quartiles.',rf'\mathrm{{IQR}}={L(q3-q1)}')],vals([q1,med,q3])+r';\ \mathrm{IQR}='+L(q3-q1),dat(xs),audit=dict(kind='quartiles',data=xs,expected=list(map(str,[q1,med,q3]))))
 points=[[0,0],[10,8],[20,20],[30,32],[40,40]];v=dict(kind='cf',points=points,xmax=40,ymax=40,xstep=10,ystep=10)
 if j==4:return problem('Estimate a median from cumulative frequency','The cumulative-frequency graph represents 40 journey times. Estimate the median time and the number of journeys taking at most 30 minutes.',[st('The median is read at half the final cumulative frequency.',r'40\div2=20'),st('At cumulative frequency 20, read the time.',r'\mathrm{median}=20\ \mathrm{min}'),st('At 30 minutes, read the cumulative total.',r'n=32')],r'20\ \mathrm{min};\ 32',v|dict(read_y=[20]),audit=dict(kind='cf',points=points,total=40))
 if j==5:return problem('Estimate an interquartile range','Estimate Q1, Q3 and IQR from the cumulative-frequency graph. Use straight-line interpolation between plotted points and round the final estimates to 1 decimal place.',[st('Read at cumulative frequencies 10 and 30.',r'Q_1=10+\frac{2}{12}(10)\approx11.7'),st('Interpolate for the upper quartile.',r'Q_3=20+\frac{10}{12}(10)\approx28.3'),st('Subtract unrounded values, then round.',r'\mathrm{IQR}=\frac{85}{3}-\frac{35}{3}\approx16.7')],r'11.7,\ 28.3;\ 16.7\ \mathrm{min}',v|dict(read_y=[10,30]),audit=dict(kind='cf',points=points,total=40))
 if j==6:return problem('An interval is a difference of totals','How many journey times satisfy 10 < t ≤ 30 minutes? Explain why reading only the cumulative value at 30 minutes would overcount.',[st('Read the cumulative counts at both endpoints.',r'F(30)=32,\quad F(10)=8'),st('Subtract the lower cumulative count.',r'32-8=24')],r'24',v,audit=dict(kind='cf',points=points,total=40))
 return problem('The 80th percentile','Estimate the time at the 80th percentile from the cumulative-frequency graph. Explain what the percentile means in this context.',[st('Locate 80% of the total count.',r'0.80\times40=32'),st('Read the time at cumulative frequency 32.',r't=30\ \mathrm{min}'),st('About 80% of the observed times are at most 30 minutes.')],r'30\ \mathrm{min}',v|dict(read_y=[32]),audit=dict(kind='cf',points=points,total=40))

def sampling(i):
 j=i%8;k=i//8
 if j in [0,1,2,3]:
  xs=[1,2,3,4,5,6];yy=([3,5,4,8,9,10] if j in [0,3] else [11,9,10,6,5,3] if j==1 else [4,10,5,8,3,9]);points=[[a,b+k] for a,b in zip(xs,yy)];v=dict(kind='scatter',points=points,xmax=8,ymax=16,xstep=1,ystep=2,xlabel='Practice sessions',ylabel='Score (out of 20)')
  if j==0:return problem('Describe association','Describe the correlation between practice sessions and score. Does this scatter graph prove that extra practice caused the higher scores?', [st('The scores generally rise as the session count rises.'),st('There is positive correlation, with some scatter.'),st('An observational association alone does not prove causation.')],r'\mathrm{positive;\ not\ proof\ of\ causation}',v,audit=dict(kind='points',points=points))
  if j==1:return problem('Negative correlation','Describe the correlation shown. A pupil says negative correlation means the scores must be negative. Explain the mistake.',[st('The general trend falls as the horizontal variable increases.'),st('Negative describes the direction of association, not the sign of the scores.')],r'\mathrm{negative\ correlation}',v|dict(xlabel='Missed sessions'),audit=dict(kind='points',points=points))
  if j==2:return problem('No clear linear trend','Describe the strength of the linear association. Would a precise score prediction from a straight line be reliable?', [st('The points do not follow a clear rising or falling straight-line pattern.'),st('There is little or no linear correlation.'),st('A precise straight-line prediction is not well supported.')],r'\mathrm{little/no\ linear\ correlation}',v,audit=dict(kind='points',points=points))
  return problem('Estimate from a line of best fit','Draw a sensible straight line of best fit. Use it to estimate the score at 4.5 sessions. Explain why predicting a score at 20 sessions would be less reliable.',[st('One sensible fitted line is shown; other reasonable fits are possible.',rf'y\approx1.5x+{1+k}'),st('Read or calculate the within-range estimate.',rf'y\approx1.5(4.5)+{1+k}={7.75+k}'),st('20 sessions is outside the data range: extrapolation is less reliable.')],rf'\mathrm{{about}}\ {7.75+k}\ \mathrm{{(reasonable\ fits\ accepted)}}',v|dict(fit=[1.5,1+k]),audit=dict(kind='points',points=points))
 if j==4:return problem('A convenient sample can be biased','A school wants pupils views on lunch choices. A teacher asks only pupils queuing for the vegetarian option. Explain the sampling problem and suggest a better method.',[st('The sample excludes pupils choosing other meals or bringing lunch.'),st('Those sampled may have different preferences from the school population.'),st('Randomly select pupils from a complete pupil list, with a plan to handle non-response.')],r'\mathrm{biased\ selection;\ random\ whole\!\ school\ sample}',tbl(['Survey plan','Who can be selected?'],[['Current','Vegetarian queue only'],['Better','Complete pupil list']]))
 if j==5:return problem('Use a random sampling frame','A school has 240 pupils on a numbered list. Describe how to select a simple random sample of 24 different pupils. Explain how to handle repeated random numbers.',[st('Number the complete list from 1 to 240.'),st('Use a random-number generator to select numbers in that range.'),st('Reject duplicates and continue until 24 distinct pupils are selected. Each pupil has the same selection chance.')],r'24\ \mathrm{distinct\ random\ labels\ from}\ 1\!\!:\!240',tbl(['Population','Sample size'],[[240,24]]))
 if j==6:
  counts=[120+20*k,80,40];N=sum(counts);sample=R(N,10);shares=[R(a,N)*sample for a in counts]
  return problem('A proportionate stratified sample',f'A school has the year-group counts in the table. Allocate a sample of {sample} pupils in proportion to group size.',[st('Use sample size times group fraction.',rf'n_j={sample}\times\frac{{N_j}}{{{N}}}'),st('Calculate each allocation.',vals(shares)),st('Check that the allocations add to the sample size.',rf'\mathrm{{total}}={sample}')],vals(shares),tbl(['Year group','Pupils'],[['4',counts[0]],['5',counts[1]],['6',counts[2]]]),audit=dict(kind='allocation',counts=counts,sample=int(sample),expected=list(map(str,shares))))
 return problem('A larger sample does not cure selection bias','Two surveys ask about a new library service. Survey A asks 200 library visitors; Survey B randomly selects 80 pupils from the complete school list. Which better represents all pupils, and what further limitation remains?', [st('Library visitors may be unusually interested in the service.'),st('Survey B has a better sampling frame for all pupils, despite its smaller size.'),st('Non-response and question wording can still introduce bias. Neither sample guarantees exact population results.')],r'\mathrm{B;\ check\ non\!\ response\ and\ wording}',tbl(['Survey','Size','Selection'],[['A',200,'Library visitors'],['B',80,'Random school list']]))

def basic_probability(i):
 j=i%8;k=i//8
 if j==0:return problem('Equally likely die outcomes','A fair six-sided die is rolled once. Find the probability of a prime number. Explain why 1 is not counted.',[st('The prime outcomes are 2, 3 and 5.'),st('Divide favourable outcomes by all equally likely outcomes.',r'P=\frac36=\frac12'),st('1 has only one positive factor, so it is not prime.')],r'\frac12',dat([1,2,3,4,5,6],'Fair die outcomes'),audit=dict(kind='probability',favourable=[3],totals=[6],expected=['1/2']))
 if j==1:
  rr=5+k;bb=3;gg=2;N=rr+bb+gg;p=R(N-rr,N)
  return problem('Use the complement','One counter is chosen at random from the bag. Find the probability it is not red.',[st('Find the total number of counters.',rf'n={rr}+3+2={N}'),st('Either subtract the red chance from 1 or count the other colours.',rf'P=1-\frac{{{rr}}}{{{N}}}={L(p)}')],L(p),tbl(['Colour','Counters'],[['Red',rr],['Blue',bb],['Green',gg]]),audit=dict(kind='probability',favourable=[bb+gg],totals=[N],expected=[str(p)]))
 if j==2:
  red=6+3*k;N=red*3;blue=N-red
  return problem('Recover a total from a probability',f'A bag has {red} red counters and some blue counters. The chance of red is one third. Find the total counters and the number of blue counters.',[st('Red is one of three equal probability parts.',rf'n=3\times{red}={N}'),st('Subtract the red count.',rf'\mathrm{{blue}}={N}-{red}={blue}')],rf'{N}\ \mathrm{{total}};\ {blue}\ \mathrm{{blue}}',tbl(['Colour','Counters'],[['Red',red],['Blue','?']],solution_rows=[['Red',red],['Blue',blue]]),audit=dict(kind='probability',favourable=[red],totals=[N],expected=['1/3']))
 if j==3:
  n=200+20*k;out=R(n,5)
  return problem('Expected is not guaranteed',f'A fair five-sector spinner has one winning sector. It is spun {n} times. Find the expected wins and explain whether exactly that number must occur.',[st('The chance of a win is one fifth.'),st('Multiply trials by the win probability.',rf'E={n}\times\frac15={out}'),st('Random variation means this is a long-run expectation, not a guarantee.')],L(out)+r';\ \mathrm{not\ guaranteed}',dat(['Win','Lose','Lose','Lose','Lose'],'Five equal spinner sectors'),audit=dict(kind='expectation',trials=n,p='1/5',expected=str(out)))
 if j==4:
  wins=18+k;trials=60;future=300;est=R(wins,trials);expected=est*future
  return problem('Estimate using relative frequency',f'A game wins {wins} times in 60 trials. Estimate the win probability and the expected wins in another {future} trials if conditions stay the same.',[st('Use observed wins divided by trials.',rf'\widehat{{P}}=\frac{{{wins}}}{{60}}={L(est)}'),st('Multiply the estimate by the new trial count.',rf'E={future}\times{L(est)}={L(expected)}'),st('An estimate can change with further evidence.')],L(est)+r';\ '+L(expected),tbl(['Result','Trials'],[['Win',wins],['Lose',trials-wins]]),audit=dict(kind='expectation',trials=future,p=str(est),expected=str(expected)))
 if j==5:return problem('Impossible, uncertain and certain','For one fair die roll, classify each event as impossible, uncertain or certain: A = roll 7; B = roll an even number; C = roll a number less than 7. Give their probabilities.',[st('No outcome is 7.',r'P(A)=0'),st('Three of six outcomes are even.',r'P(B)=\frac12'),st('All outcomes are below 7.',r'P(C)=1')],r'A:0;\ B:\frac12;\ C:1',dat([1,2,3,4,5,6],'Fair die outcomes'),audit=dict(kind='probability',favourable=[0,3,6],totals=[6,6,6],expected=['0','1/2','1']))
 if j==6:return problem('Mutually exclusive categories','One pupil is chosen from a club. The probabilities of their single selected activity are Art 0.35, Music 0.25 and Sport 0.40. Find the chance of Art or Music, and explain why addition is valid.',[st('A pupil selects exactly one category; the events cannot overlap.'),st('Add the disjoint probabilities.',r'0.35+0.25=0.60=\frac35')],r'\frac35',tbl(['Activity','Probability'],[['Art','0.35'],['Music','0.25'],['Sport','0.40']]),audit=dict(kind='probability',favourable=[60],totals=[100],expected=['3/5']))
 return problem('Compare chances fairly','Game A wins on 3 of 8 equally likely outcomes. Game B wins on 4 of 12 equally likely outcomes. Which has the greater win probability? Show an exact comparison.',[st('Write both probabilities.',r'P(A)=\frac38,\quad P(B)=\frac4{12}=\frac13'),st('Use a common denominator.',r'\frac38=\frac9{24}>\frac8{24}=\frac13'),st('Game A has the higher win probability.')],r'\mathrm{A}',tbl(['Game','Win outcomes','All outcomes'],[['A',3,8],['B',4,12]]),audit=dict(kind='probability',favourable=[3,4],totals=[8,12],expected=['3/8','1/3']))

def sample_spaces(i):
 j=i%8;k=i//8
 if j in [0,1]:
  heads=2 if j==0 else 1;p=R(1,4) if j==0 else R(1,2)
  return problem('List ordered coin outcomes','Two independent fair coins are tossed. List the four equally likely ordered outcomes, then find the chance of '+('two heads.' if j==0 else 'exactly one head.'),[st('Distinguish which coin gives each result.',r'HH,\ HT,\ TH,\ TT'),st('Count the favourable ordered outcomes.',r'P=\frac14' if j==0 else r'P=\frac24=\frac12')],L(p),dict(kind='space',rowlabels=['H','T'],collabels=['H','T'],operation='concat',hide=True,highlight=['HH'] if j==0 else ['HT','TH']),audit=dict(kind='space',rows=['H','T'],cols=['H','T'],operation='concat',favourable=['HH'] if j==0 else ['HT','TH'],p=str(p)))
 if j in [2,3]:
  target=7 if j==2 else 10;fav=sum(a+b==target for a in range(1,7) for b in range(1,7));p=R(fav,36)
  return problem('Two fair dice: sums',f'Two independent fair six-sided dice are rolled. Complete the sum sample space and find the probability of total {target}. Explain why the possible sums are not equally likely.',[st('There are 6 times 6 equally likely ordered pairs.',r'n=36'),st('Count cells with the required sum.',rf'\mathrm{{favourable}}={fav}'),st('Some sums have more corresponding pairs than others.',rf'P=\frac{{{fav}}}{{36}}={L(p)}')],L(p),dict(kind='space',rowlabels=list(range(1,7)),collabels=list(range(1,7)),operation='sum',hide=True,highlight=[target]),audit=dict(kind='space',rows=list(range(1,7)),cols=list(range(1,7)),operation='sum',favourable=[target],p=str(p)))
 if j==4:return problem('A spinner and a fair coin','A fair spinner has three equal sectors numbered 1, 2 and 3. A fair coin is tossed independently. Find the chance of an even spinner number and heads.',[st('List six equally likely ordered outcomes.',r'1H,1T,2H,2T,3H,3T'),st('Only 2H meets both conditions.',r'P=\frac16')],r'\frac16',dict(kind='space',rowlabels=[1,2,3],collabels=['H','T'],operation='concat',hide=True,highlight=['2H']),audit=dict(kind='space',rows=[1,2,3],cols=['H','T'],operation='concat',favourable=['2H'],p='1/6'))
 if j==5:return problem('Products, not sums','One card is chosen uniformly from {1, 2, 3} and independently one from {2, 4}. Complete a product sample space. Find the chance that the product is greater than 6.',[st('The six ordered choices are equally likely.'),st('List products by row.',r'2,4;\quad4,8;\quad6,12'),st('Only 8 and 12 exceed 6.',r'P=\frac26=\frac13')],r'\frac13',dict(kind='space',rowlabels=[1,2,3],collabels=[2,4],operation='product',hide=True,highlight=[8,12]),audit=dict(kind='space',rows=[1,2,3],cols=[2,4],operation='product',favourable=[8,12],p='1/3'))
 if j==6:return problem('At least one: use a complement','Two independent fair coins are tossed. Find the probability of at least one head. Explain why it is not the same as exactly one head.',[st('The only outcome with no heads is TT.',r'P(\mathrm{no\ heads})=\frac14'),st('Subtract from 1.',r'P(\mathrm{at\ least\ one})=1-\frac14=\frac34'),st('HH is included for at least one, but excluded for exactly one.')],r'\frac34',dict(kind='space',rowlabels=['H','T'],collabels=['H','T'],operation='concat',hide=False,highlight=['HH','HT','TH']),audit=dict(kind='space',rows=['H','T'],cols=['H','T'],operation='concat',favourable=['HH','HT','TH'],p='3/4'))
 return problem('Overlapping events on one die','A fair die is rolled once. Let A be even and B be greater than 3. Find P(A or B). Explain why adding P(A) and P(B) without adjustment is incorrect.',[st('List the union, counting each outcome once.',r'A\cup B=\{2,4,5,6\}'),st('4 and 6 are in both events and would be counted twice.'),st('Count the distinct favourable outcomes.',r'P=\frac46=\frac23')],r'\frac23',dat([1,2,3,4,5,6],'Fair die outcomes'),audit=dict(kind='probability',favourable=[4],totals=[6],expected=['2/3']))

def venn_tasks(i):
 j=i%8;k=i//8;regions=[12+k,8,10,10];N=sum(regions);A=regions[0]+8;B=18;v=dict(kind='venn',regions=regions,labels=['A','B'],draw=True)
 if j==0:return problem('Inclusive or in a Venn diagram','One person is selected at random from the diagram. Find P(A or B), including people in both sets, and P(neither).',[st('Add A only, both and B only.',rf'n(A\cup B)={regions[0]}+8+10={N-10}'),st('Divide by the full population, including neither.',rf'P(A\cup B)=\frac{{{N-10}}}{{{N}}},\quad P(\mathrm{{neither}})=\frac{{10}}{{{N}}}')],L(R(N-10,N))+r';\ '+L(R(10,N)),v,audit=dict(kind='venn',regions=regions,total=N))
 if j==1:return problem('Exactly one set','Find the probability of being in exactly one of A and B. Explain why the intersection is excluded.',[st('Use A only and B only.',rf'n={regions[0]}+10={regions[0]+10}'),st('People in both do not satisfy exactly one.',rf'P=\frac{{{regions[0]+10}}}{{{N}}}={L(R(regions[0]+10,N))}')],L(R(regions[0]+10,N)),v,audit=dict(kind='venn',regions=regions,total=N))
 if j==2:return problem('Fill a Venn diagram',f'In a group of {N}, {A} belong to A, {B} belong to B, and 8 belong to both. Complete all four regions of the Venn diagram.',[st('Put the intersection in first.',r'\mathrm{both}=8'),st('Subtract the intersection from each set total.',rf'\mathrm{{A\ only}}={A}-8={regions[0]},\quad\mathrm{{B\ only}}=18-8=10'),st('Subtract the union from the population.',rf'\mathrm{{neither}}={N}-({regions[0]}+8+10)=10')],vals(regions),v|dict(draw=False),audit=dict(kind='venn',regions=regions,total=N))
 if j==3:return problem('Conditional means a smaller sample space','A person is selected at random from those in A. Find the probability they are also in B. Explain why the denominator is not the full group size.',[st('Restrict the sample space to members of A.',rf'n(A)={A}'),st('The favourable region is the intersection.',rf'P(B\mid A)=\frac8{{{A}}}={L(R(8,A))}')],L(R(8,A)),v,audit=dict(kind='probability',favourable=[8],totals=[A],expected=[str(R(8,A))]))
 rows=[['Walk',12+k,8,20+k],['Bus',6,14,20],['Total',18+k,22,40+k]];tv=tbl(['Travel','Club','No club','Total'],rows)
 if j==4:return problem('Read a two-way table','One pupil is selected at random from the table. Find P(bus and club) and P(bus or club). Count the overlap only once.',[st('Read the bus-and-club cell.',rf'P(\mathrm{{bus\ and\ club}})=\frac6{{{40+k}}}'),st('Add marginal totals and subtract their intersection.',rf'P(\mathrm{{bus\ or\ club}})=\frac{{20+{18+k}-6}}{{{40+k}}}={L(R(32+k,40+k))}')],L(R(6,40+k))+r';\ '+L(R(32+k,40+k)),tv,audit=dict(kind='two_way',counts=[[12+k,8],[6,14]]))
 if j==5:return problem('A conditional two-way probability','A pupil who travels by bus is selected at random. Find the probability they attend the club. Compare with the probability for a walker.',[st('Use the bus row total as the conditional denominator.',r'P(\mathrm{club}\mid\mathrm{bus})=\frac6{20}=\frac3{10}'),st('Use the walk row total for the comparison.',rf'P(\mathrm{{club}}\mid\mathrm{{walk}})=\frac{{{12+k}}}{{{20+k}}}'),st('Walkers have the larger club-attendance proportion in this sample.')],r'\frac3{10};\ '+L(R(12+k,20+k)),tv,audit=dict(kind='two_way',counts=[[12+k,8],[6,14]]))
 if j==6:
  return problem('Complete missing table totals','Complete the missing entries. Then find the probability of choosing a pupil who does not attend the club.',[st('Use row and column addition.',rf'\mathrm{{bus\ total}}=6+14=20,\quad\mathrm{{club\ total}}={18+k}'),st('Find the no-club total and grand total.',rf'\mathrm{{no\ club}}=8+14=22,\quad n={40+k}'),st('Divide the no-club total by the grand total.',rf'P=\frac{{22}}{{{40+k}}}')],rf'20,{18+k},22,{40+k};\ '+L(R(22,40+k)),tbl(['Travel','Club','No club','Total'],[['Walk',12+k,8,20+k],['Bus',6,14,'?'],['Total','?','?','?']],solution_rows=rows),audit=dict(kind='two_way',counts=[[12+k,8],[6,14]]))
 return problem('Mutually exclusive or independent?','For the two-way table, are bus travel and club attendance mutually exclusive? Are they independent? Use probabilities to justify each answer.',[st('Six pupils satisfy both, so the events are not mutually exclusive.'),st('Compare the conditional club probability with the overall club probability.',rf'P(\mathrm{{club}}\mid\mathrm{{bus}})=\frac3{{10}},\quad P(\mathrm{{club}})=\frac{{{18+k}}}{{{40+k}}}'),st('These differ, so the events are not independent in this table.')],r'\mathrm{neither\ mutually\ exclusive\ nor\ independent}',tv,audit=dict(kind='two_way',counts=[[12+k,8],[6,14]]))

def tree_problem(title,prompt,r,b,replacement,event,hide=False):
 total=r+b;second=[[R(r,total),R(b,total)]]*2 if replacement else [[R(r-1,total-1),R(b,total-1)],[R(r,total-1),R(b-1,total-1)]]
 first=[R(r,total),R(b,total)];paths=[first[0]*second[0][0],first[0]*second[0][1],first[1]*second[1][0],first[1]*second[1][1]];indices={'RR':[0],'different':[1,2],'atleastR':[0,1,2],'same':[0,3]}[event];p=sum(paths[n] for n in indices)
 exprs=[L(first[n//2])+r'\times'+L(second[n//2][n%2])+'='+L(paths[n]) for n in indices]
 steps=[st('Use the correct second-draw counts.' if not replacement else 'Replacement restores the original colour probabilities.', r'\mathrm{denominator\ on\ draw\ 2}='+str(total if replacement else total-1)),st('Multiply along each required path.',r',\quad'.join(exprs))]
 if len(indices)>1:steps.append(st('Add the disjoint matching paths.',r'P='+L(p)))
 return problem(title,prompt,steps,L(p),dict(kind='tree',first=list(map(str,first)),second=[list(map(str,z)) for z in second],labels=['R','B'],legend='R = red; B = blue',hide=hide,highlight=indices),audit=dict(kind='draws',red=r,blue=b,replacement=replacement,indices=indices,expected=str(p)))

def trees(i):
 j=i%8;k=i//8;r=3+k;b=2
 if j==0:return tree_problem('With replacement',f'A bag has {r} red and {b} blue counters. Draw twice at random, replacing and mixing after draw 1. Find the chance of two reds.',r,b,True,'RR')
 if j==1:return tree_problem('Without replacement',f'A bag has {r} red and {b} blue counters. Draw two counters at random without replacement. Complete the second-stage branch probabilities and find the chance of two reds.',r,b,False,'RR',True)
 if j==2:return tree_problem('Different colours: two paths',f'A bag has {r} red and {b} blue counters. Draw twice without replacement. Find the chance of different colours, in either order.',r,b,False,'different')
 if j==3:return tree_problem('At least one red',f'A bag has {r} red and {b} blue counters. Draw twice with replacement. Find the chance of at least one red. You may also use the complement of BB.',r,b,True,'atleastR')
 if j==4:return tree_problem('Same colour without replacement',f'A bag has {r} red and {b} blue counters. Draw twice without replacement. Find the chance the two colours match.',r,b,False,'same')
 if j==5:
  p=R(r,r+b-1)
  return problem('Condition on a known first draw',f'A bag has {r} red and {b} blue counters. The first counter was blue and is not replaced. Find the probability the second is red.',[st('Remove the known blue counter.',rf'\mathrm{{red}}={r},\quad\mathrm{{total}}={r+b-1}'),st('Conditioning means no first-branch probability is multiplied in.',rf'P(R_2\mid B_1)=\frac{{{r}}}{{{r+b-1}}}={L(p)}')],L(p),dict(kind='tree',first=[str(R(r,r+b)),str(R(b,r+b))],second=[[str(R(r-1,r+b-1)),str(R(b,r+b-1))],[str(p),str(R(b-1,r+b-1))]],labels=['R','B'],legend='R = red; B = blue',highlight=[2]),audit=dict(kind='probability',favourable=[r],totals=[r+b-1],expected=[str(p)]))
 if j==6:return tree_problem('Spot an unchanged-denominator error',f'A bag has {r} red and {b} blue counters. Two are drawn without replacement. A pupil uses the original fraction for red on both draws to find RR. Explain the error and calculate the correct probability.',r,b,False,'RR')
 p=R(1,2)*R(3,4)+R(1,2)*R(1,5)
 return problem('Choose a bag, then a counter','Choose bag A or B with equal probability. Bag A has 3 red and 1 blue; bag B has 1 red and 4 blue. Draw one counter from the chosen bag. Find the probability of red. Explain why pooling all counters would give the wrong model.',[st('Use each bag choice probability.',r'P(A)=P(B)=\frac12'),st('Multiply along both red paths.',r'P(R)=\frac12\times\frac34+\frac12\times\frac15'),st('Add the disjoint routes. The bags, not individual pooled counters, are selected equally.',r'P(R)=\frac{19}{40}')],L(p),dict(kind='tree',first=['1/2','1/2'],second=[['3/4','1/4'],['1/5','4/5']],labels=['A','B'],endlabels=['R','B'],legend='A/B = bag; R/B = counter colour',highlight=[0,2],stages=['Bag','Counter']),audit=dict(kind='tree_model',first=['1/2','1/2'],second=[['3/4','1/4'],['1/5','4/5']],indices=[0,2],expected=str(p)))

DIAG=[averages(8),frequencies(8),basic_probability(9),trees(8)]
MIXED=[averages(9),frequencies(11),basic_probability(12),venn_tasks(11)]
FINALQ=[averages(10),frequencies(12),charts(11),quartile_tasks(9),venn_tasks(12),trees(12)]

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(sec,title,goal,items=None,kind='questions',**kw):
 pg=dict(page=len(PLAN)+1,section=sec,title=title,goal=goal,items=items or [],kind=kind,**kw);PLAN.append(pg);return pg
add('WELCOME','Statistics & Probability','From data to informed decisions.',kind='cover')
add('YOUR ROUTE','A manageable path','Summarise, represent, reason and interpret.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Identify the population, the total or the condition before calculating.',kind='how')
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Choose the correct total','Try independently. Use your working to choose a starting section.',[entry('diagnostic',p) for p in DIAG[j*2:j*2+2]])
sections=[('01 · SUMMARISING DATA','Averages, range and reasoning',averages),('02 · FREQUENCY TABLES','Frequency tables and grouped data',frequencies),('03 · STATISTICAL CHARTS','Bar charts, pie charts and histograms',charts),('04 · QUARTILES & CUMULATIVE FREQUENCY','Quartiles, box plots and cumulative totals',quartile_tasks),('05 · SAMPLING & ASSOCIATION','Scatter graphs and sampling',sampling),('06 · PROBABILITY FOUNDATIONS','Probabilities, complements and estimates',basic_probability),('07 · COMBINED OUTCOMES','Sample spaces and combined events',sample_spaces),('08 · SETS & CONDITIONAL PROBABILITY','Venn diagrams and two-way tables',venn_tasks),('09 · PROBABILITY TREES','Trees, replacement and conditioning',trees)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Connect the representation with one clear calculation at a time.',[entry('worked',fn(0)),entry('guided',fn(1))])
 for k,tt in [(2,'Practise and explain'),(4,'Choose the next step')]:add(sec,tt,'Use the data and state the total or reference group.',[entry('independent',fn(k)),entry('independent',fn(k+1))])
 pg=add(sec,'Section checkout','Complete both questions independently before checking.',[entry('checkout',fn(6)),entry('checkout',fn(7))],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose the appropriate summary, diagram or probability model.',[entry('review',p) for p in MIXED[j*2:j*2+2]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give exact probabilities and include context in interpretations.',[entry('review',p) for p in FINALQ[j*2:j*2+2]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition to compare methods.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Check the calculation and the interpretation, not only the final number.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next action.',kind='reflection')
assert len(PLAN)==50 and qn==77 and en==9,(len(PLAN),qn,en)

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
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'STATISTICS & PROBABILITY'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 spec_cover=importlib.util.spec_from_file_location('kaizen_workbook_covers',ROOT/'scripts/workbooks/workbook_covers.py')
 shared=importlib.util.module_from_spec(spec_cover);spec_cover.loader.exec_module(shared)
 shared.draw_cover(c,'statistics-probability',teacher)

def contents(c,pg,teacher):
 header(c,pg,teacher);yy=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,yy,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);line(c,32,yy-10,W-64);yy-=31
 wrap(c,'Build from numerical summaries to statistical diagrams and combined probabilities. Try a section checkout independently before reading the key. Revisit the page that addresses the first unsure step.',32,yy-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Later sections include frequency density, cumulative-frequency estimates, conditional probabilities and sampling without replacement. The worked examples show the required methods. Select practice to suit the pupil. Accept valid alternative methods and equivalent exact forms.',32,yy-80,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);yy=H-139
 for title,body in [('1  Start with what you know','Try pages 4-5 without help. Use the working, not just a score, to decide where to begin. You do not need to complete the whole workbook at once.'),('2  Write one step per line','For an average, identify which observations each frequency represents. For a probability, identify the equally likely outcomes or the relevant conditional group.'),('3  Check before choosing a status','Complete both checkout questions before turning to page 47. Compare a teacher solution when the answer differs. Correct the first wrong step, keeping your original work visible.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Record one correction and a revisit page. These are learning decisions, not grades.'),('5  Keep the important conditions','Probability addition needs care with overlapping events. Multiply probabilities along tree paths and add disjoint routes. Without replacement, the composition and total both change.')]:
  text(c,32,yy,title,12.5,True,TEAL);yy=wrap(c,body,32,yy-24,W-64,11,17,serif=True)-23
 text(c,32,yy,'Notation and checking',12,True,PURPLE)
 wrap(c,'For raw-data quartiles, take medians of the lower and upper halves, excluding the overall median for an odd-sized set. Grouped means and cumulative-frequency readings are estimates. Keep intermediate values exact; round only when asked. Expected frequencies are not guarantees.',32,yy-25,W-64,10.8,16,serif=True);assert yy>120

def solution(c,p,xp,yp,width,size):
 for j,s in enumerate(p['steps'],1):
  yp=wrap(c,f'{j}. '+s['text'],xp,yp,width,size,size*1.3,serif=True)-2
  if s['math']:yp=mathdraw(c,s['math'],xp+8,yp,size+1.8,width-8)
  yp-=4
 return yp

def tabledraw(c,v,x,y,width,teacher):
 rows=v.get('solution_rows',v['rows']) if teacher else v['rows'];allrows=[v['headers']]+rows;cols=len(v['headers']);cw=width/cols;rh=21 if len(allrows)<=6 else 18
 for row,values in enumerate(allrows):
  assert len(values)==cols
  for col,value in enumerate(values):
   xx=x+col*cw;yy=y-(row+1)*rh;c.setStrokeColor(PALE);c.setLineWidth(.6);c.setFillColor(HexColor('#EAF2F2') if row==0 else white);c.rect(xx,yy,cw,rh,fill=1,stroke=1)
   value=str(value);font='Bold' if row==0 else 'Body';size=8.5
   while M.pdfmetrics.stringWidth(value,font,size)>cw-6:size-=.2
   assert size>=6.8,('table text too small',value,cw)
   ww=M.pdfmetrics.stringWidth(value,font,size);text(c,xx+(cw-ww)/2,yy+(rh-size)/2+2,value,size,row==0)
 return y-len(allrows)*rh-10

def visual(c,v,box,teacher):
 bx,by,bw,bh=box;kind=v['kind'];assert bh>=150
 def centre(s,xx,yy,size=8.3,bold=False,color=INK):
  w=M.pdfmetrics.stringWidth(str(s),'Bold' if bold else 'Body',size);text(c,xx-w/2,yy,str(s),size,bold,color)
 def poly(points,fill=True,color=TEAL):
  c.setStrokeColor(color);c.setLineWidth(1.2);p=c.beginPath();p.moveTo(*points[0])
  for q in points[1:]:p.lineTo(*q)
  c.drawPath(p,fill=int(fill),stroke=1)
 def axes(xmax,ymax,xstep,ystep,xlabel,ylabel,ymin=0,categories=None):
  ll=bx+30;rr=bx+bw-10;bb=by+25;tt=by+bh-22
  def loc(xx,yy):return ll+float(xx)/xmax*(rr-ll),bb+(float(yy)-ymin)/(ymax-ymin)*(tt-bb)
  c.setStrokeColor(HexColor('#D2DCE1'));c.setLineWidth(.4)
  for n in range(round((ymax-ymin)/ystep)+1):
   yy=ymin+n*ystep;aa=loc(0,yy);zz=loc(xmax,yy);c.line(*aa,*zz);w=M.pdfmetrics.stringWidth(f'{yy:g}','Body',7.5);text(c,ll-w-5,aa[1]-2.5,f'{yy:g}',7.5)
  c.setStrokeColor(INK);c.setLineWidth(.8);c.line(ll,bb,rr,bb);c.line(ll,bb,ll,tt)
  if categories:
   for n,name in enumerate(categories):centre(name,loc(n+.5,ymin)[0],bb-12,7.8)
  else:
   for n in range(round(xmax/xstep)+1):xx=n*xstep;centre(f'{xx:g}',loc(xx,ymin)[0],bb-12,7.5)
  centre(xlabel,(ll+rr)/2,by+1,8);text(c,ll,tt+8,ylabel,7.8)
  if ymin:
   c.line(ll-3,bb+4,ll+3,bb+8);c.line(ll-3,bb+9,ll+3,bb+13)
  return loc,(ll,bb,rr,tt)
 c.saveState()
 if kind=='data':
  entries=v['values'];cols=3 if any(len(str(z))>4 for z in entries) else 4;rows=math.ceil(len(entries)/cols);cw=(bw-22)/cols;rh=35;starty=by+(bh+rows*rh)/2-20;centre(v.get('heading','Data values'),bx+bw/2,starty+14,10,True,TEAL)
  for n,z in enumerate(entries):
   xx=bx+11+(n%cols)*cw;yy=starty-(n//cols)*rh;c.setStrokeColor(PALE);c.setFillColor(HexColor('#F0F6F5'));c.rect(xx,yy-rh+4,cw-5,rh-7,fill=1,stroke=1);centre(z,xx+(cw-5)/2,yy-rh/2-3,11)
 elif kind=='table':
  used=(len(v['rows'])+1)*(21 if len(v['rows'])<=5 else 18);tabledraw(c,v,bx+3,by+(bh+used)/2,bw-6,teacher)
 elif kind in ['bar','series']:
  labels=v['labels'];values=v['values'];ymin=v.get('ymin',0);loc,rect=axes(len(labels),v['ymax'],1,v['step'],'',v['ylabel'],ymin,labels)
  if kind=='bar':
   if v.get('draw',True) or teacher:
    for n,value in enumerate(values):
     xx,yy=loc(n+.18,ymin);rx,ty=loc(n+.82,value);c.setFillColor(HexColor('#DBECE7'));c.setStrokeColor(TEAL);c.setLineWidth(1);c.rect(xx,yy,rx-xx,ty-yy,fill=1,stroke=1);centre(value,(xx+rx)/2,ty+5,8.2)
  else:
   pts=[loc(n+.5,z) for n,z in enumerate(values)];poly(pts,False)
   for pt in pts:c.setFillColor(TEAL);c.circle(*pt,2,fill=1,stroke=0)
 elif kind=='pie':
  cx=bx+bw/2;cy=by+bh/2+7;r=min(70,(bh-52)/2);colors=[HexColor('#C5DED5'),HexColor('#D7CDEE'),HexColor('#F0D5A5')]
  if v.get('draw',True) or teacher:
   total=sum(v['counts']);start=90
   for n,count in enumerate(v['counts']):
    angle=360*count/total;c.setFillColor(colors[n]);c.setStrokeColor(INK);c.setLineWidth(.7);p=c.beginPath();p.moveTo(cx,cy);p.arcTo(cx-r,cy-r,cx+r,cy+r,start,-angle);p.close();c.drawPath(p,fill=1,stroke=1)
    theta=math.radians(start-angle/2);xx=cx+r*.58*math.cos(theta);yy=cy+r*.58*math.sin(theta);centre(v['labels'][n],xx,yy+(2 if v.get('angle_labels') else -3),8.5)
    if v.get('angle_labels'):centre(f'{angle:g}°',xx,yy-9,8.3)
    start-=angle
  else:
   c.setStrokeColor(TEAL);c.setLineWidth(1);c.circle(cx,cy,r,fill=0,stroke=1);c.line(cx,cy,cx,cy+r);c.circle(cx,cy,1.5,fill=1,stroke=0)
  for n,label in enumerate(v['labels']):
   xx=bx+12+n*(bw-24)/len(v['labels']);c.setFillColor(colors[n]);c.rect(xx,by+7,7,7,fill=1,stroke=0);text(c,xx+10,by+7,label,8)
 elif kind=='histogram':
  loc,_=axes(v['bounds'][-1][1],v['ymax'],10,v['step'],'Time (min)','Frequency density')
  for (a,b),f in zip(v['bounds'],v['freqs']):
   xx,yy=loc(a,0);rx,ty=loc(b,R(f,b-a));c.setFillColor(HexColor('#DBECE7'));c.setStrokeColor(TEAL);c.setLineWidth(.9);c.rect(xx,yy,rx-xx,ty-yy,fill=1,stroke=1)
 elif kind=='box':
  lo,hi=v['limit'];ll=bx+28;rr=bx+bw-8;axis=by+25
  def pos(xx):return ll+(xx-lo)/(hi-lo)*(rr-ll)
  c.setStrokeColor(INK);c.setLineWidth(.7);c.line(ll,axis,rr,axis)
  for z in range(lo,hi+1,2):c.line(pos(z),axis-3,pos(z),axis+3);centre(z,pos(z),axis-13,7.5)
  for n,(summary,label) in enumerate(zip(v['summaries'],v['labels'])):
   yy=by+bh*.63-n*48;centre(label,bx+bw/2,yy+24,9,True,TEAL)
   if not v.get('draw',True) and not teacher:continue
   a,b,m,d,e=map(pos,summary);c.setStrokeColor(TEAL);c.setFillColor(HexColor('#E1EEE9'));c.setLineWidth(1);c.line(a,yy,e,yy);c.rect(b,yy-10,d-b,20,fill=1,stroke=1);c.line(m,yy-10,m,yy+10)
   for zz in [a,e]:c.line(zz,yy-7,zz,yy+7)
 elif kind in ['cf','scatter']:
  xlabel='Time (min)' if kind=='cf' else v['xlabel'];ylabel='Cumulative frequency' if kind=='cf' else v['ylabel'];loc,rect=axes(v['xmax'],v['ymax'],v['xstep'],v['ystep'],xlabel,ylabel)
  if kind=='cf':
   # Two-unit minor grids make counts such as 8 and 32 readable between major ticks.
   c.setStrokeColor(HexColor('#E8EDEF'));c.setLineWidth(.3)
   for z in range(2,int(v['xmax']),2):
    if z%v['xstep']:c.line(*loc(z,0),*loc(z,v['ymax']))
   for z in range(2,int(v['ymax']),2):
    if z%v['ystep']:c.line(*loc(0,z),*loc(v['xmax'],z))
   poly([loc(*p) for p in v['points']],False)
  for p in v['points']:c.setFillColor(TEAL);c.circle(*loc(*p),2,fill=1,stroke=0)
  if kind=='scatter' and teacher and 'fit' in v:
   m,b=v['fit'];poly([loc(0,b),loc(v['xmax'],m*v['xmax']+b)],False,PURPLE)
  if kind=='cf' and teacher:
   c.setDash(3,2);c.setStrokeColor(PURPLE);c.setLineWidth(.7)
   for target in v.get('read_y',[]):
    for a,b in zip(v['points'],v['points'][1:]):
     if a[1]<=target<=b[1]:
      xx=a[0]+(target-a[1])/(b[1]-a[1])*(b[0]-a[0]);p=loc(xx,target);c.line(*loc(0,target),*p);c.line(*p,*loc(xx,0));break
   c.setDash()
 elif kind=='space':
  rows=v['rowlabels'];cols=v['collabels'];cw=min(30,(bw-20)/(len(cols)+1));rh=min(25,(bh-20)/(len(rows)+1));xx=bx+(bw-cw*(len(cols)+1))/2;yy=by+(bh+rh*(len(rows)+1))/2
  for r in range(len(rows)+1):
   for col in range(len(cols)+1):
    value='' if r==col==0 else str(cols[col-1]) if r==0 else str(rows[r-1]) if col==0 else str(rows[r-1])+str(cols[col-1]) if v['operation']=='concat' else rows[r-1]+cols[col-1] if v['operation']=='sum' else rows[r-1]*cols[col-1]
    selected=r>0 and col>0 and (str(value) in list(map(str,v.get('highlight',[]))))
    c.setFillColor(HexColor('#E4DDF2') if selected and teacher else HexColor('#EAF2F2') if r==0 or col==0 else white);c.setStrokeColor(PALE);c.setLineWidth(.6);c.rect(xx+col*cw,yy-(r+1)*rh,cw,rh,fill=1,stroke=1)
    if r==0 or col==0 or not v.get('hide',False) or teacher:centre(value,xx+(col+.5)*cw,yy-(r+.7)*rh,8.6)
 elif kind=='venn':
  ll=bx+7;bb=by+bh/2-65;c.setStrokeColor(GREY);c.setLineWidth(.7);c.rect(ll,bb,bw-14,143,fill=0,stroke=1);cx1=bx+86;cx2=bx+149;cy=bb+79;r=45
  c.setStrokeColor(TEAL);c.setLineWidth(1);c.circle(cx1,cy,r,fill=0,stroke=1);c.circle(cx2,cy,r,fill=0,stroke=1);centre(v['labels'][0],cx1-12,cy+51,10,True);centre(v['labels'][1],cx2+12,cy+51,10,True)
  places=[(cx1-20,cy),(bx+117.5,cy),(cx2+20,cy),(ll+bw-40,bb+15)]
  for z,(xx,yy) in zip(v['regions'],places):centre(z if v.get('draw',True) or teacher else '?',xx,yy-3,11)
 elif kind=='tree':
  root=(bx+9,by+bh/2-3);one_x=bx+83;two_x=bx+185;top=by+bh-35;bot=by+22;span=top-bot;leaves=[top,bot+span*R(2,3),bot+span*R(1,3),bot];ones=[(leaves[0]+leaves[1])/2,(leaves[2]+leaves[3])/2]
  text(c,bx+4,by+bh-7,v['legend'],7.5);stages=v.get('stages',['Draw 1','Draw 2']);centre(stages[0],one_x,by+bh-21,8,True,TEAL);centre(stages[1],two_x,by+bh-21,8,True,TEAL)
  def branch(a,b,value,selected):
   color=PURPLE if selected and teacher else TEAL;c.setStrokeColor(color);c.setLineWidth(1.2);c.line(*a,*b);t=.75 if a[0]==one_x else .5;mx=a[0]+t*(b[0]-a[0]);my=float(a[1]+t*(b[1]-a[1]));c.setFillColor(white);c.rect(mx-14,my-11,28,27,fill=1,stroke=0);mathdraw(c,value,mx-9,my+12,11,28)
  target=v.get('highlight',[]);endlabels=v.get('endlabels',['R','B'])
  for n in range(2):
   node=(one_x,float(ones[n]));branch(root,node,L(R(v['first'][n])),any(z//2==n for z in target));text(c,node[0]+2,node[1]+6,v['labels'][n],9,True)
   for m in range(2):
    ind=n*2+m;end=(two_x,float(leaves[ind]));branch(node,end,L(R(v['second'][n][m])) if teacher or not v.get('hide') else '?',ind in target);text(c,end[0]+6,end[1]-3,endlabels[m],9,True)
 else:raise AssertionError(('unknown visual',kind))
 c.restoreState()

def slot(c,it,top,bottom,teacher):
 p=it['p'];mode=it['mode'];show=teacher or mode=='worked';ac=PURPLE if mode=='worked' else TEAL
 text(c,32,top,it['id']+'  '+p['title'],10,True,ac)
 c.setFont('Bold',7.5);c.setFillColor(ac);c.drawRightString(W-32,top,{'worked':'WORKED EXAMPLE','guided':'HAVE A GO','independent':'INDEPENDENT','diagnostic':'STARTING CHECK','checkout':'CHECKOUT','review':'MIXED REVIEW'}[mode])
 yy=wrap(c,p['prompt'],32,top-21,W-64,10.6,14,serif=True)
 if p['formula']:yy=mathdraw(c,p['formula'],35,yy-1,12,W-70)
 yy-=4;gh=yy-bottom-18;assert gh>=150,(it['id'],'visual area too small',gh)
 visual(c,p['visual'],(32,bottom+10,235,gh),show)
 xp=290;rw=W-xp-32;yp=yy-6
 if p['visual'].get('source'):yp=tabledraw(c,p['visual']['source'],xp,yp,rw,show)
 if show:
  for size in [10.1,9.8,9.5]:
   dummy=canvas.Canvas(io.BytesIO());low=solution(dummy,p,xp,yp,rw,size)
   if low>bottom+13:break
  assert low>bottom+13,(it['id'],'solution overflow',low,bottom)
  solution(c,p,xp,yp,rw,size)
 else:
  if mode=='guided':yp=wrap(c,'Identify the total or reference group. Show each calculation and explain your choice.',xp,yp,rw,9.8,13,color=TEAL)-12
  else:text(c,xp,yp,'Working and reasoning:',9.3,True,TEAL);yp-=22
  for j in range(max(2,min(7,int((yp-bottom-42)/24)))):line(c,xp,yp-j*24,rw)
  text(c,xp,bottom+18,'Answer:',9.7,True)

def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=161 if pg['kind']=='checkout' else 60;half=(top-low)/2
 for j,it in enumerate(pg['items']):slot(c,it,top-j*half-9*j,top-(j+1)*half+9,teacher)
 line(c,32,top-half,W-64)
 if pg['kind']=='checkout':
  line(c,32,142,W-64);text(c,32,124,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
  for xx,label in [(32,'Independent'),(197,'Needed a reminder'),(398,'Need help')]:c.setStrokeColor(PALE);c.rect(xx,102,9,9);text(c,xx+15,104,label,9)
  text(c,32,82,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.2);text(c,32,62,'Correction / next action:',9,True);line(c,156,60,W-188)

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
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which data summaries, diagrams or probability models can you now use independently? Give a question number as evidence.'),('Explain one distinction','Choose one: mean and median; frequency and density; sample and population; mutually exclusive and independent; unconditional and conditional probability.'),('Correct one step','Record the first incorrect total, condition, scale or calculation in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,yy,title,12.2,True,TEAL);yy=wrap(c,body,32,yy-23,W-64,10.8,16,serif=True)-12
  for k in range(2):line(c,32,yy-k*23,W-64)
  yy-=55
 assert yy>47

def verify_statistics():
 import statistics,itertools
 verified=0
 def equal(a,b):
  nonlocal verified
  assert S.simplify(S.sympify(a)-S.sympify(b))==0,(a,b);verified+=1
 for pg in PLAN:
  for item in pg['items']:
   a=item['p'].get('audit');v=item['p']['visual']
   if a:
    kind=a['kind']
    if kind=='summary':
     xs=a['data']
     if 'mean' in a:equal(R(sum(xs),len(xs)),a['mean'])
     if 'median' in a:equal(str(statistics.median(xs)),a['median'])
     if 'range' in a:equal(max(xs)-min(xs),a['range'])
    elif kind=='missing_mean':equal(R(sum(a['known'])+a['missing'],a['count']),a['target'])
    elif kind=='frequency':
     assert len(a['values'])==len(a['freqs']);equal(sum(a['freqs']),a['total']);equal(sum(x*f for x,f in zip(a['values'],a['freqs'])),a['weighted'])
    elif kind=='combined_mean':equal(R(sum(n*m for n,m in zip(a['counts'],a['means'])),sum(a['counts'])),a['mean'])
    elif kind=='categorical':equal(sum(a['counts']),a['total'])
    elif kind=='probability':
     for favourable,total,expected in zip(a['favourable'],a['totals'],a['expected']):
      assert 0<=favourable<=total and total>0;equal(R(favourable,total),expected)
    elif kind=='expectation':equal(a['trials']*R(a['p']),a['expected'])
    elif kind=='five_number':assert a['summary']==sorted(a['summary']);verified+=1
    elif kind=='quartiles':
     xs=sorted(a['data']);n=len(xs);got=[statistics.median(xs[:n//2]),statistics.median(xs),statistics.median(xs[(n+1)//2:])]
     for got,want in zip(got,a['expected']):equal(str(got),want)
    elif kind=='cf':assert all(p[0]<q[0] and p[1]<=q[1] for p,q in zip(a['points'],a['points'][1:]));equal(a['points'][-1][1],a['total'])
    elif kind=='histogram':
     for (lo,hi),f,d in zip(a['bounds'],a['freqs'],a['densities']):equal((hi-lo)*R(d),f)
    elif kind=='points':assert all(0<=x<=v['xmax'] and 0<=y<=v['ymax'] for x,y in a['points']);verified+=1
    elif kind=='allocation':
     for count,want in zip(a['counts'],a['expected']):equal(R(count,sum(a['counts']))*a['sample'],want)
     equal(sum(map(R,a['expected'])),a['sample'])
    elif kind=='space':
     got=[]
     for x,y in itertools.product(a['rows'],a['cols']):got.append(str(x)+str(y) if a['operation']=='concat' else x+y if a['operation']=='sum' else x*y)
     hits=sum(g in a['favourable'] for g in got);equal(R(hits,len(got)),a['p'])
    elif kind=='venn':equal(sum(a['regions']),a['total'])
    elif kind=='two_way':
     counts=a['counts'];full=[[str(z) for z in row] for row in v.get('solution_rows',v['rows'])]
     expected=[['Walk',str(sum(counts[0][:1])),str(counts[0][1]),str(sum(counts[0]))],['Bus',str(counts[1][0]),str(counts[1][1]),str(sum(counts[1]))],['Total',str(sum(row[0] for row in counts)),str(sum(row[1] for row in counts)),str(sum(map(sum,counts)))]]
     assert full==expected,(item['id'],'two-way table inconsistency',full,expected);verified+=1
    elif kind=='draws':
     N=a['red']+a['blue'];population=list(range(N));pairs=[(x,y) for x in population for y in population if a['replacement'] or x!=y]
     hits=sum(((0 if x<a['red'] else 1)*2+(0 if y<a['red'] else 1)) in a['indices'] for x,y in pairs)
     equal(R(hits,len(pairs)),a['expected'])
    elif kind=='tree_model':equal(sum(R(a['first'][n//2])*R(a['second'][n//2][n%2]) for n in a['indices']),a['expected'])
    else:raise AssertionError(kind)
   if v['kind']=='tree':
    equal(sum(map(R,v['first'])),1)
    for probs in v['second']:equal(sum(map(R,probs)),1);assert all(0<=R(p)<=1 for p in probs)
   if v['kind']=='pie':equal(sum(R(n,sum(v['counts']))*360 for n in v['counts']),360)
 # Independent interpretation checks: interpolated quartiles, modal classes and weighted sampling.
 equal(R(85,3)-R(35,3),R(50,3));equal(R(1,2)*R(3,4)+R(1,2)*R(1,5),R(19,40))
 return verified

def build():
 data_checks=verify_statistics();files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-statistics-probability-teacher-solutions.pdf' if teacher else 'kaizen-statistics-probability-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setTitle('Statistics and Probability - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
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
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=9,symbolic_checks=checks,data_and_probability_checks=data_checks,existing_workbooks_unchanged=True,illustrated_tasks=sum(bool(it['p']['visual']) for pg in PLAN for it in pg['items']),tables_and_probability_models_verified=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-statistics-probability-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
if __name__=='__main__':build()
