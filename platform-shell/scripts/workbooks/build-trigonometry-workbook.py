"""50-page trigonometry workbook, matching student/teacher editions.
Requires reportlab, Pillow, pypdf, matplotlib and sympy. Formula images render
at 450 dpi; all geometry and diagram labels are vector-drawn.
"""
from pathlib import Path
import os,sys,math,json,copy,hashlib,zipfile,importlib.util,re,io
os.environ.setdefault('MPLCONFIGDIR','/private/tmp/kaizen-trig-mpl')
if Path('/private/tmp/kaizen-trig-math-runtime').is_dir():sys.path.insert(0,'/private/tmp/kaizen-trig-math-runtime')
from matplotlib import mathtext,rcParams
from matplotlib.font_manager import FontProperties
import sympy as S
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor,white
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('angles_style',ROOT/'scripts/workbooks/build-angle-workbook.py');M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
C=M.C;W,H=M.W,M.H;INK=M.INK;TEAL=M.TEAL;PURPLE=M.PURPLE;GREY=M.GREY;PALE=M.PALE
OUT=ROOT/'output/pdf/trigonometry-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
TMP=ROOT/'tmp/pdfs/trigonometry-workbook';(TMP/'formulae').mkdir(parents=True,exist_ok=True)
rcParams['mathtext.fontset']='stix';rcParams['font.family']='STIXGeneral'
text=M.text;wrap=M.wrap;PLAN=[];CHECKS=[];TASKS=[];qn=en=0
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/workbooks').glob('*') if p.is_file()}
def deg(t):return math.radians(t)
def sn(t):return math.sin(deg(t))
def cs(t):return math.cos(deg(t))
def tn(t):return math.tan(deg(t))
def asin(x):return math.degrees(math.asin(x))
def acos(x):return math.degrees(math.acos(x))
def atan(x):return math.degrees(math.atan(x))
def sf(x):
 places=2-int(math.floor(math.log10(abs(x)))) if x else 2
 return f'{x:.{places}f}' if places>=0 else f'{round(x,places):.0f}'
def dp(x):return f'{x:.1f}'
def near(a,b):assert abs(float(a)-float(b))<1e-8,(a,b)
def line(c,x,y,w):C.seg(c,(x,y),(x+w,y),.5,PALE)
def mathdraw(c,formula,x,y,size=12,width=265):
 """Draw a math line at a top y, including true stacked fractions and radicals."""
 formula=re.sub(r'\\sqrt([0-9])',r'\\sqrt{\1}',formula)
 formula=re.sub(r'\\frac([0-9])([0-9])',r'\\frac{\1}{\2}',formula)
 formula=re.sub(r'\\frac([0-9])(?=\{)',r'\\frac{\1}',formula)
 formula=re.sub(r'(\\frac\{(?:[^{}]|\{[^{}]*\})*\})([0-9])',r'\1{\2}',formula)
 key=hashlib.sha256((formula+str(size)).encode()).hexdigest()[:20];p=TMP/'formulae'/f'{key}.png'
 if not p.exists():mathtext.math_to_image('$'+formula+'$',str(p),dpi=450,format='png',color='#1c2939',prop=FontProperties(size=size))
 im=Image.open(p);w,h=im.size;scale=.16;dw=w*scale;dh=h*scale
 if dw>width:dh*=width/dw;dw=width
 c.drawImage(ImageReader(im),x,y-dh,dw,dh,mask='auto')
 return y-dh-6

def problem(title,prompt,diagram,steps,answer,formula=None,checks=None):
 for a,b in checks or []:near(a,b)
 return dict(title=title,prompt=prompt,diagram=diagram,steps=steps,answer=answer,formula=formula)
def step(s,maths=None):return dict(text=s,math=maths)
def right(a,b,labels,angle=None,rot=0):return dict(kind='triangle',points=[[0,0],[b,0],[0,a]],sides=labels,angles=angle or {},right=0,rot=rot)
def tri(A,B,c,labels,anglelabels):
 # A=(0,0), B=(c,0), C chosen from exact angle geometry.
 h=c*sn(B)/sn(A+B);pts=[[0,0],[c,0],[h*cs(A),h*sn(A)]]
 return dict(kind='triangle',points=pts,sides=labels,angles=anglelabels,right=None,rot=0)

def pyth(i):
 cases=[('A right triangle',6,8,'hyp','Find the hypotenuse h. All lengths are in cm.'),('A ladder',5,13,'leg','A 13 m ladder reaches 5 m up a vertical wall. Find the horizontal distance d from its foot to the wall.'),('A rectangular screen',9,12,'hyp','A rectangular screen measures 9 cm by 12 cm. Find its diagonal d.'),('A ramp support',7,25,'leg','A ramp is 25 m long and rises 7 m vertically. Find its horizontal run r.'),('A square diagonal',11,11,'hyp','A square has side length 11 cm. Find its diagonal d.'),('A cable',4.5,7.5,'leg','A taut 7.5 m cable runs from the top of a 4.5 m pole to level ground. Find the distance d from pole to anchor.'),('A route across a field',15,20,'hyp','A walker goes 15 m east then 20 m north. Find the direct distance d from the starting point.'),('A frame',8,17,'leg','A right-triangular frame has hypotenuse 17 cm and one leg 8 cm. Find its other leg b.')]
 title,a,b,typ,prompt=cases[i%len(cases)]
 if typ=='hyp':
  val=math.hypot(a,b);d=right(a,b,{'01':str(b),'02':str(a),'12':'h' if i==0 else 'd'},rot=[0,90,-12,180][i%4]);expr=rf'h^2={a}^2+{b}^2';calc=rf'h=\sqrt{{{a*a+b*b:g}}}={sf(val)}'
 else:
  val=math.sqrt(b*b-a*a);d=right(a,val,{'01':'d' if i in [1,5] else ('r' if i==3 else 'b'),'02':str(a),'12':str(b)},rot=[0,0,12,0][i%4]);expr=rf'b^2={b}^2-{a}^2';calc=rf'b=\sqrt{{{b*b-a*a:g}}}={sf(val)}'
 unit='cm' if i in [0,2,4,7] else 'm'
 var='h' if i==0 else 'd' if i in [1,2,4,5,6] else 'r' if i==3 else 'b'
 # Use the same requested letter throughout every solution.
 expr=expr.replace('h',var).replace('b',var);calc=calc.replace('h',var).replace('b',var)
 return problem(title,prompt+' Give your answer to 3 significant figures.',d,[step('Identify the longest side: it is opposite the right angle.'),step('Use the square relation; subtract when a shorter side is unknown.',expr),step('Take the positive square root.',calc),step(f'{var} = {sf(val)} {unit}.')],f'{sf(val)} {unit}',checks=[(val*val,a*a+b*b if typ=='hyp' else b*b-a*a)])

