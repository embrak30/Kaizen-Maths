"""Kaizen 50-page transformations workbook; vector grids and exact rational geometry."""
from pathlib import Path
from fractions import Fraction as F
import importlib.util,math,json,copy,hashlib,zipfile,re
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor,white
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('style',ROOT/'scripts/workbooks/build-angle-workbook.py');M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
W,H=M.W,M.H;TEAL,PURPLE,INK,GREY,PALE=M.TEAL,M.PURPLE,M.INK,M.GREY,M.PALE
text,wrap=M.text,M.wrap;OUT=ROOT/'output/pdf/transformations-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'assets/workbooks').glob('*') if p.is_file()}
PLAN=[];CHECKS=[];qn=en=0
BASE=[(-3,-2),(-1,-2),(-3,1)]
def fmt(n):
 n=F(n)
 if n==F(1,3):return 'one third'
 return str(n.numerator) if n.denominator==1 else f'{float(n):g}'
def xy(p):return '('+', '.join(fmt(n) for n in p)+')'
def coords(points,prime="'"):return '; '.join('ABCD'[i]+prime+' '+xy(p) for i,p in enumerate(points))
def apply(p,op):
 x,y=map(F,p);kind=op[0]
 if kind=='T':return x+op[1],y+op[2]
 if kind=='R':
  axis,v=op[1],F(op[2])
  if axis=='x':return 2*v-x,y
  if axis=='y':return x,2*v-y
  if axis=='diag':return y,x
  return -y,-x
 if kind=='O':
  a,b=F(op[1]),F(op[2]);x-=a;y-=b;n=op[3]%360
  u,v={90:(-y,x),180:(-x,-y),270:(y,-x)}[n];return a+u,b+v
 if kind=='E':a,b,k=map(F,op[1:]);return a+k*(x-a),b+k*(y-b)
 raise ValueError(op)
def transform(points,ops):
 result=[tuple(map(F,p)) for p in points]
 for op in ops:result=[apply(p,op) for p in result]
 return result
def inverse(op):
 if op[0]=='T':return ('T',-op[1],-op[2])
 if op[0]=='R':return op
 if op[0]=='O':return ('O',op[1],op[2],360-op[3])
 return ('E',op[1],op[2],1/F(op[3]))
def describe(op):
 kind=op[0]
 if kind=='T':return f'translation {fmt(op[1])} horizontally and {fmt(op[2])} vertically'
 if kind=='R':return 'reflection in '+('y = x' if op[1]=='diag' else 'y = -x' if op[1]=='anti' else f'{op[1]} = {fmt(op[2])}')
 if kind=='O':return f'rotation {op[3]}° anticlockwise about {xy(op[1:3])}' if op[3]!=270 else f'rotation 90° clockwise about {xy(op[1:3])}'
 return f'enlargement with centre {xy(op[1:3])} and scale factor {fmt(op[3])}'
def area(p):return abs(sum(F(p[i][0])*F(p[(i+1)%len(p)][1])-F(p[(i+1)%len(p)][0])*F(p[i][1]) for i in range(len(p))))/2

