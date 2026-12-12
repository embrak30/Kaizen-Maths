from pathlib import Path
import math,json
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor,Color,white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader
OUT=Path(__file__).resolve().parent.parent
TMP=OUT.parents[2]/'tmp/pdfs/angle-cards'
FONTROOT=Path('/System/Library/Fonts/Supplemental')
for n,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,str(FONTROOT/f)))
INK=HexColor('#1c2939'); TEAL=HexColor('#246d73');PURPLE=HexColor('#7350aa');GREY=HexColor('#596475');PALE=HexColor('#e0e7ec')
D=[]
def add(title,kind,params,answer,steps,prompt='Find x. Give a reason for your answer.'):
 D.append(dict(id=len(D)+1,title=title,kind=kind,params=params,answer=answer,steps=steps,prompt=prompt))
add('Angles on a straight line','rays',dict(angles=[0,48,180],labels=['48°','x°'],rot=0),132,['Angles on a straight line sum to 180°.','x + 48 = 180','x = 180 - 48 = 132°'])
add('A straight line, turned','rays',dict(angles=[0,117,180],labels=['117°','x°'],rot=35),63,['Rotation does not change the angle fact.','x + 117 = 180','x = 63°'])
add('Three adjacent angles','rays',dict(angles=[0,35,100,180],labels=['35°','65°','x°'],rot=170),80,['The three adjacent angles make a straight angle.','35 + 65 + x = 180','x = 180 - 100 = 80°'])
add('An algebraic straight angle','rays',dict(angles=[0,70,180],labels=['(2x + 10)°','110°'],rot=-20),30,['Adjacent angles on the line sum to 180°.','2x + 10 + 110 = 180','2x = 60, so x = 30','The labelled angle is 2(30) + 10 = 70°.'])
add('Angles around a point','rays',dict(angles=[0,95,215,360],labels=['95°','120°','x°'],rot=15),145,['Angles around a point sum to 360°.','95 + 120 + x = 360','x = 360 - 215 = 145°'])
add('A right angle at a point','rays',dict(angles=[0,90,165,270,360],labels=[None,'75°','105°','x°'],rot=25),90,['The square marks 90°. Angles at a point sum to 360°.','90 + 75 + 105 + x = 360','x = 90°'])
add('Algebra around a point','rays',dict(angles=[0,80,160,280,360],labels=['x°','x°','120°','80°'],rot=-25),80,['Angles around the point total 360°.','x + x + 120 + 80 = 360','2x = 160, so x = 80°'])
add('Crossing lines','cross',dict(theta=68,labels=[(0,'68°'),(2,'x°')],rot=15),68,['Vertically opposite angles are equal.','x = 68°'])
add('Crossing lines and algebra','cross',dict(theta=75,labels=[(0,'(3x - 9)°'),(2,'75°')],rot=85),28,['Vertically opposite angles are equal.','3x - 9 = 75','3x = 84, so x = 28','The labelled angle is 75°.'])
add('Angles in a triangle','triangle',dict(A=47,B=68,labels=['47°','68°','x°'],rot=0),65,['Interior angles of a triangle sum to 180°.','47 + 68 + x = 180','x = 65°'])
add('A rotated triangle','triangle',dict(A=38,B=79,labels=['38°','x°','63°'],rot=110),79,['Triangle angles still sum to 180° when turned.','38 + x + 63 = 180','x = 79°'])
add('A right-angled triangle','triangle',dict(A=90,B=34,labels=[None,'34°','x°'],rot=-30),56,['The square marks a right angle, 90°.','90 + 34 + x = 180','x = 56°'])
add('An isosceles triangle','triangle',dict(A=72,B=72,labels=['x°',None,'36°'],ticks=True,rot=175),72,['The ticked sides are equal, so the base angles are equal.','x + x + 36 = 180','2x = 144, so x = 72°'])
add('Triangle angles with algebra','triangle',dict(A=40,B=60,labels=['x°','(x + 20)°','80°'],rot=12),40,['The three interior angles total 180°.','x + (x + 20) + 80 = 180','2x = 80, so x = 40°','The other unknown angle is 60°.'])
add('An exterior triangle angle','triangle',dict(A=42,B=73,labels=['42°',None,'65°'],exterior='B',rot=-5),107,['An exterior angle equals the two opposite interior angles.','x = 42 + 65 = 107°','Alternatively, interior B = 73°; x = 180 - 73.'])
add('A quadrilateral','quad',dict(angles=[68,68,112,112],labels=['x°','68°','112°','112°'],rot=-8),68,['Interior angles of a quadrilateral sum to 360°.','x + 68 + 112 + 112 = 360','x = 68°'])
add('A right angle in a quadrilateral','quad',dict(angles=[75,85,110,90],labels=['75°','x°','110°',None],rot=30),85,['The square marks 90°. Quadrilateral angles total 360°.','75 + x + 110 + 90 = 360','x = 85°'])
add('Algebra in a quadrilateral','quad',dict(angles=[50,75,100,135],labels=['2x°','3x°','4x°','135°'],rot=165),25,['All four interior angles sum to 360°.','2x + 3x + 4x + 135 = 360','9x = 225, so x = 25','The three angles are 50°, 75° and 100°.'])
add('Corresponding angles','parallel',dict(theta=57,marks=[(1,0,'57°'),(0,0,'x°')],rot=0),57,['The marked lines are parallel.','Corresponding angles are equal.','x = 57°'])
add('Alternate interior angles','parallel',dict(theta=64,marks=[(1,2,'x°'),(0,0,'64°')],rot=30),64,['The two labelled angles lie between the parallel lines,','on opposite sides of the transversal.','Alternate interior angles are equal: x = 64°.'])
add('Co-interior angles','parallel',dict(theta=72,marks=[(1,3,'108°'),(0,0,'x°')],rot=-20),72,['Co-interior angles between parallel lines total 180°.','108 + x = 180','x = 72°'])
add('Alternate exterior angles','parallel',dict(theta=68,marks=[(1,0,'68°'),(0,2,'x°')],rot=150),68,['Both angles are outside the parallel lines and on','opposite sides of the transversal.','Alternate exterior angles are equal: x = 68°.'])
add('Parallel lines with algebra','parallel',dict(theta=55,marks=[(1,0,'(2x + 15)°'),(0,0,'55°')],rot=5),20,['Corresponding angles are equal.','2x + 15 = 55','2x = 40, so x = 20','The labelled angle measures 55°.'])
add('Three parallel lines','parallel',dict(theta=63,three=True,marks=[(2,0,'x°'),(1,0,'63°'),(0,1,'y°')],rot=-8),{'x':63,'y':117},['Corresponding angles give x = 63°.','The angle corresponding to y is adjacent to 63°.','y + 63 = 180, so y = 117°.'],prompt='Find x and y. Give reasons for both answers.')
add('A regular pentagon','polygon',dict(n=5,mode='interior',label='x°',rot=18),108,['Sum of interior angles = (5 - 2) × 180 = 540°.','All five angles are equal in a regular pentagon.','x = 540 ÷ 5 = 108°.'],prompt='This pentagon is regular. Find x.')
add('A regular hexagon','polygon',dict(n=6,mode='exterior',label='x°',rot=0),60,['One exterior angle at each vertex totals 360°.','The six exterior angles are equal.','x = 360 ÷ 6 = 60°.'],prompt='This hexagon is regular. Find exterior angle x.')
add('How many sides?','polygon',dict(n=12,mode='exterior',label='30°',rot=15),12,['The equal exterior angles total 360°.','Number of sides = 360 ÷ 30','The polygon has 12 sides.'],prompt='A regular polygon has exterior angle 30°. How many sides?')
add('An algebraic exterior angle','polygon',dict(n=9,mode='exterior',label='(2x + 10)°',rot=10),15,['A regular nonagon has 9 sides.','Each exterior angle = 360 ÷ 9 = 40°.','2x + 10 = 40','2x = 30, so x = 15.'],prompt='This regular nonagon has 9 sides. Find x.')
add('Triangle and straight-line facts','triangle',dict(A=50,B=60,labels=['50°','60°',None],exterior='C',rot=15),110,['First find the third interior angle.','180 - 50 - 60 = 70°.','The adjacent exterior angle is on a straight line.','x = 180 - 70 = 110°.'])
add('A triangle between parallel lines','triangle_parallel',dict(A=50,B=65,labels=['50°',None,'x°'],rot=0),65,['The given 65° equals the bottom-right triangle angle','by alternate interior angles between parallel lines.','50 + 65 + x = 180','x = 65°.'])
# Independent arithmetic checks on every problem's underlying angle sum/equality.
checks=[180-48,180-117,180-35-65,(180-10-110)/2,360-95-120,360-90-75-105,(360-120-80)/2,68,(75+9)/3,180-47-68,180-38-63,180-90-34,(180-36)/2,(180-20-80)/2,42+65,360-68-112-112,360-75-110-90,(360-135)/9,57,64,180-108,68,(55-15)/2,{'x':63,'y':180-63},(5-2)*180/5,360/6,360/30,(360/9-10)/2,50+60,180-50-65]
assert len(D)==30
for p,e in zip(D,checks):assert p['answer']==e,(p['id'],e)
def line(c,a,b,width=1.7,col=INK):
 c.setStrokeColor(col);c.setLineWidth(width);c.line(*a,*b)
