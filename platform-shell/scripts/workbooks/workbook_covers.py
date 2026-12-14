"""Shared Kaizen workbook cover system. Vector artwork, embedded fonts, A4.
Only the cover is drawn here; callers own pagination and interior content.
"""
from pathlib import Path
import math
from reportlab.lib.colors import HexColor,white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
W,H=A4
FONT=Path('/System/Library/Fonts/Supplemental')
for name,file in [('CoverSans','Arial.ttf'),('CoverBold','Arial Bold.ttf'),('CoverSerif','Georgia.ttf')]:
 if name not in pdfmetrics.getRegisteredFontNames():pdfmetrics.registerFont(TTFont(name,str(FONT/file)))
BOOKS={
 'equations-inequalities':dict(title='EQUATIONS',subtitle=['& Inequalities','From Balance to Solutions'],accent='#FFB38E',secondary='#A8DFCB',number='10',facts='154 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'sequences-indices-standard-form':dict(title='SEQUENCES',subtitle=['Indices & Standard Form','From Patterns to Powers'],accent='#D0B7FF',secondary='#8CDECE',number='09',facts='154 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'statistics-probability':dict(title='STATISTICS',subtitle=['Probability & Data','From Evidence to Decisions'],accent='#F0C27C',secondary='#9ADBCF',number='08',facts='77 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'graphs-coordinate-geometry':dict(title='GRAPHS',subtitle=['Coordinate Geometry','From Points to Connections'],accent='#A8D993',secondary='#A9C9FF',number='07',facts='77 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'area-perimeter-volume':dict(title='MEASUREMENT',subtitle=['Area & Perimeter','Volume & Surface Area'],accent='#A8C6FF',secondary='#F0BB7D',number='06',facts='154 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'fractions-proportion':dict(title='FRACTIONS',subtitle=['Decimals & Percentages','Ratio & Proportion'],accent='#8EDDD3',secondary='#FFCE83',number='05',facts='154 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'angles':dict(title='ANGLES',subtitle=['From Facts','to Reasoning'],accent='#63DFCE',secondary='#E7B86A',number='01',facts='101 practice tasks  /  10 worked examples',checkouts='6 self-assessment checkouts',pages='50-page workbook'),
 'trigonometry':dict(title='TRIGONOMETRY',subtitle=['From Triangles','to Spatial Reasoning'],accent='#7DC8FF',secondary='#7FE2CD',number='02',facts='77 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'transformations':dict(title='TRANSFORMATIONS',subtitle=['From Coordinates','to Confident Reasoning'],accent='#B9A0FF',secondary='#EBA79D',number='03',facts='77 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'algebra':dict(title='ALGEBRA',subtitle=['From Expressions','to Confident Reasoning'],accent='#FFA98B',secondary='#E6C86C',number='04',facts='154 practice tasks  /  9 worked examples',checkouts='9 self-assessment checkouts',pages='50-page workbook'),
 'grade-4-number':dict(title='NUMBER',subtitle=['Grade 4','Think. Practise. Explain.'],accent='#E6C86C',secondary='#86D5B7',number='P1',facts='80 questions  /  8 number topics',checkouts='Primary workbook pilot',pages='19 student pages  /  52 teacher pages'),
}
NAVY=HexColor('#173641');GREY=HexColor('#60737B');RULE=HexColor('#CDD9DB');PALE=HexColor('#F6F9F9')
TEXTBOOK={
 'angles':(['Angles'],'Lines, triangles, parallel lines and circles','#216E68'),
 'trigonometry':(['Trigonometry'],'Pythagoras, triangle ratios and spatial reasoning','#27638A'),
 'transformations':(['Transformations'],'Translation, reflection, rotation and enlargement','#665884'),
 'algebra':(['Algebra'],'Expressions, equations and mathematical reasoning','#97573F'),
 'equations-inequalities':(['Equations &','Inequalities'],'Balanced operations, solution sets and modelling','#8D5947'),
 'fractions-proportion':(['Fractions, Decimals','& Proportion'],'Percentages, ratio and connected calculations','#226E72'),
 'area-perimeter-volume':(['Area, Perimeter,','Volume & Surface Area'],'Measuring shapes, solids and compound figures','#315F82'),
 'graphs-coordinate-geometry':(['Graphs &','Coordinate Geometry'],'Coordinates, equations and graphical relationships','#4A7158'),
 'statistics-probability':(['Statistics &','Probability'],'Representing data, interpreting evidence and chance','#8B6736'),
 'sequences-indices-standard-form':(['Sequences, Indices','& Standard Form'],'Patterns, powers and calculations across scales','#705986'),
 'grade-4-number':(['Number'],'Grade 4 - place value, operations and fractions','#47765D')
}
def label(c,x,y,s,size=11,font='CoverSans',color=NAVY):
 c.setFillColor(color);c.setFont(font,size);c.drawString(x,y,s)
def tracked(c,x,y,s,size=9,space=1.1,color=NAVY):
 c.setFillColor(color);o=c.beginText(x,y);o.setFont('CoverBold',size);o.setCharSpace(space);o.textOut(s);o.setCharSpace(0);c.drawText(o)
def segment(c,a,b,color=RULE,width=1):
 c.setStrokeColor(color);c.setLineWidth(width);c.line(*a,*b)
def poly(c,pts,color,fill=False,width=1.2):
 p=c.beginPath();p.moveTo(*pts[0]);[p.lineTo(*q) for q in pts[1:]];p.close();c.setStrokeColor(color);c.setFillColor(color);c.setLineWidth(width);c.drawPath(p,stroke=1,fill=int(fill))
def centred(c,x,y,s,size=15,font='CoverSerif',color=NAVY):
 label(c,x-pdfmetrics.stringWidth(s,font,size)/2,y,s,size,font,color)
def fraction(c,x,y,n,d,size=20,color=NAVY):
 width=max(pdfmetrics.stringWidth(str(v),'CoverSerif',size) for v in [n,d])+8
 centred(c,x,y+7,str(n),size,color=color);segment(c,(x-width/2,y+2),(x+width/2,y+2),color,.9);centred(c,x,y-size-1,str(d),size,color=color)
def art(c,key,accent):
 c.saveState();c.setStrokeColor(accent);c.setLineWidth(1.7)
 if key=='angles':
  A=(118,325);B=(455,325);C=(260,507);poly(c,[A,B,C],accent,width=2)
  for o,start,extent in [(A,0,52),(B,137,43),(C,232,85)]:c.arc(o[0]-28,o[1]-28,o[0]+28,o[1]+28,startAng=start,extent=extent)
  label(c,153,340,'α',19,'CoverSerif',accent);label(c,406,340,'β',19,'CoverSerif',accent);label(c,257,462,'γ',19,'CoverSerif',accent)
  centred(c,W/2,289,'α + β + γ = 180°',21)
 elif key=='trigonometry':
  A=(130,326);B=(443,326);C=(443,510);poly(c,[A,B,C],accent,width=2);poly(c,[(424,326),(424,345),(443,345)],accent,width=1.2)
  centred(c,285,309,'b',18);label(c,456,411,'a',18,'CoverSerif');label(c,264,441,'c',18,'CoverSerif')
  centred(c,W/2,284,'a² + b² = c²',24)
 elif key=='transformations':
  ox,oy=285,400;step=34
  for n in range(-6,7):segment(c,(ox+n*step,290),(ox+n*step,530),HexColor('#E2E9E9'),.5)
  for n in range(-3,4):segment(c,(65,oy+n*step),(525,oy+n*step),HexColor('#E2E9E9'),.5)
  segment(c,(65,oy),(525,oy),GREY,1);segment(c,(ox,290),(ox,530),GREY,1)
  shape=[(-4,0),(-2,0),(-2,2),(-3,3),(-4,2)]
  for shift,col in [(0,accent),(5,HexColor('#7C9D97'))]:poly(c,[(ox+(x+shift)*step,oy+(y-1)*step) for x,y in shape],col,width=2)
  segment(c,(210,365),(373,365),accent,1.3);poly(c,[(373,365),(365,370),(365,360)],accent,True)
  label(c,534,393,'x',13,'CoverSerif');label(c,293,531,'y',13,'CoverSerif')
 elif key=='algebra':
  x,y,side,extra=159,336,140,65;c.setStrokeColor(accent);c.setLineWidth(1.8);c.rect(x,y,side+extra,side+45);segment(c,(x+side,y),(x+side,y+side+45),accent);segment(c,(x,y+45),(x+side+extra,y+45),accent)
  for xx,yy,t in [(x+70,y+110,'x²'),(x+side+32,y+110,'3x'),(x+70,y+14,'2x'),(x+side+32,y+14,'6')]:centred(c,xx,yy,t,21,color=accent)
  centred(c,W/2,291,'(x + 3)(x + 2) = x² + 5x + 6',19)
 elif key=='equations-inequalities':
  for yy,t in [(502,'2x + 3 = 11'),(450,'2x = 8'),(398,'x = 4')]:label(c,86,yy,t,25,'CoverSerif',accent if yy==398 else NAVY)
  segment(c,(328,405),(502,405),GREY,1)
  for i in range(6):xx=336+i*30;segment(c,(xx,399),(xx,411),GREY,.8);centred(c,xx,382,str(i),10,'CoverSans',GREY)
  segment(c,(396,405),(502,405),accent,2.5);poly(c,[(502,405),(494,410),(494,400)],accent,True);c.setFillColor(accent);c.circle(396,405,4,fill=1,stroke=0);centred(c,421,447,'x ≥ 2',23,color=accent)
  centred(c,W/2,293,'Equivalent steps. Complete solution sets.',13,'CoverSans',GREY)
 elif key=='fractions-proportion':
  for yy,n in [(465,4),(386,8)]:
   for i in range(n):
    c.setFillColor(HexColor('#DCECE8') if i<n*3/4 else white);c.setStrokeColor(accent);c.setLineWidth(1);c.rect(88+i*52*4/n,yy,52*4/n,45,stroke=1,fill=1)
  fraction(c,405,480,'3','4',22,accent);fraction(c,405,401,'6','8',22,accent);centred(c,W/2,298,'Equivalent fractions. Connected proportions.',13,'CoverSans',GREY)
 elif key=='area-perimeter-volume':
  x,y,a,b,dx,dy=180,352,210,118,55,45
  front=[(x,y),(x+a,y),(x+a,y+b),(x,y+b)];back=[(px+dx,py+dy) for px,py in front]
  poly(c,front,accent,width=1.8);poly(c,back,HexColor('#AFC4CF'),width=1)
  for f,z in zip(front,back):segment(c,f,z,accent,1.4)
  centred(c,x+a/2,y-25,'a',18);label(c,x+a+16,y+b/2,'h',18,'CoverSerif');label(c,x+a+dx/2+13,y+dy/2-8,'b',18,'CoverSerif')
  centred(c,W/2,289,'V = abh',24)
 elif key=='graphs-coordinate-geometry':
  ox,oy,sx,sy=285,326,65,42
  for i in range(-3,4):segment(c,(ox+i*sx,290),(ox+i*sx,535),HexColor('#E0E8E8'),.5)
  for i in range(5):segment(c,(70,oy+i*sy),(510,oy+i*sy),HexColor('#E0E8E8'),.5)
  segment(c,(70,oy),(518,oy),GREY,1);segment(c,(ox,290),(ox,535),GREY,1)
  pts=[(ox+sx*t/50,oy+sy*(t/50)**2) for t in range(-108,109)]
  for a,b in zip(pts,pts[1:]):segment(c,a,b,accent,2)
  segment(c,(ox-3*sx,oy-sy),(ox+2.5*sx,oy+4.5*sy),HexColor('#95725E'),1.5)
  for x,y in [(-1,1),(2,4)]:c.setFillColor(accent);c.circle(ox+x*sx,oy+y*sy,3.3,fill=1,stroke=0)
  label(c,343,520,'y = x²',16,'CoverSerif',accent);label(c,85,453,'y = x + 2',15,'CoverSerif',HexColor('#85624C'));label(c,522,319,'x',12,'CoverSerif');label(c,291,534,'y',12,'CoverSerif')
 elif key=='statistics-probability':
  segment(c,(85,332),(286,332),GREY,1);segment(c,(85,332),(85,520),GREY,1)
  for i,n in enumerate([5,8,6,9,4]):c.setStrokeColor(accent);c.setFillColor(HexColor('#EDE6DC'));c.rect(99+i*36,333,24,n*17,fill=1,stroke=1)
  for a,b in [((340,430),(403,490)),((340,430),(403,370)),((403,490),(493,518)),((403,490),(493,465)),((403,370),(493,397)),((403,370),(493,342))]:segment(c,a,b,accent,1.4)
  for xx,yy,t in [(370,480,'A'),(370,370,'B'),(505,515,'A'),(505,462,'B'),(505,394,'A'),(505,339,'B')]:label(c,xx,yy,t,12,'CoverSerif',accent)
  centred(c,W/2,291,'Data, variation and probability.',15,'CoverSerif')
 elif key=='sequences-indices-standard-form':
  for j in range(1,4):
   xx=105+(j-1)*143;yy=465
   for row in range(j):
    for col in range(j):c.setFillColor(accent);c.circle(xx+col*20,yy-row*20,4,fill=1,stroke=0)
   centred(c,xx+(j-1)*10,387,str(j*j),19)
  centred(c,W/2,325,'1, 4, 9, ...',21);centred(c,W/2,287,'10³ = 1000',22,color=accent)
 elif key=='grade-4-number':
  for row in range(10):
   for col in range(10):c.setStrokeColor(accent);c.setFillColor(HexColor('#E3EEE5'));c.rect(92+col*12,360+row*12,12,12,stroke=1,fill=1)
  for j in range(3):
   for row in range(10):c.setStrokeColor(accent);c.setFillColor(HexColor('#E3EEE5'));c.rect(275+j*20,360+row*12,12,12,stroke=1,fill=1)
  for j in range(7):c.setStrokeColor(accent);c.setFillColor(HexColor('#E3EEE5'));c.rect(395+(j%3)*20,360+(j//3)*20,12,12,stroke=1,fill=1)
  centred(c,W/2,299,'100 + 30 + 7 = 137',23)
 else:raise KeyError(key)
 c.restoreState()
def draw_cover(c,key,teacher=False):
 b=BOOKS[key];titles,strap,colour=TEXTBOOK[key];accent=HexColor(colour)
 c.saveState();c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0)
 # The same white textbook layout is shared by every subject and both editions.
 tracked(c,42,H-43,'KAIZEN MATHEMATICS',10,1.2)
 c.setFont('CoverSans',9);c.setFillColor(GREY);c.drawRightString(W-42,H-43,'WORKBOOK '+b['number'])
 segment(c,(42,H-61),(W-42,H-61),accent,1.6)
 tracked(c,42,H-88,'CLASSROOM MATHEMATICS',8.1,1.2,color=GREY)
 size=43
 while max(pdfmetrics.stringWidth(t,'CoverSerif',size) for t in titles)>W-84:size-=.5
 for j,title in enumerate(titles):label(c,40,H-150-j*54,title,size,'CoverSerif')
 yy=H-150-(len(titles)-1)*54-33
 strap_size=11
 while pdfmetrics.stringWidth(strap,'CoverSans',strap_size)>W-84:strap_size-=.2
 label(c,42,yy,strap,strap_size,'CoverSans',GREY)
 c.setFillColor(PALE);c.rect(42,270,W-84,286,fill=1,stroke=0)
 segment(c,(42,270),(42,556),accent,2)
 art(c,key,accent)
 edition=('Teacher Edition' if key=='grade-4-number' else 'Worked Teacher Solutions') if teacher else 'Student Workbook'
 tracked(c,42,226,edition.upper(),10,1.15,color=accent)
 segment(c,(42,207),(W-42,207),RULE,.7)
 label(c,42,184,b['facts'],11,'CoverSans')
 label(c,42,164,b['checkouts']+'  |  '+b['pages'],10,'CoverSans',GREY)
 if teacher:
  label(c,42,110,'Worked methods and mathematical reasoning',17,'CoverSerif')
  label(c,42,86,'Companion edition for teaching, checking and feedback.',10,'CoverSans',GREY)
 else:
  for yy,t in [(111,'NAME'),(78,'CLASS / GROUP')]:tracked(c,42,yy,t,8,.8,color=GREY);segment(c,(145,yy-1),(W-42,yy-1),RULE,.7)
 segment(c,(42,55),(W-42,55),RULE,.6)
 label(c,42,37,'Educational printing and copying permitted by Kaizen Mathematics.',7.4,'CoverSans',GREY)
 label(c,42,22,'www.kaizenmaths.com',8,'CoverBold')
 c.setFont('CoverSans',7.2);c.setFillColor(GREY);c.drawRightString(W-42,22,'Not an official examination paper.')
 c.restoreState()