def task(title,points,ops,mode='draw',extra=None,custom=None):
 points=[tuple(map(F,p)) for p in points];stages=[points]
 for op in ops:stages.append(transform(stages[-1],[op]))
 final=stages[-1];suffix="'"*len(ops)
 for stage in stages:
  assert area(stage)>0
  for p in stage:assert max(abs(n) for n in p)<=8,(title,p)
 for op,old,new in zip(ops,stages,stages[1:]):
  assert transform(new,[inverse(op)])==old
  factor=F(op[3])**2 if op[0]=='E' else 1
  assert area(new)==area(old)*factor
 steps=[]
 for j,(op,old,new) in enumerate(zip(ops,stages,stages[1:]),1):
  kind=op[0]
  if kind=='T':steps.append(f'{j}. Add {fmt(op[1])} to every x-coordinate and {fmt(op[2])} to every y-coordinate.')
  elif kind=='R':steps.append(f'{j}. Use {describe(op)}. Corresponding points are equally far from the mirror line, measured perpendicularly.')
  elif kind=='O':steps.append(f'{j}. Turn every vertex by the stated angle about {xy(op[1:3])}; keep its distance from the centre unchanged.')
  else:steps.append(f'{j}. From centre {xy(op[1:3])}, multiply each displacement by {fmt(op[3])}. '+('The negative sign places each image point on the opposite side of the centre.' if op[3]<0 else 'Use the same factor in both coordinate directions.'))
  if len(ops)==1 and kind in ['O','E']:
   centre=tuple(map(F,op[1:3]));d=tuple(old[0][j]-centre[j] for j in [0,1]);dd=tuple(new[0][j]-centre[j] for j in [0,1]);steps.append('For A, the displacement from the centre is '+xy(d)+'. It becomes '+xy(dd)+'. Add the centre to obtain A image '+xy(new[0])+'.')
  steps.append(('Image: ' if len(ops)==1 else f'After step {j}: ')+coords(new,"'"*j))
 if mode=='describe':
  prompt='The grid shows ABC'+('D' if len(points)==4 else '')+' and its image. Describe the single transformation fully.'
  answer=describe(ops[0]);steps=['Match each named vertex to its image.']
  op=ops[0]
  if op[0]=='T':steps.append('Subtract coordinates of A from its image: '+xy(final[0])+' - '+xy(points[0])+' = '+xy(op[1:])+'. Check the same displacement for B and C.')
  elif op[0]=='R':
   mids=list(dict.fromkeys(tuple((a[j]+b[j])/2 for j in [0,1]) for a,b in zip(points,final)))
   steps.append('The mirror passes through segment midpoints '+', '.join(xy(m) for m in mids[:2])+'. It is perpendicular to each segment joining a point to its image.')
  elif op[0]=='O':
   steps.append('For a half turn, the centre is the midpoint of every point-image pair.' if op[3]==180 else 'Find the intersection of the perpendicular bisectors of two point-image segments; this is the rotation centre.')
   steps.append('The centre is '+xy(op[1:3])+'. Compare the rays to A and its image to find the turn; check the second vertex pair.')
  else:
   steps.append('Extend lines joining corresponding points to find centre '+xy(op[1:3])+'. Compare signed displacements from this centre to find the factor.')
   k=next(j for j in range(len(points)) if points[j]!=tuple(op[1:3]));d=tuple(points[k][j]-op[j+1] for j in [0,1]);dd=tuple(final[k][j]-op[j+1] for j in [0,1]);steps.append('One displacement '+xy(d)+' maps to '+xy(dd)+': signed factor '+fmt(op[3])+'.')
  steps.append('Answer: '+answer+'.')
  if op[0]=='E' and op[3]==-1:steps.append('Equivalent description: a 180° rotation about the same centre.')
 elif mode=='inverse':
  prompt='Apply the stated transformation to ABC. Then describe the single transformation that maps the image back to ABC. State the image coordinates.'
  answer=coords(final,suffix)+'; inverse: '+describe(inverse(ops[0]));steps.append('To return, use '+describe(inverse(ops[0]))+'.')
 elif mode=='order':
  reverse=transform(points,list(reversed(ops)))
  for p in reverse:assert max(abs(n) for n in p)<=8
  prompt='Draw the image after both steps. Reverse the order; list and compare the new final coordinates.'
  answer=coords(final,suffix)+'; reversed: '+coords(reverse,suffix);steps+=['Reversing the order gives '+coords(reverse,suffix)+'.','The results '+('match for this pair of transformations.' if reverse==final else 'differ: order matters.')]
 else:
  prompt='Draw the final image of ABC'+('D' if len(points)==4 else '')+'. Label the image vertices and list their coordinates.'
  if len(ops)>1:prompt+=' Use the output of step 1 as the input to step 2.'
  answer=coords(final,suffix)
 if extra:
  prompt+=' '+extra
  if 'x-coordinate down' in extra:steps.append('The x-coordinate controls horizontal movement; the y-coordinate controls vertical movement.');answer+='; x is horizontal, y is vertical'
  if 'stays fixed' in extra or 'stay fixed' in extra:
   fixed=['ABCD'[j] for j,(a,b) in enumerate(zip(points,final)) if a==b];answer+='; fixed vertices '+(', '.join(fixed) if fixed else 'none');steps.append('Fixed vertices: '+(', '.join(fixed) if fixed else 'none')+'. A point on the mirror or at an enlargement centre stays fixed.')
  if 'not simply a reflection' in extra:steps.append('Here lengths change by a factor of 1.5; a reflection preserves lengths. The negative sign also reverses both displacement coordinates.')
 if custom:
  prompt=custom['prompt'];answer=custom['answer'];steps=custom['steps']
 return dict(title=title,points=points,ops=ops,stages=stages,show=mode=='describe',mode=mode,prompt=prompt,answer=answer,steps=steps)

def translations(i):
 pts=[(-4,-3),(-2,-3),(-4,-1)] if i%2==0 else [(-2,1),(1,1),(0,3)]
 if i==2:pts=[(-4,-3),(-1,-3),(-1,-1),(-4,-1)]
 if i==3:pts=[(-2,1),(1,1),(0,3),(-1,3)]
 vectors=[(5,2),(-3,-4),(4,0),(0,-5),(-2,3),(3,-2),(5,4),(-4,-2)]
 return task(['Across the axes','Left and down','A horizontal move','A vertical move','Describe the move','Undo a translation','A negative starting point','A vector error'][i],pts,[('T',*vectors[i])],mode='describe' if i==4 else 'inverse' if i==5 else 'draw',extra='A pupil moves the x-coordinate down and the y-coordinate left. Explain what is wrong with this instruction.' if i==7 else None)