ROT=0
SCALE=1
LABELSIZE=12.5
LABEL_BOUNDS=[]
def label(c,p,s,size=14,col=INK):
 if s is None:return
 # Rotate shapes, while keeping every angle label upright on the printed card.
 size=(LABELSIZE if len(s)<8 else LABELSIZE-1)/SCALE
 c.saveState();c.translate(*p);c.rotate(-ROT)
 c.setFont('Body',size);w=pdfmetrics.stringWidth(s,'Body',size)
 c.setFillColor(white);c.roundRect(-w/2-1,-4,w+2,size+2,1,fill=1,stroke=0)
 c.setFillColor(col);c.drawCentredString(0,0,s);c.restoreState()
def pt(o,r,a):return(o[0]+r*math.cos(math.radians(a)),o[1]+r*math.sin(math.radians(a)))
def angle(c,o,a,b,s,r=20,lr=46):
 while b<a:b+=360
 if abs(b-a-90)<.01 and s is None:
  u=pt(o,13,a);v=pt(o,13,b);z=(u[0]+v[0]-o[0],u[1]+v[1]-o[1]);line(c,u,z,1);line(c,z,v,1)
 else:
  c.setStrokeColor(TEAL);c.setLineWidth(.8);c.arc(o[0]-r,o[1]-r,o[0]+r,o[1]+r,startAng=a,extent=b-a)
  label(c,pt(o,lr,(a+b)/2),s)
