const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);for(const file of ['fraction-whole-lesson/model.js','fraction-snap/model.js','fraction-operations-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const m=w.KaizenFractionOperations,katex=require('../assets/vendor/katex/katex.min.js');
test('operations retain exact values and use the actual Fraction Snap common units',()=>{
 for(const kind of ['starter','same-add','same-sub','unlike-add','unlike-sub','beyond','mixed'])for(let seed=0;seed<150;seed++){
  const set=m.practice(kind,seed);assert.equal(JSON.stringify(set),JSON.stringify(m.practice(kind,seed)));assert.equal(set.length,3);
  for(const p of set){const q=p.q,snap=m.snap.question(q.a,q.b,q.c,q.d);assert.equal(q.unit,snap.unit);assert.equal(q.na,snap.na);assert.equal(q.nb,snap.nb);assert.equal(q.total,q.op==='+'?q.na+q.nb:q.na-q.nb);assert.ok(q.total>=0);assert.equal(q.reduced[0]*q.unit,q.total*q.reduced[1]);
   if(kind==='same-add'||kind==='same-sub')assert.equal(q.b,q.d);if(kind==='unlike-add'||kind==='unlike-sub')assert.notEqual(q.b,q.d);if(kind==='unlike-add')assert.ok(q.total<=q.unit);if(kind==='beyond')assert.ok(q.total>q.unit);
   for(const tex of [q.sourceTex,q.commonTex,q.resultTex,q.simplestTex,p.tex,p.questionTex])assert.doesNotThrow(()=>katex.renderToString(tex,{throwOnError:true}));
  }
 }
 assert.equal(m.question('-',1,2,1,2).simplestTex,'0');assert.throws(()=>m.question('-',1,4,3,4));
});
test('finite addition inventory and subtraction removal conserve pieces through undo',()=>{
 for(const p of m.presets){const q=m.question(p.op,p.a,p.b,p.c,p.d),s=m.create(q);let changes=0;while(m.next(s)){changes++;assert.ok(changes<50);}assert.ok(m.complete(s));assert.equal(changes,q.op==='+'?q.total:q.nb);assert.equal(m.next(s),false);
  if(q.op==='+'){assert.equal(s.addition.placed.length,q.total);assert.equal(new Set(s.addition.placed).size,q.total);assert.equal(m.place(s,s.addition.placed[0]),false);}
  else{assert.equal(q.na-s.removed.length,q.total);assert.equal(m.remove(s,s.removed[0]),false);}
  assert.ok(m.undo(s));assert.equal(m.complete(s),false);assert.ok(m.next(s));assert.ok(m.complete(s));
 }
});
test('selected lesson formulae render and unlike-unit work follows same-unit practice',()=>{
 w.KaizenFractionOperationsBoard={bind:()=>{}};vm.runInContext(fs.readFileSync('tools/fraction-operations-lesson/lesson.js','utf8'),w);let reveal=0;const slides=w.KaizenFractionLesson.build({m,math:t=>katex.renderToString(t,{throwOnError:true}),P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>s,S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),activity:(name,kind)=>({name,kind,steps:0,content:()=>''}),revealCount:()=>reveal});
 assert.equal(slides[0].kind,'starter');assert.ok(slides.findIndex(s=>s.name==='Unlike pieces')>slides.findIndex(s=>s.name==='Your turn: subtract matching pieces'));
 for(const s of slides){assert.ok(s.note||s.kind);for(reveal=0;reveal<=s.steps;reveal++)assert.doesNotThrow(()=>s.content());}assert.equal(slides.at(-1).name,'Reflect on your learning');
});
