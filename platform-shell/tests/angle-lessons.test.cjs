const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(){const context={};context.window=context;vm.createContext(context);for(const file of ['advanced-angle-challenges/model.js','advanced-angle-challenges/diagrams.js','circle-theorems/variations.js','missing-angles/diagrams.js','parallel-lines-angles/model.js','parallel-lines-angles/diagrams.js','angle-facts-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),context);return context;}
const w=load(),m=w.KaizenAngleLessonModel,G=w.AdvancedAngles;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
function geometry(p){assert.ok(p.diagram?.includes('<svg'));assert.ok(!/NaN|undefined|Infinity/.test(p.diagram));const q=p.data.geometry;if(q)for(const a of q.angles)near(G.angle(q.points[a.a],q.points[a.o],q.points[a.b]),a.value);}
test('all core families have correct sums, algebra and reproducible geometry',()=>{
 for(const kind of ['line','point','triangle','quad'])for(let seed=1;seed<80;seed++)for(const algebra of [false,true]){
  const p=m.core(kind,seed,algebra),d=p.data;geometry(p);assert.equal(d.values.reduce((a,b)=>a+b,0),d.total);
  assert.ok(d.values.every(a=>a>0&&a<180));
  if(algebra){d.parts.forEach((part,i)=>assert.equal(part.a*d.x+part.k,d.values[i]));assert.equal(d.coefficient*d.x+d.constant,d.total);}
  else assert.equal(d.values[d.index],d.target);
  assert.equal(JSON.stringify(p),JSON.stringify(m.core(kind,seed,algebra)));
 }
});
test('triangle, opposite and exterior angle labels match their actual geometry',()=>{
 for(let seed=1;seed<100;seed++)for(const fn of ['opposite','isosceles','exterior'])geometry(m[fn](seed));
});
test('parallel relationships and algebra remain valid with two or three lines',()=>{
 for(const kind of Object.keys(w.ParallelAngleModel.names))for(let seed=1;seed<50;seed++)for(const algebra of [false,true])for(const lines of [2,3]){
  const p=m.parallel(kind,seed,algebra,lines),d=p.data;geometry(p);
  assert.ok(d.supplementary?d.given+d.target===180:d.given===d.target);
  if(algebra)assert.equal(d.coefficient*d.x+d.constant,d.target);
  assert.equal(JSON.stringify(p),JSON.stringify(m.parallel(kind,seed,algebra,lines)));
 }
});
test('regular and irregular polygon angles match geometry and algebra',()=>{
 for(let seed=1;seed<100;seed++){
  for(const kind of ['sum','interior','exterior','sides','algebra']){const p=m.polygon(kind,seed),d=p.data;geometry(p);near(d.int+d.ext,180);near(d.ext*d.n,360);near(d.int*d.n,d.sum);if(kind==='algebra')near(d.a*d.x+d.k,d.int);if(kind==='sides'){assert.equal(Object.keys(d.geometry.points).length,4);assert.ok(d.geometry.prompt.includes('one vertex'));}}
  const p=m.irregular(seed),d=p.data;geometry(p);near(d.values.reduce((a,b)=>a+b,0),(d.n-2)*180);
 }
});
test('circle and mixed angle examples use geometrically true marked angles',()=>{
 const types=['centre_circumference','semicircle_angle','same_segment','cyclic_quadrilateral','tangent_radius','alternate_segment','centre_isosceles','algebra_cyclic','tangent_chord_triangle','tangent_radius_triangle'];
 for(let seed=1;seed<40;seed++){
  for(const type of types)geometry(m.circle(type,seed));
  geometry(m.reflex(seed));
  for(const type of Object.keys(G.names))geometry(m.advanced(type,seed));
 }
});
test('all lesson practice modes have worked solutions, stable seeds and consistent mark totals',()=>{
 for(let level=1;level<=5;level++)for(const mode of ['practice','challenge','algebra','exam-a','exam-b'])for(let seed=1;seed<18;seed++){
  const set=m.practice(level,seed,mode);assert.equal(set.length,2);assert.equal(JSON.stringify(set),JSON.stringify(m.practice(level,seed,mode)));
  for(const p of set){geometry(p);assert.ok(p.answer&&p.steps.length);if(p.marks)assert.equal(p.steps.reduce((n,s)=>n+Number(s.mark.slice(1)),0),p.marks);}
 }
 for(let level=1;level<=5;level++){assert.equal(m.starter(level,1).length,4);assert.notEqual(JSON.stringify(m.practice(level,1)),JSON.stringify(m.practice(level,2)));}
});
test('explicit orientations do not consume the existing standalone diagram sequence',()=>{
 const other=load(),q=w.ParallelAngleModel.question('corresponding',60);
 w.ParallelAngleDiagram.withOrientation(5,()=>w.ParallelAngleDiagram.render(q));
 assert.equal(w.ParallelAngleDiagram.render(q),other.ParallelAngleDiagram.render(q));
 const angles=[50,60,70],labels=['50°','60°','x'];w.MissingAngleDiagrams.withOrientation(7,()=>w.MissingAngleDiagrams.polygon(angles,labels));
 assert.equal(w.MissingAngleDiagrams.polygon(angles,labels),other.MissingAngleDiagrams.polygon(angles,labels));
});
