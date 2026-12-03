const fs=require('fs'),path=require('path'),assert=require('assert');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const root=path.join(__dirname,'..'),html=fs.readFileSync(root+'/tools/missing-angles/index.html','utf8'),dom=new JSDOM(html,{runScripts:'outside-only'}),w=dom.window;
w.eval(fs.readFileSync(root+'/tools/missing-angles/diagrams.js','utf8'));
for(const s of w.document.querySelectorAll('script:not([src])'))w.eval(s.textContent);
function documentFor(p){return new JSDOM(p.equation).window.document;}
function checkPolygon(p){
 const d=documentFor(p),svg=d.querySelector('svg'),angles=svg.dataset.angles.split(',').map(Number),points=d.querySelector('polygon').getAttribute('points').split(' ').map(v=>v.split(',').map(Number));
 points.forEach((v,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],u=[a[0]-v[0],a[1]-v[1]],z=[b[0]-v[0],b[1]-v[1]],actual=Math.acos(Math.max(-1,Math.min(1,(u[0]*z[0]+u[1]*z[1])/(Math.hypot(...u)*Math.hypot(...z)))))*180/Math.PI;assert(Math.abs(actual-angles[i])<1e-7);});
 assert.equal(angles.reduce((a,b)=>a+b),180*(angles.length-2));assert(!p.equation.includes('NaN'));
 for(const t of d.querySelectorAll('text')){assert(+t.getAttribute('x')>0&&+t.getAttribute('x')<320);assert(+t.getAttribute('y')>0&&+t.getAttribute('y')<220);}
}
const orientations=new Set(),triangleKinds=new Set(),sectorCounts=new Set();let rightMarkers=0;
for(let i=0;i<100;i++){
 for(const gen of [w.genTriangle,w.genQuad,w.genAlgTriangle,w.genAlgQuad]){const p=gen();checkPolygon(p);const d=documentFor(p);if(gen===w.genAlgTriangle||gen===w.genAlgQuad){const x=Number(p.answer),values=[...d.querySelectorAll('text')].map(t=>Number(w.eval(t.textContent.replace('°','').replace(/(\d)x/g,'$1*'+x).replace(/x/g,String(x)).replace(/−/g,'-'))));assert.deepEqual(values,d.querySelector('svg').dataset.angles.split(',').map(Number));}orientations.add(d.querySelector('polygon').getAttribute('points'));rightMarkers+=d.querySelectorAll('.right-angle').length;}
 const t=w.genTriangle();triangleKinds.add(documentFor(t).querySelector('svg').dataset.angles);
 for(const [gen,total] of [[w.genStraightLine,180],[w.genPoint,360],[w.genAlgLine,180],[w.genAlgPoint,360]]){
 const p=gen(),d=documentFor(p),angles=d.querySelector('svg').dataset.angles.split(',').map(Number);assert.equal(angles.reduce((a,b)=>a+b),total);assert(angles.every(a=>a>0&&a<180));if(total===180&&gen===w.genStraightLine)sectorCounts.add(angles.length);
 const labels=[...d.querySelectorAll('text')].map(t=>t.textContent);const x=Number.parseFloat(p.answer);
 const evaluated=labels.map(s=>Number(s.replace('°','').replace('x',String(x))));
 if(!labels.some(s=>s.includes('+')||s.includes('−')||/\dx/.test(s)))assert.equal(evaluated.reduce((a,b)=>a+b),total);
 else{const vals=labels.map(s=>Number(w.eval(s.replace('°','').replace(/(\d)x/g,'$1*'+x).replace(/x/g,String(x)).replace(/−/g,'-'))));assert.equal(vals.reduce((a,b)=>a+b),total);}
 }
}
assert(orientations.size>20);assert(triangleKinds.has('60,60,60'));assert(rightMarkers>0);assert.deepEqual([...sectorCounts].sort(),[2,3,4]);
w.switchLevel(1);const dd=w.document.getElementById('type-dropdown');dd.value='angles_at_point';w.typeChanged();assert.equal(w.document.querySelectorAll('.problem-item').length,4);w.showAnswers();w.showSteps();assert.equal(w.document.querySelectorAll('.problem-answer.visible').length,4);assert.equal(w.document.querySelectorAll('.steps-section.visible').length,4);
console.log('PASS: drawn polygon angles match values, rotations/reflections, right-angle markers, triangle families, 2–4 straight-line sectors, point totals, algebra solutions and core controls.');