def reflections(i):
 pts=[(-4,-2),(-2,-2),(-4,1)] if i in [0,1,2,6] else [(1,1),(3,1),(1,3)]
 if i==2:pts=[(-4,-2),(-2,-2),(-2,1),(-3,2)]
 if i==5:pts=[(1,1),(3,1),(2,3),(1,2)]
 if i==7:pts=[(1,2),(3,2),(1,4)]
 ops=[('R','x',0),('R','y',0),('R','x',1),('R','y',-1),('R','diag',0),('R','anti',0),('R','x',-2),('R','y',2)]
 return task(['The y-axis','The x-axis','A vertical mirror','A horizontal mirror','A diagonal mirror','A second diagonal','Find the mirror line','A point on the mirror'][i],pts,[ops[i]],mode='describe' if i==6 else 'draw',extra='Identify any vertex that stays fixed.' if i==7 else None)
def rotations(i):
 pts=[(1,1),(3,1),(1,2)] if i in [0,1,2,4,5] else [(-3,0),(-1,0),(-3,2)]
 if i==2:pts=[(1,1),(3,1),(3,2),(1,2)]
 if i==4:pts=[(1,1),(3,1),(3,2),(2,3)]
 ops=[('O',0,0,90),('O',0,0,270),('O',0,0,180),('O',-1,1,90),('O',2,0,270),('O',1,1,180),('O',0,0,90),('O',-2,1,180)]
 return task(['A quarter turn','Clockwise is different','A half turn','An off-origin centre','Keep the centre fixed','Find the centre','Describe the turn','Undo the turn'][i],pts,[ops[i]],mode='describe' if i in [5,6] else 'inverse' if i==7 else 'draw')
def positive(i):
 cases=[([(1,1),(2,1),(1,3)],('E',0,0,2)),([(-2,-1),(0,-1),(-2,1)],('E',1,0,2)),([(-1,1),(1,1),(-1,2)],('E',-1,-1,2)),([(0,0),(1,0),(0,1)],('E',0,0,3)),([(-1,-1),(1,-1),(-1,1)],('E',1,1,2)),([(1,1),(3,1),(1,2)],('E',1,1,2)),([(-1,0),(1,0),(-1,2)],('E',0,-1,2)),([(0,-1),(1,-1),(0,1)],('E',-1,1,2))]
 p,op=cases[i]
 if i==3:p=[(0,0),(1,0),(1,1),(0,1)]
 return task(['Scale from the origin','A centre outside the shape','Scale displacement, not position','Triple the distances','Find factor and centre','A vertex at the centre','Negative coordinates','Undo the enlargement'][i],p,[op],mode='describe' if i==4 else 'inverse' if i==7 else 'draw',extra='Does a vertex stay fixed? Explain why.' if i==5 else None)
def fractional(i):
 cases=[([(2,2),(6,2),(2,6)],('E',0,0,F(1,2))),([(-4,-2),(2,-2),(-4,4)],('E',0,0,F(1,2))),([(-3,-1),(3,-1),(-3,5)],('E',1,1,F(1,2))),([(-3,-3),(3,-3),(-3,3)],('E',0,0,F(1,3))),([(1,1),(5,1),(1,5)],('E',1,1,F(1,2))),([(-2,0),(2,0),(-2,4)],('E',0,0,F(3,2))),([(1,1),(3,1),(1,3)],('E',0,0,F(1,2))),([(-2,-2),(4,-2),(-2,4)],('E',1,1,F(1,2)))]
 p,op=cases[i]
 if i==1:p=[(-4,-2),(2,-2),(2,4),(-4,4)]
 return task(['Half-size image','Keep the signs','An off-origin reduction','One third of each distance','Describe the reduction','A factor between 1 and 2','Half-grid coordinates','Undo a reduction'][i],p,[op],mode='describe' if i==4 else 'inverse' if i==7 else 'draw')
def negative(i):
 cases=[([(1,1),(2,1),(1,2)],('E',0,0,-2)),([(-2,0),(0,0),(-2,2)],('E',1,1,-1)),([(2,2),(6,2),(2,6)],('E',0,0,F(-1,2))),([(-1,0),(1,0),(-1,2)],('E',1,0,-2)),([(1,1),(3,1),(1,3)],('E',0,0,-1)),([(-2,-2),(2,-2),(-2,2)],('E',0,0,F(-3,2))),([(-3,1),(-1,1),(-3,3)],('E',-1,1,-2)),([(-2,0),(2,0),(-2,4)],('E',0,0,F(-1,2)))]
 p,op=cases[i]
 if i==3:p=[(-1,0),(1,0),(1,2),(-1,1)]
 return task(['Opposite rays','Factor minus one','Negative and fractional','A displaced centre','Describe the image','A longer opposite ray','Check the centre','Undo the negative factor'][i],p,[op],mode='describe' if i==4 else 'inverse' if i==7 else 'draw',extra='Explain why multiplying by a negative factor is not simply a reflection in an axis.' if i==5 else None)
