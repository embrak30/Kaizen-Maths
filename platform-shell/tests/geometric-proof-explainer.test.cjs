const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const folder=path.resolve(__dirname,'../tools/formal-geometric-proof');
const dom=new JSDOM(fs.readFileSync(folder+'/explainer.html','utf8'),{runScripts:'outside-only'}),w=dom.window,d=w.document;
let callback=null;w.setInterval=fn=>(callback=fn,1);w.clearInterval=()=>callback=null;
for(const file of ['model.js','diagrams.js','motion.js','explainer.js'])w.eval(fs.readFileSync(folder+'/'+file,'utf8'));
const choice=d.getElementById('proof-choice');assert.equal(choice.options.length,13);
for(const option of choice.options){choice.value=option.value;choice.dispatchEvent(new w.Event('change'));assert.equal(d.getElementById('chain').children.length,0);assert(d.getElementById('back').disabled);assert(d.querySelector('#diagram svg'));const goal=d.getElementById('goal').textContent;let count=0;
while(!d.getElementById('next').disabled){d.getElementById('next').click();count++;assert(count<15);assert.equal(d.getElementById('chain').children.length,count);assert.equal(d.getElementById('goal').textContent,goal);assert(!/undefined|NaN/.test(d.body.textContent));}
assert(count>=2);assert(d.getElementById('conclusion').textContent.includes('claim follows'));d.getElementById('back').click();assert(!d.getElementById('next').disabled);d.getElementById('restart').click();assert.equal(d.getElementById('progress').value,0);}
choice.value='triangle-sum';choice.dispatchEvent(new w.Event('change'));assert(!d.querySelector('#diagram [stroke-dasharray]'));d.getElementById('next').click();assert(d.querySelector('#diagram [stroke-dasharray]'));
d.getElementById('play').click();assert(callback);callback();assert.equal(d.getElementById('progress').value,2);d.getElementById('play').click();assert.equal(callback,null);
console.log('PASS: 13 complete demonstrations, sequential reveals, retained givens/goal, construction stages, back/restart/play and completion states.');

for(let x=170;x<=420;x+=25)for(let y=95;y<=220;y+=25){const v=w.KaizenProofMotion.triangle(3,{x,y});assert(Math.abs(v.angles.reduce((a,b)=>a+b,0)-180)<1e-9);assert(!/NaN|undefined/.test(v.svg));}
const scrub=d.getElementById('motion-position');scrub.value=150;scrub.dispatchEvent(new w.Event('input'));const midway=d.getElementById('diagram').innerHTML;scrub.value=200;scrub.dispatchEvent(new w.Event('input'));assert.notEqual(d.getElementById('diagram').innerHTML,midway);const old=d.getElementById('diagram').innerHTML;d.getElementById('shape-x').value=400;d.getElementById('shape-x').dispatchEvent(new w.Event('input'));assert.notEqual(d.getElementById('diagram').innerHTML,old);console.log('PASS: 66 triangle shapes retain 180 degrees; scrubbing and shape controls change the actual geometry.');
const {create}=require('../tools/formal-geometric-proof/model.js');
for(const type of ['congruence_sas','congruence_asa','similarity_aa','cpctc_conclusion']){
 const q=create(type);q.mirror=false;const original=w.KaizenProofDiagrams.render(q),doc=new JSDOM(original).window.document,points=Object.fromEntries([...doc.querySelectorAll('[data-proof-point]')].map(p=>[p.dataset.proofPoint,{x:+p.getAttribute('cx'),y:+p.getAttribute('cy')}]));
 for(const n of [1,1.5,2,3,q.rows.length]){const markup=w.KaizenProofMotion.enhance(original,q,n);assert(!/NaN|undefined/.test(markup));const d=new JSDOM(markup).window.document,p=[...d.querySelectorAll('polygon')].at(-1).getAttribute('points').split(' ').map(s=>s.split(',').map(Number)),distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),L=q.model.left.map(x=>[points[x].x,points[x].y]),t=Math.min(1,Math.max(0,(n-1)/Math.max(1,q.rows.length-2)));assert(Math.abs(distance(p[0],p[1])/distance(L[0],L[1])-(1+(q.model.scale-1)*t))<1e-9);}
}
console.log('PASS: moving triangle overlays preserve lengths under rotation, and use the correct uniform scale for similarity.');
let animationFrame=null;w.requestAnimationFrame=fn=>(animationFrame=fn,1);w.cancelAnimationFrame=()=>animationFrame=null;
choice.value='triangle-sum';choice.dispatchEvent(new w.Event('change'));d.getElementById('next').click();assert(animationFrame);animationFrame(0);const before=d.getElementById('diagram').innerHTML;animationFrame(800);const during=d.getElementById('diagram').innerHTML;animationFrame(1600);const after=d.getElementById('diagram').innerHTML;assert.notEqual(before,during);assert.notEqual(during,after);assert.equal(d.getElementById('motion-position').value,'100');
console.log('PASS: requestAnimationFrame produces different start, intermediate and end drawings, finishing at the requested stage.');
