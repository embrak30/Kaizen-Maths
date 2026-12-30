/* All remaining lesson openings: local files only, no live-site requests. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {chromium}=require(process.env.KAIZEN_PLAYWRIGHT_MODULE||'playwright');
const data={};data.window=data;vm.createContext(data);vm.runInContext(fs.readFileSync('tools/_shared/lesson-concept-content.js','utf8'),data);
const routes=Object.keys(data.KaizenLessonConceptContent.data).filter(s=>(!process.env.KAIZEN_ONLY_TOPIC||s.includes(process.env.KAIZEN_ONLY_TOPIC))&&(!process.env.KAIZEN_ONLY_ROUTES||process.env.KAIZEN_ONLY_ROUTES.split(',').includes(s)));
(async()=>{const browser=await chromium.launch(process.env.KAIZEN_BROWSER_PATH?{executablePath:process.env.KAIZEN_BROWSER_PATH}:{});try{
 const page=await browser.newPage({viewport:{width:Number(process.env.KAIZEN_LAYOUT_WIDTH)||1366,height:Number(process.env.KAIZEN_LAYOUT_HEIGHT)||768},reducedMotion:'reduce'}),errors=[],reports=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='http://kaizen.local')return r.abort();if(u.pathname==='/fixture')return r.fulfill({contentType:'text/html',body:'<style>body{margin:0}iframe{height:100vh;width:100vw;border:0}</style><iframe src="/tools/'+u.searchParams.get('tool')+'/index.html"></iframe>'});const f=path.join(process.cwd(),decodeURIComponent(u.pathname));return fs.existsSync(f)?r.fulfill({path:f}):r.abort();});
 for(const slug of routes){
  await page.goto('http://kaizen.local/fixture?tool='+slug+'#/classroom/'+slug);const f=page.frames().find(f=>f.url().includes('/tools/'));await f.waitForSelector('#lesson-keywords');await f.evaluate(()=>document.fonts.ready);assert.equal(await f.locator('#slide-title').innerText(),'Getting Started');
  const report=await f.evaluate(()=>{const failures=[];let frames=0;for(let i=0;i<slides.length;i++)if(slides[i].lessonConcept)for(let r=0;r<=slides[i].steps;r++){
   if(typeof stop==='function'&&typeof playing!=='undefined')stop();state={slide:i,reveal:r};render();frames++;
   const stage=document.getElementById('stage');if(stage.scrollWidth>stage.clientWidth+2||(innerWidth>850&&stage.scrollHeight>stage.clientHeight+2))failures.push({kind:'stage',i,r,h:stage.clientHeight,sh:stage.scrollHeight,w:stage.clientWidth,sw:stage.scrollWidth});
   if(stage.querySelectorAll('.lc-reveal[aria-hidden=true]').length!==slides[i].steps-r)failures.push({kind:'reveals',i,r});
   if(stage.textContent.includes(slides[i].note))failures.push({kind:'notes',i,r});
   for(const n of stage.querySelectorAll('.lc-math,.katex-display'))if(n.scrollWidth>n.clientWidth+2)failures.push({kind:'math',i,r,tex:n.textContent.slice(0,100)});
   for(const svg of stage.querySelectorAll('.lc-graphic')){const b=svg.getBoundingClientRect();for(const n of svg.querySelectorAll('text,polygon,path,circle,rect')){const a=n.getBoundingClientRect();if(a.left<b.left-2||a.right>b.right+2||a.top<b.top-2||a.bottom>b.bottom+2)failures.push({kind:'ink',i,r,text:n.textContent});}}
  }return {frames,failures};});
  reports.push({slug,...report});
  await f.locator('#lesson-keywords').click();assert.ok(await f.locator('#lesson-keywords-dialog').isVisible());assert.ok(await f.locator('#lesson-keywords-dialog dt').count()>=3);await f.locator('#lesson-keywords-dialog .close').click();
  await f.evaluate(()=>{state={slide:slides.findIndex(s=>s.lessonConcept),reveal:0};render();});
  assert.equal(await f.locator('.lc-reveal[aria-hidden=true]').count(),3);await f.locator('#next').click();assert.equal(await f.locator('.lc-reveal[aria-hidden=true]').count(),2);await f.locator('#previous').click();assert.equal(await f.locator('.lc-reveal[aria-hidden=true]').count(),3);
  if(process.env.KAIZEN_SCREENSHOT_DIR&&['fraction-whole-lesson','binomial-exam-lesson','clock-reading-lesson','pythagoras-lesson'].includes(slug)){await f.evaluate(()=>{state.reveal=3;render();});await page.screenshot({path:path.join(process.env.KAIZEN_SCREENSHOT_DIR,slug+'-concept.png')});}
  await f.locator('#notes-button').click();assert.ok(await f.locator('#note-body').innerText());await f.locator('#teacher-notes').evaluate(n=>n.close());
  // Visiting original practice after the inserted stages catches index-dependent player regressions.
  const hasPractice=await f.evaluate(()=>{const i=slides.findIndex(s=>!s.lessonConcept&&(s.practice||s.getProblems));if(i<0)return false;state={slide:i,reveal:0};render();return true;});
  if(hasPractice&&!process.env.KAIZEN_OPENINGS_ONLY){const fresh=f.locator('#fresh-practice');if(await fresh.count())await fresh.click();const working=f.locator('#stage .working-toggle,#stage #worked-solution').first();if(await working.count()){await working.click();const d=f.locator('dialog[open]').last();await d.waitFor();const all=d.locator('[data-solution-action="all"]');if(await all.count())await all.click();assert.equal(await d.locator('.katex-error').count(),0,slug+' practice TeX');await d.evaluate(n=>n.close());}}
  await f.locator('#lesson-start').click();assert.equal(await f.locator('#slide-title').innerText(),'Getting Started');
  console.log(slug+': '+report.frames+' states; '+report.failures.length+' layout failures');
 }
 const target=process.env.KAIZEN_LAYOUT_REPORT||'/tmp/kaizen-all-concepts.json';fs.writeFileSync(target,JSON.stringify({errors,reports},null,2));assert.deepEqual(errors,[],'Browser errors');assert.ok(reports.every(r=>!r.failures.length),'Layout failures; see '+target);console.log('PASS '+reports.length+' lessons and '+reports.reduce((n,r)=>n+r.frames,0)+' reveal states, keywords, practice and restart.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
