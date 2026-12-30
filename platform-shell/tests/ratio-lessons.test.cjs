const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={katex:require('../assets/vendor/katex/katex.min.js')};w.window=w;vm.createContext(w);for(const file of ['_shared/lesson-practice.js','fraction-whole-lesson/model.js','fraction-snap/model.js','fraction-quantity-lesson/model.js','ratio-lesson/model.js','ratio-lesson/bars.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const M=w.KaizenRatioModel,B=w.KaizenRatioBars,near=(v,n,d=1)=>assert.equal(v.n*d,n*v.d);
test('selected ratio and proportion answers use the correct reference span',()=>{
 let q=M.make('share',{weights:[2,3],given:M.R(40)});near(q.amounts[0],16);near(q.amounts[1],24);
 q=M.make('known',{weights:[2,3],given:M.R(18)});near(q.amounts[1],27);near(q.whole,45);
 q=M.make('difference',{weights:[3,5],given:M.R(5),unit:'m'});near(q.unitValue,5,2);near(q.amounts[0],15,2);near(q.amounts[1],25,2);
 q=M.make('change',{weights:[2,3],given:M.R(40),added:M.R(16)});assert.deepEqual(Array.from(q.newRatio),[4,3]);
 q=M.make('direct',{oldCount:4,newCount:6,given:M.R(10)});near(q.answer,15);
 q=M.make('inverse',{oldCount:3,newCount:6,given:M.R(8)});near(q.answer,4);near(q.work,24);
});
test('generated sets are reproducible and preserve ratio and proportion invariants',()=>{
 const types=new Set();for(const level of [1,2,3])for(let seed=0;seed<100;seed++){
 const set=M.practice('mixed',seed,level);assert.equal(JSON.stringify(set),JSON.stringify(M.practice('mixed',seed,level)));for(const p of set){const q=p.q;types.add(q.type);assert.ok(!/undefined|NaN/.test(p.prompt));assert.doesNotThrow(()=>w.katex.renderToString(q.answerTex,{throwOnError:true}));
 if(q.amounts)q.amounts.forEach((v,i)=>{const expected=M.mul(q.unitValue,M.R(q.weights[i]));near(v,expected.n,expected.d);});
 if(q.type==='difference'){const diff=M.sub(q.amounts[1],q.amounts[0]);near(diff,q.given.n,q.given.d);}
 if(q.type==='direct')near(M.div(q.answer,M.R(q.newCount)),q.unitValue.n,q.unitValue.d);
 if(q.type==='inverse')near(M.mul(q.answer,M.R(q.newCount)),q.work.n,q.work.d);
 if(q.type==='change')near(M.div(q.newAmounts[0],q.newAmounts[1]),q.newRatio[0],q.newRatio[1]);
 assert.equal(q.steps[0].phase,'whole');assert.equal(q.steps[1].phase,'divide');assert.equal(q.steps[4].phase,'questions');
 assert.ok(!B.draw(q,3).includes('>?</text>'));assert.ok(B.draw(q,5).includes('>?</text>'));
 for(let i=0;i<q.steps.length;i++){if(q.steps[i].tex)assert.doesNotThrow(()=>w.katex.renderToString(q.steps[i].tex,{throwOnError:true}));assert.ok(!/NaN|undefined/.test(B.draw(q,i+1)));}
 }}assert.equal(types.size,8);
});
test('lesson sequences begin with a question and retain separate teacher guidance',()=>{
 for(const level of [1,2,3]){const v={...w,document:{body:{dataset:{unit:String(level)}}}};v.window=v;vm.createContext(v);vm.runInContext(fs.readFileSync('tools/ratio-lesson/lesson.js','utf8'),v);let reveal=0;const slides=v.KaizenFractionLesson.build({S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>reveal>=n?s:'',math:t=>w.katex.renderToString(t,{throwOnError:true}),activity:(name,mode)=>({name,mode}),revealCount:()=>reveal});assert.equal(slides.length,8);assert.ok(slides.filter(s=>s.mode).length>=2);for(const s of slides.filter(s=>s.content)){reveal=0;assert.ok(!s.content().includes('<svg'));assert.ok(s.note);for(reveal=1;reveal<=s.steps;reveal++)assert.ok(!/NaN|undefined/.test(s.content()));}}
});
