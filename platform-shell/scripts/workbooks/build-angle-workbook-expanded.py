"""Expanded 50-page Angles workbook. Run with the bundled Python runtime.
Imports the original edition without changing its files or its generator.
"""
from pathlib import Path
import importlib.util, copy, json, math, hashlib, zipfile
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('original',ROOT/'scripts/workbooks/build-angle-workbook.py')
M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
C=M.C;W,H=M.W,M.H;TEAL=M.TEAL;PURPLE=M.PURPLE;INK=M.INK;GREY=M.GREY;PALE=M.PALE
OUT=ROOT/'output/pdf/angle-workbook-expanded';(OUT/'source').mkdir(parents=True,exist_ok=True)
ORIGINAL={str(p):hashlib.sha256(p.read_bytes()).hexdigest() for directory in ['output/pdf/angle-workbook','assets/reusable-practice-cards'] for p in (ROOT/directory).rglob('*') if p.is_file()}
text=M.text;wrap=M.wrap
PLAN=[];QN=EN=0;serial=200;TASKS={};CHECKOUTS=[]
def new(title,kind,params,answer,steps,prompt='Find x. Show your calculation and give an angle fact.'):
 global serial
 serial+=1
 p=M.fresh(serial,title,kind,params,answer,steps,prompt)
 return p
def entry(mode,p,hints=None):
 global QN,EN
 if mode=='worked':EN+=1;ident=f'E{EN:02d}'
 else:QN+=1;ident=f'Q{QN:03d}'
 it=dict(mode=mode,p=copy.deepcopy(p),id=ident,hints=hints or [])
 if mode!='worked':TASKS[ident]=it
 return it
def add(section,title,goal,items=None,kind='questions',**extra):
 pg=dict(section=section,title=title,goal=goal,items=items or [],kind=kind,page=len(PLAN)+1,**extra);PLAN.append(pg);return pg
def core(i):
 r=[-19,12,158,28,-7,177,34,9,165][i%9]
 if i%4==0:
  a=32+(3*i)%49;b=47+i%13;x=180-a-b
  return new('Three parts on a line','rays',dict(angles=[0,a,a+b,180],labels=[f'{a}°',f'{b}°','x°'],rot=r),x,['Angles on a straight line total 180°. ',f'x = 180 - {a} - {b} = {x}°.'])
 if i%4==1:
  a=40+3*i;b=69+2*i;x=360-90-a-b
  return new('Complete a full turn','rays',dict(angles=[0,90,90+a,90+a+b,360],labels=[None,f'{a}°',f'{b}°','x°'],rot=r),x,['The square marks 90°. Angles at a point total 360°.',f'x = 360 - 90 - {a} - {b} = {x}°.'])
 if i%4==2:
  a=38+3*i
  return new('Crossing lines','cross',dict(theta=a,labels=[(0,f'{a}°'),(2,'x°')],rot=r),a,['Vertically opposite angles are equal.',f'x = {a}°.'])
 a=24+2*i;x=90-a
 return new('Split a right angle','rays',dict(angles=[0,a,90],labels=[f'{a}°','x°'],rot=r),x,['The two angles form a right angle.',f'x = 90 - {a} = {x}°.'],prompt='The two marked angles together form a right angle. Find x and justify it.')
def triangles(i):
 r=[-12,172,24,-26,145,8,188,35,156][i%9]
 if i%4==0:
  a=34+2*i;b=65-i;x=180-a-b
  return new('Scalene triangle','triangle',dict(A=a,B=b,labels=[f'{a}°',f'{b}°','x°'],rot=r),x,['Interior angles of a triangle total 180°.',f'x = 180 - {a} - {b} = {x}°.'])
 if i%4==1:
  a=31+(2*i)%43;x=90-a
  return new('Right-angled triangle','triangle',dict(A=a,B=x,labels=[f'{a}°','x°',None],rot=r),x,['The square marks a 90° angle.',f'x = 180 - 90 - {a} = {x}°.'])
 if i%4==2:
  a=47+i;x=180-2*a
  return new('Equal sides, equal angles','triangle',dict(A=a,B=a,labels=[f'{a}°',None,'x°'],ticks=True,rot=r),x,[f'The equal sides give two base angles of {a}°.',f'x = 180 - 2 × {a} = {x}°.'])
 a=68+i;b=93+i;d=82-i;x=360-a-b-d
 return new('Quadrilateral total','quad',dict(angles=[a,b,x,d],labels=[f'{a}°',f'{b}°','x°',f'{d}°'],rot=r),x,['A quadrilateral has an interior-angle total of 360°.',f'x = 360 - {a} - {b} - {d} = {x}°.'])
