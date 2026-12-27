/* Common classroom actions and the reflection choice board. */
(function(root){
  'use strict';
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let stopTimer=()=>{};

  function reflectionSlide(){
    return {
      name:'Exit ticket: Reflect on your learning',
      title:'Choose a reflection to write in your notebook',
      lead:'Choose a colour together, then use an example from today’s work to explain your thinking.',
      steps:0,
      note:'These are the prompts from the Maths Exit Ticket Choice Board. Let a student or the class choose, then allow time for individual writing. Look for an explanation supported by a specific example. Use the responses to plan the next lesson.',
      content:()=>'<section id="lesson-reflection"><div class="reflection-board" aria-label="Exit Ticket Choice Board">'+root.KaizenExitTickets.prompts.map(([title],index)=>
        '<button class="reflection-choice" data-ticket="'+index+'" style="background:'+root.KaizenExitTickets.colour(index)+'"><span>'+(index+1)+'</span>'+escapeHtml(title)+'</button>').join('')+
        '</div><div class="reflection-writing" hidden><p class="eyebrow">EXIT TICKET · WRITE IN YOUR NOTEBOOK</p><h2 id="reflection-title"></h2><p id="reflection-prompt"></p><p class="reflection-evidence">Use an example, a method or a corrected mistake from this lesson to support your answer.</p><div class="reflection-actions"><button id="reflection-back">Choose another prompt</button><span id="reflection-timer" role="timer" aria-label="Writing time remaining">5:00</span><button id="reflection-pause">Pause timer</button><button id="reflection-reset">Reset timer</button></div></div></section>'
    };
  }

  function bind(stage){
    stopTimer();
    stopTimer=()=>{};
    const board=stage.querySelector('.reflection-board');
    if(!board)return;
    const writing=stage.querySelector('.reflection-writing');
    let remaining=300,interval=null;
    const clock=stage.querySelector('#reflection-timer');
    const pause=stage.querySelector('#reflection-pause');
    function display(){clock.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');}
    function halt(){if(interval!==null)root.clearInterval(interval);interval=null;}
    function start(){
      halt();
      if(remaining===0)remaining=300;
      pause.textContent='Pause timer';
      interval=root.setInterval(()=>{
        remaining=Math.max(0,remaining-1);
        display();
        if(remaining===0){halt();pause.textContent='Start timer';}
      },1000);
    }
    stopTimer=halt;
    board.querySelectorAll('[data-ticket]').forEach(button=>button.onclick=()=>{
      const [title,prompt]=root.KaizenExitTickets.prompts[Number(button.dataset.ticket)];
      stage.querySelector('#reflection-title').textContent=title;
      stage.querySelector('#reflection-prompt').textContent=prompt;
      board.hidden=true;writing.hidden=false;
      remaining=300;display();start();
      stage.querySelector('#reflection-title').setAttribute('tabindex','-1');
      stage.querySelector('#reflection-title').focus();
    });
    stage.querySelector('#reflection-back').onclick=()=>{
      halt();writing.hidden=true;board.hidden=false;
      board.querySelector('button').focus();
    };
    pause.onclick=()=>{if(interval===null)start();else{halt();pause.textContent='Resume timer';}};
    stage.querySelector('#reflection-reset').onclick=()=>{halt();remaining=300;display();pause.textContent='Start timer';};
  }

  function install({restart,keyIdeas}){
    const controls=document.querySelector('.controls');
    const start=document.createElement('button');
    start.type='button';start.id='lesson-start';start.textContent='Start';
    start.setAttribute('aria-label','Go to the start of this lesson');
    start.onclick=restart;
    controls.insertBefore(start,document.getElementById('outline-button'));
    const bulb=document.createElement('button');
    bulb.type='button';bulb.id='lesson-key-idea';bulb.textContent='💡 Key idea';
    bulb.setAttribute('aria-controls','lesson-key-idea-dialog');
    controls.insertBefore(bulb,document.getElementById('outline-button'));
    const dialog=document.createElement('dialog');
    dialog.id='lesson-key-idea-dialog';
    dialog.innerHTML='<button class="close" type="button" aria-label="Close key idea">×</button><p class="eyebrow">KEY IDEA · FOR YOUR NOTEBOOK</p><h2 id="key-idea-title"></h2><div id="key-idea-body"></div><p>Write the key idea in your own words and add an example from your work.</p>';
    document.body.appendChild(dialog);
    dialog.querySelector('button').onclick=()=>dialog.close();
    bulb.onclick=()=>{
      const idea=keyIdeas();
      dialog.querySelector('#key-idea-title').textContent=idea.title;
      dialog.querySelector('#key-idea-body').innerHTML=idea.html;
      dialog.showModal();
    };
    root.addEventListener('pagehide',()=>stopTimer());
  }
  root.KaizenLessonSupport=Object.freeze({reflectionSlide,bind,install});
})(window);
