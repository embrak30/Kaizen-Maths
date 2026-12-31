const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={katex:require('../assets/vendor/katex/katex.min.js'),location:{pathname:'/tools/decimal-lesson/index.html'},addEventListener:()=>{}};w.window=w;vm.createContext(w);for(const file of ['exit-ticket-prompts.js','ready-lesson-support.js','lesson-bookends.js'])vm.runInContext(fs.readFileSync('tools/_shared/'+file,'utf8'),w);const B=w.KaizenLessonBookends,S=w.KaizenLessonSupport;
test('all 85 lessons have four valid topic-related opening questions with hidden answers',()=>{
 assert.equal(Object.keys(B.starters).length,85);for(const [slug,questions] of Object.entries(B.starters)){assert.equal(questions.length,4);for(const q of questions){assert.ok(q.question&&q.answer);if(q.tex){assert.doesNotThrow(()=>w.katex.renderToString(q.question,{throwOnError:true}));assert.doesNotThrow(()=>w.katex.renderToString(q.answer,{throwOnError:true}));}else assert.ok(!q.answer.includes('\\'));}const s=B.gettingStarted(slug),html=s.content();assert.equal(s.name,'Getting Started');assert.equal((html.match(/data-starter-answer=/g)||[]).length,4);assert.equal((html.match(/id="starter-answer-\d" hidden/g)||[]).length,4);}
});
test('normalization gives distinct endpoints without dropping mathematical stages',()=>{
 const slides=[{name:'Starter: recall',steps:0},{name:'Learning objectives',steps:0},{name:'Example',steps:4},{name:'Review',steps:1},S.reflectionSlide()];B.normalize(slides);assert.equal(slides[0].bookend,'start');assert.equal(slides.at(-1).title,'Thinking About Thinking');assert.deepEqual(Array.from(slides.slice(1,-1),s=>s.name),['Learning objectives','Example','Review']);assert.equal(slides[2].originalIndex,2);assert.equal(slides[2].steps,4);B.normalize(slides);assert.equal(slides.length,5);assert.equal(slides[2].originalIndex,2);
});
test('nine distinct hidden reflection choices come from the existing 42-question bank',()=>{
 assert.equal(w.KaizenExitTickets.prompts.length,42);let previous=[];for(let i=0;i<100;i++){const ids=S.sampleNine();assert.equal(ids.length,9);assert.equal(new Set(ids).size,9);assert.ok(ids.every(id=>id>=0&&id<42));if(previous.length)assert.notDeepEqual([...ids].sort(),[...previous].sort());previous=ids;}
 const html=S.reflectionSlide().content();assert.equal((html.match(/data-ticket=/g)||[]).length,9);assert.ok(!/reflection-choice[^>]*>[^<]+</.test(html));assert.ok(!html.includes('Reflection Station'));assert.ok(html.includes('reflection-timer'));assert.ok(html.includes('5:00'));
});
test('all lesson wrappers load the bookends and prompt bank before their engines',()=>{
 let count=0;for(const dir of fs.readdirSync('tools').filter(n=>n.endsWith('lesson'))){const file='tools/'+dir+'/index.html';if(!fs.existsSync(file))continue;const html=fs.readFileSync(file,'utf8');if(!html.includes('ready-lesson-support.js'))continue;count++;assert.ok(html.includes('exit-ticket-prompts.js'));assert.ok(html.includes('lesson-bookends.js'));}assert.equal(count,130);
});
test('every opening includes two learning goals, a date and a controllable five-minute timer',()=>{
 for(const slug of Object.keys(B.starters)){assert.equal(B.objectives[slug].length,2);const html=B.gettingStarted(slug).content();assert.ok(html.includes('starter-date'));assert.ok(html.includes('Learning goals'));assert.ok(html.includes('id="starter-timer"'));assert.ok(html.includes('Start timer'));assert.ok(html.includes('5:00'));}
 assert.equal(B.formatDate(new Date(2026,11,29,12)), 'Tuesday, 29 December 2026');
});
