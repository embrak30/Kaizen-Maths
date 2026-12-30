/* Local-only browser verification: concept reveals, vocabulary, teacher-note separation and fit. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require(process.env.KAIZEN_PLAYWRIGHT_MODULE||'playwright');
const routes=['scale-drawings-lesson','similar-lengths-lesson','similar-area-lesson','similar-volume-lesson','similarity-problems-lesson','translation-lesson','reflection-lesson','rotation-lesson','enlargement-lesson','combined-transformations-lesson'];
(async()=>{
 const browser=await chromium.launch(process.env.KAIZEN_BROWSER_PATH?{executablePath:process.env.KAIZEN_BROWSER_PATH}:{});
 try{
  const errors=[],page=await browser.newPage({viewport:{width:Number(process.env.KAIZEN_LAYOUT_WIDTH)||1366,height:Number(process.env.KAIZEN_LAYOUT_HEIGHT)||768},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());if(u.origin!=='http://kaizen.local')return r.abort();
   if(u.pathname==='/fixture')return r.fulfill({contentType:'text/html',body:'<style>body{margin:0}iframe{height:100vh;width:100vw;border:0}</style><iframe src="/tools/'+u.searchParams.get('tool')+'/index.html"></iframe>'});
   const file=path.join(process.cwd(),decodeURIComponent(u.pathname));return fs.existsSync(file)?r.fulfill({path:file}):r.abort();
  });
  for(const slug of routes){
   await page.goto('http://kaizen.local/fixture?tool='+slug+'#/classroom/'+slug);
   const f=page.frames().find(f=>f.url().includes('/tools/'));await f.waitForSelector('#lesson-keywords');await f.evaluate(()=>document.fonts.ready);
   assert.equal(await f.locator('#slide-title').innerText(),'Getting Started');
   const report=await f.evaluate(()=>{
    const failures=[];let frames=0;
    for(let i=0;i<slides.length;i++)if(slides[i].concept){
     for(let r=0;r<=slides[i].steps;r++){
      stop();state={slide:i,reveal:r};render();frames++;
      const s=document.getElementById('stage');
      if(s.scrollWidth>s.clientWidth+2||(innerWidth>850&&s.scrollHeight>s.clientHeight+2))failures.push({slide:i,r,kind:'stage',h:s.clientHeight,sh:s.scrollHeight});
      for(const svg of s.querySelectorAll('svg')){
       const b=svg.getBoundingClientRect();for(const n of svg.querySelectorAll('text,polygon,circle,path')){const a=n.getBoundingClientRect();if(a.left<b.left-2||a.right>b.right+2||a.top<b.top-2||a.bottom>b.bottom+2)failures.push({slide:i,r,kind:'ink',text:n.textContent});}
      }
      if(s.textContent.includes(slides[i].note))failures.push({kind:'teacher-note'});
     }
    }
    return {frames,failures};
   });
   assert.deepEqual(report.failures,[],slug+' layout');
   await f.locator('#lesson-keywords').click();assert.ok(await f.locator('#lesson-keywords-dialog').isVisible());assert.ok(await f.locator('#lesson-keywords-dialog dt').count()>=3);
   await f.locator('#lesson-keywords-dialog .close').click();
   await f.evaluate(()=>{const i=slides.findIndex(s=>s.concept);changeSlide(i);});
   assert.equal(await f.locator('.concept-reveal[aria-hidden=true]').count(),3);
   await f.locator('#next').click();assert.equal(await f.locator('.concept-reveal[aria-hidden=true]').count(),2);
   await f.locator('#previous').click();assert.equal(await f.locator('.concept-reveal[aria-hidden=true]').count(),3);
   await f.evaluate(()=>{state.reveal=3;render();});
   if(process.env.KAIZEN_SCREENSHOT_DIR&&['similar-lengths-lesson','reflection-lesson'].includes(slug))await page.screenshot({path:path.join(process.env.KAIZEN_SCREENSHOT_DIR,slug+'.png')});
   await f.locator('#notes-button').click();assert.ok(await f.locator('#note-body').innerText());await f.locator('[data-close="teacher-notes"]').click();
   await f.locator('#lesson-start').click();assert.equal(await f.locator('#slide-title').innerText(),'Getting Started');
   await page.reload();const freshFrame=page.frames().find(f=>f.url().includes('/tools/'));await freshFrame.waitForSelector('#lesson-keywords');assert.equal(await freshFrame.locator('#slide-title').innerText(),'Getting Started');
   console.log(slug+': '+report.frames+' reveal states, keywords, notes and restart passed');
  }
  assert.deepEqual(errors,[]);console.log('PASS all ten concept-opening lessons.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
