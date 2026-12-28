const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);for(const file of ['fraction-whole-lesson/model.js','fraction-building-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const m=w.KaizenFractionBuilding;
test('naming, construction, missing-part and misconception sets use valid equal units',()=>{
 for(const kind of ['starter','name','build','missing','error','mixed'])for(let seed=0;seed<150;seed++){
  const set=m.practice(kind,seed);assert.equal(set.length,3);assert.equal(JSON.stringify(set),JSON.stringify(m.practice(kind,seed)));
  for(const p of set){assert.ok(p.n>=2&&p.n<=8);assert.ok(p.count>0&&p.count<p.n);assert.equal(p.widths.length,p.n);assert.ok(Math.abs(p.widths.reduce((a,b)=>a+b,0)-1)<1e-10);assert.ok(m.equal(p.widths));assert.equal(p.tex,'\\frac{'+p.count+'}{'+p.n+'}');
   if(p.kind==='build'){assert.equal(p.shaded.length,0);assert.equal(p.questionTex,p.tex);}else{assert.equal(p.shaded.length,p.count);assert.equal(new Set(p.shaded).size,p.count);}
   if(p.kind==='error')assert.equal(p.questionTex,'\\frac{'+p.count+'}{'+(p.n-p.count)+'}');
   const katex=require('../assets/vendor/katex/katex.min.js');for(const tex of [p.tex,p.questionTex].filter(Boolean))assert.doesNotThrow(()=>katex.renderToString(tex,{throwOnError:true}));
  }
 }
});
test('lesson content keeps counting equal units connected to the whole',()=>{
 vm.runInContext(fs.readFileSync('tools/fraction-building-lesson/lesson.js','utf8'),w);let reveal=0;const katex=require('../assets/vendor/katex/katex.min.js');
 const slides=w.KaizenFractionLesson.build({m,math:t=>{assert.equal(typeof t,'string');return katex.renderToString(t,{throwOnError:true});},P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>s,equalBar:(n,shaded)=>m.bar({widths:Array(n).fill(1/n),shaded}),S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),activity:(name,kind)=>({name,kind,steps:0,content:()=>''}),revealCount:()=>reveal});
 assert.equal(slides[0].kind,'starter');assert.equal(slides[1].name,'Opening problem');assert.ok(slides.findIndex(s=>s.name==='Read both numbers')<slides.findIndex(s=>s.name==='Your turn: name the amount'));
 for(const s of slides){assert.ok(s.note||s.kind);for(reveal=0;reveal<=s.steps;reveal++)assert.doesNotThrow(()=>s.content());}
 assert.ok(slides.some(s=>s.name==='Spot the mistake'));assert.equal(slides.at(-1).name,'Reflect on your learning');
});
