const M=require(require('node:path').resolve(__dirname,'..')+'/tools/advanced-angle-challenges/model'),D=require(require('node:path').resolve(__dirname,'..')+'/tools/advanced-angle-challenges/diagrams'),assert=require('node:assert/strict');let seed=8;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);let total=0,maxDistance=0;
for(const kind of Object.keys(M.names))for(let j=0;j<100;j++){
 const q=M.generate(kind,rng);for(const a of q.angles){const actual=M.angle(q.points[a.a],q.points[a.o],q.points[a.b]);assert(Math.abs(actual-a.value)<1e-7,JSON.stringify({kind,a,actual}));}
 for(const set of q.equal){let lengths=set.map(e=>M.len(M.sub(q.points[e[0]],q.points[e[1]])));assert(Math.max(...lengths)-Math.min(...lengths)<1e-7,kind);}
 for(const c of q.checks){if(c.kind==='bisect')assert(Math.abs(M.angle(q.points[c.a],q.points[c.o],q.points[c.p])-M.angle(q.points[c.p],q.points[c.o],q.points[c.b]))<1e-7);if(c.kind==='tangent')assert(Math.abs(M.angle(q.points[c.o],q.points[c.a],q.points[c.t])-90)<1e-7);}
 if(q.algebra){const {x,a,b,k,h}=q.algebra;assert.equal(2*x+k,a);assert.equal(3*x+h,b);assert.equal(a+b,180);}
 if(q.circle)for(const name of ['A','B','C','D'].filter(n=>q.points[n]))assert(Math.abs(M.len(M.sub(q.points[name],q.circle.o))-q.circle.r)<1e-7);
 for(const [first,second] of q.parallel){const a=M.sub(q.points[first[0]],q.points[first[1]]),b=M.sub(q.points[second[0]],q.points[second[1]]);assert(Math.abs(a[0]*b[1]-a[1]*b[0])<1e-7);}
 const result=D.render(q);
 for(const label of result.annotations)for(const edge of q.edges)assert(!D.hitsBox(result.points[edge[0]],result.points[edge[1]],label.box),'label must not cross an edge: '+kind);
 assert(!/NaN|Infinity|undefined/.test(result.svg));maxDistance=Math.max(maxDistance,...result.annotations.map(a=>a.distance));total++;
}

const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require(path.join(process.env.KAIZEN_MARKETING_NODE_MODULES||'/private/tmp/kaizen-resource-check/node_modules','jsdom'));
const folder=path.resolve(__dirname,'../tools/advanced-angle-challenges'),dom=new JSDOM(fs.readFileSync(folder+'/index.html','utf8'),{url:'http://localhost/tools/advanced-angle-challenges/',runScripts:'outside-only'}),w=dom.window;
w.requestAnimationFrame=()=>0;w.MutationObserver=class{observe(){}disconnect(){}};const vm=require('node:vm'),run=s=>vm.runInContext(s,dom.getInternalVMContext());w.print=()=>{};run(fs.readFileSync(folder+'/model.js','utf8'));run(fs.readFileSync(folder+'/diagrams.js','utf8'));run(fs.readFileSync(folder+'/tool.js','utf8'));run(fs.readFileSync(path.resolve(folder,'../_shared/worksheet-standard.js'),'utf8'));
const doc=w.document;w.generateNewSet();assert.equal(doc.querySelectorAll('.problem-item').length,2);assert.notEqual(w.eval('problems[0].model.kind'),w.eval('problems[1].model.kind'));
const initial=doc.querySelectorAll('svg')[0].outerHTML;doc.querySelector('[data-next="0"]').click();assert.equal(doc.querySelectorAll('#solution-0 .calculation').length,1);assert.equal(doc.querySelectorAll('#solution-1 .calculation').length,0);assert.equal(doc.querySelectorAll('svg')[0].outerHTML,initial);
doc.querySelector('[data-answer="1"]').click();assert(doc.querySelector('#solution-1 .answer'));assert(!doc.querySelector('#solution-0 .answer'));
doc.querySelector('[data-solution="0"]').click();assert.equal(doc.querySelectorAll('#solution-0 .calculation').length,w.eval('problems[0].model.steps.length'));
doc.querySelector('#print-solutions').click();assert.equal(doc.body.dataset.print,'solutions');assert.equal(doc.querySelectorAll('#solution-1 .calculation').length,w.eval('problems[1].model.steps.length'));w.dispatchEvent(new w.Event('afterprint'));assert(!doc.body.dataset.print);assert.equal(doc.querySelectorAll('#solution-1 .calculation').length,0);
for(const level of [1,2,3,4]){doc.querySelector('#level').value=level;doc.querySelector('#level').dispatchEvent(new w.Event('change'));assert.equal(doc.querySelectorAll('.problem-item').length,2);for(const type of M.groups[level]){doc.querySelector('#type-dropdown').value=type;doc.querySelector('#type-dropdown').dispatchEvent(new w.Event('change'));assert.equal(w.eval('problems[0].model.kind'),type);assert.equal(doc.querySelectorAll('.shape-diagram svg').length,2);}}
const exported=w.KaizenWorksheet.generate({count:4,level:2,type:'cyclic'});assert.equal(exported.problems.length,4);for(const q of exported.problems){assert(q.question.includes('<svg'));assert(q.question.includes('ABCD is cyclic'));assert(q.steps.length>=3);assert(!/NaN|undefined/.test(q.question));}
console.log(`PASS: ${total} varied diagrams match their actual angles, lengths, bisectors and tangents; independent answer/step controls; print-state restore; all family selections; SVG Worksheet Builder export. Max label distance ${maxDistance.toFixed(1)}.`);dom.window.close();

