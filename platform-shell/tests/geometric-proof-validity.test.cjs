const fs=require('fs'),path=require('path'),assert=require('assert'),{JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const M=require('../tools/formal-geometric-proof/model.js'),dom=new JSDOM('',{runScripts:'outside-only'}),w=dom.window;w.eval(fs.readFileSync(path.join(__dirname,'../tools/formal-geometric-proof/diagrams.js'),'utf8'));
const types=['reason_parallel','reason_isosceles','reason_cyclic','reason_tangent','parallel_triangle_chain','isosceles_chain','circle_chain','congruence_sas','congruence_asa','similarity_aa','cpctc_conclusion','two_column_parallel','two_column_circle','paragraph_congruence'];
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b,c)=>{const u={x:a.x-b.x,y:a.y-b.y},v={x:c.x-b.x,y:c.y-b.y};return Math.acos(Math.max(-1,Math.min(1,(u.x*v.x+u.y*v.y)/(Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y)))))*180/Math.PI;},close=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
let checked=0;const variants={};
for(let run=0;run<80;run++)for(const type of types){
 const q=M.create(type),markup=w.KaizenProofDiagrams.render(q),d=new JSDOM(markup).window.document,m=q.model,pts=Object.fromEntries([...d.querySelectorAll('[data-proof-point]')].map(n=>[n.dataset.proofPoint,{x:+n.getAttribute('cx'),y:+n.getAttribute('cy')} ]));
 assert(q.givens.length&&q.prove&&q.answer&&q.rows.length);assert(!/undefined|NaN/.test(markup+q.answer));(variants[type]??=new Set()).add(markup);
 if(m.kind==='paired-triangles'){
  const L=m.left.map(n=>pts[n]),R=m.right.map(n=>pts[n]);
  for(let i=0;i<3;i++)close(angle(L[(i+1)%3],L[i],L[(i+2)%3]),angle(R[(i+1)%3],R[i],R[(i+2)%3]));
  for(const [i,j] of [[0,1],[1,2],[0,2]])close(length(R[i],R[j])/length(L[i],L[j]),m.scale);
  for(const [i,j] of m.edgePairs){assert(d.querySelector(`[data-proof-side="${m.left[i]+m.left[j]}"]`));assert(d.querySelector(`[data-proof-side="${m.right[i]+m.right[j]}"]`));}
  for(const i of m.anglePairs){const j=(i+1)%3,k=(i+2)%3;assert(d.querySelector(`[data-proof-angle="${m.left[j]+m.left[i]+m.left[k]}"]`));assert(d.querySelector(`[data-proof-angle="${m.right[j]+m.right[i]+m.right[k]}"]`));}
  const relation=`△${m.left.join('')} ${q.criterion==='AA'?'∼':'≅'} △${m.right.join('')}`;assert(q.rows.some(r=>r.statement===relation));
  if(q.criterion==='SAS')assert.deepEqual(m.anglePairs,[1]);if(q.criterion==='ASA'){assert.deepEqual(m.edgePairs,[[0,2]]);assert.deepEqual(m.anglePairs,[0,2]);}
  if(type==='cpctc_conclusion'){assert.equal(q.prove,m.left[0]+m.left[2]+' = '+m.right[0]+m.right[2]);assert.equal(q.rows.at(-1).rule,'CPCTC');}
 }
 if(m.kind==='parallel-triangle'){
  const {A,B,C,D,E}=m.labels;close(angle(pts[B],pts[A],pts[C]),m.angles[0]);close(angle(pts[A],pts[B],pts[C]),m.angles[1]);close(angle(pts[A],pts[C],pts[B]),m.angles[2]);close(angle(pts[D],pts[A],pts[B]),m.angles[1]);close(pts[D].y,pts[E].y);close(pts[B].y,pts[C].y);assert(q.prove.includes('∠'+B+A+C));
 }
 if(m.kind==='isosceles'){const [A,B,C]=m.names.map(n=>pts[n]);close(length(A,B),length(A,C));close(angle(B,A,C),m.vertex);close(angle(A,B,C),m.base);}
 if(m.kind==='cyclic'){const [A,B,C,D]=m.names.map(n=>pts[n]);close(angle(A,B,C),m.known);close(angle(A,D,C),m.unknown);close(m.known+m.unknown,180);}
 if(m.kind==='tangent'){const lines=[...d.querySelectorAll('line')],v=el=>({x:+el.getAttribute('x2')-el.getAttribute('x1'),y:+el.getAttribute('y2')-el.getAttribute('y1')}),a=v(lines[0]),b=v(lines[1]);close(a.x*b.x+a.y*b.y,0);}
 if(m.kind==='central-circle'){close(angle(pts[m.A],pts[m.O],pts[m.B]),m.center);close(angle(pts[m.A],pts[m.C],pts[m.B]),m.circ);assert(q.givens[0].includes('center'));assert(q.givens[1].includes('major arc'));}
 if(type==='two_column_parallel'||type==='two_column_circle'){assert(q.studentRows.some(r=>r.statement.includes('____')));assert(q.studentRows.some(r=>r.reason.includes('____')));assert(q.rows.every(r=>!r.statement.includes('____')&&!r.reason.includes('____')));}
 checked++;
}
for(const type of types)assert(variants[type].size>=4,type+' lacks variation');
// Real worksheet adapter and UI retain every question family and explicit premises.
const {inventory,openGenerator}=require('../scripts/pack-library/runtime.cjs'),root=path.resolve(__dirname,'..'),r=openGenerator(root,inventory(root).find(t=>t.slug==='formal-geometric-proof'));
for(const level of r.api.getState().levels)for(const type of level.types.filter(t=>types.includes(t.id))){const p=r.api.generate({level:level.id,type:type.id,count:1}).problems[0];assert(p.question.includes('Given'));assert(p.question.includes('Prove:'));assert(p.steps.length);assert(p.question.includes('data-diagram-kind="proof"'));}
r.window.switchLevel(3);r.window.document.getElementById('type-dropdown').value='congruence_sas';r.window.typeChanged();const cards=[...r.window.document.querySelectorAll('.problem-item')];assert.equal(cards.length,4);assert.equal(new Set(cards.map(c=>c.querySelector('svg').outerHTML)).size,4);r.dom.window.close();
console.log(`PASS: ${checked} independently measured proof diagrams; SAS/ASA/AA mapping and marks, CPCTC, true parallel-triangle angles, cyclic/central/isosceles facts, scaffolds, variation and worksheet export.`);