def parallel(i):
 t=41+3*i;r=[0,13,-18,24,170,-8,9,165,30][i%9]
 if i%3==0:marks=[(1,0,f'{t}°'),(0,0,'x°')];x=t;fact='Corresponding angles are equal because the lines are parallel.'
 elif i%3==1:marks=[(1,2,f'{t}°'),(0,0,'x°')];x=t;fact='Alternate interior angles are equal because the lines are parallel.'
 else:marks=[(1,3,f'{180-t}°'),(0,0,'x°')];x=t;fact='Co-interior angles between parallel lines total 180°.'
 steps=[fact,f'x = {t}°.' if i%3!=2 else f'x = 180 - {180-t} = {t}°.']
 return new('Parallel-line relationships','parallel',dict(theta=t,marks=marks,three=i in [3,6],rot=r),x,steps)
def polygons(i):
 n=[5,6,8,9,10,12,6,8,12][i%9];ext=360/n;inter=180-ext
 if i%3==0:
  p=new('Find the interior angle','polygon',dict(n=n,mode='interior',label='x°',rot=7*i),inter,[f'The interior-angle total is ({n} - 2) × 180 = {(n-2)*180}°.',f'Each angle is {(n-2)*180} ÷ {n} = {inter:g}°.'],prompt=f'This is a regular {n}-sided polygon. Find x.')
 elif i%3==1:
  p=new('Find the exterior angle','polygon',dict(n=n,mode='exterior',label='x°',rot=5*i),ext,['One exterior angle at every vertex gives a total of 360°.',f'Each exterior angle is 360 ÷ {n} = {ext:g}°.'],prompt=f'This is a regular {n}-sided polygon. Find x.')
 else:
  p=new('Work backwards to the sides','polygon',dict(n=n,mode='exterior',label=f'{ext:g}°',rot=-6*i),n,['Exterior angles of a regular polygon total 360°.',f'The number of sides is 360 ÷ {ext:g} = {n}.'],prompt='The polygon is regular. Use the marked exterior angle to calculate its number of sides.')
  p.display_answer=f'{n} sides'
 return p
def algebra(i):
 x=22+i%13;r=[12,-18,165,30,175,-7,20,145,5][i%9]
 if i%3==0:
  a=x;b=2*x;d=180-a-b
  p=new('An equation in a triangle','triangle',dict(A=a,B=b,labels=['x°','2x°',f'{d}°'],rot=r),x,['Triangle angles total 180°.',f'x + 2x + {d} = 180.',f'3x = {180-d}, so x = {x}.',f'The angle labelled 2x° is {2*x}°.'])
 elif i%3==1:
  a=3*x;b=180-a
  p=new('An expression on a line','rays',dict(angles=[0,a,180],labels=['3x°',f'{b}°'],rot=r),x,['Angles on a straight line total 180°.',f'3x + {b} = 180.',f'3x = {a}, so x = {x}.'])
 else:
  a=2*x;b=3*x;d=88;xangle=360-a-b-d
  p=new('Algebra in a quadrilateral','quad',dict(angles=[a,b,xangle,d],labels=['2x°','3x°',f'{xangle}°',f'{d}°'],rot=r),x,['Quadrilateral angles total 360°.',f'2x + 3x + {xangle} + {d} = 360.',f'5x = {5*x}, so x = {x}.'])
 p.display_answer=f'x = {x} (angle expressions are in degrees)'
 return p
# 1-3: orientation and a practical self-check routine.
add('WELCOME','Angles','From facts to reasoning',kind='cover')
add('YOUR ROUTE','A manageable path','Try a section, check your reasoning, then choose your next step.',kind='contents')
add('HOW TO USE','Try. Check. Choose.','You do not need to finish every page at once.',kind='how')
add('STARTING CHECK','What do you already know?','Try independently. Leave a question to revisit if you are unsure.',[entry('diagnostic',p) for p in [M.D1,M.D2,M.D3]])
add('STARTING CHECK','Look for structure','Read the equal-side and parallel markings. Give a reason for every answer.',[entry('diagnostic',p) for p in [M.D4,M.D5,M.D6]])
SECTIONS=[
 ('01 · CORE FACTS','Core angle facts',M.PLAN[2:4],core),
 ('02 · TRIANGLES & QUADRILATERALS','Triangles and quadrilaterals',[M.PLAN[6],M.PLAN[8]],triangles),
 ('03 · PARALLEL LINES','Parallel lines',M.PLAN[10:12],parallel),
 ('04 · POLYGONS','Polygons and exterior angles',[M.PLAN[14],M.PLAN[16]],polygons),
 ('05 · ALGEBRAIC ANGLES','Algebraic angles',[M.PLAN[18],M.PLAN[20]],algebra),
 ('06 · CONNECTED CHALLENGES','Connected angle challenges',[M.PLAN[21],M.PLAN[22]],None)]