def length(i):
 data=[('A support wire',32,12,'sin','opp'),('A roof brace',41,8,'cos','adj'),('A loading ramp',18,2.4,'tan','adj'),('A kite line',54,18,'sin','hyp'),('A sloping path',27,35,'cos','hyp'),('A tree shadow',38,9,'tan','opp'),('A roof rise',24,6.5,'tan','opp'),('A diving board brace',36,4.8,'cos','adj')]
 title,ang,g,ratio,target=data[i%8]
 if target=='opp':h=g if ratio=='sin' else g/cs(ang);b=h*cs(ang);a=h*sn(ang);val=a
 elif target=='adj':h=g if ratio=='cos' else g/sn(ang);b=h*cs(ang);a=h*sn(ang);val=b
 else:h=g/sn(ang) if ratio=='sin' else g/cs(ang);a=h*sn(ang);b=h*cs(ang);val=h
 labels={'01':'x' if target=='adj' else (str(g) if ratio=='tan' and target=='opp' or ratio=='cos' and target=='hyp' else ''),'02':'x' if target=='opp' else (str(g) if ratio=='tan' and target=='adj' or ratio=='sin' and target=='hyp' else ''),'12':'x' if target=='hyp' else (str(g) if ratio in ['sin','cos'] else '')}
 prompts=[f'A support wire makes {ang}° with level ground. Its length is {g} m. Find its vertical reach x.',f'A roof brace of length {g} m makes {ang}° with a horizontal beam. Find its horizontal reach x.',f'A ramp rises {g} m at {ang}° to the horizontal. Find its horizontal run x.',f'A kite is {g} m vertically above its anchor. Its line makes {ang}° with level ground. Find the taut line length x.',f'A sloping path has horizontal reach {g} m and inclination {ang}°. Find its length x.',f'A tree casts a {g} m shadow on level ground. The sun elevation is {ang}°. Find the tree height x.',f'A roof rises at {ang}° over a horizontal run of {g} m. Find its rise x.',f'A brace is {g} m long at {ang}° to a horizontal board. Find its horizontal reach x.']
 op=rf'\sin {ang}^\circ=\frac{{x}}{{{g}}}' if ratio=='sin' and target=='opp' else rf'\cos {ang}^\circ=\frac{{x}}{{{g}}}' if ratio=='cos' and target=='adj' else rf'\tan {ang}^\circ=\frac{{{g}}}{{x}}' if target=='adj' else rf'\sin {ang}^\circ=\frac{{{g}}}{{x}}' if ratio=='sin' else rf'\cos {ang}^\circ=\frac{{{g}}}{{x}}' if target=='hyp' else rf'\tan {ang}^\circ=\frac{{x}}{{{g}}}'
 rearr=rf'x={g}\,{ratio}\,{ang}^\circ' if target in ['opp','adj'] and not (ratio=='tan' and target=='adj') else rf'x=\frac{{{g}}}{{\{ratio}\,{ang}^\circ}}'
 return problem(title,prompts[i%8]+' Give x to 3 significant figures.',right(a,b,labels,{1:f'{ang}°'},rot=[0,0,0,-8,0,0,12,-12][i%8]),[step(f'Relative to {ang}°, identify opposite, adjacent and hypotenuse.'),step(f'Use the {ratio} ratio.',op),step('Rearrange before calculating.',rearr),step(f'x = {sf(val)} m (3 s.f.).')],f'{sf(val)} m',checks=[(a/b,tn(ang))])

def angles(i):
 cases=[('A ladder inclination',5,12,'tan'),('A roof pitch',7,25,'sin'),('A support strut',9,15,'cos'),('A wheelchair ramp',1.2,8,'tan'),('A flight path',3.5,8.2,'sin'),('A sloping beam',4.8,6.5,'cos'),('A steep trail',12,7,'tan'),('An error in calculator use',8,17,'sin')]
 title,u,v,ratio=cases[i%8]
 if ratio=='tan':a,b=u,v;h=math.hypot(a,b);value=atan(u/v);labels={'01':str(v),'02':str(u)}
 elif ratio=='sin':a,h=u,v;b=math.sqrt(h*h-a*a);value=asin(u/v);labels={'02':str(u),'12':str(v)}
 else:b,h=u,v;a=math.sqrt(h*h-b*b);value=acos(u/v);labels={'01':str(u),'12':str(v)}
 prompts=[f'A ladder reaches {u} m up a wall; its foot is {v} m from the wall. Find its angle x to level ground.',f'A roof brace is {v} m long and rises {u} m. Find its angle x to the horizontal.',f'A {v} m strut has horizontal reach {u} m. Find its angle x to the horizontal.',f'A ramp rises {u} m over a horizontal run of {v} m. Find its inclination x.',f'An aircraft is {u} km high and {v} km in a straight line from a ground station. Find its elevation x.',f'A beam is {v} m long with horizontal reach {u} m. Find its inclination x.',f'A trail rises {u} m over a horizontal distance of {v} m. Find its angle x.',f'A pupil takes the sine of the side ratio instead of using inverse sine. Explain the error and find the correct x.']
 return problem(title,prompts[i%8]+' Give the angle to 1 decimal place.',right(a,b,labels,{1:'x°'},rot=[0,10,-8,0,0,14,-10,0][i%8]),[step('Use degree mode. Identify the side pair relative to x.'),step('Write the trig ratio.',rf'\{ratio} x=\frac{{{u}}}{{{v}}}'),step('Use the inverse function, not the reciprocal.',rf'x=\{ratio}^{{-1}}\left(\frac{{{u}}}{{{v}}}\right)={dp(value)}^\circ')],f'{dp(value)}°',checks=[(dict(sin=sn,cos=cs,tan=tn)[ratio](value),u/v)])

def elevation(i):
 cases=[('A flagpole',28,14,0,'height'),('A boat from a cliff',36,42,0,'distance'),('A surveyor and a tower',31,25,1.6,'height'),('A drone above a marker',52,30,0,'distance'),('A camera and a balcony',24,18,1.5,'height'),('Two observation points',32,49,12,'two'),('A lighthouse',41,65,0,'distance'),('A building from a park',35,22,0,'height')]
 title,t,g,eye,typ=cases[i%8]
 if typ=='height':d=g;rise=d*tn(t);val=rise+eye;h=rise;prompt=f'From {"an eye height of "+str(eye)+" m" if eye else "level ground"}, the elevation of the top is {t}°. The horizontal distance to its base is {d} m. Find the total vertical height h.';steps=[step('The elevation is measured from the horizontal.',rf'\tan {t}^\circ=\frac{{r}}{{{d}}}'),step('Find the vertical rise above the observation level.',rf'r={d}\tan {t}^\circ={sf(rise)}')]
 elif typ=='distance':h=g;d=h/tn(t);val=d;prompt=f'The observer is {h} m vertically above a level target. The angle of depression is {t}°. Find the horizontal distance d to the target.';steps=[step('Parallel horizontals make the angle of elevation equal to the depression.'),step('The opposite side is the vertical height.',rf'\tan {t}^\circ=\frac{{{h}}}{{d}}'),step('Rearrange.',rf'd=\frac{{{h}}}{{\tan {t}^\circ}}={sf(d)}')]
 else:
  # First angle t=32°, second g=49°, baseline between observations eye=12 m.
  d=eye*tn(t)/(tn(g)-tn(t));h=d*tn(g);val=h
  prompt=f'Two observation points are {eye} m apart on level ground, on the same side of a tower. The elevations are {t}° at the farther point and {g}° at the nearer point. Find the tower height h.'
  steps=[step('Let d be the nearer horizontal distance.',rf'h=d\tan {g}^\circ=(d+{eye})\tan {t}^\circ'),step('Collect the terms in d.',rf'd=\frac{{{eye}\tan {t}^\circ}}{{\tan {g}^\circ-\tan {t}^\circ}}'),step('Use the nearer triangle, retaining the unrounded distance.',rf'h=d\tan {g}^\circ={sf(h)}')]
 if typ=='distance':
  prompt={1:f'From a {h:g} m high cliff, a coastguard sees a boat at depression {t}°. Find the horizontal distance d from the cliff to the boat.',3:f'A drone hovers {h:g} m above level ground. The depression to a marker is {t}°. Find the horizontal distance d to the marker.',6:f'A lighthouse viewing point is {h:g} m above sea level. The depression to a buoy is {t}°. Find the horizontal distance d to the buoy.'}[i]
 if typ=='height':
  if eye:steps.append(step('Add the eye height only after finding the rise.',rf'h=r+{eye}={sf(val)}'))
  else:steps.append(step(f'h = {sf(val)} m.'))
 dgm=dict(kind='elevation',d=d,h=h,eye=eye if typ=='height' else 0,angle=t,typ=typ,nearangle=g if typ=='two' else None,gap=eye if typ=='two' else 0)
 return problem(title,prompt+' Give your answer to 3 significant figures.',dgm,steps+[step(f'Answer: {sf(val)} m (3 s.f.).')],f'{sf(val)} m',checks=[(h/d,tn(g) if typ=='two' else tn(t))])