def describing(i):
 cases=[(BASE,('T',5,3)),(BASE,('R','y',1)),([(1,1),(3,1),(1,2)],('O',0,0,270)),([(0,0),(2,0),(0,1)],('O',1,1,180)),([(1,1),(2,1),(1,2)],('E',0,0,3)),([(-2,0),(0,0),(-2,2)],('E',1,1,F(1,2))),([(1,1),(2,1),(1,3)],('E',0,0,-2)),(BASE,('R','diag',0))]
 p,op=cases[i]
 if i==3:p=[(0,0),(2,0),(1,2),(0,1)]
 return task('Describe it completely',p,[op],mode='describe')
def combined(i):
 ops=[ [('T',3,1),('R','y',0)],[('R','x',0),('T',2,-1)],[('O',0,0,90),('T',2,1)],[('T',2,0),('O',0,0,180)],[('R','x',0),('R','y',0)],[('E',0,0,2),('T',1,0)],[('R','diag',0),('T',1,2)],[('O',0,0,90),('R','y',0)] ][i]
 points=[(-3,-2),(-1,-2),(-1,0),(-3,1)] if i==4 else BASE if i!=5 else [(1,0),(2,0),(1,1)]
 return task('Two steps in order',points,ops,mode='order' if i in [3,5,7] else 'draw')
def invariants(i):
 p=[(1,1),(3,1),(1,2)];ops=[[('T',-4,-3)],[('R','x',0)],[('O',0,0,90)],[('E',0,0,2)],[('E',0,0,F(1,2))],[('E',0,0,-2)],[('E',1,1,2)],[('E',0,0,F(-1,2))]][i]
 t=task('Lengths, angles and area',p,ops,mode='draw');k=F(ops[0][3]) if ops[0][0]=='E' else F(1);A=area(p);new=A*k*k
 t['prompt']='Draw the image. Find the areas of ABC and its image in square units. State the length scale factor and say whether corresponding angles change.'
 t['answer']=f'Areas {fmt(A)} and {fmt(new)} square units; length factor {fmt(abs(k))}; angles unchanged.'
 t['steps']=[s for s in t['steps'] if not s.startswith('For A,')]
 t['steps']+=[f'Original base is 2 and perpendicular height is 1, so area is 1 square unit.',f'Lengths scale by {fmt(abs(k))}; area scales by its square, {fmt(k*k)}. Image area is {fmt(new)} square units.','Corresponding angles stay equal. A negative factor changes the side of the centre, not the angle sizes.']
 return t

# Independent anchor cases and metric checks guard coordinate conventions.
assert apply((-2,3),('T',4,-5))==(2,-2)
assert apply((-2,3),('R','x',1))==(4,3)
assert apply((-2,3),('R','diag',0))==(3,-2)
assert apply((3,2),('O',1,-1,90))==(-2,1)
assert apply((3,1),('E',1,-1,F(-1,2)))==(0,-2)

def entry(mode,p):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:03d}'
 return dict(id=ident,mode=mode,p=p)
def add(section,title,goal,items=None,kind='questions',**extra):
 p=dict(page=len(PLAN)+1,section=section,title=title,goal=goal,items=items or [],kind=kind,**extra);PLAN.append(p);return p
add('WELCOME','Transformations','From Coordinates to Confident Reasoning',kind='cover')
add('YOUR ROUTE','A manageable path','Draw, describe and justify a transformation.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','Each grid square represents one unit in both directions.',kind='how')
diags=[task('Translate a triangle',[(-3,0),(-1,0),(-3,2)],[('T',4,-2)]),task('Reflect in the x-axis',[(1,2),(3,2),(1,4)],[('R','y',0)]),task('A quarter turn',[(2,0),(4,0),(2,1)],[('O',0,0,90)]),task('Double the distances',[(0,1),(2,1),(0,2)],[('E',0,0,2)])]
for j in range(2):add('STARTING CHECK','What do you already know?' if j==0 else 'Read the instructions carefully','Try independently. State the final coordinates.',[entry('diagnostic',p) for p in diags[j*2:j*2+2]])
sections=[('01 · TRANSLATIONS','Translations',translations),('02 · REFLECTIONS','Reflections',reflections),('03 · ROTATIONS','Rotations',rotations),('04 · POSITIVE ENLARGEMENTS','Positive enlargements',positive),('05 · FRACTIONAL FACTORS','Fractional enlargements',fractional),('06 · NEGATIVE FACTORS','Negative enlargements',negative),('07 · DESCRIBING TRANSFORMATIONS','Describe a transformation',describing),('08 · COMBINED TRANSFORMATIONS','Combined transformations',combined),('09 · INVARIANTS & AREA','Lengths, angles and area',invariants)]
for sec,title,fn in sections:
 start=len(PLAN)+1
 add(sec,'Model it, then try it','Check each corresponding vertex. Do not rely on the appearance of the shape.',[entry('worked',fn(0)),entry('guided',fn(1))])
 for n,tt in [(2,'Practise and explain'),(4,'Choose the next step')]:add(sec,tt,'Use precise coordinates, centres, mirror lines and directions.',[entry('independent',fn(n)),entry('independent',fn(n+1))])
 pg=add(sec,'Section checkout','Try independently. Check only after completing both questions.',[entry('checkout',fn(6)),entry('checkout',fn(7))],kind='checkout',revisit=start);CHECKS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
