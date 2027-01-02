/* Teacher-only controller markup for the opt-in lesson Connect pilot. */
(function(root){
  'use strict';
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function math(tex){if(!tex)return '';try{return '<div class="lesson-remote-math">'+root.katex.renderToString(String(tex),{displayMode:true,throwOnError:false,trust:false})+'</div>';}catch{return '<p>'+esc(tex)+'</p>';}}
  function pending(session){return Boolean(session?.last_command?.action?.startsWith('lesson-')&&session.last_command.id!==session.display_state?.lessonReceipt?.id);}
  function html(session){
    const state=session.display_state||{},L=state.lesson,waiting=pending(session),receipt=state.lessonReceipt;
    if(!L)return '';
    const button=(action,label,disabled=false,extra='')=>'<button class="button" type="button" data-remote-command="'+action+'" data-lesson-command '+extra+((waiting||disabled)?' disabled':'')+'>'+label+'</button>';
    const solution=L.solution,parts=(solution?.status||'').match(/(\d+)\s*\/\s*(\d+)/),shown=parts?Number(parts[1]):solution?0:L.revealed,total=parts?Number(parts[2]):solution?0:L.revealCount;
    return `<div class="lesson-remote-brand"><strong>Kaizen Maths</strong><a href="#/">Home</a></div><section class="lesson-remote" aria-label="Lesson remote controls">
      <header><span class="eyebrow">READY-TO-TEACH · LESSON REMOTE</span><h3>${esc(L.slideTitle)}</h3><p>Page ${L.slideIndex+1} of ${L.slideCount} · ${solution?'Worked solution':`Step ${shown} of ${total}`}</p></header>
      <p class="lesson-remote-feedback" role="status">${waiting?'Waiting for the classroom display…':receipt?.ok===false?esc(receipt.message):'Controls follow the classroom display.'}</p>
      <div class="lesson-remote-navigation">${button('lesson-back','← Back a step',!solution&&!L.slideIndex&&!shown)}${button('lesson-reveal','Reveal next step →',shown>=total)}${button('lesson-next','Next page →',L.slideIndex>=L.slideCount-1)}${button('lesson-start','Start of lesson')}</div>
      <label class="lesson-remote-map">Lesson map<select data-remote-lesson-page ${waiting?'disabled':''}>${(L.map||[]).map(s=>`<option value="${s.index}" ${s.index===L.slideIndex?'selected':''}>${s.index+1}. ${esc(s.title)}</option>`).join('')}</select></label>
      ${solution?`<section class="lesson-remote-question"><h4>Projected worked solution</h4><p>${esc(solution.status)}</p><p>${esc(solution.working)}</p>${button('lesson-close-solution','Close worked solution')}</section>`:L.question&&!L.practice?.length?`<section class="lesson-remote-question"><h4>Current question</h4><p>${esc(L.question.prompt)}</p>${math(L.question.tex)}</section>`:!L.practice?.length?`<p class="lesson-remote-page-text">${esc(L.pageText)}</p>`:''}
      ${L.starterAnswers?.length?`<div class="lesson-remote-questions">${L.starterAnswers.map(q=>`<section><h4>Getting Started · Question ${q.index+1}</h4><p>${esc(q.question)}</p>${button('lesson-starter-answer',q.showing?'Hide answer':'Show answer',false,`data-question-index="${q.index}"`)}</section>`).join('')}</div>`:''}
      ${L.practice?.length?`<section class="lesson-remote-practice"><h4>Practice on the classroom display</h4>${L.practiceKey?`<p class="lesson-remote-reference">Reference: ${esc(L.practiceKey)}</p>`:''}<div class="lesson-remote-actions">${L.canFresh?button('lesson-fresh','Fresh practice'):''}${L.canOriginal?button('lesson-original','Original practice'):''}</div>${L.practice.map(q=>`<article><h4>Question ${q.index+1}</h4><p>${esc(q.question)}</p>${math(q.tex)}<div class="lesson-remote-actions">${q.canOpenWorking?button('lesson-practice-open','Open worked solution',false,`data-question-index="${q.index}"`):''}${button('lesson-practice-answer',q.answerShowing?'Hide answer':'Show answer',false,`data-question-index="${q.index}"`)}</div></article>`).join('')}</section>`:''}
      ${total?`<div class="lesson-remote-actions">${button('lesson-show-all','Show complete working')}${button('lesson-hide-working','Hide working')}</div>`:''}
      ${L.working?.length&&!solution?`<section class="lesson-remote-working"><h4>Working revealed on the display</h4>${L.working.map(s=>'<div><p>'+esc(s.text)+'</p>'+math(s.tex)+'</div>').join('')}</section>`:''}
      ${L.timer?`<section class="lesson-remote-timer"><span>Lesson timer <strong data-lesson-timer-value>${esc(L.timer.text)}</strong></span>${button('lesson-timer-toggle',L.timer.running?'Pause timer':'Start / resume timer')}${button('lesson-timer-reset','Reset timer')}</section>`:''}
      <details class="lesson-remote-notes"><summary>Teacher notes · remote only</summary><p>${esc(L.notes)}</p></details>
    </section>`;
  }
  root.KaizenLessonRemoteUI=Object.freeze({html,pending});
})(window);