def sine(i):
 if i==5:
  A=30;a=8;b=12;s=b*sn(A)/a;B=asin(s);other=180-B
  p=problem('Two possible triangles','In triangle ABC, A = 30°, a = 8 cm and b = 12 cm. Find both possible values of B to 1 decimal place. Explain why both are valid.',tri(A,B,8*sn(180-A-B)/sn(A),{'12':'8','02':'12'},{0:'30°',1:'B°'}),[step('Use the sine rule.',r'\sin B=\frac{12\sin30^\circ}{8}=0.75'),step('Find the principal angle and its supplement.',rf'B_1={dp(B)}^\circ,\quad B_2=180^\circ-B_1={dp(other)}^\circ'),step('Both give A + B < 180°, so both leave a positive third angle.')],f'{dp(B)}° or {dp(other)}°',checks=[(sn(B),s),(sn(other),s)])
  p['diagram']['note']='One possible configuration; do not infer angle type from the sketch.'
  return p
 if i in [2,6]:
  return sine_angle_case(i)
 A,B,a=[(38,67,12),(47,78,18),(42,61,13),(64,49,25),(35,92,16),(30,60,8),(58,73,21),(72,43,14)][i%8];cv=180-A-B;b=a*sn(B)/sn(A);cc=a*sn(cv)/sn(A)
 prompts=[f'A triangular plot has A = {A}°, B = {B}° and a = {a} m. Find side b.',f'Two paths meet at C. A triangular route has A = {A}°, B = {B}° and BC = {a} m. Find AC.', '',f'A triangular sail has angles A = {A}° and B = {B}°, with BC = {a} cm. Find AB.',f'A triangle has A = {A}°, B = {B}° and a = {a} cm. A pupil reverses the sine ratio when finding b. Write the correct formula and find b.', '', '', f'A triangular garden has A = {A}°, B = {B}° and BC = {a} m. Find its perimeter.']
 target='c' if i==3 else 'perimeter' if i==7 else 'b';val=cc if target=='c' else a+b+cc if target=='perimeter' else b;unit='cm' if i in [3,4] else 'm'
 labels={'12':str(a),'02':'b' if target!='c' else '', '01':'c' if target=='c' else ''};st=[step('Match each side with its opposite angle.'),step('Use the sine rule.',rf'\frac{{a}}{{\sin A}}=\frac{{b}}{{\sin B}}=\frac{{c}}{{\sin C}}')]
 if target=='c':st+=[step('Find the third angle.',rf'C=180^\circ-{A}^\circ-{B}^\circ={cv}^\circ'),step('Calculate the required side.',rf'c=\frac{{{a}\sin {cv}^\circ}}{{\sin {A}^\circ}}={sf(cc)}')]
 else:st+=[step('Rearrange for b.',rf'b=\frac{{{a}\sin {B}^\circ}}{{\sin {A}^\circ}}={sf(b)}')]
 if target=='perimeter':st+=[step('Find the third angle, then side c.',rf'C={cv}^\circ,\quad c=\frac{{{a}\sin {cv}^\circ}}{{\sin {A}^\circ}}={sf(cc)}'),step('Add all three unrounded sides.',rf'P=a+b+c={sf(val)}')]
 return problem('Sine rule: '+target,prompts[i%8]+' Give your answer to 3 significant figures.',tri(A,B,cc,labels,{0:f'{A}°',1:f'{B}°'}),st+[step(f'Answer: {sf(val)} {unit}.')],f'{sf(val)} {unit}',checks=[(b/sn(B),a/sn(A))])
def sine_angle_case(i):
 A,a,b,obtuse=(42,13,16,False) if i==2 else (35,12,18,True)
 principal=asin(b*sn(A)/a);B=180-principal if obtuse else principal;cc=a*sn(180-A-B)/sn(A)
 return problem('Choose the valid angle',f'In triangle ABC, A = {A}°, a = {a} cm and b = {b} cm. B is {"obtuse" if obtuse else "acute"}. Find B to 1 decimal place.',tri(A,B,cc,{'12':str(a),'02':str(b)},{0:f'{A}°',1:'B°'}),[step('Pair a with A, and b with B.',rf'\sin B=\frac{{{b}\sin {A}^\circ}}{{{a}}}'),step('Find the principal angle.',rf'B_0=\sin^{{-1}}\left(\frac{{{b}\sin {A}^\circ}}{{{a}}}\right)={dp(principal)}^\circ'),step('Use the stated angle type.',rf'B=180^\circ-B_0={dp(B)}^\circ' if obtuse else rf'B=B_0={dp(B)}^\circ')],f'{dp(B)}°',checks=[(sn(B)/b,sn(A)/a)])

def cosine(i):
 if i in [2,6]:
  a,b,c=(7,9,13) if i==2 else (8,11,14);A=acos((b*b+c*c-a*a)/(2*b*c));B=acos((a*a+c*c-b*b)/(2*a*c));Cv=180-A-B
  return problem('Find an angle from three sides',f'Triangle ABC has a = {a} cm, b = {b} cm and c = {c} cm. Find angle C to 1 decimal place.',tri(A,B,c,{'12':str(a),'02':str(b),'01':str(c)},{2:'C°'}),[step('All three sides are known: use the cosine rule.'),step('Rearrange to isolate the cosine.',rf'\cos C=\frac{{{a}^2+{b}^2-{c}^2}}{{2\times {a}\times {b}}}'),step('Use the inverse cosine.',rf'C=\cos^{{-1}}\left(\frac{{{a*a+b*b-c*c}}}{{{2*a*b}}}\right)={dp(Cv)}^\circ')],f'{dp(Cv)}°',checks=[(c*c,a*a+b*b-2*a*b*cs(Cv))])
 a,b,Cv=[(8,11,52),(14,19,108),(7,9,80),(9,13,37),(12,17,64),(15,22,118),(8,11,90),(16,21,73)][i%8];c=math.sqrt(a*a+b*b-2*a*b*cs(Cv));A=acos((b*b+c*c-a*a)/(2*b*c));B=180-A-Cv;area=.5*a*b*sn(Cv)
 if i in [3,7]:
  prompt=f'Two sides of a triangular {"sail" if i==3 else "plot"} are {a} m and {b} m, with included angle {Cv}°. Find its area'+(' and perimeter.' if i==7 else '.')
  st=[step('The given angle lies between the two known sides.',rf'K=\frac{{1}}{{2}}ab\sin C'),step('Substitute without rounding intermediate values.',rf'K=\frac{{1}}{{2}}\times {a}\times {b}\sin {Cv}^\circ={sf(area)}')]
  ans=f'{sf(area)} m²'
  if i==7:st+=[step('Use the cosine rule for the third side.',rf'c=\sqrt{{{a}^2+{b}^2-2\times {a}\times {b}\cos {Cv}^\circ}}={sf(c)}'),step('Add all three sides.',rf'P={a}+{b}+c={sf(a+b+c)}')];ans+=f'; perimeter {sf(a+b+c)} m'
  return problem('Area and an included angle',prompt+' Give answers to 3 significant figures.',tri(A,B,c,{'12':str(a),'02':str(b)},{2:f'{Cv}°'}),st+[step(ans)],ans,checks=[(2*area,a*b*sn(Cv))])
 context=['Two paths of lengths','Two metal struts of lengths','','','','A pupil incorrectly omits the cosine term. Two sides have lengths','',''][i%8]
 prompt=f'{context or "Two sides have lengths"} {a} m and {b} m, meeting at {Cv}°. Find the distance c between their other ends.'
 if i==4:prompt=f'A triangular frame has sides {a} m and {b} m with included angle {Cv}°. Explain why Pythagoras cannot be used directly, then find the third side c.'
 return problem('Cosine rule: a missing side',prompt+' Give c to 3 significant figures.',tri(A,B,c,{'12':str(a),'02':str(b),'01':'c'},{2:f'{Cv}°'}),[step('The included angle is known; the triangle is not right-angled.',r'c^2=a^2+b^2-2ab\cos C'),step('Substitute all three known values.',rf'c^2={a}^2+{b}^2-2\times {a}\times {b}\cos {Cv}^\circ'),step('Take the positive square root.',rf'c=\sqrt{{{c*c:.6f}}}={sf(c)}'),step(f'c = {sf(c)} m.')],f'{sf(c)} m',checks=[(c*c,a*a+b*b-2*a*b*cs(Cv))])

