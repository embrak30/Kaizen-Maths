const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
const fit=source.slice(source.indexOf('  function fitFrameToClassroom()'),source.indexOf('  function scheduleClassroomFit()'));
function fixture(slug,native=true,classroom=true){
 let installations=0,writes=0;const style=new Proxy({},{set(target,key,value){writes++;target[key]=value;return true;}});
 const doc={body:{style,scrollHeight:800,scrollWidth:1000},documentElement:{style,classList:{add(){writes++;}},scrollHeight:800,scrollWidth:1000},querySelector:()=>native?{}:null,querySelectorAll:()=>[]};
 const context={tool:{slug},stage:{classList:{contains:()=>classroom}},frame:{clientHeight:650,clientWidth:1000},withFrameDocument:fn=>fn(doc),installClassroomFitStyles:()=>installations++};vm.createContext(context);vm.runInContext(fit,context);
 return {run:context.fitFrameToClassroom,doc,get writes(){return writes;},get installations(){return installations;}};
}
test('viewport-based Algebra lessons are not resized again on classroom interactions',()=>{
 const w={KaizenLessonBookends:{starters:{},objectives:{}},KaizenLessonConceptContent:{data:{}}};w.window=w;vm.createContext(w);for(const name of ['data','quadratics-model','quadratics-pathway'])vm.runInContext(fs.readFileSync('tools/algebra-course/'+name+'.js','utf8'),w);
 for(const lesson of w.KaizenAlgebraCourse.lessons.filter(d=>d.slug.startsWith('algebra-'))){const f=fixture(lesson.slug);for(let i=0;i<20;i++)f.run();assert.equal(f.writes,0,lesson.slug);assert.equal(f.installations,0,lesson.slug);}
});
test('the simultaneous lesson also keeps its native classroom layout',()=>{const f=fixture('simultaneous-equations-lesson');f.run();assert.equal(f.writes,0);assert.equal(f.installations,0);});
test('legacy generators still receive the existing classroom fit',()=>{for(const [slug,native] of [['quadratic-equations',false],['algebra-generators',false]]){const f=fixture(slug,native);f.run();assert.equal(f.installations,1);assert.ok(f.doc.body.style.transform.startsWith('scale('));}});
test('normal workspace view does not apply classroom fitting',()=>{const f=fixture('algebra-perfect-squares-lesson',true,false);f.run();assert.equal(f.writes,0);});