extra=[task('A shift and a turn',[(-2,-1),(0,-1),(-2,1)],[('T',2,2),('O',0,0,90)]),task('Recover the mirror',[(1,-3),(3,-3),(1,-1)],[('R','y',-1)],mode='describe'),task('Order is a decision',[(0,1),(2,1),(0,2)],[('T',1,0),('E',0,0,2)],mode='order'),task('A negative reduction',[(2,-2),(6,-2),(2,2)],[('E',0,0,F(-1,2))]),task('A displaced translation',[(-5,1),(-3,1),(-5,3)],[('T',6,-4)],mode='inverse'),task('Identify the centre',[(0,1),(2,1),(0,2)],[('O',1,0,180)],mode='describe'),task('Reflect then turn',[(-2,-1),(1,-1),(-2,1)],[('R','diag',0),('O',0,0,90)]),task('A fractional off-origin factor',[(-3,-1),(1,-1),(-3,3)],[('E',1,1,F(1,2))]),task('Explain a negative image',[(1,0),(3,0),(1,2)],[('E',0,0,-2)],mode='describe'),task('Reverse the order',[(-2,0),(0,0),(-2,2)],[('T',3,-1),('O',0,0,180)],mode='order')]
for j in range(2):add('MIXED RETRIEVAL',f'Connect the methods {j+1}','Choose your method and check the order of operations.',[entry('review',p) for p in extra[j*2:j*2+2]])
FINAL=[]
for j in range(3):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently. Give coordinates and complete descriptions.',[entry('review',p) for p in extra[4+j*2:6+j*2]]);FINAL+=pg['items']
add('CHECKOUT KEY','Check your section answers','Cover the key while working. Use the teacher edition for detailed reasoning.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Check matching vertices and the completeness of your description.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Choose a status after checking your work.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one helpful next step.',kind='reflection')
assert len(PLAN)==50 and qn==77 and en==9

metric_checks=0
def signed_area(p):return sum(F(p[i][0])*F(p[(i+1)%len(p)][1])-F(p[(i+1)%len(p)][0])*F(p[i][1]) for i in range(len(p)))/2
for pg in PLAN:
 for it in pg['items']:
  p=it['p']
  for op,old,new in zip(p['ops'],p['stages'],p['stages'][1:]):
   factor=F(op[3])**2 if op[0]=='E' else 1
   for i in range(len(old)):
    for j in range(i):
     before=sum((old[i][a]-old[j][a])**2 for a in [0,1]);after=sum((new[i][a]-new[j][a])**2 for a in [0,1]);assert after==before*factor;metric_checks+=1
   sign=-1 if op[0]=='R' else 1
   assert signed_area(new)==signed_area(old)*factor*sign