def spatial(i):
 if i in [3,5]:
  side,h=(12,8) if i==3 else (10,12);half=side/2
  if i==3:val=atan(h/half);run=half;target='face';description='the angle between the sloping face and the base, measured in triangle SOM. M is the midpoint of AB'
  else:run=side/math.sqrt(2);val=atan(h/run);target='edge';description='the angle between edge SA and the base, measured in triangle SOA'
  sl=math.hypot(h,run)
  return problem('A right square-based pyramid',f'A right square-based pyramid has base side {side} cm and perpendicular height SO = {h} cm. O is the centre of the square. Find {description}. Give the angle to 1 decimal place.',dict(kind='pyramid',side=side,h=h,target=target,note=f'SO = {h} cm. The base is a square. Not drawn to scale.'),[step('The perpendicular from S meets the centre O of the square.'),step('Find the horizontal distance in the correct vertical section.',rf'OM=\frac{{{side}}}{{2}}={run:g}' if target=='face' else rf'OA=\frac{{{side}\sqrt{{2}}}}{{2}}={sf(run)}'),step('Use tangent in the highlighted right triangle.',rf'\tan\theta=\frac{{{h}}}{{{run:.6f}}}'),step('Use the unrounded horizontal distance.',rf'\theta=\tan^{{-1}}\left(\frac{{{h}}}{{{run:.6f}}}\right)={dp(val)}^\circ')],f'{dp(val)}°',checks=[(tn(val),h/run)])
 l,w,h=[(9,12,8),(8,15,10),(6,8,12),(12,12,8),(7,24,18),(10,10,12),(10,6,9),(5,12,7)][i%8];base=math.hypot(l,w);diag=math.sqrt(l*l+w*w+h*h)
 target='angle' if i in [1,4] else 'vertical' if i==2 else 'both' if i==7 else 'diagonal'
 if target in ['angle','both']:val=atan(h/base);ans=f'{dp(val)}°';prompt='Find the angle between AG and the base plane ABCD.'
 elif target=='vertical':val=atan(base/h);ans=f'{dp(val)}°';prompt='Find angle AGC, between the space diagonal AG and the vertical edge GC.'
 else:val=diag;ans=f'{sf(val)} cm';prompt='Find the space diagonal AG.'
 if target=='both':ans=f'AG = {sf(diag)} cm; angle {dp(val)}°';prompt='Find AG, then the angle between AG and the base plane ABCD.'
 st=[step('First work in the base rectangle ABCD.',rf'AC=\sqrt{{{l}^2+{w}^2}}={sf(base)}')]
 if target in ['diagonal','both']:st+=[step('Then use the right triangle ACG.',rf'AG=\sqrt{{AC^2+{h}^2}}={sf(diag)}')]
 if target in ['angle','both']:st+=[step('The projection of AG onto the base is AC: the required angle is GAC.',rf'\theta=\tan^{{-1}}\left(\frac{{{h}}}{{AC}}\right)={dp(val)}^\circ')]
 if target=='vertical':st+=[step('At G, the opposite side is AC and the adjacent side is GC.',rf'\theta=\tan^{{-1}}\left(\frac{{AC}}{{{h}}}\right)={dp(val)}^\circ')]
 return problem('A cuboid: '+target,f'ABCDEFGH is a cuboid. AB = {l} cm, BC = {w} cm and CG = {h} cm. '+prompt+' Give lengths to 3 significant figures and angles to 1 decimal place.',dict(kind='cuboid',l=l,w=w,h=h,target=target),st+[step(ans)],ans,checks=[(diag*diag,l*l+w*w+h*h)])

def exact(i):
 entries=[('Use the 45° triangle',r'\sin45^\circ',S.sqrt(2)/2),('Use the 30° triangle',r'\cos30^\circ',S.sqrt(3)/2),('Compare two ratios',r'\frac{\sin30^\circ}{\cos60^\circ}',S.Integer(1)),('Combine exact values',r'2\sin60^\circ-\cos30^\circ',S.sqrt(3)/2),('Use a tangent ratio',r'\tan30^\circ',S.sqrt(3)/3),('An exact missing length',r'12\cos45^\circ',6*S.sqrt(2)),('Spot the approximation',r'\sin60^\circ\cos30^\circ',S.Rational(3,4)),('Keep the answer exact',r'\tan60^\circ+\tan30^\circ',4*S.sqrt(3)/3)]
 title,formula,val=entries[i%8];angle=45 if i in [0,5] else 30;a=1;b=1 if angle==45 else math.sqrt(3);d=right(a,b,{'01':'1' if angle==45 else '√3','02':'1','12':'√2' if angle==45 else '2'},{1:f'{angle}°'})
 prompt='Evaluate the expression below exactly, without a calculator. Give a simplified surd or fraction.'
 if i==5:prompt='A 12 cm cable makes 45° with a horizontal beam. Find its horizontal reach exactly; do not use a decimal approximation.';d=right(12/math.sqrt(2),12/math.sqrt(2),{'01':'x','12':'12 cm'},{1:'45°'})
 if i==6:prompt='A pupil replaces both factors below by 0.87 before multiplying. Explain why this loses exactness, then calculate the exact value.'
 st=[step('Use the special right triangles, retaining exact ratios.',r'\sin30^\circ=\frac12,\quad\cos30^\circ=\frac{\sqrt3}{2}' if angle==30 else r'\sin45^\circ=\cos45^\circ=\frac{\sqrt2}{2}'),step('Substitute the exact values and simplify.',[r'\frac{1}{\sqrt{2}}=\frac{\sqrt{2}}{2}',r'\cos30^\circ=\frac{\sqrt{3}}{2}',r'\frac{\frac12}{\frac12}=1',r'2\times\frac{\sqrt{3}}2-\frac{\sqrt{3}}2=\frac{\sqrt{3}}2',r'\frac{1}{\sqrt{3}}=\frac{\sqrt{3}}3',r'12\times\frac{\sqrt{2}}2=6\sqrt{2}',r'\frac{\sqrt{3}}2\times\frac{\sqrt{3}}2=\frac34',r'\sqrt{3}+\frac{\sqrt{3}}3=\frac{4\sqrt{3}}3'][i%8]),step('A surd or exact fraction is required; a rounded decimal is not an exact answer.')]
 # Numeric cross-check against independently evaluated trigonometric expressions.
 expr=[sn(45),cs(30),sn(30)/cs(60),2*sn(60)-cs(30),tn(30),12*cs(45),sn(60)*cs(30),tn(60)+tn(30)][i%8]
 return problem(title,prompt,d,st,S.latex(val)+(r'\ \mathrm{cm}' if i==5 else ''),formula,checks=[(float(val),expr)])

def ratios(i):
 # Input ratio, domain and exact signed results. Domains determine the sign.
 a,b=[(2,3),(5,13),(3,5),(7,25),(4,5),(3,4),(2,3),(8,17)][i%8]
 if i in [0,1,4,6]:
  cosv=S.Rational(a,b);sinv=S.sqrt(1-cosv*cosv)
  domain='x is acute' if i in [0,1] else '270° < x < 360°' if i==4 else '0° < x < 360°'
  negative=i==4
  if negative:sinv=-sinv
  formula=rf'\cos x=\frac{{{a}}}{{{b}}}'
  ans=(r'\pm '+S.latex(sinv)) if i==6 else S.latex(sinv)
  prompt=f'Given the ratio below and {domain}, find sin x exactly.'+(' Give both possible values and explain why the sign is not fixed.' if i==6 else '')
  st=[step('Use the Pythagorean identity.',r'\sin^2x+\cos^2x=1'),step('Substitute and subtract.',rf'\sin^2x=1-\left(\frac{{{a}}}{{{b}}}\right)^2={S.latex(1-cosv*cosv)}'),step('Take a square root, then use the stated domain for the sign.',r'\sin x='+ans)]
  if i==6:st.append(step('Cosine is positive in quadrants I and IV, where sine has opposite signs.'))
  val=ans;opp=float(abs(sinv)*b);adj=a;hyp=b
 elif i in [2,3,7]:
  sinv=S.Rational(a,b);cosv=S.sqrt(1-sinv*sinv);negative=i==3
  if negative:cosv=-cosv
  domain='90° < x < 180°' if negative else 'x is acute';formula=rf'\sin x=\frac{{{a}}}{{{b}}}'
  want='tan' if i==7 else 'cos';value=S.simplify(sinv/cosv) if want=='tan' else cosv
  prompt=f'Given the ratio below and {domain}, find {want} x exactly.'
  st=[step('Use the identity and choose the correct sign.',rf'\cos x={"-" if negative else ""}\sqrt{{1-\left(\frac{{{a}}}{{{b}}}\right)^2}}={S.latex(cosv)}')]
  if want=='tan':st+=[step('Divide sine by cosine.',r'\tan x=\frac{\sin x}{\cos x}='+S.latex(value))]
  val=S.latex(value);opp=a;adj=float(abs(cosv)*b);hyp=b
 else:
  formula=r'\tan x=\frac34';sinv=S.Rational(3,5);cosv=S.Rational(4,5)
  prompt='x is acute. Given the ratio below, find both sin x and cos x exactly.'
  st=[step('Use a right triangle with opposite 3 and adjacent 4.',r'h=\sqrt{3^2+4^2}=5'),step('Write each ratio using the hypotenuse.',r'\sin x=\frac35,\quad\cos x=\frac45')];val=r'\sin x=\frac35,\quad\cos x=\frac45';opp=3;adj=4;hyp=5
 # Reference triangle shows magnitudes; a quadrant note prevents sign confusion.
 d=right(opp,adj,{'01':str(a) if i in [0,1,4,6] else '?','02':str(a) if i in [2,3,7] else '?','12':str(b) if i!=5 else '?'},{1:'α'})
 if i==5:d=right(3,4,{'01':'4','02':'3','12':'?'},{1:'x'})
 if i in [3,4,6]:d['note']='Reference triangle: positive lengths, not signed coordinates.'
 elif i!=5:d['angles']={1:'x'}
 for v in [sinv,cosv]:assert float(abs(v))<=1+1e-9
 near(float(sinv*sinv+cosv*cosv),1)
 return problem('Recover another trig ratio',prompt,d,st,val,formula,checks=[(hyp*hyp,opp*opp+adj*adj)])

