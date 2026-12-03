const assert=require('assert'),fs=require('fs'),path=require('path');
const M=require('../tools/parallel-lines-angles/model.js');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const dir=path.join(__dirname,'../tools/parallel-lines-angles'),dom=new JSDOM(fs.readFileSync(dir+'/index.html','utf8'),{runScripts:'outside-only'}),w=dom.window;
for(const f of ['model.js','diagrams.js'])w.eval(fs.readFileSync(dir+'/'+f,'utf8'));for(const s of w.document.querySelectorAll('script:not([src])'))w.eval(s.textContent);
const variants=new Set();
for(const kind of Object.keys(M.pairs))for(let theta=40;theta<=75;theta+=5)for(let pair=0;pair<M.pairs[kind].length;pair++)for(const lines of [2,3])for(const algebra of [false,true]){
 const q=M.question(kind,theta,pair,lines,algebra,13,3);
 assert.equal(q.supplementary?q.given+q.target:q.given-q.target,q.supplementary?180:0);
 assert.equal(q.coefficient*q.x+q.constant,q.target);
 const [a,b]=q.sectors;if(kind==='corresponding')assert.equal(a,b);
 if(kind==='alternate_interior'){assert([0,1].includes(a));assert([2,3].includes(b));assert.equal((a+2)%4,b);}
 if(kind==='alternate_exterior'){assert([2,3].includes(a));assert([0,1].includes(b));assert.equal((a+2)%4,b);}
 if(kind==='co_interior'){assert([0,1].includes(a));assert([2,3].includes(b));assert.notEqual(a%2,b%2);}
 const markup=w.ParallelAngleDiagram.render(q),d=new JSDOM(markup).window.document;
 assert.equal(d.querySelectorAll('.parallel-line').length,lines);assert.equal(d.querySelectorAll('.transversal').length,1);assert.equal(d.querySelectorAll('.angle-label').length,2);
 assert(!/NaN|undefined/.test(markup));assert.equal(d.querySelector('svg').getAttribute('data-diagram-kind'),'parallel-angles');for(const el of d.querySelectorAll('line')){assert(el.getAttribute('stroke'));assert(Number(el.getAttribute('stroke-width'))>=1.5);}for(const el of d.querySelectorAll('.angle-arc'))assert.equal(el.getAttribute('fill'),'none');for(const el of d.querySelectorAll('text')){assert(el.getAttribute('font-size'));assert.equal(el.getAttribute('stroke'),'none');}variants.add(d.querySelector('.parallel-line').outerHTML);
 const box=d.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);for(const t of d.querySelectorAll('text')){const x=+t.getAttribute('x'),y=+t.getAttribute('y');assert(x>box[0]+10&&x<box[0]+box[2]-10&&y>box[1]+10&&y<box[1]+box[3]-10,`${kind}: ${x},${y}`);}
}
assert(variants.size>=8);
for(const level of [1,2,3]){w.switchLevel(level);w.document.getElementById('type-dropdown').value='co_interior';w.typeChanged();assert.equal(w.document.querySelectorAll('.problem-item').length,4);w.showSteps();assert.equal(w.document.querySelectorAll('.steps-section.visible').length,4);}
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');assert(app.includes('slug: "parallel-lines-angles"'));assert(app.includes('"parallel-lines-angles": "Angles and Shape Geometry"'));
console.log('PASS: all five sector relationships, acute/obtuse angles, 2/3 parallel lines, rotations/reflections, label margins, algebra substitution and practice controls.');
