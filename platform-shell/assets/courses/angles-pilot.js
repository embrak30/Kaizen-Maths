(function (root) {
  'use strict';
  const defaultCourse = root.KaizenAnglesPilotData;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {not_checked:'Not checked yet',checked:'Checked',secure:'Secure',more_practice:'More practice needed',revisit_together:'Revisit together'};
  const pupilLabels = {not_started:'Not started',in_progress:'Working on paper',ready_for_check:'Ready for a paper check'};
  const pt = (a,r=132) => [240+r*Math.cos(a*Math.PI/180),175-r*Math.sin(a*Math.PI/180)];
  const xy = a => a.map(n=>n.toFixed(2)).join(' ');
  function diagram(q) {
    const p=q.params, rotation=p.rot||0;
    const angles=q.kind==='cross'?[0,p.theta,180,180+p.theta,360]:p.angles;
    const texts=q.kind==='cross'?Object.fromEntries(p.labels):Object.fromEntries(p.labels.map((v,i)=>[i,v]));
    let drawing='';
    angles.slice(0,angles.at(-1)===360?-1:undefined).forEach(a=>{drawing+=`<path d="M240 175 L${xy(pt(a+rotation))}" stroke="#244d61" stroke-width="3"/>`;});
    for(let i=0;i<angles.length-1;i++) {
      const a=angles[i]+rotation,b=angles[i+1]+rotation,mid=(a+b)/2,txt=texts[i];
      if(txt===null){drawing+=`<path d="M${xy(pt(a,23))} L${xy([pt(a,23)[0]+pt(b,23)[0]-240,pt(a,23)[1]+pt(b,23)[1]-175])} L${xy(pt(b,23))}" fill="none" stroke="#287a78" stroke-width="2"/>`;continue;}
      if(!txt)continue;
      drawing+=`<path d="M${xy(pt(a,38))} A38 38 0 ${b-a>180?1:0} 0 ${xy(pt(b,38))}" fill="none" stroke="${txt.includes('x')?'#b45326':'#168278'}" stroke-width="2"/>`;
      const t=pt(mid,Math.abs(b-a)<50?96:74);
      drawing+=`<text x="${t[0]}" y="${t[1]}" text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-size="23" font-weight="700" fill="${txt.includes('x')?'#a44720':'#155c62'}" stroke="white" stroke-width="5" paint-order="stroke">${esc(txt)}</text>`;
    }
    const description=q.kind==='cross'?'Two intersecting straight lines. Vertically opposite labelled angles.':`Adjacent angles with labels ${p.labels.map(t=>t===null?'right angle':t).join(', ')}.`;
    return `<svg viewBox="0 0 480 350" role="img" aria-label="${esc(q.id+': '+description)}"><title>${esc(description)}</title>${drawing}</svg>`;
  }
  async function mount(host, options={}) {
    let C=options.course||defaultCourse;
    const math=root.KaizenALevelAlgebraModel;
    const mathHtml=tex=>root.katex.renderToString(tex,{displayMode:true,throwOnError:true});
    const questions=(a,r={})=>C.math?math.practice(a.lesson,r.practice_seed??null):a.questions;
    const solution=q=>C.math?`<div class="ac-math-working">${q.steps.map(s=>`<section><p>${esc(s.text)} <strong>${esc(s.mark||'')}</strong></p><div class="ac-math">${mathHtml(s.tex)}</div></section>`).join('')}</div>`:`<ol class="ac-solutions">${q.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;
    let index=0,questionIndex=0,selectedPupil='',step=0,progress=[],identity=null,error='',busy=false,reflection='',report=null,assignments=[],groups=[];
    const preview=options.mode==='preview',teacher=options.mode==='teacher';
    let previewTeacher=false;
    async function api(action,body={},auth=false){
      const headers={'Content-Type':'application/json'};
      if(auth){const token=await options.token();if(token)headers.Authorization=`Bearer ${token}`;}
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
      try{
        const response=await fetch(`/api/pupil-courses?action=${encodeURIComponent(action)}`,{method:'POST',headers,body:JSON.stringify(body),signal:controller.signal,cache:'no-store'});
        let data;try{data=await response.json();}catch{throw Error('The course API is unavailable in this preview. Use the sample course to explore.');}
        if(!response.ok)throw Error(data.error||'Unable to load the course.');return data;
      }finally{clearTimeout(timeout);}
    }
    const row = id => progress.find(p=>p.activity_id===id)||{};
    const earlierSet = r => Boolean(C.math && r.reviewed_at && (r.reviewed_practice_seed??null)!==(r.practice_seed??null));
    const reviewLabel = r => (labels[r.review_status||'not_checked']||labels.not_checked)+(earlierSet(r)?' · Earlier set':'');
    const msg = () => `<p role="status" aria-live="polite" class="${error?'ac-error':'ac-muted'}">${esc(error|| (busy?'Saving…':''))}</p>`;
    function frame(body){
      if(!host.isConnected)return;
      host.innerHTML=`<section class="angles-course"><header class="ac-top"><div><span class="ac-tag">Paper-first course · Pilot</span><h1>${esc(!preview&&!teacher&&!identity?'Your paper-first course':C.title)}</h1><p>Read here. Work on paper. Check in with your teacher.</p></div><a class="button" href="${teacher?'#/class-tasks':preview?(C.math?'#/alevel-maths':'#/workbooks'):'#/pupil'}">${teacher?'Pupil Module':preview?(C.math?'A-level resources':'Workbooks'):'Pupil home'}</a></header>${preview?'<div class="ac-preview"><strong>Sample course.</strong> Explore both views. Changes last only while this page is open; no pupil record is saved. <button class="button" data-view>Switch to '+(previewTeacher?'pupil':'teacher')+' view</button></div>':''}${body}</section>`;
      host.querySelector('[data-view]')?.addEventListener('click',()=>{previewTeacher=!previewTeacher;error='';render();});
    }
    function render(){
      if(teacher || previewTeacher)return renderTeacher();
      if(!preview&&!identity)return join();
      if(C.math)return renderAlgebra();
      const a=C.activities[index],r=row(a.id),ready=progress.filter(p=>p.pupil_status==='ready_for_check').length;
      frame(`<div class="ac-top"><p>${identity?esc(identity.pupil_alias)+' · ':''}${esc(C.chapter)}</p><span class="ac-summary">${ready} of ${C.activities.length} activities ready for checking</span>${identity?'<button class="button" data-leave>Leave course</button>':''}</div><progress value="${ready}" max="${C.activities.length}" aria-label="Activities marked ready for checking"></progress><div class="ac-layout"><nav class="ac-panel ac-path" aria-label="Course activities">${C.activities.map((v,i)=>`<button data-activity="${i}" aria-label="Activity ${i+1}: ${esc(v.title)}" ${i===index?'aria-current="step"':''}><span class="ac-path-number">${i+1}</span><span class="ac-path-label">. ${esc(v.title)}</span><small>${esc(pupilLabels[row(v.id).pupil_status||'not_started'])} · ${esc(reviewLabel(row(v.id)))}</small></button>`).join('')}</nav><article class="ac-panel"><span class="ac-tag">Activity ${index+1} of ${C.activities.length} · Workbook page ${a.page}</span><h2 tabindex="-1" data-heading>${esc(a.title)}</h2><p>${a.kind==='learn'?'Follow the example one step at a time. Copy the reasoning onto paper.':'Find each missing angle on paper. Write the angle fact and show your calculation.'}</p>${a.kind==='guided'?'<details><summary>Need a prompt?</summary><p>What total do the three angles make? Add the two known angles first.</p></details>':''}${a.questions.length>1?`<nav class="ac-question-nav" aria-label="Questions in this activity">${a.questions.map((q,i)=>`<button class="button" data-question="${i}" ${i===questionIndex?'aria-current="true"':''}>${q.id}</button>`).join('')}<span>One question at a time · complete all ${a.questions.length} on paper</span></nav>`:''}${[a.questions[questionIndex]].map(q=>`<section class="ac-question"><h3>${esc(q.id)} · Find x and give a reason</h3>${diagram(q)}${a.kind==='learn'?`<div class="ac-fact">${q.steps.slice(0,step+1).map(esc).join('<br>')}</div><button class="button" data-step ${step>=q.steps.length-1?'disabled':''}>Show next step</button>`:''}</section>`).join('')}<div class="ac-status"><p><strong>Your paper:</strong> ${esc(pupilLabels[r.pupil_status||'not_started'])}</p><p><strong>Teacher check:</strong> ${r.work_seen?'Work seen · ':''}${esc(labels[r.review_status||'not_checked'])}</p>${r.feedback?`<p>${esc(r.feedback)}</p>`:''}</div><label for="ac-confidence">How did that feel?</label><select id="ac-confidence"><option value="">Choose if you wish</option><option value="independent">I could do this independently</option><option value="reminder">I needed a reminder</option><option value="help">I would like some help</option></select><div class="ac-actions" style="margin-top:16px"><button class="button" data-save="in_progress" ${busy?'disabled':''}>Save my place</button><button class="button primary" data-save="ready_for_check" ${busy?'disabled':''}>My paper is ready for checking</button></div>${msg()}<div class="ac-actions"><button class="button" data-prev ${index===0?'disabled':''}>Previous</button><button class="button" data-next ${index===C.activities.length-1?'disabled':''}>Next activity →</button></div>${index===C.activities.length-1?'<p class="ac-muted">You can finish these activities before your teacher checks your paper. Ready for checking does not mean marked or secure.</p>':''}<p class="ac-muted"><a href="assets/workbooks/angles-expanded-student.pdf#page=${a.page}" target="_blank" rel="noopener">Open this page in the printable workbook</a></p></article></div>`);
      const select=host.querySelector('#ac-confidence');select.value=reflection||r.confidence||'';
      select.addEventListener('change',()=>{reflection=select.value;});
      host.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>{questionIndex=Number(b.dataset.question);render();});
      host.querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>go(Number(b.dataset.activity)));
      host.querySelector('[data-prev]').onclick=()=>go(index-1);
      host.querySelector('[data-next]').onclick=()=>go(index+1);
      host.querySelector('[data-step]')?.addEventListener('click',()=>{step++;render();});
      host.querySelector('[data-leave]')?.addEventListener('click',()=>{identity=null;progress=[];index=0;reflection='';render();});
      host.querySelectorAll('[data-save]').forEach(b=>b.onclick=async()=>{
        busy=true;error='';render();
        const update={activity_id:a.id,pupil_status:b.dataset.save,confidence:reflection||r.confidence||null};
        try{if(preview){progress=progress.filter(p=>p.activity_id!==a.id).concat({...r,...update});}else{const data=await api('progress',{...identity,...update});progress=data.progress;}}
        catch(e){error=e.message;}finally{busy=false;render();}
      });
    }
    function renderAlgebra(){
      const a=C.activities[index],r=row(a.id),qs=questions(a,r),set=r.practice_seed??null,earlier=r.reviewed_at&&(r.reviewed_practice_seed??null)!==set;
      frame(`<div class="ac-layout"><nav class="ac-panel ac-path" aria-label="Module lessons">${C.activities.map((v,i)=>`<button data-activity="${i}" ${i===index?'aria-current="step"':''}><span class="ac-path-number">${i+1}</span><span class="ac-path-label">. ${esc(v.title)}</span><small>${esc(pupilLabels[row(v.id).pupil_status||'not_started'])} · ${esc(reviewLabel(row(v.id)))}</small></button>`).join('')}</nav><article class="ac-panel"><span class="ac-tag">A-level Pure · Module 1 · Lesson ${a.lesson}</span><h2 data-heading tabindex="-1">${esc(a.title)}</h2><p>Read and explore the lesson. Then complete all five questions on paper, showing each step. Keep exact values.</p><div class="ac-actions"><button class="button primary" data-lesson>Open the lesson</button><a target="_blank" rel="noopener" href="assets/alevel-maths/edexcel-9ma0/${a.pack}-student.pdf">Existing Topic Practice PDF ↗</a></div><p><strong>Write on your paper:</strong> Lesson ${a.lesson} · ${set===null?'Selected set':'Set '+set} · Q1–Q5</p><div class="ac-actions"><button class="button" data-fresh ${busy?'disabled':''}>Fresh practice</button><button class="button" data-selected ${busy||set===null?'disabled':''}>Return to selected set</button></div><p class="ac-muted">Changing a set saves the new reference as work in progress. Earlier teacher judgements stay attached to the set that was checked.</p><div class="ac-algebra-grid">${qs.map((q,i)=>`<section class="ac-algebra-question"><h3>Q${i+1} · ${q.marks} marks</h3><p>${esc(q.prompt)}</p><div class="ac-math">${mathHtml(q.tex)}</div><details><summary>Worked solution</summary>${solution(q)}</details></section>`).join('')}</div><div class="ac-status"><p><strong>Your paper:</strong> ${esc(pupilLabels[r.pupil_status||'not_started'])}</p><p><strong>Teacher check:</strong> ${r.work_seen?'Work seen · ':''}${esc(labels[r.review_status||'not_checked'])}${earlier?' · Earlier set':''}</p>${r.feedback?`<p>${esc(r.feedback)}</p>`:''}</div><label for="ac-confidence">How did that feel?</label><select id="ac-confidence"><option value="">Choose if you wish</option><option value="independent">I could do this independently</option><option value="reminder">I needed a reminder</option><option value="help">I would like some help</option></select><div class="ac-actions"><button class="button" data-save="in_progress" ${busy?'disabled':''}>Save my place</button><button class="button primary" data-save="ready_for_check" ${busy?'disabled':''}>My paper is ready for checking</button></div>${msg()}<div class="ac-actions"><button class="button" data-prev ${index===0?'disabled':''}>Previous lesson</button><button class="button" data-next ${index===C.activities.length-1?'disabled':''}>Next lesson →</button>${identity?'<button class="button" data-leave>Leave course</button>':''}</div><p class="ac-muted">Continue at your pace. Ready for checking does not mean marked or secure.</p></article></div><dialog class="ac-lesson-dialog"><button class="button" data-close-lesson>Return to course</button><iframe title="${esc(a.title)}" allow="fullscreen" src="tools/alevel-algebra-foundations-lesson/index.html?lesson=${a.lesson}&paper=1"></iframe></dialog>`);
      const select=host.querySelector('#ac-confidence');select.value=reflection||r.confidence||'';select.onchange=()=>reflection=select.value;
      host.querySelectorAll('[data-activity]').forEach(b=>b.onclick=()=>go(Number(b.dataset.activity)));
      host.querySelector('[data-prev]').onclick=()=>go(index-1);host.querySelector('[data-next]').onclick=()=>go(index+1);
      host.querySelector('[data-lesson]').onclick=()=>host.querySelector('dialog').showModal();host.querySelector('[data-close-lesson]').onclick=()=>host.querySelector('dialog').close();
      host.querySelector('[data-leave]')?.addEventListener('click',()=>{identity=null;progress=[];index=0;render();});
      async function save(status,newSeed=set){busy=true;error='';const confidence=reflection||r.confidence||null;render();try{const update={activity_id:a.id,pupil_status:status,confidence,practice_seed:newSeed};if(preview)progress=progress.filter(p=>p.activity_id!==a.id).concat({...r,...update});else{const data=await api('progress',{...identity,...update});progress=data.progress;}}catch(e){error=e.message;}finally{busy=false;render();}}
      host.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>save(b.dataset.save));
      host.querySelector('[data-fresh]').onclick=()=>{let seed;do{seed=Math.floor(Math.random()*2147483648);}while(seed===set);save('in_progress',seed);};
      host.querySelector('[data-selected]').onclick=()=>save('in_progress',null);
    }
    function go(i){questionIndex=0;index=Math.max(0,Math.min(C.activities.length-1,i));step=0;reflection='';error='';render();host.querySelector('[data-heading]')?.focus({preventScroll:true});}
    function join(){
      frame(`<form class="ac-panel ac-join"><h2>Your next small step</h2><p>Use the course code and your private pupil code from your teacher. Keep paper and a pen beside you.</p><label>Course code<input name="join_code" autocomplete="off" maxlength="16" required value="${esc(options.code||'')}"></label><label>Private pupil code<input name="pupil_code" type="password" autocomplete="off" maxlength="16" required></label><button class="button primary" ${busy?'disabled':''}>Open my course</button>${msg()}</form>`);
      host.querySelector('form').onsubmit=async e=>{
        e.preventDefault();const values=Object.fromEntries(new FormData(e.target));busy=true;error='';
        host.querySelector('button[type=submit], form button').disabled=true;
        try{const data=await api('join',values);const joined=root.KaizenPupilCourses?.[data.assignment.course_id];if(!joined)throw Error('This course is unavailable. Ask your teacher.');C=joined;identity={...values,pupil_alias:data.pupil_alias};progress=data.progress||[];const last=progress.filter(p=>p.pupil_updated_at).sort((a,b)=>b.pupil_updated_at.localeCompare(a.pupil_updated_at))[0];index=last?Math.max(0,C.activities.findIndex(a=>a.id===last.activity_id)):0;}
        catch(e){error=e.message;}finally{busy=false;render();}
      };
    }
    async function loadReport(id){selectedPupil='';busy=true;error='';render();try{report=await api('report',{assignment_id:id},true);}catch(e){error=e.message;}finally{busy=false;render();}}
    function renderTeacher(){
      const demo=previewTeacher;
      const data=demo?{assignment:{title:'Sample pupil'},members:[{id:'sample',pupil_alias:'Sample pupil'}],progress:progress.map(p=>({...p,pupil_member_id:'sample'}))}:report;
      frame(`<article class="ac-panel"><h2>${demo?'Teacher view · Sample pupil':esc(C.math?'A-level Algebra · Teacher workspace':'Angles pilot · Teacher workspace')}</h2><p>${C.math?'Ask pupils to write the lesson, set reference, question IDs and complete working on paper.':'Ask pupils to write the question ID, their calculation and an angle fact on paper.'} Review the paper when you meet. Pupils can continue without waiting for a check.</p>${C.math?`<p>Classroom lessons: ${C.activities.map(a=>`<a target="_blank" rel="noopener" href="tools/alevel-algebra-foundations-lesson/index.html?lesson=${a.lesson}">Lesson ${a.lesson} · ${esc(a.title)}</a>`).join(' · ')}</p>`:''}${!demo?`<div class="ac-actions"><form data-create><label>Assign to an existing class <select name="class_group_id" required><option value="">Choose a class</option>${groups.filter(g=>g.is_active).map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select></label><button class="button primary" ${busy?'disabled':''}>Create course access</button></form><a href="#/class-tasks">Manage classes and private pupil codes</a></div><label>Course assignment<select data-assignment><option value="">Choose an assignment</option>${assignments.map(a=>`<option value="${esc(a.id)}" ${a.id===report?.assignment.id?'selected':''}>${esc(a.title)}${a.is_active?'':' (closed)'}</option>`).join('')}</select></label>`:''}${msg()}${data?`<h3>${esc(data.assignment.title)}</h3>${!demo?`<p><strong>Course code:</strong> ${esc(data.assignment.join_code)} · ${data.assignment.is_active?'Open':'Closed'}</p><p><a href="#/pupil-course/${esc(data.assignment.join_code)}">Open pupil course</a> · Share this link and each pupil’s existing private class code.</p>${data.assignment.is_active?'<button class="button" data-close>Close course access</button>':''}<button class="button" data-refresh>Refresh paper-check records</button>`:''}<p class="ac-muted">Ready for checking is recorded by the pupil. “Secure” is a teacher judgement, never awarded automatically.</p><label>Pupil<select data-pupil>${data.members.map(m=>`<option value="${esc(m.id)}" ${m.id===(selectedPupil||data.members[0]?.id)?'selected':''}>${esc(m.pupil_alias)} · ${data.progress.filter(p=>p.pupil_member_id===m.id&&p.pupil_status==='ready_for_check').length}/${C.activities.length} ready · ${data.progress.filter(p=>p.pupil_member_id===m.id&&p.review_status==='secure'&&!earlierSet(p)).length}/${C.activities.length} secure</option>`).join('')}</select></label><div class="ac-report">${data.members.filter(m=>m.id===(selectedPupil||data.members[0]?.id)).map(member=>`<article><h3>${esc(member.pupil_alias)}</h3>${C.activities.map(a=>{
        const r=data.progress.find(p=>p.pupil_member_id===member.id&&p.activity_id===a.id)||{};
        return `<details class="ac-review"><summary>${esc(a.title)} · ${esc(pupilLabels[r.pupil_status||'not_started'])} · ${esc(reviewLabel(r))}</summary><form data-review="${esc(member.id)}" data-id="${a.id}"><strong>${esc(a.title)}</strong>${C.math?`<p>Practice: ${r.practice_seed??'selected set'}${r.reviewed_at&&(r.reviewed_practice_seed??null)!==(r.practice_seed??null)?' · Previous judgement applies to an earlier set.':''}</p><details><summary>Questions and worked solutions for this set</summary>${questions(a,r).map((q,i)=>`<h4>Q${i+1}</h4><p>${esc(q.prompt)}</p><div class="ac-math">${mathHtml(q.tex)}</div>${solution(q)}`).join('')}</details>`:''}<p>${esc(pupilLabels[r.pupil_status||'not_started'])}${r.confidence?' · '+esc({independent:'Independent',reminder:'Needed a reminder',help:'Would like help'}[r.confidence]):''}</p><label><input type="checkbox" name="work_seen" ${r.work_seen?'checked':''}> I have seen the paper work</label><label>Teacher judgement<select name="review_status">${Object.entries(labels).map(([v,l])=>`<option value="${v}" ${v===(r.review_status||'not_checked')?'selected':''}>${l}</option>`).join('')}</select></label><label>Feedback<textarea name="feedback" maxlength="1000" rows="2">${esc(r.feedback||'')}</textarea></label><button class="button" ${busy?'disabled':''}>Save review</button></form></details>`;
      }).join('')}</article>`).join('')}</div>${!data.members.length?'<p>No active pupils in this class yet. Add pupils in the Pupil Module.</p>':''}`:''}<details><summary>Worked solutions for this chapter</summary>${C.activities.map(a=>`<h3>${esc(a.title)}</h3>${questions(a).map(q=>`<p><strong>${esc(q.id)} · ${esc(q.answer)}</strong></p>${solution(q)}`).join('')}`).join('')}<a href="${C.math?'assets/alevel-maths/edexcel-9ma0/p2-1-teacher.pdf':'assets/workbooks/angles-expanded-teacher.pdf'}" target="_blank" rel="noopener">${C.math?'Rational indices teacher pack':'Full worked teacher workbook'}</a>${C.math?' · <a href="assets/alevel-maths/edexcel-9ma0/p2-2-teacher.pdf" target="_blank" rel="noopener">Surds teacher pack</a>':''}</details></article>`);
      host.querySelector('[data-pupil]')?.addEventListener('change',e=>{selectedPupil=e.target.value;render();});
      host.querySelector('[data-create]')?.addEventListener('submit',async e=>{
        e.preventDefault();const id=new FormData(e.target).get('class_group_id');busy=true;error='';render();
        try{const data=await api('create',{class_group_id:id,course_id:C.id},true);assignments.unshift(data.assignment);report=await api('report',{assignment_id:data.assignment.id},true);}catch(e){error=e.message;}finally{busy=false;render();}
      });
      host.querySelector('[data-assignment]')?.addEventListener('change',e=>{if(e.target.value)loadReport(e.target.value);else{report=null;render();}});
      host.querySelector('[data-refresh]')?.addEventListener('click',()=>loadReport(report.assignment.id));
      host.querySelector('[data-close]')?.addEventListener('click',async()=>{busy=true;render();try{await api('close',{assignment_id:report.assignment.id},true);report.assignment.is_active=false;assignments.find(a=>a.id===report.assignment.id).is_active=false;}catch(e){error=e.message;}finally{busy=false;render();}});
      host.querySelectorAll('[data-review]').forEach(form=>form.onsubmit=async e=>{
        e.preventDefault();const f=new FormData(form),update={activity_id:form.dataset.id,pupil_member_id:form.dataset.review,review_status:f.get('review_status'),work_seen:f.has('work_seen'),feedback:f.get('feedback'),...(C.math?{practice_seed:(demo?row(form.dataset.id):data.progress.find(p=>p.pupil_member_id===form.dataset.review&&p.activity_id===form.dataset.id))?.practice_seed??null}:{})};
        if(update.review_status!=='not_checked'&&!update.work_seen){error='Confirm that you have seen the paper work before recording a judgement.';host.querySelector('[role=status]').textContent=error;return;}
        busy=true;error='';render();
        try{if(demo){const old=row(update.activity_id);progress=progress.filter(p=>p.activity_id!==update.activity_id).concat({...old,...update,...(C.math?{reviewed_practice_seed:update.practice_seed,reviewed_at:new Date().toISOString()}: {})});}else{await api('review',{assignment_id:report.assignment.id,...update},true);report=await api('report',{assignment_id:report.assignment.id},true);}}
        catch(e){error=e.message;}finally{busy=false;render();}
      });
    }
    render();
    if(teacher){busy=true;render();try{
      const results=await Promise.allSettled([api('list',{},true),options.groups()]);
      if(results[1].status==='fulfilled')groups=results[1].value.groups||[];
      if(results[0].status==='fulfilled')assignments=(results[0].value.assignments||[]).filter(a=>a.course_id===C.id);
      const failures=results.filter(r=>r.status==='rejected');if(failures.length)error=failures.map(r=>r.reason.message).join(' ');
    }finally{busy=false;render();}}
  }
  root.KaizenAnglesPilot={mount,diagram};
})(window);
