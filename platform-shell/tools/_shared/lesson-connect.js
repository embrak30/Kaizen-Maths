/* Explicit, opt-in lesson bridge. The display owns the lesson and generates practice. */
(function(root){
  'use strict';
  let adapter, revision=0, signature='', connected=false;
  const instanceId=root.crypto?.randomUUID?.()||('lesson-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  const doc=root.document;
  const click=selector=>{const button=doc.querySelector(selector);if(!button||button.disabled)return false;button.click();return true;};
  function visibleText(node){
    if(!node)return '';
    const clone=node.cloneNode(true);
    clone.querySelectorAll('script,style,template,button,#starter-timer,#reflection-timer,[hidden],[aria-hidden="true"],.reveal:not(.shown),.teacher-notes,.katex-html').forEach(n=>n.remove());
    clone.querySelectorAll('p,h1,h2,h3,h4,li,section,div').forEach(n=>n.appendChild(doc.createTextNode(' ')));
    return (clone.textContent||'').replace(/\s+/g,' ').trim().slice(0,2000);
  }
  function commonState(){
    const timer=doc.querySelector('#starter-timer,#reflection-timer');
    const timerButton=doc.querySelector('#starter-pause,#reflection-pause');
    const solution=doc.querySelector('#consistent-practice-solution[open],#practice-solution[open]');
    const status=solution?.querySelector('[data-solution-status]')?.textContent||'';
    const starterAnswers=[...doc.querySelectorAll('#stage [data-starter-answer]')].map((b,index)=>({index,question:visibleText(b.closest('.getting-started-card')),showing:b.getAttribute('aria-expanded')==='true'}));
    return {timer:timer?{text:timer.textContent,running:/^Pause/.test(timerButton?.textContent||'')}:null,starterAnswers,
      solution:solution?{open:true,status,working:visibleText(solution.querySelector('.consistent-solution-body')||solution.querySelector('#practice-solution-body'))}:null};
  }
  function state(){
    if(!adapter)return null;
    const data={...adapter.getState(),...commonState()};
    // Clock ticks are displayed, but do not invalidate a teacher's navigation command.
    const next=JSON.stringify({...data,timer:data.timer?{running:data.timer.running}:null});
    if(next!==signature){signature=next;revision++;}
    return {version:1,instanceId,revision,...data};
  }
  function notify(){if(adapter)doc.dispatchEvent(new CustomEvent('kaizen:lesson-state'));}
  function setConnected(value){
    connected=Boolean(value);
    const button=doc.querySelector('#notes-button');
    if(button)button.hidden=connected;
    if(connected)doc.querySelector('#teacher-notes[open]')?.close();
  }
  function command(action,payload={},target){
    const current=state();
    if(!current||!target||target.instanceId!==instanceId||target.revision!==current.revision)return {ok:false,message:'The lesson has changed. Controls refreshed; try again.'};
    let ok=false;
    const solution=doc.querySelector('#consistent-practice-solution[open],#practice-solution[open]');
    // Notes are deliberately not a command: their text is read only on the remote.
    if(action==='lesson-close-solution'){if(solution){solution.close();ok=true;}}
    else if(action==='lesson-timer-toggle')ok=click('#starter-pause,#reflection-pause');
    else if(action==='lesson-timer-reset')ok=click('#starter-reset,#reflection-reset');
    else if(action==='lesson-starter-answer'){
      const index=payload.questionIndex;
      if(Number.isInteger(index)&&index>=0){const b=doc.querySelectorAll('#stage [data-starter-answer]')[index];if(b){b.click();ok=true;}}
    }else if(solution&&['lesson-reveal','lesson-back','lesson-show-all','lesson-hide-working'].includes(action)){
      const name={'lesson-reveal':'next','lesson-back':'back','lesson-show-all':'all','lesson-hide-working':'reset'}[action];
      const button=solution.querySelector('[data-solution-action="'+name+'"]');if(button&&!button.disabled){button.click();ok=true;}
    }else{
      if(solution)solution.close();
      ok=adapter.run(action,payload)===true;
    }
    notify();return {ok,message:ok?'Applied to the classroom display.':'That control is not available on this lesson page.'};
  }
  function register(value){
    if(adapter)throw Error('Only one lesson connection may be registered.');
    adapter=value;
    const safeNotes=()=>{if(connected)doc.querySelector('#teacher-notes[open]')?.close();};
    doc.addEventListener('click',()=>root.queueMicrotask(()=>{safeNotes();notify();}));
    doc.addEventListener('keyup',notify);
    doc.addEventListener('change',notify);
    root.KaizenLessonRemote=Object.freeze({getState:state,command,setConnected});
    notify();
  }
  root.KaizenLessonConnect=Object.freeze({register,visibleText});
})(window);