def tick(c,a,b):
 m=((a[0]+b[0])/2,(a[1]+b[1])/2);v=(b[0]-a[0],b[1]-a[1]);L=math.hypot(*v);u=(-v[1]/L*5,v[0]/L*5);line(c,(m[0]-u[0],m[1]-u[1]),(m[0]+u[0],m[1]+u[1]),1.3)
def intersection(a,u,b,v):
 det=u[0]*v[1]-u[1]*v[0];q=(b[0]-a[0],b[1]-a[1]);t=(q[0]*v[1]-q[1]*v[0])/det;return(a[0]+t*u[0],a[1]+t*u[1])
def point_in_convex(p,vs):
 return all((vs[(i+1)%len(vs)][0]-v[0])*(p[1]-v[1])-(vs[(i+1)%len(vs)][1]-v[1])*(p[0]-v[0])>=.01 for i,v in enumerate(vs))
def safe_interior_label(o,a,b,s,vs):
 while b<a:b+=360
 size=(LABELSIZE if len(s)<8 else LABELSIZE-1)/SCALE
 width=pdfmetrics.stringWidth(s,'Body',size)+5/SCALE
 rad=math.radians(-ROT)
 # Check all four corners of the upright text against the real polygon.
 for dist in range(30,181,2):
  pos=pt(o,dist,(a+b)/2);corners=[]
  for dx,dy in [(-width/2,-5/SCALE),(width/2,-5/SCALE),(width/2,size+1/SCALE),(-width/2,size+1/SCALE)]:
   corners.append((pos[0]+dx*math.cos(rad)-dy*math.sin(rad),pos[1]+dx*math.sin(rad)+dy*math.cos(rad)))
  if all(point_in_convex(v,vs) for v in corners):return pos
 raise AssertionError('No clear interior label position: '+s)
def poly(c,verts,labs):
 n=len(verts)
 for i in range(n):line(c,verts[i],verts[(i+1)%n])
 for i,o in enumerate(verts):
  prev=verts[(i-1)%n];nxt=verts[(i+1)%n];a=math.degrees(math.atan2(nxt[1]-o[1],nxt[0]-o[0]));b=math.degrees(math.atan2(prev[1]-o[1],prev[0]-o[0]));angle(c,o,a,b,None,r=18)
  if labs[i] is not None:label(c,safe_interior_label(o,a,b,labs[i],verts),labs[i])
