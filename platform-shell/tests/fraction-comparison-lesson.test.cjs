const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);for(const file of ['fraction-whole-lesson/model.js','fraction-comparison-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const m=w.KaizenFractionComparison,katex=require('../assets/vendor/katex/katex.min.js');
test('comparison strategies and ordered sets are exact and reproducible',()=>{
 for(const kind of ['starter','same','unit','benchmark','compare','order','mixed'])for(let seed=0;seed<150;seed++){
  const set=m.practice(kind,seed);assert.equal(JSON.stringify(set),JSON.stringify(m.practice(kind,seed)));assert.equal(set.length,3);
  for(const p of set){assert.ok(p.rows.every(f=>f.a>0&&f.a<f.n&&f.n<=8));for(let i=1;i<p.order.length;i++)assert.ok(m.cmp(p.order[i-1],p.order[i])<=0);if(p.rows.length===2)assert.equal(p.relation,Math.sign(p.rows[0].a*p.rows[1].n-p.rows[1].a*p.rows[0].n));
   if(p.kind==='same')assert.equal(p.rows[0].n,p.rows[1].n);if(p.kind==='unit')assert.ok(p.rows.every(f=>f.a===1));if(p.kind==='benchmark')assert.ok(m.cmp(p.rows[0],{a:1,n:2})*m.cmp(p.rows[1],{a:1,n:2})<0);
   assert.doesNotThrow(()=>katex.renderToString(p.tex,{throwOnError:true}));
  }
 }
 assert.equal(m.cmp({a:1,n:2},{a:2,n:4}),0);assert.equal(m.make('order',[{a:3,n:4},{a:2,n:4},{a:1,n:2}]).tex,'\\frac{2}{4}=\\frac{1}{2}<\\frac{3}{4}');
});
test('alignment and common subdivisions preserve all whole and shaded widths',()=>{
 for(const rows of m.pairs){let previous;for(const options of [{aligned:false},{aligned:true},{common:true},{half:true,common:true}]){const svg=m.bars(rows,options),widths=[...svg.matchAll(/data-shade="\d+" x="60" y="\d+" width="([\d.]+)"/g)].map(t=>Number(t[1]));assert.equal(widths.length,rows.length);widths.forEach((v,i)=>assert.ok(Math.abs(v-480*rows[i].a/rows[i].n)<1e-8));if(previous)assert.deepEqual(widths,previous);previous=widths;assert.ok(!svg.includes('rx='));}
  const d=m.lcm(rows[0].n,rows[1].n);assert.ok(d<=24);assert.equal((m.bars(rows,{common:true}).match(/class="partition/g)||[]).length,2*(d-1));
 }
 assert.throws(()=>m.bars([{a:1,n:2}]));
});
test('selected lesson builds progressively and renders all questions and reveals',()=>{
 vm.runInContext(fs.readFileSync('tools/fraction-comparison-lesson/lesson.js','utf8'),w);let reveal=0;const slides=w.KaizenFractionLesson.build({m,math:t=>katex.renderToString(t,{throwOnError:true}),P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>s,equalBar:(n,shaded,options={})=>m.bar({widths:Array(n).fill(1/n),shaded,...options}),S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),activity:(name,kind)=>({name,kind,steps:0,content:()=>''}),revealCount:()=>reveal});
 assert.equal(slides[0].kind,'starter');assert.equal(slides[1].name,'Opening problem');assert.ok(slides.findIndex(s=>s.name==='Compare unlike parts')>slides.findIndex(s=>s.name==='Use one half'));
 for(const s of slides){assert.ok(s.note||s.kind);for(reveal=0;reveal<=s.steps;reveal++)assert.doesNotThrow(()=>s.content());}assert.equal(slides.at(-1).name,'Reflect on your learning');
});
