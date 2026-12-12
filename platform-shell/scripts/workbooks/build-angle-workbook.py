"""Kaizen Angles: From Facts to Reasoning. A 32-page student/teacher pilot.
Uses the verified challenge geometry with bounded angle labels and explicit keys.
Run with the bundled Python runtime (reportlab, Pillow, pypdf).
"""
from pathlib import Path
import importlib.util,copy,json,math,hashlib,zipfile
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor,white
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'output/pdf/angle-workbook';(OUT/'source').mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('angle_geometry',ROOT/'scripts/reusable-practice-cards/build-challenge.py');C=importlib.util.module_from_spec(spec);spec.loader.exec_module(C)
CH=copy.deepcopy(C.P)
DATA=json.loads((ROOT/'scripts/workbooks/angle-workbook-foundations.json').read_text())
F=Path('/System/Library/Fonts/Supplemental')
for n,file in [('Book','Georgia.ttf'),('BookBold','Georgia Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,str(F/file)))
W,H=A4;INK=C.INK;TEAL=C.TEAL;PURPLE=C.ACC;GREY=C.GREY;PALE=C.PALE
UNTOUCHED={str(f):hashlib.sha256(f.read_bytes()).hexdigest() for f in (ROOT/'assets/reusable-practice-cards').glob('*') if f.is_file()}
def num(s):
 if s is None:return None
 try:return float(s.removesuffix('°'))
 except ValueError:return None
def convert(d):
 q=d['params'];kind=d['kind'];v={};edges=[];arcs=[];ticks=[];parallels=[]
 if kind in ['rays','cross']:
  if kind=='rays':angs=q['angles'];labs=q['labels']
  else:
   t=q['theta'];angs=[0,t,180,t+180,360];labs=[None]*4
   for i,s in q['labels']:labs[i]=s
  names={a:chr(65+i) for i,a in enumerate(sorted(set(a%360 for a in angs)))};v={'O':(0,0)}
  for a,n in names.items():v[n]=C.polar(a,115);edges.append('O'+n)
  for i,s in enumerate(labs):
   if s is not None or abs(angs[i+1]-angs[i]-90)<.001:arcs.append((names[angs[i]%360],'O',names[angs[i+1]%360],s,num(s)))
 elif kind in ['triangle','triangle_parallel']:
  v=C.tri(q['A'],q['B']);edges=['AB','BC','CA']
  for a,o,b,s in [('B','A','C',q['labels'][0]),('C','B','A',q['labels'][1]),('A','C','B',q['labels'][2])]:
   if s is not None or abs(C.angle(v[a],v[o],v[b])-90)<.001:arcs.append((a,o,b,s,num(s)))
  if q.get('ticks'):ticks.append(('AC','BC'))
  if q.get('exterior')=='B':v['E']=C.plus(v['B'],(65,0));edges.append('BE');arcs.append(('E','B','C','x°',None))
  if q.get('exterior')=='C':u=C.vec(v['B'],v['C']);v['E']=C.plus(v['C'],C.mul(u,65/C.length(u)));edges.append('CE');arcs.append(('E','C','A','x°',None))
  if kind=='triangle_parallel':
   v['P']=C.plus(v['C'],(-145,0));v['Q']=C.plus(v['C'],(145,0));edges.append('PQ');parallels.append(('AB','PQ'));arcs.append(('B','C','Q','65°',65))
 elif kind=='quad':
  A,B,CC,D=q['angles'];v=dict(A=(-105,-60),B=(105,-60));v['C']=C.polar(180-B,125,v['B']);v['D']=C.intersect(v['A'],C.polar(A,1,v['A']),v['C'],C.polar(360-B-CC,1,v['C']));edges=['AB','BC','CD','DA']
  for i,n in enumerate('ABCD'):
   s=q['labels'][i]
   if s is not None or q['angles'][i]==90:arcs.append(('ABCD'[(i+1)%4],n,'ABCD'[(i-1)%4],s,num(s)))
 elif kind=='parallel':
  t=q['theta'];ys=[-65,65] if not q.get('three') else [-75,0,75]
  for i,y in enumerate(ys):
   a,b='ABCDEF'[2*i:2*i+2];v[a]=(-130,y);v[b]=(130,y);v['GHI'[i]]=(y/math.tan(math.radians(t)),y);edges.append(a+b)
  v['J']=C.polar(t+180,160);v['K']=C.polar(t,160);edges.append('JK');parallels.append(tuple(edges[:-1]))
  for i,sector,s in q['marks']:
   a,b='ABCDEF'[2*i:2*i+2];o='GHI'[i];arms=[(b,'K'),('K',a),(a,'J'),('J',b)][sector];arcs.append((arms[0],o,arms[1],s,num(s)))
 elif kind=='polygon':
  n=q['n'];v=C.regular(n,-90);names='ABCDEFGHIJKL'[:n];edges=[names[i]+names[(i+1)%n] for i in range(n)];o='B'
  if q['mode']=='interior':arcs.append(('C','B','A',q['label'],num(q['label'])))
  else:u=C.vec(v['A'],v['B']);v['P']=C.plus(v['B'],C.mul(u,65/C.length(u)));edges.append('BP');arcs.append(('P','B','C',q['label'],num(q['label'])))
 else:raise AssertionError(kind)
 p=C.Problem(d['title'],v,' '.join(edges),d['prompt'],{'x':d['answer']} if not isinstance(d['answer'],dict) else d['answer'],d['steps'],3,q.get('rot',0));p.id='B'+str(d['id'])
 for a,o,b,s,val in arcs:p.arc(a,o,b,s,val)
 for t in ticks:p.tick(*t)
 for group in parallels:p.parallel(*group)
 return p
B={d['id']:convert(d) for d in DATA}
# Fresh diagnostic values avoid simply repeating a later worked example.
def fresh(i,title,kind,params,ans,steps,prompt='Find x. Give an angle fact to justify your answer.'):
 return convert(dict(id=i,title=title,kind=kind,params=params,answer=ans,steps=steps,prompt=prompt))
D1=fresh(101,'Straight line','rays',dict(angles=[0,73,180],labels=['73°','x°'],rot=15),107,['Angles on a straight line total 180°.','x = 180 - 73 = 107°.'])
D2=fresh(102,'Around a point','rays',dict(angles=[0,82,225,360],labels=['82°','143°','x°'],rot=-10),135,['Angles at a point total 360°.','x = 360 - 82 - 143 = 135°.'])
D3=fresh(103,'A triangle','triangle',dict(A=54,B=71,labels=['54°','71°','x°'],rot=8),55,['Triangle angles total 180°.','x = 180 - 54 - 71 = 55°.'])
D4=fresh(104,'Equal sides','triangle',dict(A=66,B=66,labels=['x°',None,'48°'],ticks=True,rot=175),66,['Equal sides give equal base angles.','2x + 48 = 180, so x = 66°.'])
D5=fresh(105,'Parallel lines','parallel',dict(theta=61,marks=[(1,0,'61°'),(0,0,'x°')],rot=-12),61,['Corresponding angles are equal because the lines are parallel.','x = 61°.'])
D6=fresh(106,'A regular polygon','polygon',dict(n=6,mode='interior',label='x°',rot=0),120,['The hexagon interior sum is (6 - 2) × 180 = 720°.','The six equal angles each measure 720 ÷ 6 = 120°.'],prompt='This hexagon is regular. Find x and explain your method.')
ALG=fresh(107,'Algebra in a right triangle','triangle',dict(A=35,B=55,labels=['x°','(x + 20)°',None],rot=-8),35,['The square marks a 90° angle.','x + (x + 20) + 90 = 180.','2x = 70, so x = 35.','The other acute angle is 55°.'])
ERR1=copy.deepcopy(B[18]);ERR1.prompt='A pupil writes 9x + 135 = 360, then x = 225. Explain the error and give the correct value of x.';ERR1.steps=['The equation correctly uses the quadrilateral angle sum.','Subtracting 135 gives 9x = 225, not x = 225.','Divide both sides by 9: x = 25.','The three variable angles are 50°, 75° and 100°.']
ERR2=fresh(108,'A parallel-line error','parallel',dict(theta=58,marks=[(1,3,'122°'),(0,0,'x°')],rot=20),58,['The marked angles are co-interior, not alternate.','Co-interior angles sum to 180°.','x = 180 - 122 = 58°.'],prompt='A pupil says x = 122° because alternate angles are equal. Identify the mistake and correct the answer.')
# Every pupil response gets a stable Q-number; modelled solutions use E-numbers.
qn=en=0;PLAN=[]
def item(mode,p,hints=None):
 global qn,en
 if mode=='worked':en+=1;ident=f'E{en:02d}'
 else:qn+=1;ident=f'Q{qn:02d}'
 return dict(mode=mode,p=copy.deepcopy(p),id=ident,hints=hints or [])
def page(section,title,goal,*items):PLAN.append(dict(section=section,title=title,goal=goal,items=list(items),page=len(PLAN)+3))
page('STARTING CHECK','What do you already know?','Work without a protractor. An explanation is as important as an answer.',item('diagnostic',D1),item('diagnostic',D2),item('diagnostic',D3))
page('STARTING CHECK','Look for structure','Use equal-side marks, parallel arrows and regularity. It is fine to leave a question to revisit.',item('diagnostic',D4),item('diagnostic',D5),item('diagnostic',D6))
page('01 · CORE FACTS','A straight line gives a total','Identify the total first; then account for each part.',item('worked',B[1]),item('guided',B[3],['Which angles together form the straight angle?','Write an addition equation before calculating x.']))
page('01 · CORE FACTS','Recognise the fact when it turns','The orientation of the picture does not change the angle relationship.',item('independent',B[2]),item('independent',B[8]))
page('01 · CORE FACTS','A full turn around a point','Start with 360° and explain which angles fill that turn.',item('worked',B[5]),item('guided',B[7],['Add the two known angles first.','Which equal unknown angles share the remaining total?']))
page('01 · CORE FACTS','Use the markings, not appearance','A square means 90°. Crossing lines can connect angles that are not adjacent.',item('independent',B[6]),item('independent',B[9]))
page('02 · TRIANGLES & QUADRILATERALS','Build a triangle argument','Name the angles you use and the fact that connects them.',item('worked',B[10]),item('guided',B[12],['What does the square tell you?','Account for the right angle and the given acute angle.']))
page('02 · TRIANGLES & QUADRILATERALS','Equal sides and exterior angles','Read each marking carefully before choosing a method.',item('independent',B[13]),item('independent',B[15]))
page('02 · TRIANGLES & QUADRILATERALS','Four angles, one total','A quadrilateral has an interior-angle total of 360°.',item('worked',B[17]),item('guided',B[16],['List all four interior angles.','Which known angles can you combine before subtracting?']))
page('02 · TRIANGLES & QUADRILATERALS','Connect two steps','Your final reason should explain the angle being asked for.',item('independent',B[14]),item('independent',B[29]))
page('03 · PARALLEL LINES','Match positions across parallel lines','Use arrow markings to justify equal angles; do not rely on the lines looking parallel.',item('worked',B[19]),item('guided',B[20],['Are both angles between the parallel lines?','Are they on the same side or opposite sides of the transversal?']))
page('03 · PARALLEL LINES','Equal or supplementary?','Some pairs are equal; co-interior pairs sum to 180°.',item('worked',B[21]),item('guided',B[24],['Transfer the 63° angle to the other intersections.','Which angle is adjacent to an angle equal to 63°?']))
page('03 · PARALLEL LINES','Transfer an angle, then calculate','A line relationship may supply an angle before the triangle calculation begins.',item('independent',B[23]),item('independent',CH[13]))
page('03 · PARALLEL LINES','Choose an extra connection','A construction line or a smaller triangle can reveal a useful relationship.',item('independent',CH[12]),item('independent',CH[14]))
page('04 · POLYGONS','Interior and exterior have different totals','Use the number of sides and the meaning of regular.',item('worked',B[25]),item('guided',B[26],['Which total belongs to one exterior angle at every vertex?','Why are these six exterior angles equal?']))
page('04 · POLYGONS','Work backwards from an angle','A regular polygon lets you connect one angle to the number of sides.',item('independent',B[27]),item('independent',B[28]))
page('04 · POLYGONS','A diagonal creates a smaller problem','Find the polygon angle, then investigate the triangle formed by a diagonal.',item('worked',CH[16]),item('guided',CH[17],['Find one interior angle of the regular octagon.','What makes triangle ABC isosceles?','Subtract the small triangle angle from the whole corner.']))
page('04 · POLYGONS','Follow the diagonals','Use intermediate angles. Keep exact values rather than rounding early.',item('independent',CH[18]),item('independent',CH[19]))
page('05 · ALGEBRAIC ANGLES','Find x, then interpret it','The value of x is not always the size of the labelled angle.',item('worked',B[4]),item('guided',CH[26],['Transfer angle BCQ to the triangle at B.','Replace y with 4x - 15 before using the triangle sum.','After solving for x, calculate y separately.']))
page('05 · ALGEBRAIC ANGLES','Build the equation yourself','Show why the expressions are equal or why they add to a stated total.',item('independent',CH[28]),item('independent',ALG))
page('05 · ALGEBRAIC ANGLES','Spot the error','Identify the first incorrect step, then repair the reasoning.',item('error',ERR1),item('error',ERR2))
page('06 · CONNECTED CHALLENGES','One result unlocks the next','Write a chain of deductions rather than one unexplained calculation.',item('worked',CH[2]),item('guided',CH[3],['Use the right angle at H to find angle BAH.','What does bisecting the 64° angle tell you?','Compare the two angles at A.']))
page('06 · CONNECTED CHALLENGES','Decide which triangle to use','Equal sides and parallel lines can link several smaller arguments.',item('independent',CH[0]),item('independent',CH[11]))
page('06 · CONNECTED CHALLENGES','Combine relationships','Give a reason each time you carry an angle from one part of the diagram to another.',item('independent',CH[6]),item('independent',CH[9]))
page('07 · MIXED REVIEW','Plan your own route','No method is suggested. Choose the facts that make the next angle accessible.',item('review',CH[1]),item('review',CH[15]))
page('07 · MIXED REVIEW','Finish with a complete explanation','After these questions, revisit the starting check and identify one area to practise.',item('review',CH[8]),item('review',CH[7]))
page('EXTENSION · CIRCLE THEOREMS','A circle fact starts the triangle work','Optional extension. Use cyclic angles, equal chords and the alternate segment theorem.',item('worked',CH[20]),item('guided',CH[21],['Use the tangent and chord AB to find angle ACB.','Use the equal sides to connect the base angles.','Now apply the triangle sum.']))
page('EXTENSION · CIRCLE THEOREMS','Transfer angles around the circle','Identify the diameter or the chord that justifies each deduction.',item('independent',CH[22]),item('independent',CH[23]))
page('EXTENSION · CIRCLE THEOREMS','A bisector inside a cyclic shape','Find the whole angle before halving it.',item('worked',CH[24]),item('guided',CH[25],['Why is triangle OAB isosceles?','Connect angle AOB to angle ACB.','Use CA = CD in the smaller triangle.']))
page('EXTENSION · CIRCLE THEOREMS','Bring the ideas together','Final extension: combine circle facts, algebra and bisectors in a justified solution.',item('review',CH[27]),item('review',CH[29]))
assert len(PLAN)==30 and PLAN[-1]['page']==32 and qn==50 and en==12
for pg in PLAN:
 for it in pg['items']:
  pp=it['p']
  for arc in pp.arcs:
   if arc['label'] in ['x°','y°']:
    key=arc['label'][0];assert abs(arc['value']-pp.answer[key])<1e-6,(it['id'],'target angle')

# ---- Workbook layout ----
COLORS={'STARTING CHECK':GREY,'01':TEAL,'02':TEAL,'03':PURPLE,'04':PURPLE,'05':TEAL,'06':PURPLE,'07':TEAL,'EXTENSION':PURPLE}
def accent(s):return next((v for k,v in COLORS.items() if s.startswith(k)),TEAL)
def text(c,x,y,s,size=11,bold=False,color=INK,serif=False):
 c.setFillColor(color);c.setFont(('BookBold' if bold else 'Book') if serif else ('Bold' if bold else 'Body'),size);c.drawString(x,y,s)
def wrap(c,s,x,y,width,size=11,leading=15,serif=False,bold=False,color=INK):
 face=('BookBold' if bold else 'Book') if serif else ('Bold' if bold else 'Body');line=''
 for word in s.split():
  trial=(line+' '+word).strip()
  if line and pdfmetrics.stringWidth(trial,face,size)>width:text(c,x,y,line,size,bold,color,serif);y-=leading;line=word
  else:line=trial
 if line:text(c,x,y,line,size,bold,color,serif);y-=leading
 return y
def footer(c,page,teacher=False):
 C.seg(c,(32,42),(W-32,42),.6,PALE)
 text(c,32,28,'KAIZEN MATHEMATICS · '+('TEACHER SOLUTIONS' if teacher else 'ANGLES: FROM FACTS TO REASONING'),7.2,color=GREY)
 c.setFillColor(GREY);c.setFont('Body',7.2);c.drawRightString(W-32,28,f'www.kaizenmaths.com  |  {page}')
def header(c,p,teacher):
 ac=accent(p['section']);c.setFillColor(ac);c.rect(0,H-10,W,10,fill=1,stroke=0)
 text(c,32,H-36,p['section'],9,True,ac)
 text(c,32,H-66,p['title'],23,True)
 wrap(c,p['goal'],32,H-88,W-64,10.2,14,color=GREY)
 footer(c,p['page'],teacher)
def ans(p):
 out=[]
 for k,v in p.answer.items():
  val=str(int(v)) if int(v)==v else str(v)
  unit='' if ((str(p.id) in ['B4','B9','B14','B18','B23','B28','B107'] or p.id in [27,28,29]) and k=='x') else '°'
  if p.id=='B27':out.append('12 sides')
  else:out.append(f'{k} = {val}{unit}')
 return '; '.join(out)
MODES={'worked':'WORKED EXAMPLE','guided':'HAVE A GO','independent':'INDEPENDENT PRACTICE','review':'MIXED CHALLENGE','error':'SPOT THE ERROR','diagnostic':'STARTING CHECK'}
def reasoning_table(c,x,y,width,rows=4,rowh=28):
 text(c,x,y,'STATEMENT / CALCULATION',8,True,TEAL);text(c,x+width*.61,y,'REASON',8,True,TEAL)
 for j in range(rows+1):C.seg(c,(x,y-10-j*rowh),(x+width,y-10-j*rowh),.45,PALE)
 C.seg(c,(x+width*.58,y-10),(x+width*.58,y-10-rows*rowh),.45,PALE)
def slot(c,it,top,bottom,teacher=False,diag=False):
 p=it['p'];mode=it['mode'];ac=PURPLE if mode=='worked' else TEAL
 text(c,32,top,it['id']+'  '+MODES[mode],9,True,ac)
 if mode!='worked':
  c.setFont('Body',8.5);c.setFillColor(GREY);c.drawRightString(W-32,top,f'{p.marks} suggested marks')
 yy=wrap(c,p.prompt,32,top-21,W-64,11,15,serif=True)
 yy=wrap(c,C.angle_reference(p),32,yy-2,W-64,9.2,12,color=GREY)
 if diag:
  C.render_diagram(c,p,(33,bottom+20,235,yy-bottom-22),teacher=False)
  sx=285;sy=yy-12
  if teacher:
   for i,line in enumerate(p.steps,1):sy=wrap(c,f'{i}. {line}',sx,sy,W-sx-32,10.7,15)-5
   text(c,sx,bottom+17,ans(p),12,True,TEAL)
  else:
   text(c,sx,sy,'My calculation and reason:',9,True,TEAL)
   for j in range(3):C.seg(c,(sx,sy-23-j*25),(W-32,sy-23-j*25),.5,PALE)
   text(c,sx,bottom+19,'Answer:',10,True)
  return
 # Use the same explicit angle renderer in both editions; teacher diagrams
 # use a slightly smaller label size to give reasoning adequate space.
 dh=yy-(bottom+51);C.render_diagram(c,p,(30,bottom+48,245,dh),teacher=teacher)
 sx=293;sy=yy-10;rw=W-sx-32
 if mode=='worked' or teacher:
  for i,line in enumerate(p.steps,1):sy=wrap(c,f'{i}. {line}',sx,sy,rw,10.4,14.5,serif=True)-6
  assert sy>bottom+34,(it['id'],'steps overflow',sy,bottom)
  text(c,sx,bottom+18,ans(p),12,True,ac)
 else:
  if mode=='guided':
   text(c,sx,sy,'THINK ABOUT...',8.4,True,TEAL);sy-=17
   for h in it['hints']:sy=wrap(c,h,sx,sy,rw,10.1,13.5)-4
   sy-=5
   for j in range(3):C.seg(c,(sx,sy-j*22),(W-32,sy-j*22),.5,PALE)
  else:reasoning_table(c,sx,sy,rw,4,27)
  text(c,sx,bottom+18,'Answer:',10.5,True);C.seg(c,(sx+45,bottom+15),(W-32,bottom+15),.5,GREY)
 text(c,33,bottom+12,'Not drawn to scale.',7.2,color=GREY)
def cover(c,teacher=False):
 c.setFillColor(TEAL);c.rect(0,H-14,W,14,fill=1,stroke=0)
 text(c,37,H-58,'KAIZEN MATHEMATICS',11,True,TEAL)
 text(c,37,H-124,'ANGLES',46,True)
 text(c,37,H-167,'From facts to reasoning',25,True,serif=True)
 wrap(c,'A progressive workbook for noticing relationships, connecting angle facts and explaining why.',38,H-201,W-76,13.5,20,serif=True)
 text(c,38,H-262,'TEACHER SOLUTION EDITION' if teacher else 'STUDENT WORKBOOK · FIRST EDITION',10,True,PURPLE)
 C.render_diagram(c,CH[18],(85,235,W-170,260),teacher=False)
 text(c,38,198,'Notice. Connect. Justify.',16,True,TEAL)
 if not teacher:
  for y,label in [(155,'Name'),(122,'Class')]:text(c,38,y,label,11,serif=True);C.seg(c,(92,y-2),(W-38,y-2),.55,GREY)
 else:wrap(c,'Complete solutions for all 50 pupil tasks, plus the 12 modelled examples. Page numbers match the student edition.',38,155,W-76,11.5,17,serif=True)
 wrap(c,'© Kaizen Mathematics. Permission granted to print and copy for classroom teaching and personal study. Original practice, not an official examination paper.',38,78,W-76,8.5,12,color=GREY)
 footer(c,1,teacher);c.showPage()
def shape_facts(c,y):
 text(c,32,y,'Useful shape facts',11.5,True,TEAL);y-=20
 for fact in ['Bisect means split an angle into two equal angles.','Equal sides in a triangle have equal opposite angles.','The diagonals of a rhombus bisect its angles.','Rectangle diagonals are equal and bisect one another.','A regular polygon has equal sides and equal interior angles.']:
  y=wrap(c,fact,32,y,W-64,10.2,14,serif=True)-3
 assert y>48,('fact bank overflow',y)
def contents(c,teacher=False):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0)
 text(c,32,H-55,'Teacher overview & answer key' if teacher else 'Your route through angles',25,True)
 if teacher:
  yy=wrap(c,'Let pupils try the starting check without help. Use the reasoning, not only the score, to select practice. Accept alternative valid methods. Suggested marks are a guide to the amount of reasoning, not an official mark scheme.',32,H-88,W-64,10.8,15,serif=True)
  yy=wrap(c,'The main workbook ends at page 28. Pages 29-32 require circle theorems and can be omitted. Each pupil task has a stable Q-number. Worked examples use E-numbers and are fully explained in both editions.',32,yy-9,W-64,10.8,15,serif=True)-22
  for i,it in enumerate(it for pg in PLAN for it in pg['items'] if it['mode']!='worked'):
   col=i//17;row=i%17;text(c,32+col*183,yy-row*22,it['id']+'  '+ans(it['p']),9.2)
  shape_facts(c,190)
 else:
  yy=H-92
  for s in ['Try the starting check first. It shows what you already know and what to revisit.','Read a worked example, have a go with prompts, then choose your own route through independent questions.','Show a statement or calculation and give its reason. Use the named-angle key whenever a label sits beside a narrow angle. Diagrams are not drawn to scale: do not measure them.']:
   yy=wrap(c,s,32,yy,W-64,11.2,17,serif=True)-12
  groups=[('Starting check','3-4'),('01  Core angle facts','5-8'),('02  Triangles & quadrilaterals','9-12'),('03  Parallel lines','13-16'),('04  Polygons & diagonals','17-20'),('05  Algebraic angles & errors','21-23'),('06  Connected challenges','24-26'),('07  Mixed review','27-28'),('Optional: circle-theorem extension','29-32')]
  for label,pages in groups:
   c.setStrokeColor(PALE);c.rect(33,yy-2,9,9,fill=0,stroke=1);text(c,53,yy,label,11.3);c.setFont('Bold',11.3);c.setFillColor(TEAL);c.drawRightString(W-33,yy,pages);C.seg(c,(32,yy-11),(W-32,yy-11),.4,PALE);yy-=31
  yy-=16;text(c,32,yy,'How confident do you feel?',12,True,TEAL);yy-=23
  yy=wrap(c,'At the end, return to this page. Tick the sections you can explain clearly, then choose one area for further practice.',32,yy,W-64,11,17,serif=True)
  shape_facts(c,yy-15)
 footer(c,2,teacher);c.showPage()
def build():
 paths=[]
 for teacher in [False,True]:
  file=OUT/('kaizen-angle-workbook-teacher-solutions.pdf' if teacher else 'kaizen-angle-workbook-student.pdf');paths.append(file)
  c=canvas.Canvas(str(file),pagesize=A4);c.setTitle('Angles: From Facts to Reasoning - '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
  cover(c,teacher);contents(c,teacher)
  for pg in PLAN:
   header(c,pg,teacher)
   if len(pg['items'])==3:
    for it,top,bottom in zip(pg['items'],[H-126,H-352,H-578],[H-335,H-561,59]):slot(c,it,top,bottom,teacher,True)
   else:
    slot(c,pg['items'][0],H-126,H/2+11,teacher)
    C.seg(c,(32,H/2-1),(W-32,H/2-1),.7,PALE)
    slot(c,pg['items'][1],H/2-25,60,teacher)
   c.showPage()
  c.save();assert len(PdfReader(file).pages)==32
  print(file)
 for file,h in UNTOUCHED.items():assert hashlib.sha256(Path(file).read_bytes()).hexdigest()==h
 plan=[dict(page=pg['page'],section=pg['section'],title=pg['title'],items=[dict(id=it['id'],mode=it['mode'],source=it['p'].id,answer=ans(it['p'])) for it in pg['items']]) for pg in PLAN]
 (OUT/'source/page-plan.json').write_text(json.dumps(plan,indent=2,ensure_ascii=False));(OUT/'source/verification.json').write_text(json.dumps({'pages_per_edition':32,'pupil_tasks':qn,'worked_examples':en,'existing_pack_files_unchanged':True,'geometry_checks':'passed'},indent=2))
 with zipfile.ZipFile(OUT/'kaizen-angle-workbook-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for file in paths:z.write(file,file.name)
if __name__=='__main__':build()