def parallel_mark(c,o):
 line(c,(o[0]-5,o[1]-4),(o[0]+2,o[1]),1.2,TEAL);line(c,(o[0]+2,o[1]),(o[0]-5,o[1]+4),1.2,TEAL)
def diagram(c,p,box):
 global ROT,SCALE,LABELSIZE
 x,y,w,h=box;q=p['params'];kind=p['kind'];ROT=q.get('rot',0);LABELSIZE=10.5 if w<270 else 12.5
 scale=min(w/350,h/290)
 if kind in ['triangle','triangle_parallel']:
  aa=q['A'];bb=q['B'];v=intersection((-100,-50),(math.cos(math.radians(aa)),math.sin(math.radians(aa))),(100,-50),(math.cos(math.radians(180-bb)),math.sin(math.radians(180-bb))))
  raw=[(-100,-50),(100,-50),v]
  if q.get('exterior')=='B':raw.append((165,-50))
  if q.get('exterior')=='C':
   delta=(v[0]-100,v[1]+50);ln=math.hypot(*delta);raw.append((v[0]+delta[0]/ln*65,v[1]+delta[1]/ln*65))
  rad=math.radians(ROT);rot=[(a*math.cos(rad)-b*math.sin(rad),a*math.sin(rad)+b*math.cos(rad)) for a,b in raw]
  scale=min(w/(max(a for a,b in rot)-min(a for a,b in rot)+100),h/(max(b for a,b in rot)-min(b for a,b in rot)+100))
 SCALE=scale;c.saveState();c.translate(x+w/2,y+h/2);c.scale(scale,scale);c.rotate(ROT)
 if kind in ['rays','cross']:
  if kind=='cross':
   a=q['theta'];angs=[0,a,180,a+180,360];labs=[None]*4
   for i,s in q['labels']:labs[i]=s
  else:angs=q['angles'];labs=q['labels']
  for a in sorted(set(v%360 for v in angs)):line(c,(0,0),pt((0,0),115,a))
  for i,s in enumerate(labs):
   if s is not None or abs(angs[i+1]-angs[i]-90)<.01:angle(c,(0,0),angs[i],angs[i+1],s,r=24,lr=60 if s and len(s)>7 else 48)
 elif kind in ['triangle','triangle_parallel']:
  A=q['A'];B=q['B'];a=(-100,-50);b=(100,-50);cc=intersection(a,(math.cos(math.radians(A)),math.sin(math.radians(A))),b,(math.cos(math.radians(180-B)),math.sin(math.radians(180-B))))
  # Fit high triangles within a consistent local diagram envelope.
  verts=[a,b,cc];cy=(max(v[1] for v in verts)+min(v[1] for v in verts))/2
  verts=[(v[0],v[1]-cy) for v in verts];a,b,cc=verts
  poly(c,verts,q['labels'])
  if q.get('ticks'):tick(c,a,cc);tick(c,b,cc)
  if q.get('exterior')=='B':
   line(c,b,(b[0]+65,b[1]));angle(c,b,0,180-B,'x°',r=25,lr=46)
  if q.get('exterior')=='C':
   vec=(cc[0]-b[0],cc[1]-b[1]);l=math.hypot(*vec);ext=(cc[0]+vec[0]/l*65,cc[1]+vec[1]/l*65);line(c,cc,ext)
   start=math.degrees(math.atan2(vec[1],vec[0]));end=math.degrees(math.atan2(a[1]-cc[1],a[0]-cc[0]));angle(c,cc,start,end,'x°',r=23,lr=45)
  if kind=='triangle_parallel':
   line(c,(-145,a[1]),(145,a[1]));line(c,(-145,cc[1]),(145,cc[1]));parallel_mark(c,(-130,a[1]));parallel_mark(c,(-130,cc[1]));angle(c,cc,360-B,360,'65°',r=28,lr=55)
 elif kind=='quad':
  A,B,C,E=q['angles'];a=(-105,-60);b=(105,-60);heading=180-B;cc=pt(b,125,heading);hd=heading+180-C
  dd=intersection(a,(math.cos(math.radians(A)),math.sin(math.radians(A))),cc,(math.cos(math.radians(hd)),math.sin(math.radians(hd))))
  vs=[a,b,cc,dd];cy=(max(v[1] for v in vs)+min(v[1] for v in vs))/2;poly(c,[(v[0],v[1]-cy) for v in vs],q['labels'])
 elif kind=='parallel':
  th=q['theta'];ys=[-65,65] if not q.get('three') else [-75,0,75]
  for yy in ys:line(c,(-130,yy),(130,yy));parallel_mark(c,(-111,yy))
  line(c,pt((0,0),145,th+180),pt((0,0),145,th))
  for ix,sector,s in q['marks']:
   o=(ys[ix]/math.tan(math.radians(th)),ys[ix]);angs=[0,th,180,th+180,360];angle(c,o,angs[sector],angs[sector+1],s,r=20,lr=44 if len(s)<7 else 57)
 elif kind=='polygon':
  n=q['n'];vs=[pt((0,0),100,-90+360*i/n) for i in range(n)]
  for i in range(n):line(c,vs[i],vs[(i+1)%n])
  idx=1;o=vs[idx];prev=vs[idx-1];nxt=vs[(idx+1)%n];a=math.degrees(math.atan2(nxt[1]-o[1],nxt[0]-o[0]));b=math.degrees(math.atan2(prev[1]-o[1],prev[0]-o[0]))
  if q['mode']=='interior':angle(c,o,a,b,q['label'],r=21,lr=44)
  else:
   v=(o[0]-prev[0],o[1]-prev[1]);L=math.hypot(*v);ext=(o[0]+v[0]/L*65,o[1]+v[1]/L*65);line(c,o,ext);start=math.degrees(math.atan2(v[1],v[0]));angle(c,o,start,a,q['label'],r=28,lr=57)
 c.restoreState()
