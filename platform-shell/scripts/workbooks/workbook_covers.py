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
NAVY=HexColor('#142B3B');CREAM=HexColor('#FAF7F0');MUTED=HexColor('#B9C7CD')
def label(c,x,y,s,size=11,font='CoverSans',color=white):
 c.setFillColor(color);c.setFont(font,size);c.drawString(x,y,s)
def tracked(c,x,y,s,size=9,space=1.1,color=white):
 c.setFillColor(color);o=c.beginText(x,y);o.setFont('CoverBold',size);o.setCharSpace(space);o.textOut(s);o.setCharSpace(0);c.drawText(o)
def segment(c,a,b,color,width=1):
 c.setStrokeColor(color);c.setLineWidth(width);c.line(*a,*b)
def poly(c,pts,color,fill=False,width=1.2):
 p=c.beginPath();p.moveTo(*pts[0]);[p.lineTo(*q) for q in pts[1:]];p.close();c.setStrokeColor(color);c.setFillColor(color);c.setLineWidth(width);c.drawPath(p,stroke=1,fill=int(fill))
def rotate(p,ang,centre):
 t=math.radians(ang);x,y=p;cx,cy=centre;return(cx+x*math.cos(t)-y*math.sin(t),cy+x*math.sin(t)+y*math.cos(t))