for sec,title,models,factory in SECTIONS:
 start=len(PLAN)+1
 for old in models:
  add(sec,old['title'],old['goal'],[entry(it['mode'],it['p'],it['hints']) for it in old['items']])
 if factory:
  for offset in [0,3]:add(sec,'Practise and explain' if offset==0 else 'Choose the angle fact','Show the calculation and name the fact that makes it valid.',[entry('independent',factory(i)) for i in range(offset,offset+3)])
  checks=[factory(i) for i in range(6,9)]
 else:
  for inds in [[4,5],[10,15]]:add(sec,'Build a chain of reasons','Each new angle should follow from a stated fact.',[entry('independent',M.CH[i]) for i in inds])
  checks=[M.CH[i] for i in [6,8,9]]
 pg=add(sec,'Section checkout','Try all three without looking back. Check only after you have finished.',[entry('review',p) for p in checks],kind='checkout',revisit=start)
 CHECKOUTS.append(dict(title=title,page=pg['page'],revisit=start,items=pg['items']))
for j in range(4):
 funcs=[core,triangles,parallel,polygons,algebra]
 add('07 · MIXED RETRIEVAL',f'Mixed practice {j+1}','Choose the relationship yourself. Include a reason, even when the calculation is short.',[entry('review',funcs[(j+k)%5](9+j*3+k)) for k in range(3)])
FINAL=[]
for j,funcs in enumerate([[core,triangles,parallel],[polygons,algebra,triangles],[parallel,polygons,algebra]]):
 pg=add('FINAL CHECK',f'Independent review {j+1}','Work independently before checking. Use reasons to show what is secure.',[entry('review',f(24+j*3+k)) for k,f in enumerate(funcs)])
 FINAL.extend(pg['items'])
for j,inds in enumerate([[20,21],[22,23],[24,25],[27,29]]):
 add('OPTIONAL · CIRCLE THEOREMS',['A circle fact opens the problem','Transfer angles around the circle','Connect a centre and a bisector','Circle-theorem challenge'][j],'Optional extension: use these pages after learning the circle theorems.',[entry('worked' if j==0 and k==0 else 'independent',M.CH[i]) for k,i in enumerate(inds)])
add('CHECKOUT KEY','Check your section answers','Cover this page while completing a checkout. Use a teacher solution to understand any mismatch.',kind='keys')
add('CHECKOUT KEY','Check your start and finish','Compare the method and reason, not just the final number.',kind='finalkeys')
add('MY PROGRESS','What is becoming secure?','Use checked work to decide. Confidence alone is not the evidence.',kind='progress')
add('MY NEXT STEP','Keep the progress going','Choose one useful next action. You do not need to revisit everything.',kind='reflection')
assert len(PLAN)==50 and QN==101,(len(PLAN),QN,EN)
# All explicit x/y labels agree with the constructed diagram. Expression-only
# algebra problems are checked separately against every labelled expression.
for pg in PLAN:
 for it in pg['items']:
  p=it['p']
  for arc in p.arcs:
   lab=arc['label']
   if lab in ['x°','y°']:
    assert abs(arc['value']-p.answer[lab[0]])<1e-5,(it['id'],lab)
   if lab in ['2x°','3x°']:
    assert abs(arc['value']-int(lab[0])*p.answer['x'])<1e-5,(it['id'],lab)
ORIGINAL_ANSWER=M.ans
# Preserve original formatting for old tasks, but make scalar algebra answers explicit.
def answer(p):
 if hasattr(p,'display_answer'):return p.display_answer
 return ORIGINAL_ANSWER(p)
M.ans=answer