def wrap(c,s,x,y,width,size=12,leading=17,bold=False):
 c.setFont('Bold' if bold else 'Body',size);c.setFillColor(INK);words=s.split();line_s=''
 for word in words:
  test=(line_s+' '+word).strip()
  if pdfmetrics.stringWidth(test,'Bold' if bold else 'Body',size)>width and line_s:c.drawString(x,y,line_s);y-=leading;line_s=word
  else:line_s=test
 if line_s:c.drawString(x,y,line_s);y-=leading
 return y
PW,PH=A4;CARDH=PH/2-30
# Page contains two independent A5 landscape cards with generous trim-safe margins.
def card(c,p,bottom,teacher=False):
 x=24;y=bottom;w=PW-48;h=CARDH
 c.setStrokeColor(PALE);c.setLineWidth(.7);c.roundRect(x,y,w,h,8,fill=0,stroke=1)
 c.setFillColor(TEAL);c.roundRect(x,y+h-32,64,32,7,fill=1,stroke=0);c.rect(x,y+h-32,64,12,fill=1,stroke=0)
 c.setFont('Bold',13);c.setFillColor(white);c.drawCentredString(x+32,y+h-22,f'{p["id"]:02d}')
 c.setFont('Bold',13);c.setFillColor(INK);c.drawString(x+77,y+h-22,p['title'])
 c.setFont('Body',8);c.setFillColor(GREY);c.drawRightString(x+w-12,y+h-46,'KAIZEN REUSABLE PRACTICE CARDS | ANGLES')
 yy=wrap(c,p['prompt'] if not teacher else f'Card {p["id"]:02d} - worked solution',x+15,y+h-68,w-30,12,16)
 if teacher:
  diagram(c,p,(x+8,y+95,245,202));sx=x+270;sy=y+h-110
  for i,s in enumerate(p['steps']):sy=wrap(c,s,sx,sy,w-286,11.3,16)-9
  val=p['answer'];ans=('x = 63°, y = 117°' if isinstance(val,dict) else ('12 sides' if p['id']==27 else f'x = {val}'+('' if p['id'] in [4,9,14,18,23,28] else '°')))
  c.setFillColor(TEAL);c.setFont('Bold',13);c.drawString(sx,y+60,ans)
 else:
  diagram(c,p,(x+10,y+76,320,227));sx=x+355
  c.setFont('Bold',10);c.setFillColor(TEAL);c.drawString(sx,y+263,'MY WORKING')
  c.setLineWidth(.5);c.setStrokeColor(PALE)
  for ly in [238,205,172,139,106]:c.line(sx,y+ly,x+w-15,y+ly)
  c.setFont('Bold',12);c.setFillColor(INK);c.drawString(sx,y+63,'Answer:')
  c.setStrokeColor(GREY);c.line(sx+48,y+60,x+w-15,y+60)
 c.setFont('Body',7.5);c.setFillColor(GREY);c.drawString(x+13,y+31,'Diagrams are not drawn to scale. Use the angle facts and marked information.')
 c.setFont('Body',6.8);c.drawString(x+13,y+15,'© Kaizen Mathematics. Permission granted to print, laminate and reuse for classroom teaching.')
 c.drawRightString(x+w-12,y+15,'www.kaizenmaths.com')