def artwork(c,key,accent,secondary):
 # A shared art window with subject-specific geometry. No instructional diagram is implied.
 c.saveState();clip=c.beginPath();clip.rect(38,252,W-76,304);c.clipPath(clip,stroke=0,fill=0)
 faint=HexColor('#2A4554');c.setLineWidth(.5);c.setStrokeColor(faint)
 for i in range(7):c.line(45+i*80,252,205+i*80,556)
 if key=='angles':
  centre=(322,365)
  for r in [73,115,157,199]:c.setStrokeColor(faint);c.setLineWidth(1);c.circle(*centre,r,stroke=1,fill=0)
  pts=[(centre[0]+184*math.cos(math.radians(t)),centre[1]+184*math.sin(math.radians(t))) for t in [12,58,104,150,196,242,288,334]]
  for i in range(8):segment(c,pts[i],pts[(i+3)%8],accent if i%2 else secondary,.8)
  poly(c,[pts[0],pts[3],pts[6]],accent,False,2.4)
  for t in [0,30,60,90,120,150]:
   q=(105+136*math.cos(math.radians(t)),294+136*math.sin(math.radians(t)));segment(c,(105,294),q,secondary,.9)
  c.setStrokeColor(accent);c.setLineWidth(3);c.arc(32,221,178,367,startAng=15,extent=130)
  for p in pts:c.setFillColor(accent);c.circle(*p,3.2,fill=1,stroke=0)
 elif key=='trigonometry':
  for j in range(6):poly(c,[(80+j*24,285),(480-j*16,285),(480-j*16,535-j*22)],accent if j%2 else faint,False,1.1)
  segment(c,(80,285),(480,535),secondary,2.5)
  c.setStrokeColor(secondary);c.setLineWidth(1.1);c.rect(462,285,18,18,stroke=1,fill=0)
  pts=[(45+j*3,433+52*math.sin(j*3/61)) for j in range(171)]
  for a,b in zip(pts,pts[1:]):segment(c,a,b,secondary,1.8)
  for xx in [80,200,320,440]:c.setFillColor(accent);c.circle(xx,433+52*math.sin((xx-45)/61),3,fill=1,stroke=0)
 elif key=='transformations':
  shape=[(-85,-54),(10,-54),(75,10),(-40,62)]
  for j in range(6):
   pts=[rotate(p,-18+j*9,(172+j*49,335+j*15)) for p in shape];poly(c,pts,accent if j in [0,5] else faint,False,2 if j in [0,5] else 1)
   if j in [0,5]:
    for p in pts:c.setFillColor(secondary);c.circle(*p,3,fill=1,stroke=0)
  for i in range(7):segment(c,(80+i*67,260),(80+i*67,545),faint,.6)
  segment(c,(70,465),(500,465),secondary,1)
  c.setStrokeColor(accent);c.setLineWidth(2);c.arc(350,280,505,435,startAng=10,extent=240)
 elif key=='sequences-indices-standard-form':
  for j in range(5):
   xx=85+j*90;yy=285;side=22+j*8
   for row in range(j+1):
    for col in range(2):
     c.setFillColor(accent if row%2 else secondary);c.rect(xx+col*19,yy+row*28,14,22,fill=1,stroke=0)
  for j,(xx,yy) in enumerate([(110,485),(240,450),(380,500)]):
   label(c,xx,yy,'10',35,'CoverSerif',secondary);label(c,xx+40,yy+18,str(j+2),17,'CoverSans',accent)
  segment(c,(70,270),(520,270),accent,1.2)
 elif key=='statistics-probability':
  for j,h in enumerate([75,135,110,190,155]):
   c.setFillColor(accent if j%2 else secondary);c.rect(80+j*51,285,32,h,fill=1,stroke=0)
  for j,(lo,q1,med,q3,hi) in enumerate([(365,395,425,450,505),(345,375,400,470,520)]):
   yy=475-j*90;segment(c,(lo,yy),(hi,yy),secondary,2);c.setStrokeColor(accent);c.setLineWidth(2);c.rect(q1,yy-19,q3-q1,38,fill=0,stroke=1);segment(c,(med,yy-19),(med,yy+19),accent,2)
   for xx in [lo,hi]:segment(c,(xx,yy-11),(xx,yy+11),secondary,2)
 elif key=='graphs-coordinate-geometry':
  for xx in range(80,520,35):segment(c,(xx,270),(xx,540),faint,.6)
  for yy in range(280,545,35):segment(c,(65,yy),(520,yy),faint,.6)
  segment(c,(80,315),(510,315),secondary,1.4);segment(c,(255,270),(255,535),secondary,1.4)
  segment(c,(100,290),(490,515),accent,3)
  pts=[(130+j*2,300+((j*2-170)/12)**2) for j in range(171)]
  for a,b in zip(pts,pts[1:]):segment(c,a,b,secondary,2)
  for xx,yy in [(170,330),(290,400),(420,475)]:c.setFillColor(accent);c.circle(xx,yy,5,fill=1,stroke=0)
 elif key=='area-perimeter-volume':
  for j in range(4):
   x=90+j*100;y=300+j*35
   poly(c,[(x,y),(x+85,y),(x+85,y+85),(x,y+85)],accent,False,2)
   poly(c,[(x,y+85),(x+35,y+115),(x+120,y+115),(x+85,y+85)],secondary,False,1.6)
   poly(c,[(x+85,y),(x+120,y+30),(x+120,y+115),(x+85,y+85)],accent,False,1.6)
 elif key=='fractions-proportion':
  for row,parts in enumerate([2,4,8]):
   for j in range(parts):
    c.setFillColor(accent if j<parts*3//4 else secondary);c.setStrokeColor(NAVY);c.setLineWidth(4);c.rect(80+j*430/parts,300+row*78,430/parts,56,fill=1,stroke=1)
 elif key in ['algebra','equations-inequalities']:
  widths=[68,113,68];heights=[67,105,67];base=(135,285)
  for row,hh in enumerate(heights):
   for col,ww in enumerate(widths):
    xx=base[0]+sum(widths[:col]);yy=base[1]+sum(heights[:row]);c.setFillColor(accent if (row+col)%2 else secondary);c.setStrokeColor(NAVY);c.setLineWidth(5);c.rect(xx,yy,ww,hh,fill=1,stroke=1)
  for j in range(6):segment(c,(65+j*78,277),(65+j*78,547),faint,.6)
  c.setStrokeColor(accent);c.setLineWidth(2.5);c.circle(415,428,106,stroke=1,fill=0)
  c.setStrokeColor(secondary);c.setLineWidth(1.1);c.circle(415,428,124,stroke=1,fill=0)
 else:
  for row in range(4):
   for col in range(7):
    xx=100+col*58;yy=300+row*58;c.setFillColor(accent if (col+row)%3 else secondary)
    if (col+row)%2:c.circle(xx,yy,18,stroke=0,fill=1)
    else:c.rect(xx-17,yy-17,34,34,fill=1,stroke=0)
  c.setStrokeColor(secondary);c.setLineWidth(1.5);c.circle(345,410,128,stroke=1,fill=0)
 c.restoreState()
def draw_cover(c,key,teacher=False):
 b=BOOKS[key];accent=HexColor(b['accent']);secondary=HexColor(b['secondary'])
 c.saveState();c.setFillColor(NAVY);c.rect(0,0,W,H,fill=1,stroke=0)
 # Publisher mark and collection identity remain legible at thumbnail size.
 for j in range(4):c.setFillColor(accent if j!=2 else secondary);c.rect(38+(j%2)*8,H-51+(j//2)*8,5.5,5.5,fill=1,stroke=0)
 tracked(c,65,H-42,'KAIZEN MATHEMATICS',10,1.1)
 tracked(c,38,H-76,'THE CLASSROOM WORKBOOK COLLECTION',8.1,1.1,color=MUTED)
 c.setFont('CoverSans',11);c.setFillColor(accent);c.drawRightString(W-38,H-43,b['number'])
 size=48
 while pdfmetrics.stringWidth(b['title'],'CoverBold',size)>W-76:size-=.5
 label(c,36,H-140,b['title'],size,'CoverBold')
 for j,s in enumerate(b['subtitle']):label(c,39,H-178-j*29,s,22,'CoverSerif',accent)
 artwork(c,key,accent,secondary)
 c.setFillColor(CREAM);c.rect(0,0,W,238,fill=1,stroke=0);c.setFillColor(accent);c.rect(0,238,W,6,fill=1,stroke=0)
 tracked(c,38,209,('Teacher Edition' if key=='grade-4-number' else 'Teacher Solutions') if teacher else 'Student Workbook',10,1.2,color=NAVY)
 label(c,38,182,b['facts'],11,'CoverSans',NAVY);label(c,38,162,b['checkouts']+'  /  '+b['pages'],10,'CoverSans',NAVY)
 if teacher:
  label(c,38,117,'Worked methods. Clear reasoning.',17,'CoverSerif',NAVY)
  label(c,38,94,'Companion edition for classroom teaching and feedback.',10,'CoverSans',NAVY)
 else:
  for yy,s in [(113,'NAME'),(79,'CLASS / GROUP')]:
   tracked(c,38,yy,s,8.1,.9,color=NAVY);segment(c,(136,yy-1),(W-38,yy-1),HexColor('#B2BABC'),.7)
 label(c,38,38,'Original Kaizen practice. Educational printing and copying permitted.',7.6,'CoverSans',NAVY)
 label(c,38,23,'www.kaizenmaths.com',8.2,'CoverBold',NAVY)
 c.setFont('CoverSans',7.2);c.setFillColor(NAVY);c.drawRightString(W-38,23,'Not an official examination paper.')
 c.setFont('CoverSans',6.8);c.drawRightString(W-38,11,'1')
 c.restoreState()