def line(c,x,y,w=W-64):C.seg(c,(x,y),(x+w,y),.5,PALE)
def box(c,x,y,w,h,label=None):
 c.setStrokeColor(PALE);c.rect(x,y,w,h,fill=0,stroke=1)
 if label:text(c,x+10,y+h-18,label,9,True,TEAL)
def heading(c,pg,teacher):
 c.setFillColor(TEAL);c.rect(0,H-10,W,10,fill=1,stroke=0)
 text(c,32,H-36,pg['section'],9,True,PURPLE)
 size=23
 while M.pdfmetrics.stringWidth(pg['title'],'Bold',size)>W-64:size-=.5
 text(c,32,H-66,pg['title'],size,True)
 wrap(c,pg['goal'],32,H-88,W-64,10.2,14,color=GREY)
 M.footer(c,pg['page'],teacher)
def checklist(c,y):
 for x,label in [(32,'Independent'),(194,'Needed a reminder'),(390,'Need help')]:
  box(c,x,y-2,9,9);text(c,x+15,y,label,9.2)
def cover(c,teacher):
 c.setFillColor(TEAL);c.rect(0,H-238,W,238,fill=1,stroke=0)
 text(c,40,H-51,'KAIZEN MATHEMATICS',12,True,white)
 text(c,40,H-121,'ANGLES',54,True,white)
 text(c,42,H-161,'From Facts to Reasoning',25,True,white,True)
 text(c,42,H-205,'EXPANDED EDITION  |  '+('TEACHER SOLUTIONS' if teacher else 'STUDENT WORKBOOK'),10,True,white)
 # Decorative geometry, rather than a sample question, gives the cover its own identity.
 centre=(W/2,410);vertices=[C.polar(22.5+j*45,134,centre) for j in range(8)]
 for j in range(8):
  path=c.beginPath();path.moveTo(*centre);path.lineTo(*vertices[j]);path.lineTo(*vertices[(j+1)%8]);path.close()
  c.setFillColor(HexColor(['#e4f0ef','#f0ebf6','#fff1d9','#f4f7f8'][j%4]));c.drawPath(path,fill=1,stroke=0)
 for j in range(8):C.seg(c,vertices[j],vertices[(j+1)%8],1.7,TEAL)
 for j,k in [(0,3),(0,5),(2,6)]:C.seg(c,vertices[j],vertices[k],1.2,PURPLE)
 for v in vertices:c.setFillColor(TEAL);c.circle(*v,2.5,fill=1,stroke=0)
 text(c,75,261,'ANGLE FACTS  /  CONNECTIONS  /  INDEPENDENT THINKING',9,True,PURPLE)
 text(c,40,232,'Notice. Connect. Justify.',19,True,TEAL)
 wrap(c,'101 practice tasks. Worked examples. Self-assessment checkouts.',40,202,W-80,12,18,serif=True)
 if teacher:
  wrap(c,'Matching page numbers, complete reasoning and guidance for checking pupil understanding.',40,153,W-80,12,18,serif=True)
 else:
  for y,label in [(148,'Name'),(116,'Class / group')]:text(c,40,y,label,11,serif=True);line(c,130,y-3,W-170)
 wrap(c,'Original Kaizen practice, not an official examination paper. Permission granted to print and copy for educational use. © Kaizen Mathematics.',40,76,W-80,8,11,color=GREY)
 M.footer(c,1,teacher)
def contents(c,pg,teacher):
 heading(c,pg,teacher);y=H-138
 groups=[('Starting check',4,5)]+[(x['title'],x['revisit'],x['page']) for x in CHECKOUTS]+[('Mixed retrieval',36,39),('Final independent check',40,42),('Optional circle-theorem extension',43,46),('Checkout answer keys',47,48),('Progress and next steps',49,50)]
 for title,a,b in groups:
  text(c,33,y,title,11,True if a in [4,40] else False)
  c.setFont('Bold',11);c.setFillColor(TEAL);c.drawRightString(W-34,y,f'{a}-{b}');line(c,32,y-10);y-=33
 y-=12
 y=wrap(c,'Start where the diagnostic suggests. Each main section ends with three independent checkout questions. Revisit the linked pages when a reason or calculation needs attention.',32,y,W-64,11,17,serif=True)
 if teacher:wrap(c,'The student and teacher editions share the same page numbers. Worked examples appear in both. Suggested marks indicate the amount of reasoning; they are not an official mark scheme.',32,y-12,W-64,11,17,serif=True)
