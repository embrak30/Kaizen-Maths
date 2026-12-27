const test=require('node:test');
const assert=require('node:assert/strict');
require('../tools/simultaneous-equations-lesson/practice-model.js');
const model=globalThis.KaizenSimultaneousLessonPractice;
const value=f=>f.n/f.d;
test('fresh matching and scaling sets have unique valid solutions and valid elimination',()=>{
 for(const kind of ['matching','scaling'])for(let seed=0;seed<150;seed++){
  const set=model.generate(kind,seed);
  assert.equal(set.length,3);assert.equal(new Set(set.map(p=>p.original.join('|'))).size,3);
  for(const p of set){
   const {x,y}=p.solution;
   p.coefficients.forEach(([a,b,c])=>assert.equal(a*value(x)+b*value(y),c));
   const [[a,b,c],[d,e,f]]=p.coefficients,[s,t]=p.scales;
   const sign=p.operation==='add'?1:-1;
   assert.equal(s*b+sign*t*e,0);
   assert.equal((s*a+sign*t*d)*value(x),s*c+sign*t*f);
   assert.equal(p.steps.filter(s=>s.checked).length,2);
   assert.ok(p.steps.some(s=>s.text.includes('Substitute')));
  }
 }
 assert.notDeepEqual(model.generate('matching',1),model.generate('matching',2));
 assert.equal(model.generate('matching',4,2).length,2);
});
test('fractional solutions remain exact and singular systems are rejected',()=>{
 const p=model.fromRows(['x + y = 5','x − y = 2']);
 assert.deepEqual(p.solution,{x:{n:7,d:2},y:{n:3,d:2}});
 assert.deepEqual(p.answer,['x = 7/2','y = 3/2']);
 assert.throws(()=>model.fromRows(['x + y = 2','2x + 2y = 4']));
});
test('starter preserves four prerequisite skills in reproducible fresh sets',()=>{
 assert.deepEqual(model.starter(5),model.starter(5));
 assert.notDeepEqual(model.starter(5),model.starter(6));
 for(let seed=0;seed<100;seed++){
  const set=model.starter(seed);assert.equal(set.length,4);
  const [a,b]=set[0].math.match(/\d+/g).map(Number);
  assert.equal(Number(set[0].answer[0].split('=').pop()),a+b);
  const [m,c]=set[2].math.match(/\d+/g).map(Number);
  assert.equal(Number(set[2].answer[0].split('=').pop()),c/m);
 }
});