def diagnostic():
 h=25;angle=atan(8/15);A=50;B=70;a=9;b=a*sn(B)/sn(A);c=a*sn(60)/sn(A)
 return [problem('Find a hypotenuse','A right triangle has legs 7 cm and 24 cm. Find h. Give a reason for your method.',right(7,24,{'01':'24','02':'7','12':'h'}),[step('The marked angle is 90°.',r'h^2=7^2+24^2=625'),step('Take the positive square root.',r'h=25')],'25 cm'),problem('Choose a ratio','A 10 m wire makes 30° with level ground. Find its vertical reach h to 3 significant figures.',right(5,5*math.sqrt(3),{'12':'10','02':'h'},{1:'30°'}),[step('Use sine: the unknown is opposite the marked angle.',r'\sin30^\circ=\frac{h}{10}'),step('Multiply by 10.',r'h=10\sin30^\circ=5')],'5.00 m'),problem('Find an inclination','A slope rises 8 m over a horizontal distance of 15 m. Find its inclination x to 1 decimal place.',right(8,15,{'01':'15','02':'8'},{1:'x°'}),[step('Use the opposite and adjacent sides.',r'\tan x=\frac{8}{15}'),step('Use inverse tangent in degree mode.',rf'x=\tan^{{-1}}\left(\frac8{{15}}\right)={dp(angle)}^\circ')],f'{dp(angle)}°'),problem('Match opposite pairs','Triangle ABC has A = 50°, B = 70° and a = 9 cm. Find b to 3 significant figures.',tri(A,B,c,{'12':'9','02':'b'},{0:'50°',1:'70°'}),[step('Match a with angle A and b with B.',r'\frac{b}{\sin70^\circ}=\frac9{\sin50^\circ}'),step('Rearrange.',rf'b=\frac{{9\sin70^\circ}}{{\sin50^\circ}}={sf(b)}')],f'{sf(b)} cm')]

def combination(i):
 if i in [0,4]:
  l,w,h=(12,9,4) if i==0 else (16,12,9);base=math.hypot(l,w);diag=math.hypot(base,h);t=atan(h/base)
  return problem('A cable across a rectangular base',f'A cuboid frame has AB = {l} m, BC = {w} m and CG = {h} m. Find the cable length AG and its angle to the base plane. Give the length to 3 significant figures and the angle to 1 decimal place.',dict(kind='cuboid',l=l,w=w,h=h,target='both'),[step('Find the base diagonal first.',rf'AC=\sqrt{{{l}^2+{w}^2}}={sf(base)}'),step('Find the space diagonal in right triangle ACG.',rf'AG=\sqrt{{AC^2+{h}^2}}={sf(diag)}'),step('The angle to the plane is GAC, using its horizontal projection AC.',rf'\theta=\tan^{{-1}}\left(\frac{{{h}}}{{AC}}\right)={dp(t)}^\circ')],f'{sf(diag)} m; {dp(t)}°')
 if i in [1,5]:
  a,b,t=(10,14,68) if i==1 else (13,20,112);c=math.sqrt(a*a+b*b-2*a*b*cs(t));A=acos((b*b+c*c-a*a)/(2*b*c));B=180-A-t;area=.5*a*b*sn(t)
  return problem('Two jobs, two formulas',f'A triangular plot has sides {a} m and {b} m with included angle {t}°. Find its third side and its area, both to 3 significant figures. Explain why the two methods differ.',tri(A,B,c,{'12':str(a),'02':str(b),'01':'c'},{2:f'{t}°'}),[step('Use the cosine rule for the opposite side.',rf'c=\sqrt{{{a}^2+{b}^2-2\times {a}\times {b}\cos {t}^\circ}}={sf(c)}'),step('Use the included angle and the two given sides for area.',rf'K=\frac12\times {a}\times {b}\sin {t}^\circ={sf(area)}'),step('One calculation finds a length; the other measures area.')],f'{sf(c)} m; {sf(area)} m²')
 if i in [2,6]:
  d,t,eye=(26,34,1.55) if i==2 else (32,29,1.7);rise=d*tn(t);h=rise+eye
  return problem('An observer is not at ground level',f'An observer has eye height {eye} m. The top of a vertical tower is at elevation {t}°, with horizontal distance {d} m to its base. Find the total tower height to 3 significant figures.',dict(kind='elevation',d=d,h=rise,eye=eye,angle=t,typ='height'),[step('The opposite side is the rise above eye level, not the whole tower.',rf'r={d}\tan {t}^\circ'),step('Add the eye height using the unrounded rise.',rf'h={d}\tan {t}^\circ+{eye}={sf(h)}')],f'{sf(h)} m')
 if i==3:
  return problem('Can the sign be assumed?','A pupil makes the claim below. Explain the missing assumption. Give the correct sine value if 270° < x < 360°.',right(4,3,{'01':'3','02':'4','12':'5'},{1:'α'}),[step('The identity determines the magnitude, not the sign.',r'\sin^2x=1-\frac9{25}=\frac{16}{25}'),step('In quadrant IV, sine is negative.',r'\sin x=-\frac45'),step('The positive answer is correct for an acute x, but not for every x.')],r'-\frac45',r'\cos x=\frac35\quad\Rightarrow\quad\sin x=\frac45')
 if i==7:
  A,B,a=35,80,12;cc=a*sn(65)/sn(35);b=a*sn(80)/sn(35)
  return problem('A non-right triangle',f'A triangular sail has A = {A}°, B = {B}° and BC = {a} cm. Find angle C and side AC. Give the side to 3 significant figures.',tri(A,B,cc,{'12':str(a),'02':'b'},{0:'35°',1:'80°'}),[step('Find the third angle.',r'C=180^\circ-35^\circ-80^\circ=65^\circ'),step('Pair opposite sides and angles.',r'b=\frac{12\sin80^\circ}{\sin35^\circ}='+sf(b))],f'65°; {sf(b)} cm')
 if i==8:
  a,b=7,25;hyp=math.hypot(a,b);t=atan(a/b)
  return problem('A ladder: length and angle','A ladder reaches 7 m up a wall. Its foot is 25 m from the wall on level ground. Find its length to 3 significant figures and its inclination to 1 decimal place.',right(a,b,{'01':'25','02':'7','12':'L'},{1:'x°'}),[step('The wall and ground are perpendicular.',rf'L=\sqrt{{7^2+25^2}}={sf(hyp)}'),step('Use tangent for the angle to the ground.',rf'x=\tan^{{-1}}\left(\frac7{{25}}\right)={dp(t)}^\circ')],f'{sf(hyp)} m; {dp(t)}°')
 return problem('Ratios and exact values','Given the ratio below and 90° < x < 180°, find sin x and tan x exactly. Then evaluate 2 sin 30° + cos 60° exactly.',right(4,3,{'01':'3','02':'4','12':'5'},{1:'α'}),[step('The reference triangle gives magnitudes; the quadrant gives signs.',r'\sin x=+\sqrt{1-\frac9{25}}=\frac45'),step('Cosine is negative in quadrant II.',r'\tan x=\frac{\sin x}{\cos x}=-\frac43'),step('Use the exact special-angle values.',r'2\sin30^\circ+\cos60^\circ=2\times\frac12+\frac12=\frac32')],r'\sin x=\frac45,\quad\tan x=-\frac43;\quad\frac32',r'\cos x=-\frac35')

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 it=dict(mode=mode,id=ident,p=p)
 if mode!='worked':TASKS.append(it)
 return it
