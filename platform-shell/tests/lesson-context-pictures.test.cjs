const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={katex:require('../assets/vendor/katex/katex.min.js')};w.window=w;vm.createContext(w);for(const file of ['fraction-whole-lesson/model.js','fraction-snap/model.js','fraction-quantity-lesson/model.js','_shared/lesson-pictures/pictures.js','ratio-lesson/model.js','decimal-lesson/model.js','fraction-quantity-lesson/pictures.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const P=w.KaizenLessonPictures;
test('shared context art is local, compact and does not add numerical labels',()=>{
 for(const name of Object.keys(P.assets)){assert.ok(fs.statSync('tools/_shared/lesson-pictures/assets/'+name+'-colourful.jpg').size<100000);const html=P.wrap({contextPicture:name},'Question');assert.ok(html.includes('width="512" height="512"'));assert.ok(html.includes('../_shared/lesson-pictures/assets/'+name+'-colourful.jpg'));assert.ok(!html.includes('http'));assert.ok(html.includes('alt="'+P.assets[name]+'"'));}
 assert.equal(P.wrap({contextPicture:'https://example.com/image.jpg'},'Question'),'Question');assert.equal(P.wrap({},'Question'),'Question');
 const decorated=P.decorate({contextPicture:'ribbon'},'<p class="word-question">Find x</p>',0);assert.ok(decorated.includes('context-introduction'));assert.ok(decorated.includes('<p class="word-question">Find x</p>'));
 assert.ok(!P.prompt({contextPicture:'ribbon'},'Question').includes('<div'));
});
test('pictures match fresh real-world contexts while abstract questions stay clear',()=>{
 const R=w.KaizenRatioModel,D=w.KaizenDecimalModel;let pumps=0,notebooks=0;
 for(let seed=0;seed<60;seed++)for(const p of R.practice('mixed',seed,3)){if(p.q.type==='inverse'){assert.equal(p.q.contextPicture,'pump');pumps++;}if(p.q.contextPicture==='notebooks'){assert.ok(p.prompt.includes('notebooks'));notebooks++;}if(p.q.contextPicture)assert.ok(p.prompt.includes('lesson-context-image'));}
 assert.ok(pumps>0&&notebooks>0);
 for(const mode of ['add','subtract','multiply','divide'])for(let seed=0;seed<12;seed++){const set=D.practice(mode,seed,1);assert.ok(!set[0].q.contextPicture);assert.ok(!set[1].q.contextPicture);assert.equal(set[2].q.contextPicture,mode==='subtract'?'tank':mode==='multiply'?'mat':'ribbon');assert.ok(set[2].prompt.includes('lesson-context-image'));if(mode==='multiply')assert.ok(set[2].prompt.includes('rectangular mat'));}
});

test('fraction picture contexts retain the exact generated calculations and reveal plans',()=>{
 const M=w.KaizenFractionQuantity,C=w.KaizenFractionContext;const used=new Set();
 for(const level of [8,9,10,11])for(let seed=0;seed<40;seed++)M.practice('mixed',seed,level).forEach((p,i)=>{
 const before=JSON.stringify({answer:p.q.answer,steps:p.q.steps,frames:p.q.frames});C.prepare(p,i);assert.equal(JSON.stringify({answer:p.q.answer,steps:p.q.steps,frames:p.q.frames}),before);
 const prompt=M.promptHtml(p.q);assert.ok(!/undefined|NaN/.test(prompt));
 if(p.q.contextPicture){used.add(p.q.contextPicture);assert.ok(Object.hasOwn(P.assets,p.q.contextPicture));assert.ok(P.prompt(p.q,prompt).includes('lesson-context-image'));}
 if(p.q.unit==='$')assert.ok(!p.q.contextPicture);
 });
 for(const name of ['tank','rice','flour','plant','ribbon','juice'])assert.ok(used.has(name));
});