def how(c,pg,teacher):
 heading(c,pg,teacher);y=H-140
 for title,body in [
 ('1  Try on paper','Read the markings. Show a calculation and the angle fact that makes it valid. The drawings are not to scale: do not measure them.'),
 ('2  Check after you finish','Use pages 47-48 for checkout answers. A matching number is only part of the check: explain the reason aloud or compare your reasoning with the teacher edition.'),
 ('3  Correct one thing','Keep the first attempt visible. Correct the first wrong step and say what changed. If you cannot see why an answer differs, ask for support.'),
 ('4  Choose a next step','Mark Independent, Needed a reminder or Need help after checking. These are learning decisions, not grades. Use the revisit page or try a mixed question.')]:
  text(c,32,y,title,13,True,TEAL);y=wrap(c,body,32,y-25,W-64,11.4,18,serif=True)-27
 text(c,32,y,'Read the diagram carefully',13,True,PURPLE);y-=25
 for s in ['A small square marks 90°. Matching side ticks mean equal lengths.','Matching arrow marks identify parallel lines. Bisect means divide into two equal angles.','A regular polygon has equal sides and equal angles. An angle label belongs to its coloured arc; the named-angle key identifies its vertex.']:
  y=wrap(c,s,32,y,W-64,11,17,serif=True)-10
 text(c,32,y-9,'Optional circle extension',12,True,PURPLE)
 wrap(c,'Pages 43-46 assume circle theorems have been taught. They are not required to complete the main workbook. Use them with teacher support if these ideas are new.',32,y-33,W-64,11,17,serif=True)
 assert y>135

def compact(c,it,top,bottom,teacher):
 p=it['p'];text(c,32,top,it['id']+'  '+M.MODES[it['mode']],8.5,True,TEAL)
 yy=wrap(c,p.prompt,32,top-19,W-64,10.5,14,serif=True)
 yy=wrap(c,C.angle_reference(p),32,yy-1,W-64,8.5,11,color=GREY)
 C.render_diagram(c,p,(32,bottom+8,225,max(70,yy-bottom-10)),teacher=teacher)
 x=280;y=yy-8;rw=W-x-32
 if teacher:
  for j,s in enumerate(p.steps,1):y=wrap(c,f'{j}. {s}',x,y,rw,9.7,13)-3
  assert y>bottom+9,(it['id'],'compact solution overflow',y,bottom)
  # Full steps above already contain the answer; a coloured line anchors the result.
 else:
  text(c,x,y,'Calculation and reason:',9,True,TEAL)
  for k in range(3):line(c,x,y-22-k*22,rw)
  text(c,x,bottom+12,'Answer:',10,True)

def checkout_strip(c,pg,teacher):
 line(c,32,142)
 text(c,32,124,'CHECK OUT: TRY → CHECK → CHOOSE',9,True,PURPLE)
 checklist(c,104)
 text(c,32,82,f'Check on p.47. Revisit pp.{pg["revisit"]}-{pg["page"]-1}, or ask for help with the first unsure step.',9.4)
 text(c,32,62,'Correction / next action:',9,True);line(c,155,60,W-187)
 if teacher:text(c,32,152,'Discuss the reason before agreeing a self-assessment.',8.5,color=TEAL)

def question_page(c,pg,teacher):
 heading(c,pg,teacher)
 if len(pg['items'])==3:
  low=163 if pg['kind']=='checkout' else 62
  top=H-126;h=(top-low)/3
  for j,it in enumerate(pg['items']):
   compact(c,it,top-j*h,top-(j+1)*h+8,teacher)
   if j<2:line(c,32,top-(j+1)*h)
  if pg['kind']=='checkout':checkout_strip(c,pg,teacher)
 else:
  M.slot(c,pg['items'][0],H-126,H/2+11,teacher)
  line(c,32,H/2-1);M.slot(c,pg['items'][1],H/2-25,60,teacher)

def keypage(c,pg,teacher,final=False):
 heading(c,pg,teacher);y=H-137
 if not final:
  for ch in CHECKOUTS:
   text(c,32,y,f'{ch["title"]}  |  checkout p.{ch["page"]}',11,True,TEAL);y-=23
   for it in ch['items']:y=wrap(c,it['id']+'  '+answer(it['p']),44,y,W-88,10.2,14)-2
   text(c,44,y-3,f'If unsure: revisit pp.{ch["revisit"]}-{ch["page"]-1}; compare reasons with the teacher edition.',8.7,color=GREY);y-=36
  assert y>58,('key overflow',y)
 else:
  for title,items in [('Starting check (pp.4-5)',[it for p in PLAN[3:5] for it in p['items']]),('Final independent check (pp.40-42)',FINAL)]:
   text(c,32,y,title,12,True,TEAL);y-=25
   for it in items:y=wrap(c,it['id']+'  '+answer(it['p']),44,y,W-88,10.4,15)-4
   y-=20
  wrap(c,'Mixed-practice and extension solutions are in the teacher edition. For every checked question, a valid reason matters as well as the numerical answer. Alternative correct methods are welcome.',32,y,W-64,11,17,serif=True)

