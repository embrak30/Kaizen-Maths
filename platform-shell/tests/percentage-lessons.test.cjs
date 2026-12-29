const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={katex:require('../assets/vendor/katex/katex.min.js')};w.window=w;vm.createContext(w);for(const file of ['fraction-whole-lesson/model.js','fraction-snap/model.js','fraction-quantity-lesson/model.js','fraction-quantity-lesson/bars.js','percentage-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const M=w.KaizenPercentageLessonModel,B=w.KaizenQuantityBars,near=(v,n)=>assert.equal(v.n,n*v.d);
test('percentage answers and changed bases are exact',()=>{
 near(M.make('of',{whole:M.R(80),a:1,n:4}).answer,20);
 near(M.make('reverse',{given:M.R(36),a:3,n:5}).answer,60);
 near(M.make('reverse-increase',{given:M.R(60),a:1,n:4}).answer,48);
 near(M.make('reverse-decrease',{given:M.R(64),a:1,n:5}).answer,80);
 near(M.make('remainder',{whole:M.R(120),a:1,n:4,b:1,d:5}).answer,72);
 near(M.make('reverse-remainder',{given:M.R(48),a:1,n:4,b:1,d:5}).answer,80);
 near(M.make('of-share',{whole:M.R(80),a:3,n:4,d:3}).answer,20);
});
test('fresh percentage problems are reproducible, varied and render at every reveal',()=>{
 const types=new Set();for(const level of [1,2,3])for(let seed=0;seed<70;seed++){
 const set=M.practice('mixed',seed,level);assert.equal(JSON.stringify(set),JSON.stringify(M.practice('mixed',seed,level)));for(const p of set){const q=p.q;types.add(q.type);assert.ok(p.prompt.includes('%'));assert.ok(!p.prompt.includes('undefined'));assert.ok(Number.isInteger(q.percent));assert.ok(q.answer.n>0);
 for(let i=0;i<q.steps.length;i++){const s=q.steps[i];if(s.tex)assert.doesNotThrow(()=>w.katex.renderToString(s.tex,{throwOnError:true}));assert.ok(!/NaN|undefined/.test(B.draw(q,i+1)));}
 assert.equal(q.frames[0].frame,1);assert.equal(q.frames[1].frame,2);assert.equal(q.frames[4].phase,'questions');
 }}assert.equal(types.size,9);
});
test('each percentage lesson includes selected teaching, fresh activities and separate guidance',()=>{
 for(const level of [1,2,3]){const v={...w,document:{body:{dataset:{lesson:String(level)}}},KaizenQuantityView:{view:(q,step)=>step?w.KaizenQuantityBars.draw(q,step):M.promptHtml(q)}};v.window=v;vm.createContext(v);vm.runInContext(fs.readFileSync('tools/percentage-lesson/lesson.js','utf8'),v);let reveal=0;const slides=v.KaizenFractionLesson.build({S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>reveal>=n?s:'',math:t=>w.katex.renderToString(t,{throwOnError:true}),activity:(name,mode)=>({name,mode}),revealCount:()=>reveal});assert.equal(slides.length,8);assert.ok(slides.filter(s=>s.mode).length>=3);for(const s of slides.filter(s=>s.content)){reveal=0;assert.ok(!s.content().includes('<svg'));for(reveal=1;reveal<=s.steps;reveal++)assert.ok(!/NaN|undefined/.test(s.content()));assert.ok(s.note);}}
});
test('product pictures show only known prices and remain locally bundled',()=>{
 vm.runInContext(fs.readFileSync('tools/percentage-lesson/pictures.js','utf8'),w);const P=w.KaizenPercentagePictures;
 for(const name of Object.keys(P.products)){assert.ok(fs.statSync('tools/percentage-lesson/assets/'+name+'.jpg').size<100000);}
 const reverse=M.make('reverse-decrease',{given:M.R(64),a:1,n:5,unit:'$',product:'backpack'}),rh=P.markup(reverse,'Question');assert.ok(rh.includes('Sale price:'));assert.ok(rh.includes('64'));assert.ok(!rh.includes('>80<'));assert.equal(P.knownPrice(reverse).value.n,64);assert.ok(rh.includes('20% off'));
 const successive=M.make('remainder',{whole:M.R(120),a:1,n:4,b:1,d:5,unit:'$',product:'coat'}),sh=P.markup(successive,'Question');assert.ok(sh.includes('Original price:'));assert.ok(sh.includes('25% off'));assert.ok(sh.includes('then 20% off'));assert.ok(!sh.includes('>72<'));
 const products=new Set();for(let seed=0;seed<60;seed++)for(const p of M.practice('mixed',seed,2)){if(!p.q.product)continue;products.add(p.q.product);assert.ok(p.prompt.includes('percentage-product'));assert.ok(p.prompt.includes(p.q.product));assert.ok(!p.prompt.includes('<div'));}
 assert.equal(products.size,3);
});
