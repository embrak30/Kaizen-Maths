const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),course=require('../assets/courses/angles-pilot-data');
const {JSDOM}=require(path.join(process.env.KAIZEN_MARKETING_NODE_MODULES||'/private/tmp/kaizen-resource-check/node_modules','jsdom'));
const plan=JSON.parse(fs.readFileSync(path.join(root,'output/pdf/angle-workbook-expanded/source/page-plan.json')));
for(const a of course.activities)for(const q of a.questions){const original=plan.find(p=>p.page===a.page).items.find(x=>x.id===q.id);assert.equal(q.answer,original.answer);assert.deepEqual(q.steps,original.steps);}
const tables={profiles:[{id:'teacher',role:'school',school_id:'school'}],schools:[{id:'school',is_active:true,pupil_module_enabled:true}],class_groups:[{id:'class',teacher_id:'teacher',school_id:'school',name:'Class A',is_active:true}],class_group_members:[{id:'member',group_id:'class',pupil_alias:'Learner A',pupil_code:'PRIVATE1',is_active:true}],pupil_course_assignments:[{id:'assignment',teacher_id:'teacher',school_id:'school',class_group_id:'class',course_id:course.id,content_version:1,join_code:'ABCDEF12345678',is_active:true}],pupil_course_progress:[]};
let missingSchema=false;
function from(table){if(missingSchema&&table==='pupil_course_assignments')throw {code:'42P01'};let filters=[],op='select',values,fields='*';const q={select(v){fields=v;return q},eq(k,v){filters.push(r=>r[k]===v);return q},order(){return q},limit(){return q},maybeSingle(){return run(true)},single(){return run(true)},insert(v){op='insert';values=v;return q},upsert(v){op='upsert';values=v;return q},update(v){op='update';values=v;return q},then(resolve,reject){return run().then(resolve,reject)}};
async function run(single=false){let rows=tables[table].filter(r=>filters.every(f=>f(r)));if(op==='insert'){const item={id:'new-assignment',...values};tables[table].push(item);rows=[item];}if(op==='upsert'){let item=tables[table].find(r=>['assignment_id','pupil_member_id','activity_id'].every(k=>r[k]===values[k]));if(item)Object.assign(item,values);else{item={id:'progress',pupil_status:'not_started',review_status:'not_checked',work_seen:false,...values};tables[table].push(item);}rows=[item];}if(op==='update')rows.forEach(r=>Object.assign(r,values));const selected=rows.map(r=>fields==='*'?{...r}:Object.fromEntries(fields.split(',').filter(k=>k in r).map(k=>[k,r[k]])));return {data:single?selected[0]||null:selected,error:null};}return q;}
const sandbox={require(name){if(name==='./_billing-utils')return{getSignedInUser:async req=>({user:req.user?{id:req.user}:null}),readJsonBody:async req=>req.body,sendJson:(res,status,data)=>{res.status=status;res.data=data;},supabaseAdmin:()=>({from})};return require(name.startsWith('../')?path.join(root,'api',name):name)},module:{exports:{}},Set,Date,URL};
vm.runInNewContext(fs.readFileSync(path.join(root,'api/pupil-courses.js'),'utf8'),sandbox);const handler=sandbox.module.exports;
async function call(action,body={},user){const res={setHeader(){}};await handler({method:'POST',url:'/?action='+action,body,user},res);return res;}
(async()=>{
const identity={join_code:'ABCDEF12345678',pupil_code:'PRIVATE1'};
assert.equal((await call('join',{...identity,pupil_code:'OTHER'})).status,403);
assert.equal((await call('report',{assignment_id:'assignment'})).status,401);
let result=await call('progress',{...identity,activity_id:'guided',pupil_status:'ready_for_check',work_seen:true,review_status:'secure',feedback:'spoof'});assert.equal(result.status,200);
let r=tables.pupil_course_progress[0];assert.equal(r.review_status,'not_checked');assert.equal(r.work_seen,false);assert.equal(r.feedback,undefined);
assert.equal((await call('review',{assignment_id:'assignment',pupil_member_id:'member',activity_id:'guided',review_status:'secure',work_seen:false},'teacher')).status,400);
assert.equal((await call('review',{assignment_id:'assignment',pupil_member_id:'member',activity_id:'guided',review_status:'secure',work_seen:true,feedback:'Clear reasoning'},'teacher')).status,200);
await call('progress',{...identity,activity_id:'guided',pupil_status:'in_progress'});assert.equal(r.review_status,'secure');assert.equal(r.feedback,'Clear reasoning');
result=await call('join',identity);assert.equal(result.data.progress[0].review_status,'secure');
assert.equal((await call('progress',{...identity,activity_id:'injected',pupil_status:'ready_for_check'})).status,400);
assert.equal((await call('review',{assignment_id:'assignment',pupil_member_id:'other',activity_id:'guided',review_status:'checked',work_seen:true},'teacher')).status,404);
tables.profiles.push({id:'stranger',role:'school',school_id:'school'});assert.equal((await call('report',{assignment_id:'assignment'},'stranger')).status,404);assert.equal((await call('create',{class_group_id:'class'},'stranger')).status,403);
result=await call('report',{assignment_id:'assignment'},'teacher');assert.equal(result.status,200);assert(!JSON.stringify(result.data).includes('PRIVATE1'));
tables.schools[0].pupil_module_enabled=false;assert.equal((await call('join',identity)).status,403);tables.schools[0].pupil_module_enabled=true;
tables.class_group_members[0].is_active=false;assert.equal((await call('join',identity)).status,403);tables.class_group_members[0].is_active=true;
missingSchema=true;assert.equal((await call('list',{},'teacher')).status,503);missingSchema=false;
await call('close',{assignment_id:'assignment'},'teacher');assert.equal((await call('join',identity)).status,403);
const dom=new JSDOM('<main id="app"></main>',{url:'http://localhost/#/angles-course/preview',runScripts:'outside-only'}),w=dom.window;
w.eval(fs.readFileSync(path.join(root,'assets/courses/angles-pilot-data.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'assets/courses/angles-pilot.js'),'utf8'));
const host=w.document.getElementById('app');await w.KaizenAnglesPilot.mount(host,{mode:'preview'});
assert.equal(host.querySelectorAll('.ac-question').length,1);assert.equal(host.querySelectorAll('svg').length,1);assert(host.textContent.includes('no pupil record is saved'));assert(!host.textContent.includes('x = 180 - 48'));
host.querySelector('[data-step]').click();assert(host.textContent.includes('x + 48 = 180'));host.querySelector('[data-step]').click();assert(host.textContent.includes('132°'));
host.querySelector('[data-next]').click();assert(host.textContent.includes('Try with a prompt'));assert(!host.textContent.includes('x = 80°'));
host.querySelector('[data-save="ready_for_check"]').click();assert(host.textContent.includes('Ready for a paper check'));assert(host.textContent.includes('Not checked yet'));
host.querySelector('[data-view]').click();let form=host.querySelector('[data-review][data-id="guided"]');form.querySelector('[name=work_seen]').checked=true;form.querySelector('[name=review_status]').value='more_practice';form.querySelector('[name=feedback]').value='<script>test</script>';form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
host.querySelector('[data-view]').click();assert(host.textContent.includes('More practice needed'));assert(!host.querySelector('script'));assert(host.textContent.includes('<script>test</script>'));
for(let i=0;i<course.activities.length;i++){host.querySelector(`[data-activity="${i}"]`).click();assert.equal(host.querySelectorAll('.ac-question').length,1);assert(!host.querySelector('svg').outerHTML.includes('NaN'));}
assert.equal(w.localStorage.length,0);
let fetchCount=0;
w.fetch=async(url,request)=>{fetchCount++;const body=JSON.parse(request.body);assert.equal(body.pupil_code,'PRIVATE1');return {ok:true,json:async()=>({pupil_alias:'Learner A',progress:[{activity_id:'page-8',pupil_status:'in_progress',pupil_updated_at:'2026-12-13T12:00:00.000Z'}]})};};
await w.KaizenAnglesPilot.mount(host,{mode:'pupil',code:identity.join_code});host.querySelector('[name=pupil_code]').value='PRIVATE1';host.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setImmediate(resolve));
assert.equal(fetchCount,1);assert(host.textContent.includes('Activity 4 of 6'));assert(!host.querySelector('[name=pupil_code]'));assert.equal(w.localStorage.length,0);
assert(!host.textContent.includes('x = 101°'));
dom.window.close();
console.log('PASS: workbook provenance; pupil/teacher field separation; persistent rejoin; ownership and roster isolation; disabled/closed access; preview sequencing, diagrams and safe feedback.');
})().catch(e=>{console.error(e);process.exitCode=1});
