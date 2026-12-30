const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={katex:require('../assets/vendor/katex/katex.min.js')};w.window=w;vm.createContext(w);for(const file of ['_shared/lesson-practice.js','fraction-whole-lesson/model.js','fraction-snap/model.js','fraction-quantity-lesson/model.js','fraction-quantity-lesson/bars.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const M=w.KaizenFractionQuantity,B=w.KaizenQuantityBars,near=(r,n,d=1)=>assert.equal(r.n*d,r.d*n);
test('selected quantity, reverse, change, group and multi-step answers are exact',()=>{
 near(M.make('of',{whole:M.R(30),a:2,n:5}).answer,12);near(M.make('reverse',{given:M.R(18),a:3,n:5}).answer,30);near(M.make('known',{given:M.R(18),a:1,n:2,b:1,d:4}).answer,9);
 near(M.make('increase',{whole:M.R(24),a:1,n:3}).answer,32);near(M.make('decrease',{whole:M.R(45),a:2,n:5}).answer,27);near(M.make('reverse-increase',{given:M.R(60),a:1,n:4}).answer,48);near(M.make('reverse-decrease',{given:M.R(64),a:1,n:5}).answer,80);
 const q=M.make('groups',{whole:M.R(11,2),piece:M.R(2,5)});assert.equal(q.full,13);near(q.left,3,10);near(q.quotient,55,4);assert.ok(M.sub(q.piece,q.left).n>0);near(M.make('share',{whole:M.R(3,4),n:3}).answer,1,4);
 near(M.make('remainder',{whole:M.R(48),a:1,n:4,b:1,d:3}).answer,24);near(M.make('reverse-remainder',{given:M.R(24),a:1,n:4,b:1,d:3}).answer,48);near(M.make('of-share',{whole:M.R(30),a:2,n:5,d:3}).answer,4);
 const measure=M.make('groups',{whole:M.R(5,2),piece:M.R(1,3),measure:true});near(measure.answer,15,2);assert.ok(measure.answerTex.includes('groups'));assert.ok(!measure.answerTex.includes(' m}'));
});
test('fresh problems conserve known fractions and whole quantities across all four lessons',()=>{
 for(const level of [8,9,10,11])for(let seed=0;seed<100;seed++){const set=M.practice('mixed',seed,level);assert.equal(JSON.stringify(set),JSON.stringify(M.practice('mixed',seed,level)));for(const p of set){const q=p.q;assert.ok(q.answer.n>=0);assert.equal(q.steps.length,q.type==='groups'?6:q.type==='remainder'?16:q.type==='reverse-remainder'?15:q.type==='of-share'?14:8);if(q.type==='groups'){near(M.add(M.mul(q.piece,M.R(q.full)),q.left),q.whole.n,q.whole.d);assert.ok(M.sub(q.piece,q.left).n>0);assert.ok(q.full<=17);}if(q.type.includes('remainder')){near(M.mul(q.whole,M.R(q.n-q.a,q.n)),q.afterFirst.n,q.afterFirst.d);near(M.mul(q.afterFirst,M.R(q.d-q.b,q.d)),q.final.n,q.final.d);}if(q.type==='reverse')near(M.mul(q.whole,M.R(q.a,q.n)),q.given.n,q.given.d);for(const s of q.steps)if(s.tex)assert.doesNotThrow(()=>w.katex.renderToString(s.tex,{throwOnError:true}));assert.doesNotThrow(()=>M.promptHtml(q));assert.doesNotThrow(()=>w.katex.renderToString(q.answerTex,{throwOnError:true}));for(let step=1;step<=q.steps.length;step++){const svg=B.draw(q,step);assert.ok(!/NaN|undefined/.test(svg));assert.ok(svg.includes('fraction-bar'));}}}
});
test('selected lesson sequences remain question first and use bars for all worked problems',()=>{
 for(const level of [8,9,10,11]){const v={...w,document:{body:{dataset:{lesson:String(level)}}}};v.window=v;vm.createContext(v);vm.runInContext(fs.readFileSync('tools/fraction-quantity-lesson/lesson.js','utf8'),v);let reveal=0;const slides=v.KaizenFractionLesson.build({S:(name,title,lead,steps,content,note)=>({name,title,lead,steps,content,note}),P:(t,b)=>t+b,G:(a,b)=>a+b,Q:s=>s,R:(n,s)=>s,math:t=>w.katex.renderToString(t,{throwOnError:true}),activity:(name,mode)=>({name,mode,steps:0,content:()=>''}),revealCount:()=>reveal});assert.ok(slides.length>=8);for(const s of slides){if(!s.q)continue;reveal=0;assert.ok(s.content().includes('The problem'));assert.ok(!s.content().includes('<svg'));for(reveal=1;reveal<=s.steps;reveal++){const html=s.content();assert.ok(html.includes('fraction-bar'));assert.ok(!/NaN|undefined/.test(html));}}}
});
test('multi-step problems draw a separate proportional bar before partitioning and calculating',()=>{
 for(const [type,transition,divide,options] of [
  ['remainder',8,9,{whole:M.R(48),a:1,n:4,b:1,d:3}],
  ['reverse-remainder',8,9,{given:M.R(24),a:1,n:4,b:1,d:3}],
  ['of-share',8,9,{whole:M.R(30),a:2,n:5,d:3}]
 ]){
  const q=M.make(type,options),before=B.draw(q,transition-1),drawn=B.draw(q,transition),partitioned=B.draw(q,divide);
  assert.ok(!before.includes('data-stage-bar="second"'));
  assert.ok(drawn.includes('data-stage-bar="first"')&&drawn.includes('data-stage-bar="second"'));
  assert.ok(drawn.includes('data-copied-quantity="true"'));
  assert.ok(!/<line[^>]*y1="308"/.test(drawn),'new bar must start undivided');
  assert.ok(/<line[^>]*y1="308"/.test(partitioned),'next reveal partitions the new bar');
  const copy=drawn.match(/<rect[^>]*width="([^"]+)"[^>]*data-copied-quantity/);
  assert.ok(copy);assert.equal(Number(copy[1]),560*(type==='of-share'?q.a:q.n-q.a)/q.n);
  assert.ok(q.steps.length>=14);assert.ok(q.stageTitles[transition]);
 }
});

test('reference, fitting, unknowns and unit calculation each have their own reveal',()=>{
 for(const type of ['of','reverse','known','remainder','reverse-remainder','of-share']){
 const q=M.make(type,{whole:M.R(48),given:M.R(24),a:1,n:4,b:1,d:3});
 assert.equal(q.frames[0].frame,1);assert.equal(q.frames[1].frame,2);
 assert.deepEqual(Array.from(q.frames.slice(2,6),v=>v.phase),['reference','fit','questions','unit']);
 assert.equal(q.steps[2].tex,'');assert.equal(q.steps[3].tex,'');assert.equal(q.steps[4].tex,'');assert.ok(q.steps[5].tex);
 assert.ok(!B.draw(q,3).includes('>?</text>'));assert.ok(!B.draw(q,4).includes('>?</text>'));assert.ok(B.draw(q,5).includes('>?</text>'));
 assert.ok(B.draw(q,4).includes('fit-unit'));
 if(type.includes('remainder')||type==='of-share'){assert.deepEqual(Array.from(q.frames.slice(8,13),v=>v.phase),['divide','reference','fit','questions','unit']);assert.ok(!B.draw(q,9).includes('>?</text>'));assert.ok(B.draw(q,12).includes('>?</text>'));}
 }
});
