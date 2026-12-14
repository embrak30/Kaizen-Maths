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
 ('fractions-proportion','fractions-proportion-workbook','kaizen-fractions-proportion-student-workbook.pdf','kaizen-fractions-proportion-teacher-solutions.pdf','fractions-proportion-student.pdf','fractions-proportion-teacher.pdf','kaizen-fractions-proportion-complete.zip','fractions-proportion-complete.zip'),
 ('area-perimeter-volume','area-perimeter-volume-workbook','kaizen-area-perimeter-volume-student-workbook.pdf','kaizen-area-perimeter-volume-teacher-solutions.pdf','area-perimeter-volume-student.pdf','area-perimeter-volume-teacher.pdf','kaizen-area-perimeter-volume-complete.zip','area-perimeter-volume-complete.zip'),
 ('graphs-coordinate-geometry','graphs-coordinate-geometry-workbook','kaizen-graphs-coordinate-geometry-student-workbook.pdf','kaizen-graphs-coordinate-geometry-teacher-solutions.pdf','graphs-coordinate-geometry-student.pdf','graphs-coordinate-geometry-teacher.pdf','kaizen-graphs-coordinate-geometry-complete.zip','graphs-coordinate-geometry-complete.zip'),
 ('statistics-probability','statistics-probability-workbook','kaizen-statistics-probability-student-workbook.pdf','kaizen-statistics-probability-teacher-solutions.pdf','statistics-probability-student.pdf','statistics-probability-teacher.pdf','kaizen-statistics-probability-complete.zip','statistics-probability-complete.zip'),
 ('sequences-indices-standard-form','sequences-indices-standard-form-workbook','kaizen-sequences-indices-standard-form-student-workbook.pdf','kaizen-sequences-indices-standard-form-teacher-solutions.pdf','sequences-indices-standard-form-student.pdf','sequences-indices-standard-form-teacher.pdf','kaizen-sequences-indices-standard-form-complete.zip','sequences-indices-standard-form-complete.zip'),
 ('equations-inequalities','equations-inequalities-workbook','kaizen-equations-inequalities-student-workbook.pdf','kaizen-equations-inequalities-teacher-solutions.pdf','equations-inequalities-student.pdf','equations-inequalities-teacher.pdf','kaizen-equations-inequalities-complete.zip','equations-inequalities-complete.zip'),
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
 delivery=ROOT/'output/pdf'/folder;delivery.mkdir(parents=True,exist_ok=True);files=[]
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
  w.add_metadata({k:str(v) for k,v in (before.metadata or {}).items() if isinstance(v,str)})
  tmp=target.with_suffix('.new.pdf');w.write(tmp);after=PdfReader(tmp)
  assert len(after.pages)==len(before.pages)
  assert [page_hash(p) for p in after.pages[1:]]==interior
  assert [p.extract_text() for p in after.pages[1:]]==text
  assert outline_pages(after)==outlines
  if key=='grade-4-number':
   manifest=json.loads((ASSETS/'grade-4-number.json').read_text());role='teacher' if is_teacher else 'student';expected=[]
   for e in manifest[role]['contents']:
    expected.append(e['questions']-1)
    if is_teacher:expected.append(e['solutions']-1)
   links=after.pages[1]['/Annots'];assert len(links)==len(expected)
   for link,dest in zip(links,expected):assert link.get_object()['/Dest'][0]==after.pages[dest].indirect_reference
  tmp.replace(target);shutil.copyfile(target,delivery/name);files.append(delivery/name);collection.write(target,key+'/'+name)
  report.append(dict(book=key,edition='teacher' if is_teacher else 'student',pages=len(after.pages),interior_pages_unchanged=True,interior_content_sha256=interior,bookmarks='unchanged'))
 with zipfile.ZipFile(delivery/archive,'w',zipfile.ZIP_DEFLATED) as z:
  for file in files:z.write(file,file.name)
 shutil.copyfile(delivery/archive,ASSETS/assetarchive)
 if key=='grade-4-number':
  for role,asset in [('student',assetstudent),('teacher',assetteacher)]:manifest[role]['sha256']=hashlib.sha256((ASSETS/asset).read_bytes()).hexdigest()
  (ASSETS/'grade-4-number.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
collection.close();(REPORT/'verification.json').write_text(json.dumps(report,indent=2));print(f'Verified: {len(report)} covers replaced; all interior page streams, text, bookmarks and Grade 4 contents links unchanged.')

# Keep library thumbnails aligned with the PDFs, and retain a visual review sheet.
import subprocess
from PIL import Image,ImageDraw
PREVIEWS=ROOT/'output/previews/workbook-textbook-covers';PREVIEWS.mkdir(parents=True,exist_ok=True)
poppler=shutil.which('pdftoppm')
if not poppler:raise RuntimeError('pdftoppm is required to render and verify the refreshed covers.')
for key,folder,student,teacher,assetstudent,assetteacher,archive,assetarchive in BOOKS:
 for role,asset in [('student',assetstudent),('teacher',assetteacher)]:
  prefix=PREVIEWS/(key+'-'+role)
  subprocess.run([poppler,'-f','1','-l','1','-singlefile','-scale-to','1200','-jpeg','-jpegopt','quality=92',str(ASSETS/asset),str(prefix)],check=True,capture_output=True)
  if role=='student':
   thumbnail='angles-expanded-preview.jpg' if key=='angles' else key+'-preview.jpg'
   shutil.copyfile(prefix.with_suffix('.jpg'),ASSETS/thumbnail)
for role in ['student','teacher']:
 sheet=Image.new('RGB',(1000,1110),'#E7ECEC');draw=ImageDraw.Draw(sheet)
 for i,(key,*_) in enumerate(BOOKS):
  im=Image.open(PREVIEWS/(key+'-'+role+'.jpg')).convert('RGB');im.thumbnail((232,329));x=(i%4)*250+9;y=(i//4)*370+29;sheet.paste(im,(x,y));draw.text((x,y-18),key,fill='#193C43')
 sheet.save(PREVIEWS/('all-'+role+'-covers.jpg'),quality=92)
print('Rendered 22 covers and refreshed all 11 library thumbnails.')