def add(section,title,goal,items=None,kind='questions',**more):
 pg=dict(page=len(PLAN)+1,section=section,title=title,goal=goal,items=items or [],kind=kind,**more);PLAN.append(pg);return pg
add('WELCOME','Trigonometry','From triangles to spatial reasoning',kind='cover')
add('YOUR ROUTE','A manageable path','Work from the right triangle to unfamiliar situations.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Use a scientific calculator in degree mode unless an exact answer is requested.',kind='how')
diag=diagnostic()
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Choose a method','Try independently. Include a diagram-based reason for choosing each formula.',[entry('diagnostic',p) for p in diag[j*2:j*2+2]])
sections=[('01 · PYTHAGORAS','Pythagoras',pyth,'Square the sides, then take a positive square root.'),('02 · RIGHT-TRIANGLE LENGTHS','SOHCAHTOA: lengths',length,'Label opposite, adjacent and hypotenuse relative to the given angle.'),('03 · RIGHT-TRIANGLE ANGLES','SOHCAHTOA: angles',angles,'Find the ratio, then use the inverse trig function.'),('04 · ELEVATION & DEPRESSION','Elevation and depression',elevation,'Measure from the horizontal; account for eye height and linked triangles.'),('05 · SINE RULE','The sine rule',sine,'Match opposite pairs. Check whether a second angle is possible.'),('06 · COSINE RULE & AREA','Cosine rule and triangle area',cosine,'Distinguish a missing side, a missing angle and an area calculation.'),('07 · THREE DIMENSIONS','3D trigonometry',spatial,'Identify a flat right triangle inside the solid before calculating.'),('08 · EXACT VALUES','Exact values and surds',exact,'Use special triangles; keep fractions and roots exact.'),('09 · CONNECTING RATIOS','From one ratio to another',ratios,'Use an identity or reference triangle; choose signs from the domain.')]
for sec,title,fn,goal in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it',goal,[entry('worked',fn(0)),entry('guided',fn(1))])
 add(sec,'Practise and explain',goal,[entry('independent',fn(2)),entry('independent',fn(3))])
 add(sec,'Choose the next step',goal,[entry('independent',fn(4)),entry('independent',fn(5))])
 pg=add(sec,'Section checkout','Try independently. Check only after you have completed both questions.',[entry('checkout',fn(6)),entry('checkout',fn(7))],kind='checkout',revisit=start)
 CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Decide which formula belongs to each step. Keep intermediate values unrounded.',[entry('review',combination(i)) for i in range(2*j,2*j+2)])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently before checking. Give the requested accuracy and units.',[entry('review',combination(i)) for i in range(4+2*j,6+2*j)])
 FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Check a method as well as a number.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Use the teacher edition to understand any mismatch.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Make a judgment after checking your work, not before.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one next action, rather than a long list.',kind='reflection')
assert len(PLAN)==50 and qn==77 and en==9,(len(PLAN),qn,en)

# Check every numerical triangle label against its construction, independently
# of the worked-solution text. 3D sketches are projections, not metric drawings.
label_checks=0
for pg in PLAN:
 for it in pg['items']:
  d=it['p']['diagram']
  if d['kind']!='triangle':continue
  pts=d['points']
  for key,lab in d['sides'].items():
   val=None
   if re.fullmatch(r'[0-9.]+(?: cm)?',str(lab)):val=float(str(lab).split()[0])
   elif lab in ['√2','√3']:val=math.sqrt(int(lab[1:]))
   if val is not None:
    a,b=[pts[int(k)] for k in key];near(math.dist(a,b),val);label_checks+=1
  for vertex,lab in d['angles'].items():
   if re.fullmatch(r'[0-9.]+°',lab):
    a,b=[pts[k] for k in range(3) if k!=vertex];o=pts[vertex];u=[a[j]-o[j] for j in [0,1]];v=[b[j]-o[j] for j in [0,1]]
    value=acos(sum(u[j]*v[j] for j in [0,1])/(math.hypot(*u)*math.hypot(*v)));near(value,float(lab[:-1]));label_checks+=1

# ---- Native diagram drawing: keep labels outside edges and angles inside arcs. ----
def mapped(points,box,rot=0):
 theta=deg(rot);pts={k:(x*math.cos(theta)-y*math.sin(theta),x*math.sin(theta)+y*math.cos(theta)) for k,(x,y) in points.items()}
 xs=[p[0] for p in pts.values()];ys=[p[1] for p in pts.values()];x,y,w,h=box
 scale=min((w-68)/max(max(xs)-min(xs),1e-9),(h-58)/max(max(ys)-min(ys),1e-9));cx=(min(xs)+max(xs))/2;cy=(min(ys)+max(ys))/2
 return {k:(x+w/2+(a-cx)*scale,y+h/2+(b-cy)*scale) for k,(a,b) in pts.items()}
def vector(a,b):return (b[0]-a[0],b[1]-a[1])
def unit(v):l=math.hypot(*v);return (v[0]/l,v[1]/l)
def label(c,pos,s,size=10,color=INK):
 c.setFont('Body',size);c.setFillColor(color);c.drawCentredString(pos[0],pos[1]-size*.33,str(s))
def edge(c,a,b,dash=False,color=INK,width=1.3):
 c.saveState();c.setDash(4,3) if dash else c.setDash();C.seg(c,a,b,width,color);c.restoreState()
def sidetag(c,a,b,centre,s):
 if not s:return
 mid=((a[0]+b[0])/2,(a[1]+b[1])/2);v=unit(vector(a,b));normal=(-v[1],v[0]);towards=vector(centre,mid)
 if normal[0]*towards[0]+normal[1]*towards[1]<0:normal=(-normal[0],-normal[1])
 label(c,(mid[0]+normal[0]*16,mid[1]+normal[1]*16),s,10)
def rightmark(c,o,a,b):
 u=unit(vector(o,a));v=unit(vector(o,b));p=(o[0]+8*u[0],o[1]+8*u[1]);q=(p[0]+8*v[0],p[1]+8*v[1]);r=(o[0]+8*v[0],o[1]+8*v[1]);edge(c,p,q,width=.8);edge(c,q,r,width=.8)
def anglemark(c,o,a,b,s):
 u=unit(vector(o,a));v=unit(vector(o,b));ang1=math.degrees(math.atan2(u[1],u[0]))%360;ang2=math.degrees(math.atan2(v[1],v[0]))%360
 sweep=(ang2-ang1)%360
 if sweep>180:ang1,ang2=ang2,ang1;sweep=360-sweep
 r=16;c.setStrokeColor(TEAL);c.setLineWidth(.9);c.arc(o[0]-r,o[1]-r,o[0]+r,o[1]+r,startAng=ang1,extent=sweep)
 t=deg(ang1+sweep/2);label(c,(o[0]+31*math.cos(t),o[1]+31*math.sin(t)),s,9.5,TEAL)