# Paper layout and vector coordinate grids.
def line(c,x,y,w):M.C.seg(c,(x,y),(x+w,y),.5,PALE)
def grid(c,p,box,show_image):
 x,y,size=box;stages=p['stages'];allpoints=[q for s in stages for q in s]+[(0,0)]
 for op in p['ops']:
  if op[0] in ['O','E']:allpoints.append(op[1:3])
 xs=[float(q[0]) for q in allpoints];ys=[float(q[1]) for q in allpoints];n=max(8,math.ceil(max(xs))-math.floor(min(xs))+2,math.ceil(max(ys))-math.floor(min(ys))+2)
 loX=math.floor((min(xs)+max(xs)-n)/2);loY=math.floor((min(ys)+max(ys)-n)/2);hiX=loX+n;hiY=loY+n;u=size/n
 def pt(q):return(x+(float(q[0])-loX)*u,y+(float(q[1])-loY)*u)
 c.saveState();c.setStrokeColor(PALE);c.setLineWidth(.35)
 for j in range(n+1):c.line(x+j*u,y,x+j*u,y+size);c.line(x,y+j*u,x+size,y+j*u)
 ox,oy=pt((0,0));c.setStrokeColor(GREY);c.setLineWidth(.8);c.line(x,oy,x+size,oy);c.line(ox,y,ox,y+size)
 for v in range(loX,hiX+1):
  if v and (n<=12 or v%2==0):c.setFont('Body',6.4);c.setFillColor(GREY);c.drawCentredString(pt((v,0))[0],oy-9,str(v))
 for v in range(loY,hiY+1):
  if v and (n<=12 or v%2==0):c.setFont('Body',6.4);c.setFillColor(GREY);c.drawRightString(ox-4,pt((0,v))[1]-2,str(v))
 text(c,ox+3,oy-9,'0',6.4,color=GREY);text(c,x+size+5,oy-2,'x',8,color=GREY);text(c,ox-2,y+size+6,'y',8,color=GREY)
 # Stated construction features can be shown; unknown centres/lines are hidden on student description tasks.
 if not p['show'] or show_image:
  for op in p['ops']:
   if op[0] in ['O','E']:
    a,b=pt(op[1:3]);c.setStrokeColor(PURPLE);c.line(a-3,b-3,a+3,b+3);c.line(a-3,b+3,a+3,b-3)
   if op[0]=='R':
    kind,v=op[1:];pts=[]
    if kind=='x':pts=[pt((v,loY)),pt((v,hiY))]
    elif kind=='y':pts=[pt((loX,v)),pt((hiX,v))]
    else:
     for a in [loX,hiX]:
      b=a if kind=='diag' else -a
      if loY<=b<=hiY:pts.append(pt((a,b)))
     for b in [loY,hiY]:
      a=b if kind=='diag' else -b
      if loX<=a<=hiX:pts.append(pt((a,b)))
    if len(pts)>=2:c.setDash(3,2);c.setStrokeColor(PURPLE);c.setLineWidth(.8);c.line(*pts[0],*pts[-1]);c.setDash()
 drawn=[(stages[0],'',TEAL)]
 if p['show'] or show_image:
  if len(stages)>2 and show_image:drawn.append((stages[1],"'",GREY))
  drawn.append((stages[-1],"'"*len(p['ops']),PURPLE))
 used=[]
 for points,suffix,color in drawn:
  pts=[pt(q) for q in points];path=c.beginPath();path.moveTo(*pts[0]);[path.lineTo(*q) for q in pts[1:]];path.close();c.setStrokeColor(color);c.setFillColor(HexColor('#eaf2f1') if suffix=='' else HexColor('#f2edf7'));c.setLineWidth(1.3);c.drawPath(path,stroke=1,fill=0)
  mid=(sum(q[0] for q in pts)/len(pts),sum(q[1] for q in pts)/len(pts))
  for j,q in enumerate(pts):
   c.setFillColor(color);c.circle(*q,1.7,fill=1,stroke=0);vx=q[0]-mid[0];vy=q[1]-mid[1];mag=math.hypot(vx,vy) or 1
   cand=[(q[0]+vx/mag*10,q[1]+vy/mag*10),(q[0]+12,q[1]+10),(q[0]-12,q[1]-10),(q[0]+13,q[1]-10),(q[0]-13,q[1]+12)]
   def score(z):return sum(100 for a,b in used if abs(z[0]-a)<17 and abs(z[1]-b)<10)+sum(20 for a,b in pts if math.dist(z,(a,b))<7)
   xx,yy=min(cand,key=score);used.append((xx,yy));c.setFont('Bold',8);c.drawCentredString(xx,yy-2,'ABCD'[j]+suffix)
 c.restoreState()

def vector(c,op,x,y):
 text(c,x,y,'Translation vector',8.7,True,TEAL);x+=106
 c.setStrokeColor(INK);c.setLineWidth(.8)
 for a,d in [(x,1),(x+35,-1)]:c.line(a,y+9,a,y-19);c.line(a,y+9,a+4*d,y+9);c.line(a,y-19,a+4*d,y-19)
 c.setFillColor(INK);c.setFont('Body',10);c.drawCentredString(x+17,y,fmt(op[1]));c.drawCentredString(x+17,y-14,fmt(op[2]));return y-34

def footer(c,p,teacher):
 line(c,32,42,W-64);text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'TRANSFORMATIONS'),7.2,color=GREY);c.setFont('Body',7.2);c.setFillColor(GREY);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {p}')
def header(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0);text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True);wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY);footer(c,pg['page'],teacher)
def cover(c,teacher):
 c.setFillColor(TEAL);c.rect(0,H-238,W,238,fill=1,stroke=0);text(c,40,H-51,'KAIZEN MATHEMATICS',12,True,white);text(c,39,H-119,'TRANSFORMATIONS',29,True,white);text(c,40,H-160,'From Coordinates to Confident Reasoning',19,True,white,True);text(c,42,H-205,'50-PAGE EDITION | '+('TEACHER SOLUTIONS' if teacher else 'STUDENT WORKBOOK'),10,True,white)
 # Graphic transformation motif, distinct from a question grid.
 for dx,dy,color in [(0,0,TEAL),(160,65,PURPLE)]:
  pts=[(105+dx,340+dy),(220+dx,340+dy),(135+dx,470+dy)];path=c.beginPath();path.moveTo(*pts[0]);[path.lineTo(*q) for q in pts[1:]];path.close();c.setFillColor(HexColor('#e4f0ef') if dx==0 else HexColor('#eee8f5'));c.setStrokeColor(color);c.setLineWidth(2);c.drawPath(path,fill=1,stroke=1)
 for a,b in [((105,340),(265,405)),((220,340),(380,405)),((135,470),(295,535))]:c.setStrokeColor(PALE);c.setDash(3,3);c.line(*a,*b);c.setDash()
 text(c,60,265,'MOVE / REFLECT / TURN / SCALE / CONNECT',10,True,PURPLE);text(c,40,232,'Draw. Describe. Justify.',19,True,TEAL);wrap(c,'77 practice tasks. 9 worked examples. 9 self-assessment checkouts.',40,202,W-80,11.6,18,serif=True)
 if teacher:wrap(c,'Complete worked solutions, matching page numbers and clearly plotted image coordinates.',40,154,W-80,11.5,17,serif=True)
 else:
  for y,s in [(148,'Name'),(116,'Class / group')]:text(c,40,y,s,11,serif=True);line(c,130,y-3,W-170)
 wrap(c,'Original Kaizen Mathematics practice, not an official examination paper. Permission granted to print and copy for educational use. © Kaizen Mathematics.',40,76,W-80,8,11,color=GREY);footer(c,1,teacher)
