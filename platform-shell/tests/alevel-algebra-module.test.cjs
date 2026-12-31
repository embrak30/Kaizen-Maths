/* Content/format checks and mocked authorisation tests; no live customer data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const model=require('../tools/_shared/alevel-algebra-model'),course=require('../assets/courses/alevel-algebra-data'),registry=require('../assets/courses/registry');
const katex=require('../assets/vendor/katex/katex.min.js');
assert.equal(course.activities.length,3);assert.equal(Object.keys(registry).length,2);
// Regression: the advertised setup must work before the original Angles tables exist.
const sql=fs.readFileSync(path.join(__dirname,'../migrations/20261231_alevel_pure_courses.sql'),'utf8');
for(const table of ['pupil_course_assignments','pupil_course_progress']){
 assert(sql.indexOf('create table if not exists public.'+table)>=0);
 assert(sql.indexOf('create table if not exists public.'+table)<sql.indexOf('alter table public.'+table));
}
assert(sql.includes('Missing prerequisite table:'));
assert.equal((sql.match(/^begin;$/gm)||[]).length,1);
assert.equal((sql.match(/^commit;$/gm)||[]).length,1);
assert(sql.includes('grant select, insert, update, delete'));
let checkedQuestions=0;
for(let lesson=1;lesson<=3;lesson++)for(let seed=0;seed<200;seed++){
 const qs=model.practice(lesson,seed);assert.equal(qs.length,5);assert.deepEqual(qs,model.practice(lesson,seed));
 for(const q of qs){for(const t of [q.tex,q.answer,...q.steps.map(s=>s.tex)]){assert(!/[\x00-\x1f]/.test(t));katex.renderToString(t,{throwOnError:true,strict:'error'});}assert.equal(q.steps.filter(s=>s.mark).length,q.marks);checkedQuestions++;}
 if(lesson===1){const q=qs[0],m=q.tex.match(/^(\d+)\^\{(-?)\\frac\{(\d+)\}\{(\d+)\}\}$/);assert(m);const actual=Number(m[1])**((m[2]? -1:1)*Number(m[3])/Number(m[4]));const f=q.answer.match(/^\\frac\{1\}\{(\d+)\}$/);assert(Math.abs(actual-(f?1/Number(f[1]):Number(q.answer)))<1e-7);}
 if(lesson===2){const m=qs[0].tex.match(/sqrt\{(\d+)\}\+(\d+)\\sqrt\{(\d+)\}/);const a=qs[0].answer.match(/^(\d+)\\sqrt\{(\d+)\}$/);assert(m&&a);assert(Math.abs(Math.sqrt(+m[1])+(+m[2])*Math.sqrt(+m[3])-(+a[1])*Math.sqrt(+a[2]))<1e-9);}
 if(lesson===3){const q=qs[1],m=q.tex.match(/^x-(\d+)\\sqrt\{x\}\+(\d+)=0$/),roots=[...q.answer.matchAll(/x=(\d+)/g)].map(v=>+v[1]);assert.equal(roots.length,2);for(const x of roots)assert.equal(x-(+m[1])*Math.sqrt(x)+(+m[2]),0);}
}
const tables={profiles:[{id:'teacher',role:'school',school_id:'school'},{id:'other',role:'school',school_id:'school'}],schools:[{id:'school',is_active:true,pupil_module_enabled:true}],class_groups:[{id:'class',teacher_id:'teacher',school_id:'school',name:'A level',is_active:true}],class_group_members:[{id:'member',group_id:'class',pupil_alias:'Learner',pupil_code:'PRIVATE1',is_active:true}],pupil_course_assignments:[{id:'assignment',teacher_id:'teacher',school_id:'school',class_group_id:'class',course_id:course.id,content_version:1,join_code:'ABCDEF12345678',is_active:true}],pupil_course_progress:[]};
function from(table){let filters=[],op='select',value,fields='*';const q={select(v){fields=v;return q},eq(k,v){filters.push(r=>r[k]===v);return q},order(){return q},limit(){return q},maybeSingle(){return run(true)},single(){return run(true)},insert(v){op='insert';value=v;return q},upsert(v){op='upsert';value=v;return q},update(v){op='update';value=v;return q},then(a,b){return run().then(a,b)}};
 async function run(single){let rows=tables[table].filter(r=>filters.every(f=>f(r)));if(op==='upsert'){let r=tables[table].find(r=>['assignment_id','pupil_member_id','activity_id'].every(k=>r[k]===value[k]));if(!r){r={id:'progress'};tables[table].push(r);}Object.assign(r,value);rows=[r];}if(op==='insert'){rows=[{id:'new',...value}];tables[table].push(...rows);}if(op==='update')rows.forEach(r=>Object.assign(r,value));const data=rows.map(r=>Object.fromEntries(Object.entries(r).filter(([k])=>fields==='*'||fields.split(',').includes(k))));return{data:single?data[0]||null:data,error:null};}return q;}
const sandbox={require(n){if(n==='./_billing-utils')return{getSignedInUser:async req=>({user:req.user?{id:req.user}:null}),readJsonBody:async r=>r.body,sendJson:(r,s,d)=>{r.status=s;r.data=d},supabaseAdmin:()=>({from})};return require(n.startsWith('../')?path.resolve(__dirname,'../api',n):n)},module:{exports:{}},URL,Date,Set};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../api/pupil-courses.js'),'utf8'),sandbox);const handler=sandbox.module.exports;
async function call(action,body={},user){const res={setHeader(){}};await handler({method:'POST',url:'/?action='+action,body,user},res);return res;}
(async()=>{const identity={join_code:'ABCDEF12345678',pupil_code:'PRIVATE1'},update={...identity,activity_id:'indices',pupil_status:'ready_for_check',practice_seed:123};
 assert.equal((await call('join',{...identity,pupil_code:'WRONG'})).status,403);
 assert.equal((await call('report',{assignment_id:'assignment'},'other')).status,404);
 assert.equal((await call('progress',{...update,activity_id:'page-7'})).status,400);
 assert.equal((await call('progress',{...update,practice_seed:-1})).status,400);
 assert.equal((await call('progress',{...update,review_status:'secure',work_seen:true})).status,200);let r=tables.pupil_course_progress[0];assert.equal(r.review_status,undefined);assert.equal(r.pupil_status,'in_progress');
 await call('progress',update);assert.equal(r.pupil_status,'ready_for_check');
 const review={assignment_id:'assignment',pupil_member_id:'member',activity_id:'indices',work_seen:true,review_status:'secure',feedback:'Checked on paper',practice_seed:123};
 assert.equal((await call('review',{...review,work_seen:false},'teacher')).status,400);
 assert.equal((await call('review',{...review,practice_seed:124},'teacher')).status,409);
 assert.equal((await call('review',review,'teacher')).status,200);assert.equal(r.reviewed_practice_seed,123);
 await call('progress',{...update,practice_seed:124});assert.equal(r.review_status,'secure');assert.equal(r.reviewed_practice_seed,123);assert.equal(r.practice_seed,124);assert.equal(r.pupil_status,'in_progress');
 const joined=await call('join',identity);assert.equal(joined.data.assignment.course_id,course.id);assert(!JSON.stringify(joined.data).includes('PRIVATE1'));
 tables.schools[0].pupil_module_enabled=false;assert.equal((await call('join',identity)).status,403);tables.schools[0].pupil_module_enabled=true;
 assert.equal((await call('create',{class_group_id:'class',course_id:course.id},'teacher')).status,200);
 assert.equal((await call('create',{class_group_id:'class',course_id:'made-up'},'teacher')).status,400);
 const angles=await call('create',{class_group_id:'class'},'teacher');assert.equal(angles.data.assignment.course_id,'angles-core-pilot');
 tables.pupil_course_assignments[0].course_id='angles-core-pilot';assert.equal((await call('progress',{...identity,activity_id:'guided',pupil_status:'ready_for_check'})).status,200);assert.equal((await call('progress',update)).status,400);tables.pupil_course_assignments[0].course_id=course.id;
 await call('close',{assignment_id:'assignment'},'teacher');assert.equal((await call('join',identity)).status,403);
 console.log('PASS:',checkedQuestions,'reproducible questions, strict KaTeX, independent index/surd/substitution checks; course-scoped API, paper judgements, saved seeds, identity/ownership and closed access.');})().catch(e=>{console.error(e);process.exit(1)});