def diagram(c,d,box):
 kind=d['kind']
 if kind=='triangle':
  pts=mapped(dict(enumerate(d['points'])),box,d.get('rot',0));centre=tuple(sum(p[j] for p in pts.values())/3 for j in [0,1])
  for a,b in [(0,1),(1,2),(2,0)]:edge(c,pts[a],pts[b])
  for k,s in d['sides'].items():sidetag(c,pts[int(k[0])],pts[int(k[1])],centre,s)
  for k,p in pts.items():
   v=unit(vector(centre,p));label(c,(p[0]+v[0]*12,p[1]+v[1]*12),'ABC'[k],8.7)
  if d['right'] is not None:
   o=d['right'];other=[k for k in range(3) if k!=o];rightmark(c,pts[o],pts[other[0]],pts[other[1]])
  for k,s in d['angles'].items():others=[n for n in range(3) if n!=k];anglemark(c,pts[k],pts[others[0]],pts[others[1]],s)
 elif kind=='elevation':
  dx=d['d'];h=d['h'];eye=d.get('eye',0);gap=d.get('gap',0);points={'A':(0,0),'B':(dx,0),'T':(dx,h),'G':(dx,-eye)}
  if d['typ']=='distance':points['P']=(0,h)
  if gap:points['F']=(-gap,0)
  pts=mapped(points,box);A,B,T,G=[pts[k] for k in ['A','B','T','G']]
  edge(c,A,B,dash=bool(eye));edge(c,B,T);edge(c,A,T,color=PURPLE);rightmark(c,B,A,T)
  if eye:
   edge(c,B,G);edge(c,(A[0],G[1]),G);label(c,(A[0]-8,(A[1]+G[1])/2),f'{eye} m',8.7)
   edge(c,(A[0],G[1]),A,color=GREY)
  if gap:
   F=pts['F'];edge(c,F,B);edge(c,F,T,color=TEAL);anglemark(c,F,B,T,f'{d["angle"]}°');anglemark(c,A,B,T,f'{d["nearangle"]}°');label(c,((F[0]+A[0])/2,A[1]-17),f'{gap} m',9);label(c,((A[0]+B[0])/2,A[1]-17),'d',9);label(c,(B[0]+17,(B[1]+T[1])/2),'h',10)
  elif d['typ']=='distance':
   P=pts['P'];edge(c,P,T,dash=True,color=GREY);anglemark(c,T,P,A,f'{d["angle"]}°');label(c,(B[0]+19,(B[1]+T[1])/2),f'{h:g} m',9);label(c,((A[0]+B[0])/2,A[1]-17),'d',10)
  else:
   anglemark(c,A,B,T,f'{d["angle"]}°');label(c,((A[0]+B[0])/2,A[1]-17),f'{dx:g} m',9);label(c,(B[0]+17,(B[1]+T[1])/2),'rise',9)
  label(c,(T[0]+7,T[1]+11),'top',8.5)
 elif kind=='cuboid':
  l,w,h=d['l'],d['w'],d['h'];u=.65*w;v=.38*w
  points={'A':(0,0),'B':(l,0),'C':(l+u,v),'D':(u,v),'E':(0,h),'F':(l,h),'G':(l+u,v+h),'H':(u,v+h)};p=mapped(points,box)
  for a,b in ['AB','BC','CD','DA','EF','FG','GH','HE','AE','BF','CG','DH']:edge(c,p[a],p[b],dash=a+b in ['CD','DA','DH'],color=GREY if a+b in ['CD','DA','DH'] else INK)
  edge(c,p['A'],p['C'],dash=True,color=TEAL);edge(c,p['A'],p['G'],color=PURPLE,width=1.8)
  for k,(x,y) in p.items():
   off={'A':(-9,-12),'B':(7,-12),'C':(12,-3),'D':(-8,9),'E':(-9,10),'F':(-2,11),'G':(10,9),'H':(-7,11)}[k];label(c,(x+off[0],y+off[1]),k,8.5)
  centre=tuple(sum(pt[j] for pt in p.values())/8 for j in [0,1])
  for a,b,s in [('A','B',str(l)),('B','C',str(w)),('C','G',str(h))]:sidetag(c,p[a],p[b],centre,s)
  if d['target'] in ['angle','both']:anglemark(c,p['A'],p['C'],p['G'],'θ')
  elif d['target']=='vertical':anglemark(c,p['G'],p['A'],p['C'],'θ')
 elif kind=='pyramid':
  s,h=d['side'],d['h'];points={'A':(-s*.65,-s*.25),'B':(s*.05,-s*.25),'C':(s*.65,s*.25),'D':(-s*.05,s*.25),'O':(0,0),'S':(0,h)};points['M']=tuple((points['A'][j]+points['B'][j])/2 for j in [0,1]);p=mapped(points,box)
  for a,b in ['AB','BC','CD','DA','SA','SB','SC','SD']:edge(c,p[a],p[b],dash=a+b in ['CD','DA','SD'])
  target='M' if d['target']=='face' else 'A';edge(c,p['S'],p['O'],dash=True,color=TEAL);edge(c,p['O'],p[target],dash=True,color=TEAL);edge(c,p['S'],p[target],color=PURPLE,width=1.8);rightmark(c,p['O'],p['S'],p[target]);anglemark(c,p[target],p['O'],p['S'],'θ')
  for k,(x,y) in p.items():
   if k=='M' and target!='M':continue
   off={'A':(-10,-8),'B':(10,-8),'C':(11,0),'D':(-10,1),'O':(10,-10),'S':(0,12),'M':(0,-12)}[k];label(c,(x+off[0],y+off[1]),k,8.5)
  label(c,((3*p['A'][0]+p['B'][0])/4,p['A'][1]-16),str(s),9)
 else:raise ValueError(kind)

# ---- Page furniture and paper self-assessment ----
def footer(c,number,teacher):
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'TRIGONOMETRY'),7.2,color=GREY)
 c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {number}')
