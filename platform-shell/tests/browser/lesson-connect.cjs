/* Local two-device test. All authentication and session storage are mocked; no production calls. */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.KAIZEN_PLAYWRIGHT_MODULE||'playwright');
const base=process.env.KAIZEN_PREVIEW_URL||'http://127.0.0.1:8765';
const executablePath=process.env.KAIZEN_CHROME_PATH;
const authScript=`(()=>{class Query{constructor(table){this.table=table;this.op='select';this.filters=[];}select(){return this;}eq(k,v){this.filters.push([k,v]);return this;}order(){return this;}limit(){return this;}in(){return this;}insert(v){this.op='insert';this.value=v;return this;}update(v){this.op='update';this.value=v;return this;}single(){return this.run(true);}maybeSingle(){return this.run(true);}run(single=false){return window.__lessonRemoteDB({table:this.table,op:this.op,filters:this.filters,value:this.value,single});}then(a,b){return this.run().then(a,b);}}const client={from:t=>new Query(t),rpc:async()=>({data:[],error:null})};window.KaizenAuth={state:{configured:true,ready:true,session:{user:{id:'local-teacher',email:'preview@example.invalid'}},profile:{role:'pro'}},getClient:async()=>client};})();`;
(async()=>{
 const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
 const context=await browser.newContext();let rows=[],serial=0,offline=false;
 await context.exposeFunction('__lessonRemoteDB',req=>{
  if(offline)throw Error('Local test connection paused');
  if(req.table==='usage_preferences')return {data:{enabled:false},error:null};
  if(req.table!=='classroom_remote_sessions')return {data:req.single?null:[],error:null};
  if(req.op==='insert'){const row={id:'session-'+(++serial),command_seq:0,last_command:{},display_state:{},...req.value};rows.push(row);return {data:structuredClone(row),error:null};}
  const found=rows.filter(row=>req.filters.every(([k,v])=>row[k]===v));
  if(req.op==='update')found.forEach(row=>Object.assign(row,req.value));
  return {data:structuredClone(req.single?found[0]||null:found),error:null};
 });
 await context.route('**/auth.js*',r=>r.fulfill({contentType:'application/javascript',body:authScript}));
 await context.route('**/tool-access-guard.js*',r=>r.fulfill({contentType:'application/javascript',body:''}));
 await context.route('https://**',r=>r.abort());
 const display=await context.newPage(),remote=await context.newPage(),errors=[];
 for(const page of [display,remote])page.on('pageerror',e=>errors.push(e.message));
 await display.setViewportSize({width:1440,height:1000});await remote.setViewportSize({width:390,height:844});
 async function waitFor(check,message){for(let n=0;n<100;n++){if(await check())return;await new Promise(r=>setTimeout(r,100));}throw Error(message);}
 async function frame(){await display.waitForSelector('iframe.legacy-frame');const f=await display.locator('iframe.legacy-frame').contentFrame();return f;}
 async function snapshot(){return (await frame()).locator('body').evaluate(()=>window.KaizenLessonRemote.getState());}
 async function settled(){await waitFor(async()=>{const current=await snapshot();return remote.evaluate(expected=>{const s=state.classroomRemoteControllerSession,L=s?.display_state?.lesson;return !!L&&!KaizenLessonRemoteUI.pending(s)&&L.instanceId===expected.instanceId&&L.revision===expected.revision;},current);}, 'remote did not acknowledge and sync command');}
 async function click(action){await settled();await remote.locator('[data-remote-command="'+action+'"]').first().click();await settled();}
 async function gotoPage(index){await settled();await remote.locator('[data-remote-lesson-page]').selectOption(String(index));await settled();await waitFor(async()=>(await snapshot()).slideIndex===index,'page not applied');}
 async function pair(slug){
  await display.goto(base+'/#/classroom/'+slug);await display.waitForSelector('iframe.legacy-frame');
  await waitFor(async()=>{try{return !!await (await frame()).locator('body').evaluate(()=>window.KaizenLessonRemote);}catch{return false;}},'lesson bridge not ready');
  await display.click('#classroomRemote');await waitFor(()=>rows.at(-1)?.tool_slug===slug,'session not created');const row=rows.at(-1);
  await remote.goto(base+'/#/classroom-remote/'+row.pairing_code);await display.locator('[data-classroom-remote-action="approve"]').waitFor();await display.click('[data-classroom-remote-action="approve"]');
  await remote.waitForSelector('.lesson-remote');await settled();return row;
 }
 await pair('pythagoras-lesson');console.log('Paired Pythagoras');
 assert.equal((await snapshot()).slideIndex,0);assert.equal(await remote.locator('.lesson-remote-notes').count(),1);
 await remote.locator('.lesson-remote-notes summary').click();assert((await remote.locator('.lesson-remote-notes p').innerText()).length>40);
 assert.equal(await (await frame()).locator('#teacher-notes[open]').count(),0);assert.equal(await (await frame()).locator('#notes-button').isVisible(),false);
 await click('lesson-timer-toggle');await new Promise(r=>setTimeout(r,1250));await click('lesson-timer-toggle');assert.equal((await snapshot()).timer.running,false);await click('lesson-timer-reset');
 let S=await snapshot();const worked=S.map.find(x=>x.title==='Model: find the hypotenuse').index;await gotoPage(worked);
 await click('lesson-reveal');assert.equal((await snapshot()).revealed,1);await click('lesson-show-all');S=await snapshot();assert.equal(S.revealed,S.revealCount);await click('lesson-hide-working');assert.equal((await snapshot()).revealed,0);
 // A local reveal is also reflected on the teacher's phone.
 await (await frame()).locator('#next').click();await waitFor(()=>remote.evaluate(()=>state.classroomRemoteControllerSession?.display_state?.lesson?.revealed===1),'local reveal not synced');
 const stale={instanceId:(await snapshot()).instanceId,revision:(await snapshot()).revision};await (await frame()).locator('#next').click();
 const staleResult=await (await frame()).locator('body').evaluate(target=>window.KaizenLessonRemote.command('lesson-next',{},target),stale);assert.equal(staleResult.ok,false);assert.equal((await snapshot()).slideIndex,worked);
 S=await snapshot();await gotoPage(S.map.find(x=>x.title==='Independent practice: hypotenuse').index);const original=(await snapshot()).practiceKey;await click('lesson-fresh');assert.notEqual((await snapshot()).practiceKey,original);assert.equal((await snapshot()).revealed,0);
 await remote.locator('[data-remote-command="lesson-practice-open"]').first().click();await settled();assert((await snapshot()).solution?.open);await click('lesson-reveal');assert.match((await snapshot()).solution.status,/1\s*\//);await click('lesson-close-solution');assert.equal((await snapshot()).solution,null);
 await click('lesson-original');assert.equal((await snapshot()).practiceKey,original);
 // The controller can reload without restarting the projected lesson or its selected problem.
 const beforeReload=await snapshot();await remote.reload();await remote.waitForSelector('.lesson-remote');await settled();assert.equal((await snapshot()).slideIndex,beforeReload.slideIndex);assert.equal((await snapshot()).practiceKey,beforeReload.practiceKey);
 await remote.screenshot({path:'/private/tmp/kaizen-connect-pythagoras.png',fullPage:true});
 await click('lesson-start');assert.equal((await snapshot()).slideIndex,0);await remote.click('[data-remote-command="disconnect"]');
 await pair('alevel-integration-basics-lesson');console.log('Paired integration');S=await snapshot();await gotoPage(3);await click('lesson-reveal');assert.equal((await snapshot()).revealed,1);await click('lesson-show-all');assert.equal((await snapshot()).revealed,(await snapshot()).revealCount);
 S=await snapshot();await gotoPage(S.map.find(x=>x.title==='Guided exam-style practice').index);const ref=(await snapshot()).practiceKey;
 await click('lesson-fresh');S=await snapshot();assert.notEqual(S.practiceKey,ref);assert.equal(S.practice.length,1);assert.equal(S.revealed,0);
 await click('lesson-reveal');assert.equal((await snapshot()).revealed,1);await click('lesson-back');assert.equal((await snapshot()).revealed,0);
 await click('lesson-show-all');S=await snapshot();assert.equal(S.revealed,S.revealCount);assert.equal(S.working.length,S.revealCount);await click('lesson-hide-working');assert.equal((await snapshot()).working.length,0);
 await click('lesson-practice-answer');assert((await snapshot()).solution?.open);await click('lesson-close-solution');await click('lesson-original');assert.equal((await snapshot()).practiceKey,ref);
 await remote.locator('.lesson-remote-notes summary').click();assert.equal(await (await frame()).locator('#teacher-notes[open]').count(),0);
 for(const width of [390,320,768]){await remote.setViewportSize({width,height:844});assert(await remote.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'remote horizontal overflow '+width);}
 await remote.setViewportSize({width:390,height:844});await remote.evaluate(()=>scrollTo(0,0));await remote.waitForTimeout(500);console.log('Remote layout',await remote.locator('.lesson-remote,.lesson-remote-navigation,.lesson-remote header').evaluateAll(ns=>ns.map(n=>({cls:n.className,tag:n.tagName,y:n.getBoundingClientRect().y,h:n.getBoundingClientRect().height}))));await remote.screenshot({path:'/private/tmp/kaizen-connect-integration-viewport.png'});await remote.screenshot({path:'/private/tmp/kaizen-connect-integration.png',fullPage:true});
 // A brief lost connection does not regenerate practice or reset the lesson.
 const preserved=await snapshot();offline=true;await new Promise(r=>setTimeout(r,1500));offline=false;await remote.reload();await remote.waitForSelector('.lesson-remote');await settled();assert.equal((await snapshot()).practiceKey,preserved.practiceKey);assert.equal((await snapshot()).slideIndex,preserved.slideIndex);
 // Disconnect restores local notes, and an ordinary generator keeps its existing remote.
 await remote.click('[data-remote-command="disconnect"]');await waitFor(async()=>await (await frame()).locator('#notes-button').isVisible(),'notes button not restored');
 await display.goto(base+'/#/classroom/substitution');await display.waitForSelector('iframe.legacy-frame');await display.click('#classroomRemote');await waitFor(()=>rows.at(-1)?.tool_slug==='substitution','legacy session not created');
 await remote.goto(base+'/#/classroom-remote/'+rows.at(-1).pairing_code);await display.locator('[data-classroom-remote-action="approve"]').waitFor();await display.click('[data-classroom-remote-action="approve"]');await remote.locator('[data-remote-command="new"]').waitFor();assert.equal(await remote.locator('.lesson-remote').count(),0);assert.equal(await remote.locator('[data-remote-command="steps"]').count(),1);
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: paired Pythagoras and integration lessons, navigation, two-way reveal sync, exact fresh practice, stale-command rejection, private notes, timer, reconnect and 320px controls.');
})().catch(e=>{console.error(e);process.exit(1)});
