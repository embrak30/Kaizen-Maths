const fs=require('fs'),path=require('path'),assert=require('assert');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const html=fs.readFileSync(path.join(__dirname,'../tools/scale-drawing-similar-shapes/index.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'outside-only'}),w=dom.window;
for(const script of dom.window.document.querySelectorAll('script:not([src])'))w.eval(script.textContent);
const shapes=new Set();
for(let i=0;i<100;i++){
 const markup=w.trianglesDiagram('4 cm','7 cm','x cm','14 cm'),doc=new JSDOM(markup).window.document,polys=[...doc.querySelectorAll('polygon')].map(p=>p.getAttribute('points').split(' ').map(p=>p.split(',').map(Number)));
 const distances=p=>[Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),Math.hypot(p[2][0]-p[0][0],p[2][1]-p[0][1]),Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])];
 const a=distances(polys[0]),b=distances(polys[1]);for(let j=1;j<3;j++)assert(Math.abs(a[j]/a[0]-b[j]/b[0])<1e-9);
 shapes.add(JSON.stringify(polys[0]));assert(!markup.includes('NaN'));
 for(const ratio of [1/2,1/3,1/4]){
 const d=new JSDOM(w.nestedTriangleDiagram('20 cm','5 cm','28 cm','x cm',ratio)).window.document;
 const [outer,inner]=[...d.querySelectorAll('polygon')].map(p=>p.getAttribute('points').split(' ').map(v=>v.split(',').map(Number)));
 assert.equal(inner[1][1],inner[2][1]);
 for(let j=1;j<3;j++)for(let k=0;k<2;k++)assert(Math.abs(inner[j][k]-(outer[0][k]+ratio*(outer[j][k]-outer[0][k])))<1e-9);
 }
 const solid=w.genVolumeRatio();assert(solid.diagram.includes('three-dimensional cuboids'));assert(solid.diagram.includes('V = ? cm³'));assert.equal(new JSDOM(solid.diagram).window.document.querySelectorAll('path').length,6);
}
assert(shapes.size>5);
w.switchLevel(3);w.document.getElementById('type-dropdown').value='similar_triangles_missing';w.typeChanged();assert.equal(w.document.querySelectorAll('.problem-item').length,4);
w.showAnswers();assert.equal(w.document.querySelectorAll('.problem-answer.visible').length,4);
w.showSteps();assert.equal(w.document.querySelectorAll('.steps-section.visible').length,4);
console.log('PASS: varied similar triangles preserve side ratios; nested cuts meet sides at exact factors; volume uses six solid faces; four questions and solutions remain functional.');