def contents(c,pg,teacher):
 header(c,pg,teacher);y=H-137
 for label,pages in [('Starting check','4-5')]+[(ch['title'],f'{ch["revisit"]}-{ch["page"]}') for ch in CHECKS]+[('Mixed retrieval','42-43'),('Final independent check','44-46'),('Answer keys','47-48'),('Progress and next steps','49-50')]:
  text(c,33,y,label,10.8);c.setFont('Bold',10.8);c.setFillColor(TEAL);c.drawRightString(W-33,y,pages);line(c,32,y-10,W-64);y-=31
 wrap(c,'Start with a worked example, try independently, then use the checkout to choose your next step. Negative scale factors and combined transformations extend the introductory sections.',32,y-13,W-64,10.8,16,serif=True)
 if teacher:wrap(c,'Corresponding vertex labels define the intended mapping. Accept any equivalent, fully specified transformation that maps all the named vertices correctly.',32,y-80,W-64,10.6,16,serif=True)
def how(c,pg,teacher):
 header(c,pg,teacher);y=H-139
 for title,body in [('1  Read the grid','Each small square is one unit. Axes and viewing windows may differ between questions. Half-grid points are allowed. Read a coordinate as horizontal first, then vertical. Original outlines are teal; images are purple, with intermediate teacher images in grey.'),('2  Keep the correspondence','A maps to A\', B maps to B\' and C maps to C\'. After a second transformation, label the final vertices A\'\', B\'\' and C\'\'. Unless two images are supplied, only the original is shown for you to transform.'),('3  Describe completely','Give a translation vector; a reflection mirror line; a rotation angle, direction and centre; or an enlargement scale factor and centre. A cross marks a stated centre on construction questions.'),('4  Check after trying','Use pages 47-48 only after completing a checkout. Compare your plotted vertices with the teacher edition, then choose Independent, Needed a reminder or Need help.'),('5  Correct and choose','Keep your first attempt visible. Correct the first wrong step and note a revisit page. A matching final shape without correct corresponding vertices needs another look.')]:
  text(c,32,y,title,12.5,True,TEAL);y=wrap(c,body,32,y-24,W-64,11,17,serif=True)-23
 text(c,32,y,'Important distinctions',12,True,PURPLE);wrap(c,'A negative enlargement uses opposite rays from its centre. It is not generally a reflection in an axis. Distances scale by the magnitude of the factor; areas scale by its square. Translation vectors are written as columns.',32,y-25,W-64,10.8,16,serif=True)
 assert y>120

def slot(c,it,top,bottom,teacher):
 p=it['p'];text(c,32,top,it['id']+'  '+p['title'],10,True,PURPLE if it['mode']=='worked' else TEAL)
 c.setFont('Bold',8);c.setFillColor(GREY);c.drawRightString(W-32,top,it['mode'].upper())
 yy=wrap(c,p['prompt'],32,top-21,W-64,10.7,14.5,serif=True)
 if not p['show']:
  for j,op in enumerate(p['ops'],1):yy=wrap(c,('Transformation: ' if len(p['ops'])==1 else f'Step {j}: ')+describe(op)+'.',32,yy,W-64,9.7,13,color=TEAL)
 yy-=7;size=min(224,yy-bottom-21)
 assert size>=160,(it['id'],'grid too small',size)
 grid(c,p,(35,bottom+17,size),teacher or it['mode']=='worked')
 x=292;y=yy-4;rw=W-x-32
 if teacher or it['mode']=='worked':
  if len(p['ops'])==1 and p['ops'][0][0]=='T':y=vector(c,p['ops'][0],x,y)
  for s in p['steps']:y=wrap(c,s,x,y,rw,9.8,13.2,serif=True)-7
  assert y>bottom+15,(it['id'],'solution overflow',y,bottom)
 else:
  if not p['show'] and len(p['ops'])==1 and p['ops'][0][0]=='T':y=vector(c,p['ops'][0],x,y)
  if it['mode']=='guided':y=wrap(c,'Track one vertex first. Apply the same rule to every other vertex.',x,y,rw,10,14,color=TEAL)-12
  text(c,x,y,'Coordinates / reasoning:',9,True,TEAL);y-=24
  for j in range(max(2,min(6,int((y-bottom-28)/25)))):line(c,x,y-j*25,rw)
  text(c,x,bottom+22,'Answer:',9.7,True)
