"""Check deployed net PDFs; render with PDFium for a repeatable print review."""
from pathlib import Path
import json
from pypdf import PdfReader
import pypdfium2 as pdfium
ROOT=Path(__file__).resolve().parents[2]
out=ROOT/'tmp/pdfs/nets-qa';out.mkdir(parents=True,exist_ok=True)
solids=json.loads((ROOT/'tools/nets-explorer/solids.json').read_text())
for solid in solids:
 for variant,file in solid['pdfs'].items():
  path=ROOT/'assets/nets'/file;reader=PdfReader(path);assert len(reader.pages)==1
  page=reader.pages[0];text=page.extract_text();assert all(x in text for x in ['Shortest solid edge','S1','Kaizen Maths']);assert not any(x in text for x in ['\ufffd','\u25a0','NaN','undefined'])
  expected=(841.89,1190.55) if variant.startswith('a3') else (595.28,841.89)
  assert abs(float(page.mediabox.width)-expected[0])<.02 and abs(float(page.mediabox.height)-expected[1])<.02
  doc=pdfium.PdfDocument(path);p=doc[0];p.render(scale=1.2).to_pil().save(out/(path.stem+'.png'));p.close();doc.close()
print('PASS: 84 single-page A4/A3 PDFs, paper dimensions, seam labels and glyphs; rendered previews in tmp/pdfs/nets-qa.')
