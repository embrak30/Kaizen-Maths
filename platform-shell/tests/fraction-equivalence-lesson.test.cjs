const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);for(const file of ['fraction-whole-lesson/model.js','fraction-equivalence-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const m=w.KaizenFractionEquivalence,katex=require('../assets/vendor/katex/katex.min.js');
test('equivalence sets preserve the value and comparison sets contain genuine counterexamples',()=>{
 for(const kind of ['starter','name','missing','group','compare','error','mixed'])for(let seed=0;seed<150;seed++){
  const set=m.practice(kind,seed);assert.equal(JSON.stringify(set),JSON.stringify(m.practice(kind,seed)));assert.equal(set.length,3);
  for(const p of set){assert.ok(p.n>=2&&p.d<=12);assert.ok(p.a>0&&p.a<p.n&&p.b>0&&p.b<p.d);assert.equal(p.shaded.length,p.a);assert.ok(m.equal(p.widths));
   if(p.kind==='compare')assert.equal(p.a*p.d===p.b*p.n,p.equivalent);else assert.equal(p.a*p.d,p.b*p.n);
   if(p.kind==='error')assert.notEqual(p.a*(p.n+1),(p.a+1)*p.n);
   if(p.kind==='missing')assert.ok(p.questionTex.includes('?'));for(const t of [p.tex,p.questionTex].filter(Boolean))assert.doesNotThrow(()=>katex.renderToString(t,{throwOnError:true}));
  }if(kind==='compare'){assert.ok(set.some(p=>p.equivalent));assert.ok(set.some(p=>!p.equivalent));}
 }
});
test('subdividing and regrouping never change the geometric shaded amount',()=>{
 for(const [a,n]of[[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,5]])for(let k=1;n*k<=12;k++){
  const svg=m.pair(a,n,k),widths=[...svg.matchAll(/data-shade="[^"]+" x="60" y="\d+" width="([\d.]+)"/g)].map(t=>Number(t[1]));assert.equal(widths.length,2);assert.ok(Math.abs(widths[0]-widths[1])<1e-8);assert.ok(Math.abs(widths[0]-480*a/n)<1e-8);assert.equal((svg.match(/class="partition/g)||[]).length,(n-1)+(n*k-1));assert.ok(!svg.includes('rx='));
 }
 assert.throws(()=>m.pair(3,2));
});
test('selected lesson questions and reveals render and start from visual meaning',()=>{
 vm.runInContext(fs.readFileSync('tools/fraction-equivalence-lesson/lesson.js','utf8'),w);let reveal=0;const slides=w.KaizenFractionLesson.build({m,math:t=>{assert.equal(typeof t,'string');return katex.renderToString(t,{throwOnError:true});},P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>s,equalBar:(n,shaded,options={})=>m.bar({widths:Array(n).fill(1/n),shaded,...options}),S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),activity:(name,kind)=>({name,kind,steps:0,content:()=>''}),revealCount:()=>reveal});
 assert.equal(slides[0].kind,'starter');assert.equal(slides[1].name,'Opening problem');assert.ok(slides.findIndex(s=>s.name==='Complete the explanation')>slides.findIndex(s=>s.name==='More than one selected part'));
 for(const s of slides){assert.ok(s.note||s.kind);for(reveal=0;reveal<=s.steps;reveal++)assert.doesNotThrow(()=>s.content());}
 assert.ok(slides.some(s=>s.name==='The whole matters'));assert.equal(slides.at(-1).name,'Reflect on your learning');
});