def heading(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 c.setFillColor(TEAL);c.rect(0,H-238,W,238,fill=1,stroke=0)
 text(c,40,H-51,'KAIZEN MATHEMATICS',12,True,white)
 text(c,39,H-119,'TRIGONOMETRY',35,True,white)
 text(c,40,H-160,'From Triangles to Spatial Reasoning',20,True,white,True)
 text(c,42,H-205,'50-PAGE EDITION  |  '+('TEACHER SOLUTIONS' if teacher else 'STUDENT WORKBOOK'),10,True,white)
 a=(120,304);b=(480,304);t=(360,530);path=c.beginPath();path.moveTo(*a);path.lineTo(*b);path.lineTo(*t);path.close();c.setFillColor(HexColor('#e6f0ef'));c.drawPath(path,fill=1,stroke=0)
 path=c.beginPath();path.moveTo(*a);path.lineTo(360,304);path.lineTo(*t);path.close();c.setFillColor(HexColor('#eee8f5'));c.drawPath(path,fill=1,stroke=0)
 for p,q in [(a,b),(b,t),(t,a)]:edge(c,p,q,color=TEAL,width=1.9)
 edge(c,(360,304),t,dash=True,color=PURPLE);rightmark(c,(360,304),a,t);anglemark(c,a,b,t,'θ')
 text(c,65,265,'LENGTHS  /  ANGLES  /  EXACT VALUES  /  THREE DIMENSIONS',9,True,PURPLE)
 text(c,40,232,'Choose. Connect. Explain.',19,True,TEAL)
 wrap(c,'77 practice tasks. 9 worked examples. 9 self-assessment checkouts.',40,202,W-80,11.6,18,serif=True)
 if teacher:wrap(c,'Complete step-by-step solutions with matching student page numbers, exact forms and clear rounding.',40,154,W-80,11.5,17,serif=True)
 else:
  for y,s in [(148,'Name'),(116,'Class / group')]:text(c,40,y,s,11,serif=True);line(c,130,y-3,W-170)
 wrap(c,'Original Kaizen Mathematics practice, not an official examination paper. Permission granted to print and copy for educational use. © Kaizen Mathematics.',40,76,W-80,8,11,color=GREY);footer(c,1,teacher)
def contents(c,pg,teacher):
 heading(c,pg,teacher);y=H-136
 rows=[('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Checkout answer keys','47-48'),('Progress and next steps','49-50')]
 for title,pages in rows:
  text(c,33,y,title,10.8);c.setFillColor(TEAL);c.setFont('Bold',10.8);c.drawRightString(W-33,y,pages);line(c,32,y-10,W-64);y-=31
 wrap(c,'Each section moves from a modelled example to independent work and a two-question checkout. Choose a revisit page after checking your calculations and reasoning.',32,y-15,W-64,11,17,serif=True)
 if teacher:wrap(c,'The two editions share page numbers. Accept alternative valid methods. The final four sections extend beyond introductory right-triangle work; select them to suit your class.',32,y-82,W-64,10.5,16,serif=True)
def how(c,pg,teacher):
 heading(c,pg,teacher);y=H-139
 for title,body in [('1  Draw and choose','Read the named vertices and markings. Identify the triangle you will use. In 3D, name its flat cross-section or projection before calculating.'),('2  Calculate with care','Use degree mode. Keep full calculator values until the final step. Give lengths to 3 significant figures and angles to 1 decimal place unless told otherwise.'),('3  Check your reasoning','Complete the checkout before turning to pages 47-48. A correct number without a valid method needs another look. Compare a worked teacher solution if you are unsure.'),('4  Choose a next step','After checking, choose Independent, Needed a reminder or Need help. Correct one step and revisit the linked page. These are learning decisions, not grades.')]:
  text(c,32,y,title,12.5,True,TEAL);y=wrap(c,body,32,y-24,W-64,11,17,serif=True)-24
 text(c,32,y,'Mathematical conventions',12.5,True,PURPLE);y-=25
 for s in ['In triangle ABC, a is opposite A, b is opposite B and c is opposite C. The small square marks a right angle. Diagrams are not drawn to scale.','Elevation and depression are measured from horizontal lines. For an angle to a plane, use the horizontal projection of the sloping line.','An exact answer keeps fractions and square roots. A stated quadrant fixes the signs of trig ratios; an unstated sign may give two answers.']:
  y=wrap(c,s,32,y,W-64,10.7,16,serif=True)-9
 text(c,32,y-8,'SOH / CAH / TOA: right triangles only',11,True,TEAL)
 mathdraw(c,r'\sin x=\frac{\mathrm{opposite}}{\mathrm{hypotenuse}},\quad\cos x=\frac{\mathrm{adjacent}}{\mathrm{hypotenuse}},\quad\tan x=\frac{\mathrm{opposite}}{\mathrm{adjacent}}',32,y-28,12,W-64)
 assert y>110,('how page overflow',y)

def solution(c,p,x,y,width,size=10.3,draw=True):
 # Measure with an invisible canvas so an overflow cannot be hidden by clipping.
 for j,s in enumerate(p['steps'],1):
  y=wrap(c,f'{j}. '+s['text'],x,y,width,size,size*1.3,serif=True)
  if s['math']:y=mathdraw(c,s['math'],x+10,y,size+.6,width-10)
  y-=2
 return y

def slot(c,it,top,bottom,teacher):
 p=it['p'];mode=it['mode'];ac=PURPLE if mode=='worked' else TEAL
 text(c,32,top,it['id']+'  '+p['title'],10,True,ac)
 c.setFont('Bold',8);c.setFillColor(ac);c.drawRightString(W-32,top,{'worked':'WORKED EXAMPLE','guided':'HAVE A GO','independent':'INDEPENDENT PRACTICE','diagnostic':'STARTING CHECK','checkout':'SECTION CHECKOUT','review':'MIXED REVIEW'}[mode])
 y=wrap(c,p['prompt'],32,top-21,W-64,11,15,serif=True)
 if p['formula']:y=mathdraw(c,p['formula'],35,y-1,12,W-70)
 y-=3
 # A wider diagram zone and a separate reasoning column preserve the print layout.
 note=p['diagram'].get('note','Not drawn to scale. Lengths are in the units stated above.')
 diagram(c,p['diagram'],(30,bottom+27,244,max(108,y-bottom-32)))
 wrap(c,note,32,bottom+16,235,7.6,10,color=GREY)
 x=290;rw=W-x-32
 if teacher or mode=='worked':
  for size in [10.2,9.9,9.6]:
   probe=canvas.Canvas(io.BytesIO());low=solution(probe,p,x,y-8,rw,size)
   if low>bottom+23:break
  assert low>bottom+23,(it['id'],'solution overflow',low,bottom)
  solution(c,p,x,y-8,rw,size)
 else:
  if mode=='guided':
   prompt='Which side pair or angle relationship is known? Write a formula before substituting.'
   y=wrap(c,prompt,x,y-8,rw,10.1,14,color=TEAL)-10
  else:text(c,x,y-8,'Method and working:',9,True,TEAL);y-=30
  n=max(2,min(6,int((y-bottom-51)/24)))
  for j in range(n):line(c,x,y-j*24,rw)
  text(c,x,bottom+31,'Answer:',10.2,True)

def question_page(c,pg,teacher):
 heading(c,pg,teacher);top=H-126;low=161 if pg['kind']=='checkout' else 60;half=(top-low)/2
 for j,it in enumerate(pg['items']):slot(c,it,top-j*half-9*j,top-(j+1)*half+9,teacher)
 line(c,32,top-half,W-64)
 if pg['kind']=='checkout':
  line(c,32,142,W-64);text(c,32,124,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
  for x,s in [(32,'Independent'),(197,'Needed a reminder'),(398,'Need help')]:c.setStrokeColor(PALE);c.rect(x,102,9,9);text(c,x+15,104,s,9)
  text(c,32,82,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.2)
  text(c,32,62,'Correction / next action:',9,True);line(c,156,60,W-188)

def answerline(c,it,x,y,width=480):
 ans=it['p']['answer'];text(c,x,y,it['id'],9.5,True,TEAL)
 if '\\' in ans:y=mathdraw(c,ans,x+45,y+8,11,width-45)
 else:y=wrap(c,ans,x+45,y,width-45,10.3,14,serif=True)
 return y-9

def keys(c,pg,teacher,final=False):
 heading(c,pg,teacher);y=H-137
 if not final:
  colw=(W-84)/2
  for j,ch in enumerate(CHECKS):
   x=32+(j//5)*(colw+20);y=H-137-(j%5)*122
   yy=wrap(c,ch['title']+f' | p.{ch["page"]}',x,y,colw,10.2,14,bold=True,color=TEAL)-5
   for it in ch['items']:yy=answerline(c,it,x,yy,colw)
   wrap(c,f'Revisit pp.{ch["revisit"]}-{ch["page"]-1}. Compare your method with the teacher edition.',x,yy-2,colw,8.5,12,color=GREY)
   assert yy>72,('checkout key overflow',yy)
 else:
  for title,items in [('Starting check (pp.4-5)',[i for pg in PLAN[3:5] for i in pg['items']]),('Final independent check (pp.44-46)',FINAL)]:
   text(c,32,y,title,12,True,TEAL);y-=25
   for it in items:y=answerline(c,it,40,y)
   y-=20
  wrap(c,'Use the full teacher solutions to compare your method, exact forms and rounding. A different correct approach is welcome. Mixed-practice answers are in the teacher edition.',32,y,W-64,10.8,16,serif=True)
  assert y>90

def progress(c,pg,teacher):
 heading(c,pg,teacher);y=H-136
 wrap(c,'After checking each section, circle a status and record evidence: a question number, a corrected step or an explanation you can now give.',32,y,W-64,10.8,16,serif=True);y-=55
 for ch in CHECKS:
  c.setStrokeColor(PALE);c.rect(32,y-51,W-64,64);text(c,42,y-3,ch['title'],10.1,True,TEAL)
  text(c,42,y-21,'Independent / Needed a reminder / Need help',8.9)
  text(c,42,y-39,'Evidence: '+', '.join(i['id'] for i in ch['items'])+'   Date: _________   Note: ___________________',8.3);y-=66
 assert y>40

def reflection(c,pg,teacher):
 heading(c,pg,teacher);y=H-141
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which methods can you now choose independently? Give a question number as evidence.'),('Explain one useful distinction','Choose one: opposite and adjacent; sine rule and cosine rule; angle to a plane and angle to a vertical; exact answer and approximation.'),('Correct one thing worth remembering','Record the first incorrect step in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,y,title,12.2,True,TEAL);y=wrap(c,body,32,y-23,W-64,10.8,16,serif=True)-12
  for j in range(2):line(c,32,y-j*23,W-64)
  y-=55
 assert y>47,('reflection overflow',y)

def build():
 files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-trigonometry-teacher-solutions.pdf' if teacher else 'kaizen-trigonometry-student-workbook.pdf');files.append(file)
  c=canvas.Canvas(str(file),pagesize=M.A4);c.setAuthor('Kaizen Mathematics');c.setTitle('Trigonometry: From Triangles to Spatial Reasoning - '+('Teacher Solutions' if teacher else 'Student Workbook'))
  for pg in PLAN:
   kind=pg['kind']
   if kind=='cover':cover(c,teacher)
   elif kind=='contents':contents(c,pg,teacher)
   elif kind=='how':how(c,pg,teacher)
   elif kind=='keys':keys(c,pg,teacher)
   elif kind=='finalkeys':keys(c,pg,teacher,True)
   elif kind=='progress':progress(c,pg,teacher)
   elif kind=='reflection':reflection(c,pg,teacher)
   else:question_page(c,pg,teacher)
   c.showPage()
  c.save();r=PdfReader(file);assert len(r.pages)==50
  for pg,pdf in zip(PLAN,r.pages):
   t=pdf.extract_text()
   for it in pg['items']:assert it['id'] in t
   assert '\ufffd' not in t
  print(file)
 for p,h in ORIGINAL.items():assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h,('existing file changed',p)
 plan=[dict(page=p['page'],section=p['section'],title=p['title'],kind=p['kind'],items=p['items']) for p in PLAN]
 (OUT/'source/page-plan.json').write_text(json.dumps(plan,indent=2,ensure_ascii=False))
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=len(CHECKS),numeric_checks='passed',numeric_triangle_labels_checked=label_checks,existing_workbooks_unchanged=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-trigonometry-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for p in files:z.write(p,p.name)
if __name__=='__main__':build()
