/* Optional existing demonstrations. Lesson state and generated questions remain owned by the player. */
(function(root){'use strict';
const routes=Object.freeze({
 'triangle-angles-lesson':{tool:'angles',proof:'triangle-sum'},
 'parallel-angles-lesson':{tool:'angles',proof:'reason_parallel'},
 'polygon-angles-lesson':{tool:'angles',proof:'triangle-sum'},
 'circle-angles-lesson':{tool:'angles',proof:'circle_chain'},
 'algebra-inverse-equations-lesson':{tool:'balance',mode:'twoStep'},
 'algebra-both-sides-lesson':{tool:'balance',mode:'bothSides'},
 'algebra-equation-brackets-lesson':{tool:'balance',mode:'twoStep'},
 'algebra-forming-equations-lesson':{tool:'balance',mode:'picture'},
 'pythagoras-lesson':{tool:'pythagoras',method:'dissection'},
 'pythagoras-applications-lesson':{tool:'pythagoras',method:'dissection'}
});
const tools=Object.freeze({angles:{path:'../formal-geometric-proof/explainer.html',title:'Geometric angle proofs'},balance:{path:'../equation-balance-models/index.html',title:'Equation Balance Models'},pythagoras:{path:'../pythagoras-proof/index.html',title:'Pythagoras: the full moving proof'}});
function resolve(slug,slide={}){const entry=routes[slug];if(!entry||slide.bookend)return null;const config={...entry},name=(slide.name+' '+slide.title).toLowerCase();if(config.tool==='angles'){if(slug==='triangle-angles-lesson'&&/isosceles|equal sides/.test(name))config.proof='isosceles-theorem';if(slug==='circle-angles-lesson'){if(/cyclic|opposite/.test(name))config.proof='reason_cyclic';else if(/tangent|contact/.test(name))config.proof='reason_tangent';}}if(config.tool==='balance'){if(/negative.*x|minus.*x/.test(name))config.mode='negativeX';else if(/negative constant/.test(name))config.mode='negativeConstant';}return {...tools[config.tool],...config};}
function source(config,href=root.location.href){const url=new URL(config.path,href);url.searchParams.set('v','lesson-explorers-1');url.searchParams.set('lessonEmbed','1');for(const key of ['proof','mode','method'])if(config[key])url.searchParams.set(key,config[key]);return url.href;}
const frames=new Map();let dialog,active,opener,current;
function pause(frame){try{frame?.contentWindow?.postMessage({type:'kaizen:explorer-pause'},root.location.origin);}catch{}}
function ensureDialog(){if(dialog)return;dialog=document.createElement('dialog');dialog.id='lesson-explorer';dialog.setAttribute('aria-labelledby','lesson-explorer-title');dialog.innerHTML='<header class="lesson-explorer-header"><div><span>EXPLORE THE IDEA</span><h2 id="lesson-explorer-title"></h2></div><button type="button" id="lesson-explorer-return">← Return to lesson</button></header><div class="lesson-explorer-body"><p class="lesson-explorer-status" role="status">Opening the demonstration…</p></div>';
 document.body.appendChild(dialog);dialog.querySelector('#lesson-explorer-return').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{pause(active);if(active){active.hidden=true;active.inert=true;}opener?.setAttribute('aria-expanded','false');if(opener?.isConnected)opener.focus({preventScroll:true});});
 root.addEventListener('message',event=>{if(event.origin!==root.location.origin||event.source!==active?.contentWindow)return;if(event.data?.type==='kaizen:explorer-ready')dialog.querySelector('.lesson-explorer-status').hidden=true;if(event.data?.type==='kaizen:explorer-close'&&dialog.open)dialog.close();});
 root.addEventListener('pagehide',()=>{frames.forEach(pause);});
}
function open(){if(!current?.config||current.enabled===false)return;current.pause?.();ensureDialog();opener=document.getElementById('lesson-explore-button');const url=source(current.config);dialog.querySelector('#lesson-explorer-title').textContent=current.config.title;const body=dialog.querySelector('.lesson-explorer-body'),status=dialog.querySelector('.lesson-explorer-status');frames.forEach(frame=>{pause(frame);frame.hidden=true;frame.inert=true;});active=frames.get(url);
 if(!active){active=document.createElement('iframe');active.title=current.config.title;active.className='lesson-explorer-frame';active.src=url;active.setAttribute('allowfullscreen','');active.addEventListener('load',event=>{if(event.currentTarget===active)status.hidden=true;});active.addEventListener('error',()=>{status.hidden=false;status.textContent='The demonstration could not load. Close this view and try again.';});body.appendChild(active);frames.set(url,active);status.hidden=false;status.textContent='Opening the demonstration…';}else status.hidden=true;
 active.hidden=false;active.inert=false;dialog.showModal();opener?.setAttribute('aria-expanded','true');dialog.querySelector('#lesson-explorer-return').focus({preventScroll:true});
}
function present(stage,{slide,pause:pauseLesson,enabled=true}={}){const slug=root.location.pathname.split('/').filter(Boolean).at(-2),config=resolve(slug,slide);let button=document.getElementById('lesson-explore-button');if(!config){button?.remove();current=null;return;}current={config,pause:pauseLesson,enabled};if(!button){button=document.createElement('button');button.id='lesson-explore-button';button.type='button';button.className='lesson-explore-button';button.textContent='Explore the idea';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','lesson-explorer');button.setAttribute('aria-expanded','false');button.onclick=open;const anchor=document.getElementById('outline-button'),footer=document.querySelector('.lesson-shell>.controls');if(anchor)anchor.before(button);else footer?.appendChild(button);}button.disabled=!enabled;button.title=config.title;}
root.KaizenLessonExplorers=Object.freeze({present,resolve,source,routes});
})(window);