def cut(c,page):
 c.setStrokeColor(HexColor('#9aa5af'));c.setLineWidth(.5);c.setDash(4,4);c.line(15,PH/2,PW-15,PH/2);c.setDash()
 c.setFillColor(GREY);c.setFont('Body',6.5);c.drawCentredString(PW/2,PH/2+4,'CUT HERE  |  Print at actual size (100%)  |  '+str(page)+' / 15')
def build():
 student=OUT/'kaizen-angle-practice-cards-30.pdf';teacher=OUT/'kaizen-angle-practice-cards-teacher-solutions.pdf'
 c=canvas.Canvas(str(student),pagesize=A4);c.setTitle('Kaizen Reusable Practice Cards - Angles - 30 cards');c.setAuthor('Kaizen Mathematics')
 for i in range(0,30,2):card(c,D[i],PH/2+15);card(c,D[i+1],15);cut(c,i//2+1);c.showPage()
 c.save()
 c=canvas.Canvas(str(teacher),pagesize=A4);c.setTitle('Kaizen Angle Practice Cards - Teacher answers and worked solutions');c.setAuthor('Kaizen Mathematics')
 c.setFillColor(TEAL);c.rect(0,PH-13,PW,13,fill=1,stroke=0)
 wrap(c,'Angle Practice Cards',34,PH-60,PW-68,26,30,True);wrap(c,'Teacher answers & worked solutions',34,PH-95,PW-68,17,22)
 yy=PH-138
 for s in ['30 reusable cards | 15 printable A4 sheets','Print the STUDENT pack single-sided at actual size (100%). Cut on the centre line, then laminate each card separately. Leave a sealed laminate border when trimming.','Use dry-wipe pens on the cards, or ask pupils to record their reasoning in exercise books. Do not print the teacher pack on the reverse.','Cards 01-09: basic facts. 10-18: triangles and quadrilaterals. 19-24: parallel lines. 25-28: regular polygons. 29-30: combined reasoning.']:
  yy=wrap(c,s,34,yy,PW-68,11,16)-12
 yy-=8;c.setFont('Bold',14);c.setFillColor(TEAL);c.drawString(34,yy,'QUICK ANSWER KEY');yy-=28
 for i,p in enumerate(D):
  col=i//15;row=i%15;xx=34+col*280;val=p['answer'];ans='x = 63°, y = 117°' if isinstance(val,dict) else ('12 sides' if p['id']==27 else f'x = {val}'+('' if p['id'] in [4,9,14,18,23,28] else '°'))
  c.setFont('Body',11);c.setFillColor(INK);c.drawString(xx,yy-row*22,f'{p["id"]:02d}   {ans}')
 wrap(c,'For algebra cards, x is the number in the expression; the angle itself may have a different value. Accept equivalent valid reasoning.',34,yy-15*22-12,PW-68,10,14)
 c.showPage()
 for i in range(0,30,2):card(c,D[i],PH/2+15,True);card(c,D[i+1],15,True);c.setFont('Body',7);c.setFillColor(GREY);c.drawCentredString(PW/2,PH/2,'TEACHER SOLUTIONS | '+str(i//2+2)+' / 16');c.showPage()
 c.save()
 assert len(PdfReader(student).pages)==15;assert len(PdfReader(teacher).pages)==16
 for path in [student,teacher]:
  reader=PdfReader(path)
  for page in reader.pages:assert abs(float(page.mediabox.width)-PW)<.1 and abs(float(page.mediabox.height)-PH)<.1
 (OUT/'source/problems.json').write_text(json.dumps(D,indent=2,ensure_ascii=False));print(student);print(teacher)
if __name__=='__main__':build()
