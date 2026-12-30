const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync('tools/_shared/thinking-routines.js','utf8'),w);const api=w.KaizenLessonDiscussion;
test('routine choices reflect observation, practice and comparison stages',()=>{
 assert.equal(api.defaultMode({name:'Starter',title:'What do you notice?',steps:2},0),'see');
 assert.equal(api.defaultMode({name:'Your turn',title:'Calculate',getProblems:()=>[],steps:0},2),'pair');
 assert.equal(api.defaultMode({name:'Compare explanations',title:'Which is convincing?',steps:2},4),'talk');
 assert.equal(api.defaultMode({name:'Example',title:'Find the amount',steps:8},3),'pair');
});
test('all routine prompts address students directly and encourage reasons',()=>{
 for(const topic of ['multiplicative','additive','counting','fraction','percentage','ratio','decimal','pythagoras','angle','trig','binomial','equations'])for(const mode of ['see','pair','talk']){
 const qs=api.questions(mode,topic);assert.equal(qs.length,mode==='talk'?2:3);for(const q of qs){assert.ok(q.endsWith('?'));assert.ok(!/teacher|pupils|ask students|before revealing/i.test(q));}
 }
 assert.ok(api.questions('see','percentage')[0].includes('fractions you know'));
 assert.ok(api.questions('see','decimal')[1].includes('values'));
 assert.ok(api.questions('pair','fraction')[2].includes('partner'));
});
test('all ready-to-teach pages include discussion support and all seventeen engines update it',()=>{
 const path=require('node:path'),dirs=fs.readdirSync('tools').filter(n=>n.endsWith('lesson'));let count=0;for(const dir of dirs){const file=path.join('tools',dir,'index.html');if(!fs.existsSync(file))continue;const html=fs.readFileSync(file,'utf8');if(!html.includes('ready-lesson-support.js'))continue;count++;assert.ok(html.includes('thinking-routines.js'));assert.ok(html.includes('thinking-routines.css'));assert.ok(html.includes('id="teacher-notes"'));}assert.equal(count,130);
 for(const dir of ['fraction-whole-lesson','simultaneous-equations-lesson','pythagoras-lesson','binomial-expansion-lesson','angle-facts-lesson','sohcahtoa-lesson','counting-collections-lesson','addition-joining-lesson','multiplication-groups-lesson','clock-reading-lesson','shape-sorting-lesson','problem-representing-lesson','area-boundary-lesson','volume-cubes-lesson','scale-drawings-lesson','translation-lesson','algebra-course'])assert.ok(fs.readFileSync('tools/'+dir+'/lesson.js','utf8').includes('KaizenLessonDiscussion?.present'));
});

test('teacher guidance protects prior knowledge, independent attempts and different ideas',()=>{
 assert.ok(api.opportunity({name:'Starter',title:'Recall',steps:0},0).title.includes('prior knowledge'));
 const p=api.opportunity({name:'Your turn',title:'Calculate',getProblems:()=>[],steps:0},3);assert.ok(p.title.includes('independent'));assert.ok(p.guide.includes('first'));
 assert.ok(api.opportunity({name:'Compare explanations',title:'Which is convincing?',steps:2},4).title.includes('different ideas'));
 assert.notEqual(api.questions('pair','decimal')[0],api.questions('pair','ratio')[0]);
 assert.ok(api.questions('pair','equations').some(q=>q.includes('another way')));
});