def progress(c,pg,teacher):
 heading(c,pg,teacher);y=H-139
 wrap(c,'For each row, record the checkout questions you checked. Add a brief piece of evidence: for example, “I explained why the co-interior angles add to 180°.”',32,y,W-64,11,17,serif=True);y-=70
 for ch in CHECKOUTS:
  box(c,32,y-70,W-64,88)
  text(c,43,y,ch['title'],11,True,TEAL)
  text(c,43,y-20,'Independent / Needed a reminder / Need help  (circle one)',9)
  text(c,43,y-42,'Evidence: '+', '.join(i['id'] for i in ch['items'])+'   Date: __________',9)
  line(c,43,y-59,W-86);y-=94
 assert y>46

def reflection(c,pg,teacher):
 heading(c,pg,teacher);y=H-140
 for title,prompt in [
 ('Compare your start and finish','Look at pp.4-5 and pp.40-42. Which angle facts can you now choose and explain independently?'),
 ('One correction worth remembering','Write a question number. What was the first incorrect step, and what is the corrected reasoning?'),
 ('Choose one next action','Circle one: Revisit a worked example / Try mixed practice / Ask for help / Try the circle extension. Add a page or question number.'),
 ('Check in with your teacher','Teacher: circle Work seen / Checked with feedback. Next focus: Independent practice / More practice / Revisit together. Date: __________')]:
  text(c,32,y,title,13,True,TEAL);y=wrap(c,prompt,32,y-24,W-64,11,17,serif=True)-10
  for k in range(2):line(c,32,y-25*k)
  y-=65
 assert y>48

def build():
 paths=[]
 for teacher in [False,True]:
  p=OUT/('kaizen-angle-workbook-expanded-teacher.pdf' if teacher else 'kaizen-angle-workbook-expanded-student.pdf');paths.append(p)
  c=canvas.Canvas(str(p),pagesize=M.A4);c.setTitle('Angles: From Facts to Reasoning - Expanded '+('Teacher Solutions' if teacher else 'Student Workbook'));c.setAuthor('Kaizen Mathematics')
  for pg in PLAN:
   kind=pg['kind']
   if kind=='cover':cover(c,teacher)
   elif kind=='contents':contents(c,pg,teacher)
   elif kind=='how':how(c,pg,teacher)
   elif kind=='keys':keypage(c,pg,teacher)
   elif kind=='finalkeys':keypage(c,pg,teacher,True)
   elif kind=='progress':progress(c,pg,teacher)
   elif kind=='reflection':reflection(c,pg,teacher)
   else:question_page(c,pg,teacher)
   c.showPage()
  c.save()
  r=PdfReader(p);assert len(r.pages)==50
  for pg,pdf in zip(PLAN,r.pages):
   t=pdf.extract_text()
   for it in pg['items']:assert it['id'] in t,(p.name,pg['page'],it['id'])
   assert '\\ufffd' not in t
  print(p)
 for f,h in ORIGINAL.items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,('original changed',f)
 with zipfile.ZipFile(OUT/'kaizen-angle-workbook-expanded-complete.zip','w',zipfile.ZIP_DEFLATED) as z:
  for p in paths:z.write(p,p.name)
 (OUT/'source/page-plan.json').write_text(json.dumps([dict(page=p['page'],section=p['section'],title=p['title'],kind=p['kind'],items=[dict(id=i['id'],mode=i['mode'],answer=answer(i['p']),steps=i['p'].steps) for i in p['items']]) for p in PLAN],indent=2,ensure_ascii=False))
 (OUT/'source/verification.json').write_text(json.dumps(dict(pages_per_edition=50,practice_tasks=QN,worked_examples=EN,checkout_sections=len(CHECKOUTS),geometry_checks='passed',original_edition_unchanged=True),indent=2))
if __name__=='__main__':build()
