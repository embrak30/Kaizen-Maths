"""Check every one-pager and teacher PDF, then render all pages for review."""
from pathlib import Path
import json,re,hashlib,subprocess,concurrent.futures
from pypdf import PdfReader
import pdfplumber
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[2];source=json.loads((ROOT/'data/us-geometry/library.json').read_text());catalog=json.loads((ROOT/'data/us-geometry/catalog.json').read_text());packs={p['id']:p for p in source['packs']};review=ROOT/'tmp/pdfs/us-geometry-review';review.mkdir(exist_ok=True)
assert len(packs)==len(catalog['packs'])==40
assert sum(len(p['questions']) for p in packs.values())==264
assert sum(p['extension'] for p in packs.values())==6
for p in packs.values():
 assert len(p['questions']) in [4,8]
 for i,q in enumerate(p['questions'],1):
  assert q['number']==i and q['answer'] and q['steps']
  assert q['marks']==sum(int(re.search(r'\[(\d+)\]',c)[1]) for c in q['criteria']),(p['id'],i,'points')
# Independent calculations for representative original/replacement tasks.
assert 8**2+15**2==17**2
assert (1+2*(10-1)/3,2+2*(8-2)/3)==(7,6)
assert (12/20)!=(18/40)
from fractions import Fraction
assert Fraction(18,40)*Fraction(17,39)==Fraction(51,260)
assert 3*8/4==6 and 4*15/5==12 and (4*16)**.5==8
assert 80*50==4000 and 120/4==30 and 1.2*5*4*3==72
assert 12*8==96 and 10*10==100
pop='/Users/barker/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/pdftoppm'
def verify(job):
 p,role=job;f=ROOT/p[role];r=PdfReader(f);assert len(r.pages)==p[role+'Pages'];assert hashlib.sha256(f.read_bytes()).hexdigest()==p[role+'Hash']
 if role=='student':assert len(r.pages)==1
 with pdfplumber.open(f) as doc:
  for i,page in enumerate(doc.pages):
   assert abs(page.width-612)<.1 and abs(page.height-792)<.1
   text=page.extract_text() or '';assert text.strip();assert not re.search(r'\\[A-Za-z]+|\$|\^|\ufffd|\bNaN\b|\u25a0|\u25a1',text),(p['id'],role,i,'notation')
   for c in page.chars:assert 23<=c['x0']<=c['x1']<=page.width-23 and 7<=c['top']<=c['bottom']<=page.height-9,(p['id'],role,i,'bounds',c)
   if role=='student':
    assert 'Permission granted to print and copy' in text
    for n in range(1,p['questions']+1):assert re.search(r'\b0'+str(n)+r'\b',text),(p['id'],n)
 subprocess.run([pop,'-scale-to','900','-jpeg',str(f),str(review/f.stem)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
 return len(r.pages)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:pages=sum(pool.map(verify,[(p,r) for p in catalog['packs'] for r in ['student','teacher']]))
for start in range(0,40,8):
 im=Image.new('RGB',(1600,1800),'#dce5e8');draw=ImageDraw.Draw(im)
 for i,p in enumerate(catalog['packs'][start:start+8]):
  f=review/(Path(p['student']).stem+'-1.jpg');page=Image.open(f);page.thumbnail((390,820));x=(i%4)*400;y=(i//4)*900;im.paste(page,(x,y+35));draw.text((x+6,y+8),p['id']+' '+p['title'][:41],fill='#203b43')
 im.save(review/f'contact-{start//8+1}.jpg')
print(json.dumps({'topicPacks':40,'singlePageStudentPdfs':40,'teacherPdfs':40,'questions':264,'allPdfPagesCheckedAndRendered':pages},indent=2))