def questions(c,pg,teacher):
 header(c,pg,teacher);top=H-126;low=160 if pg['kind']=='checkout' else 60;half=(top-low)/2
 for j,it in enumerate(pg['items']):slot(c,it,top-j*half-9*j,top-(j+1)*half+9,teacher)
 line(c,32,top-half,W-64)
 if pg['kind']=='checkout':
  line(c,32,142,W-64);text(c,32,124,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
  for x,s in [(32,'Independent'),(197,'Needed a reminder'),(398,'Need help')]:c.setStrokeColor(PALE);c.rect(x,102,9,9);text(c,x+15,104,s,9)
  text(c,32,82,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.2);text(c,32,62,'Correction / next action:',9,True);line(c,156,60,W-188)
def keys(c,pg,teacher,final=False):
 header(c,pg,teacher)
 if not final:
  width=(W-84)/2
  for j,ch in enumerate(CHECKS):
   x=32+(j//5)*(width+20);y=H-137-(j%5)*122;y=wrap(c,ch['title']+f' | p.{ch["page"]}',x,y,width,10.2,14,bold=True,color=TEAL)-5
   for it in ch['items']:y=wrap(c,it['id']+'  '+it['p']['answer'],x,y,width,8.8,11.5,serif=True)-6
   y=wrap(c,f'Revisit pp.{ch["revisit"]}-{ch["page"]-1}.',x,y,width,8,11,color=GREY)
   assert y>55,('key overflow',j,y)
 else:
  y=H-137
  for title,items in [('Starting check (pp.4-5)',[it for pg in PLAN[3:5] for it in pg['items']]),('Final independent check (pp.44-46)',FINAL)]:
   text(c,32,y,title,12,True,TEAL);y-=25
   for it in items:y=wrap(c,it['id']+'  '+it['p']['answer'],32,y,W-64,10.2,14,serif=True)-10
   y-=14
  assert y>60,('final key overflow',y)
def progress(c,pg,teacher):
 header(c,pg,teacher);y=H-190
 for ch in CHECKS:
  c.setStrokeColor(PALE);c.rect(32,y-51,W-64,64);text(c,42,y-3,ch['title'],10.1,True,TEAL);text(c,42,y-21,'Independent / Needed a reminder / Need help',8.9);text(c,42,y-39,'Evidence: '+', '.join(i['id'] for i in ch['items'])+'   Date: _________   Note: ___________________',8.3);y-=66
 assert y>40

def reflection(c,pg,teacher):
 header(c,pg,teacher);y=H-141
 for title,body in [('Compare your start and finish','Look at pp.4-5 and pp.44-46. Which transformations can you now construct and describe independently? Give a question number as evidence.'),('Explain one distinction','Choose one: clockwise and anticlockwise; a mirror line and a centre; positive and negative scale factors; changing the order of two transformations.'),('Correct one step','Record the first incorrect coordinate or incomplete description in a question you checked. What should it have been, and why?'),('Choose the next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help. Write one page or question number.'),('Teacher check-in','Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,y,title,12.2,True,TEAL);y=wrap(c,body,32,y-23,W-64,10.8,16,serif=True)-12
  for j in range(2):line(c,32,y-j*23,W-64)
  y-=55
 assert y>47

def serialise(obj):
 if isinstance(obj,F):return str(obj)
 if isinstance(obj,dict):return {k:serialise(v) for k,v in obj.items()}
 if isinstance(obj,(tuple,list)):return [serialise(v) for v in obj]
 return obj

def build():
 files=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-transformations-teacher-solutions.pdf' if teacher else 'kaizen-transformations-student-workbook.pdf');files.append(file);c=canvas.Canvas(str(file),pagesize=M.A4);c.setAuthor('Kaizen Mathematics');c.setTitle('Transformations: From Coordinates to Confident Reasoning - '+('Teacher Solutions' if teacher else 'Student Workbook'))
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
   t=pdf.extract_text()
   for it in pg['items']:assert it['id'] in t
   assert '\ufffd' not in t
  print(file)
 for p,h in ORIGINAL.items():assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h,('existing workbook changed',p)
 (OUT/'source/page-plan.json').write_text(json.dumps(serialise(PLAN),indent=2,ensure_ascii=False))
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=qn,worked_examples=en,checkouts=9,exact_rational_geometry=True,inverse_checks='passed',area_scale_checks='passed',pairwise_distance_checks=metric_checks,orientation_checks='passed',existing_workbooks_unchanged=True),indent=2))
 with zipfile.ZipFile(OUT/'kaizen-transformations-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for p in files:z.write(p,p.name)
if __name__=='__main__':build()
