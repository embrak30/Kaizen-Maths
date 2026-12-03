const fs=require('fs'),path=require('path'),assert=require('assert'),{inventory,openGenerator,base}=require('../scripts/pack-library/runtime.cjs'),{JSDOM}=require(path.join(base,'jsdom'));
const root=path.resolve(__dirname,'..'),tools=inventory(root);
function open(slug){return openGenerator(root,tools.find(t=>t.slug===slug),20261203);}
function doc(html){return new JSDOM(html).window.document;}
let r=open('formal-geometric-proof');
for(const angle of [56,64,72,118]){let d=doc(r.window.parallelDiagram(angle,angle)),labels=[...d.querySelectorAll('text')];assert.equal(labels.filter(t=>t.textContent===angle+'°').length,2);const ray=d.querySelector('.geo-ray'),dx=+ray.getAttribute('x2')-ray.getAttribute('x1'),dy=+ray.getAttribute('y2')-ray.getAttribute('y1');assert(Math.abs(Math.atan2(dy,dx)*180/Math.PI-angle)<1e-9);}
let d=doc(r.window.similarityDiagram()),view=d.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);for(const t of d.querySelectorAll('text'))assert(+t.getAttribute('x')>0&&+t.getAttribute('x')<view[2]-10);r.dom.window.close();
r=open('loci-constructions');for(let i=0;i<40;i++){const p=r.window.genAngleBisector(),d=doc(p.equation),text=[...d.querySelectorAll('text')];assert(text.some(t=>t.textContent==='A'));for(const t of text){const x=+t.getAttribute('x'),y=+t.getAttribute('y');assert(x>0&&x<510&&y>15&&y<345);}}r.dom.window.close();
r=open('area-triangles');for(const orientation of [0,1,2,3]){const d=doc(r.window.externalAreaSvg(12,18,'cm',orientation)),v=d.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);assert(v[0]<0&&v[2]>220);}r.dom.window.close();
r=open('transformations');d=doc(r.window.centreSvg({x:0,y:0},'O'));assert.equal(+d.querySelector('text').getAttribute('y'),18);assert(d.querySelector('text').textContent.includes('Centre'));r.dom.window.close();
const library=JSON.parse(fs.readFileSync(root+'/data/practice-packs/library.json')),packs=library.packs;
assert(packs.filter(p=>p.sourceTool==='missing-angles').some(p=>p.questions.some(q=>q.type==='angles_at_point')));
for(const p of packs.filter(p=>p.sourceTool==='scale-drawing-similar-shapes'))for(const q of p.questions.filter(q=>q.type==='volume_ratio')){assert(q.question.includes('cuboids'));assert(!q.question.includes('Scale line diagram'));}
const refreshed=['formal-geometric-proof','loci-constructions','area-triangles','transformations','circle-theorems','missing-angles','polygons-angles','scale-drawing-similar-shapes'];assert.equal(packs.filter(p=>refreshed.includes(p.sourceTool)&&p.version==='1.1').length,27);
console.log('PASS: proof angle geometry, AA label margins, construction endpoint visibility, four external-altitude orientations, separate transformation captions and 27 refreshed PDF source packs.');
