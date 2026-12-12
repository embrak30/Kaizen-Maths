"""Replace only workbook cover-page contents; preserve all interior pages and links."""
from pathlib import Path
import io,json,hashlib,zipfile,shutil
from reportlab.pdfgen import canvas
from pypdf import PdfReader,PdfWriter
from pypdf.generic import NameObject
from workbook_covers import draw_cover,W,H
ROOT=Path(__file__).resolve().parents[2];ASSETS=ROOT/'assets/workbooks';REPORT=ROOT/'output/pdf/workbook-cover-refresh';REPORT.mkdir(parents=True,exist_ok=True)
BOOKS=[
 ('angles','angle-workbook-expanded','kaizen-angle-workbook-expanded-student.pdf','kaizen-angle-workbook-expanded-teacher.pdf','angles-expanded-student.pdf','angles-expanded-teacher.pdf','kaizen-angle-workbook-expanded-complete.zip','angles-expanded-complete.zip'),
 ('trigonometry','trigonometry-workbook','kaizen-trigonometry-student-workbook.pdf','kaizen-trigonometry-teacher-solutions.pdf','trigonometry-student.pdf','trigonometry-teacher.pdf','kaizen-trigonometry-complete.zip','trigonometry-complete.zip'),
 ('transformations','transformations-workbook','kaizen-transformations-student-workbook.pdf','kaizen-transformations-teacher-solutions.pdf','transformations-student.pdf','transformations-teacher.pdf','kaizen-transformations-complete.zip','transformations-complete.zip'),
 ('algebra','algebra-workbook','kaizen-algebra-student-workbook.pdf','kaizen-algebra-teacher-solutions.pdf','algebra-student.pdf','algebra-teacher.pdf','kaizen-algebra-complete.zip','algebra-complete.zip'),
 ('grade-4-number','workbooks','grade-4-number-student-workbook.pdf','grade-4-number-teacher-edition.pdf','grade-4-number-student-workbook.pdf','grade-4-number-teacher-edition.pdf','grade-4-number-complete.zip','grade-4-number-complete.zip')]
def page_hash(page):return hashlib.sha256(page.get_contents().get_data()).hexdigest()
def outline_pages(reader):
 result=[]
 def visit(items):
  for item in items:
   if isinstance(item,list):visit(item)
   else:result.append((str(item.title),reader.get_destination_page_number(item)))
 visit(reader.outline);return result
report=[];collection=zipfile.ZipFile(REPORT/'kaizen-workbook-collection.zip','w',zipfile.ZIP_DEFLATED)
for key,folder,student,teacher,assetstudent,assetteacher,archive,assetarchive in BOOKS:
 delivery=ROOT/'output/pdf'/folder;files=[]
 for is_teacher,name,asset in [(False,student,assetstudent),(True,teacher,assetteacher)]:
  target=ASSETS/asset;before=PdfReader(target);interior=[page_hash(p) for p in before.pages[1:]];text=[p.extract_text() for p in before.pages[1:]];outlines=outline_pages(before)
  out=io.BytesIO();c=canvas.Canvas(out,pagesize=(W,H));draw_cover(c,key,is_teacher);c.showPage();c.save();cover=PdfReader(io.BytesIO(out.getvalue()))
  w=PdfWriter();w.clone_document_from_reader(before)
  # Copy the new contents/resources into the existing first page object. Keeping
  # its reference preserves bookmarks and destinations throughout the book.
  new=w.add_page(cover.pages[0]);first=w.pages[0]
  for item in ['/Contents','/Resources','/MediaBox','/CropBox','/Rotate']:
   if item in new:first[NameObject(item)]=new.raw_get(item)
   elif item in first:del first[item]
  if '/Annots' in first:del first['/Annots']
  w.remove_page(len(w.pages)-1)
  if key=='grade-4-number':
   manifest=json.loads((ASSETS/'grade-4-number.json').read_text());role='teacher' if is_teacher else 'student';entries=manifest[role]['contents']
   w.root_object.pop('/Outlines',None);w.add_outline_item('Cover',0);w.add_outline_item('Contents',1)
   if is_teacher:w.add_outline_item('Teaching & review notes',2)
   for field,title in [('questions','Topic Practice')]+([('solutions','Answers & worked solutions')] if is_teacher else []):
    parent=w.add_outline_item(title,entries[0][field]-1)
    for j,e in enumerate(entries,1):w.add_outline_item(f'{j:02} '+e['title'],e[field]-1,parent=parent)
   if not is_teacher:w.add_outline_item('My review',18)
  w.add_metadata({k:str(v) for k,v in (before.metadata or {}).items() if isinstance(v,str)})
  tmp=target.with_suffix('.new.pdf');w.write(tmp);after=PdfReader(tmp)
  assert len(after.pages)==len(before.pages)
  assert [page_hash(p) for p in after.pages[1:]]==interior
  assert [p.extract_text() for p in after.pages[1:]]==text
  if key!='grade-4-number':assert outline_pages(after)==outlines
  else:assert all(page is not None for _,page in outline_pages(after))
  if key=='grade-4-number':
   manifest=json.loads((ASSETS/'grade-4-number.json').read_text());role='teacher' if is_teacher else 'student';expected=[]
   for e in manifest[role]['contents']:
    expected.append(e['questions']-1)
    if is_teacher:expected.append(e['solutions']-1)
   links=after.pages[1]['/Annots'];assert len(links)==len(expected)
   for link,dest in zip(links,expected):assert link.get_object()['/Dest'][0]==after.pages[dest].indirect_reference
  tmp.replace(target);shutil.copyfile(target,delivery/name);files.append(delivery/name);collection.write(target,key+'/'+name)
  report.append(dict(book=key,edition='teacher' if is_teacher else 'student',pages=len(after.pages),interior_pages_unchanged=True,interior_content_sha256=interior,bookmarks=('rebuilt from verified contents' if key=='grade-4-number' else 'unchanged')))
 with zipfile.ZipFile(delivery/archive,'w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
 shutil.copyfile(delivery/archive,ASSETS/assetarchive)
 if key=='grade-4-number':
  for role,asset in [('student',assetstudent),('teacher',assetteacher)]:manifest[role]['sha256']=hashlib.sha256((ASSETS/asset).read_bytes()).hexdigest()
  (ASSETS/'grade-4-number.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
collection.close();(REPORT/'verification.json').write_text(json.dumps(report,indent=2));print('Verified: 10 covers replaced; all interior page streams, text and Grade 4 contents links unchanged; Grade 4 bookmarks repaired.')
