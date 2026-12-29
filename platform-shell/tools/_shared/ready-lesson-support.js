/* Common classroom actions and the reflection choice board. */
(function(root){
  'use strict';
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let stopTimer=()=>{};

  const palette=['#cf3553','#8b48b6','#dc7621','#258655','#3664ba','#b58a17','#ae3980','#5264a3','#39785d'];
  const colourNames=['red','purple','orange','green','blue','gold','pink','indigo','forest green'];
  let previousDraw=[];
  function sampleNine(){const pool=root.KaizenExitTickets.prompts.map((_,i)=>i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}const ids=pool.slice(0,9);if(previousDraw.length===9&&ids.every(id=>previousDraw.includes(id)))[ids[8],pool[9]]=[pool[9],ids[8]];previousDraw=[...ids];return ids;}
  function boardHtml(){const ids=sampleNine(),colours=palette.map((colour,i)=>({colour,name:colourNames[i]}));for(let i=colours.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[colours[i],colours[j]]=[colours[j],colours[i]];}return ids.map((id,i)=>'<button type="button" class="reflection-choice" data-ticket="'+id+'" style="background:'+colours[i].colour+'" aria-label="Choose the '+colours[i].name+' circle"></button>').join('');}
  function reflectionSlide(){
    return {
      name:'Thinking About Thinking',title:'Thinking About Thinking',lead:'Choose a colour. Reflect on today’s learning and support your ideas with an example.',steps:0,bookend:'finish',questionFirst:'manual',
      note:'Nine questions are sampled from the existing 42-question Exit Ticket Choice Board each time this page opens. The colours do not identify the questions. Invite a choice, allow individual writing, then decide whether sharing would help. The five-minute timer can be paused or reset.',
      content:()=>'<section id="lesson-reflection"><div class="reflection-board" role="group" aria-label="Choose one of nine colours">'+boardHtml()+'</div><div class="reflection-writing" hidden><p class="eyebrow">THINKING ABOUT THINKING · WRITE IN YOUR NOTEBOOK</p><h2 id="reflection-title"></h2><p id="reflection-prompt"></p><p class="reflection-evidence">Use an example, a method or a change in your thinking to support your answer.</p><div class="reflection-actions"><button id="reflection-back">Choose another colour</button><span id="reflection-timer" role="timer" aria-label="Writing time remaining">5:00</span><button id="reflection-pause">Pause timer</button><button id="reflection-reset">Reset timer</button></div></div></section>'
    };
  }

  function bind(stage){
    stopTimer();
    stopTimer=()=>{};
    stage.classList.toggle('lesson-bookend',!!stage.querySelector('.getting-started-grid,#lesson-reflection'));
    stage.querySelectorAll('[data-starter-answer]').forEach(button=>button.onclick=()=>{const answer=stage.querySelector('#'+button.getAttribute('aria-controls')),show=answer.hidden;answer.hidden=!show;button.setAttribute('aria-expanded',String(show));button.textContent=show?'Hide answer':'Show answer';});
    const starterClock=stage.querySelector('#starter-timer');
    if(starterClock){
      let seconds=300, interval=null, deadline=0;
      const button=stage.querySelector('#starter-pause');
      const display=()=>{starterClock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');};
      const halt=()=>{if(interval!==null)root.clearInterval(interval);interval=null;};
      stopTimer=halt;
      button.onclick=()=>{
        if(interval!==null){seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));halt();display();button.textContent='Resume timer';return;}
        if(seconds===0)seconds=300;
        deadline=Date.now()+seconds*1000;button.textContent='Pause timer';
        interval=root.setInterval(()=>{seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));display();if(!seconds){halt();button.textContent='Start timer';}},250);
      };
      stage.querySelector('#starter-reset').onclick=()=>{halt();seconds=300;display();button.textContent='Start timer';};
    }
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
    function bindChoices(){board.querySelectorAll('[data-ticket]').forEach(button=>button.onclick=()=>{
      const [title,prompt]=root.KaizenExitTickets.prompts[Number(button.dataset.ticket)];
      stage.querySelector('#reflection-title').textContent=title;
      stage.querySelector('#reflection-prompt').textContent=prompt;
      board.hidden=true;writing.hidden=false;
      remaining=300;display();start();
      stage.querySelector('#reflection-title').setAttribute('tabindex','-1');
      stage.querySelector('#reflection-title').focus();
    });}
    bindChoices();
    stage.querySelector('#reflection-back').onclick=()=>{
      halt();writing.hidden=true;board.innerHTML=boardHtml();bindChoices();board.hidden=false;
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
    root.addEventListener('pageshow',event=>{if(event.persisted)restart();});
  }
  root.KaizenLessonSupport=Object.freeze({reflectionSlide,bind,install,sampleNine});
})(window);
