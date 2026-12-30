/* Shared practice solution controls. Each lesson keeps its own questions and explanations. */
(function(root){'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function math(tex){if(/[\u0000-\u001f]/.test(tex))throw Error('Control character in practice mathematics');return '<div class="consistent-math">'+root.katex.renderToString(tex,{displayMode:true,throwOnError:true,strict:'error'})+'</div>';}
/* Opt-in classroom layout: preserve authored mathematics while stacking long comparisons/sums. */
function stepLayout(tex){
 let brace=0,env=0,round=0,start=0;const parts=[];
 for(let i=0;i<tex.length;i++){
  const begin=tex.slice(i).match(/^\\begin\{[^}]+\}/),end=tex.slice(i).match(/^\\end\{[^}]+\}/);
  if(begin){env++;i+=begin[0].length-1;continue;}if(end){env--;i+=end[0].length-1;continue;}
  if(tex[i]==='\\'&&(tex[i+1]==='{'||tex[i+1]==='}')){i++;continue;}
  if(tex[i]==='{')brace++;if(tex[i]==='}')brace--;if(tex[i]==='(')round++;if(tex[i]===')')round--;
  if(!brace&&!env&&!round&&!tex.includes('\\left')&&tex.startsWith('\\qquad',i)&&!/[A-Za-z]/.test(tex[i+6]||'')){parts.push(tex.slice(start,i).trim());start=i+6;i+=5;}
 }
 if(parts.length){parts.push(tex.slice(start).trim());if(parts.every(Boolean))return '\\begin{gathered}'+parts.join('\\\\')+'\\end{gathered}';}
 const reference=tex.match(/^(1\\text\{ cm on plan\})=(\d+\\text\{ cm in reality\})$/);if(reference)return '\\begin{aligned}&'+reference[1]+'\\\\&='+reference[2]+'\\end{aligned}';
 const equation=tex.match(/^([0-9.+]+)=([0-9.]+(?:\\text\{[^}]*\}(?:\^[23])?)?)$/);
 if(equation){const terms=equation[1].split('+');if((terms.length>4||terms.length===4&&tex.length>20)&&terms.every(t=>/^\d+(?:\.\d+)?$/.test(t))){const rows=[],chunk=terms.length===4?2:4;for(let i=0;i<terms.length;i+=chunk)rows.push((i?'{}+':'')+terms.slice(i,i+chunk).join('+'));rows.push('='+equation[2]);return '\\begin{aligned}&'+rows.join('\\\\&')+'\\end{aligned}';}}
 return tex;
}
function stepMath(tex){const layout=stepLayout(tex);return math(layout).replace('class="consistent-math"','class="consistent-math classroom-step-math'+(layout!==tex?' is-stacked':'')+'"');}
/* Opt-in geometry fit for classroom engines with fixed controls and a measured stage. */
let fitTarget=null,fitListening=false;
function fitStage(stage){
 fitTarget=stage;const displays=Array.from(stage.querySelectorAll('.area-display'));displays.forEach(n=>n.style.removeProperty('height'));
 if(root.innerWidth>850)for(let pass=0;pass<3;pass++){const excess=stage.scrollHeight-stage.clientHeight;if(excess<=1)break;let changed=false;for(const n of displays){const current=n.getBoundingClientRect().height,next=Math.max(170,current-excess-2);if(next<current-1){n.style.height=next+'px';changed=true;}}if(!changed)break;}
 if(!fitListening){fitListening=true;let queued=false;const resize=()=>{if(queued)return;queued=true;root.requestAnimationFrame(()=>{queued=false;if(fitTarget?.isConnected)fitStage(fitTarget);});};root.addEventListener('resize',resize);root.document.fonts?.addEventListener('loadingdone',resize);}
}
const text=s=>'<p>'+esc(s)+'</p>',frac=(a,b)=>'\\frac{'+a+'}{'+b+'}',gcd=(a,b)=>b?gcd(b,a%b):a;
function fractionSteps(p,{picture}={}){
 const q=p.q,steps=[];const add=(s,tex)=>steps.push(text(s)+(tex?math(tex):''));
 if(q?.steps){for(const s of q.steps)steps.push((s.title?'<h3>'+esc(s.title)+'</h3>':'')+text(s.text)+(s.tex?math(s.tex):''));}
 else if(q&&['*','/'].includes(q.op)){
  const c=q.op==='/'?q.d:q.c,d=q.op==='/'?q.c:q.d;
  if(q.b===1||q.d===1)add('Write any whole-number factor or divisor with denominator 1.',frac(q.a,q.b)+(q.op==='/'?'\\div':'\\times')+frac(q.c,q.d));
  if(q.op==='/')add('Keep the first fraction. Multiply by the reciprocal of the divisor.',frac(q.a,q.b)+'\\times'+frac(q.d,q.c));
  add('Multiply the numerators.',q.a+'\\times'+c+'='+q.N);add('Multiply the denominators.',q.b+'\\times'+d+'='+q.D);
  add('Write the product as a fraction.',frac(q.N,q.D));
  add(q.g>1?'Divide numerator and denominator by the same common factor, '+q.g+'.':'The numerator and denominator have no common factor greater than 1.',frac(q.N,q.D)+'='+q.answerTex);
  if(q.mixedTex)add('Rename the improper fraction as a mixed number.',q.answerTex+'='+q.mixedTex);
 }
 else if(q&&['+','-'].includes(q.op)){
  add('Identify the whole and the unit size of each fraction.',q.sourceTex);
  add(q.b===q.d?'The denominators already match: the pieces have the same size.':'Use equivalent fractions to make the unit sizes match.',q.commonTex);
  add(q.op==='+'?'Count the equal-sized pieces being joined.':'Count the equal-sized pieces that remain.',q.na+(q.op==='+'?'+':'-')+q.nb+'='+q.total);
  add('Keep the denominator: it names the size of one piece.',q.resultTex);
  add('Simplify without changing the amount.',q.resultTex+'='+q.simplestTex);
 }
 else if(Array.isArray(p.rows)){
  const d=p.rows.reduce((d,f)=>d/gcd(d,f.n)*f.n,1);
  add('Compare fractions of the same-sized whole.');
  add('Use a common denominator so every piece has the same size.',p.rows.map(f=>frac(f.a,f.n)+'='+frac(f.a*(d/f.n),d)).join('\\qquad'));
  add('Compare the numerators now that the unit sizes match.');add(p.answer,p.tex);
 }
 else if(Number.isInteger(p.k)){
  add('Keep the same-sized whole and identify the original equal parts.',frac(p.a,p.n));
  if(p.kind==='starter')add('Count the selected parts out of all the equal parts.',p.tex);
  else if(p.kind==='group'){
   add('Group '+p.k+' small equal parts into each larger part.',frac(p.b,p.d));add('Divide both numbers by '+p.k+'.',frac(p.b,p.d)+'='+frac(p.a,p.n));
  }else if(p.kind==='compare'){
   add('Split each original part into '+p.k+' equal smaller parts.',frac(p.a,p.n)+'='+frac(p.a*p.k,p.n*p.k));
   add('Compare the renamed numerator with the other numerator.',frac(p.a*p.k,p.d)+(p.equivalent?'=':'\\ne')+frac(p.b,p.d));
  }else{
   add('Split each original part into '+p.k+' equal smaller parts.');
   add('Multiply the selected-part count by '+p.k+'.',p.a+'\\times'+p.k+'='+p.b);
   add('Multiply the total-part count by the same factor.',p.n+'\\times'+p.k+'='+p.d);
   add(p.kind==='error'?'Multiplying both counts preserves the amount; adding one to both does not.':'The amount stays the same while its name changes.',frac(p.a,p.n)+'='+frac(p.b,p.d));
  }
  add(p.answer);
 }
 else{
  add('Identify the whole before naming its parts.');
  if(p.kind==='whole'){
   add('Each whole is divided into '+p.n+' equal parts. One part of each has the same fraction name.',frac(1,p.n));add('Compare the sizes of the two wholes. The same fraction of different-sized wholes need not be the same amount.');
  }else if(p.equal===false){
   add('Compare the sizes of the parts, not just how many parts there are.');add('These parts are unequal. A denominator must count equal parts of the whole.');
  }else{
   add('Divide the whole into '+p.n+' equal parts.');
   const selected=p.count??p.shaded?.length??1;
   add(p.kind==='build'?'Select '+selected+' of those equal parts.':'Count '+selected+' selected parts out of '+p.n+' equal parts.',frac(selected,p.n));
   if(p.kind==='missing')add('Find how many equal parts are still needed.',p.n+'-'+selected+'='+(p.n-selected));
   if(p.kind==='error')add('The denominator counts all the equal parts, including the unshaded parts.');
  }
  add(p.answer,p.tex);
 }
 // The existing model is supporting evidence, not the opening question or an early answer.
 if(picture)steps.splice(Math.min(1,steps.length),0,picture(p));
 return steps;
}
function countingSteps(p){const M=root.KaizenPrimaryManipulatives,steps=[];
 if(p.kind==='count'){
  if(!p.n)steps.push(M.collectionHTML(0),text('There are no objects to count. The number is 0.'));
  else{steps.push(text('Count each object once, keeping track of the objects already counted.'));for(let i=1;i<=p.n;i++)steps.push(M.collectionHTML(p.n,{counted:i,scatter:p.scatter})+text('Count: '+i));}
 }else if(p.kind==='compare'){
  const paired=Math.min(p.a,p.b);steps.push(text('Match one counter in A with one counter in B.'));
  steps.push(text(paired+' pairs can be made.'));steps.push(math('\\text{A}: '+p.a+'\\qquad\\text{B}: '+p.b));steps.push(text(p.a===p.b?'Every counter has a partner: the amounts are equal.':Math.abs(p.a-p.b)+' counters in '+(p.a>p.b?'A':'B')+' have no partner.'));
 }else if(p.kind==='ten'){
  steps.push(M.tenFramesHTML(p.n,'red',1)+text('The whole frame has ten equal places.'));steps.push(text(p.n+' places are full.'));steps.push(math('10-'+p.n+'='+(10-p.n)));steps.push(math(p.n+'+'+(10-p.n)+'=10'));
 }else{
  const d=M.decompose(p.n);steps.push(M.baseTenHTML(p.n,{hundreds:false}));steps.push(text(d.tens+' tens: each ten is worth ten ones.')+math(d.tens+'\\times10='+d.tens*10));steps.push(text(d.ones+' individual ones remain.'));steps.push(math(p.n+'='+d.tens*10+'+'+d.ones));
 }
 steps.push(text(p.working));return steps;
}
function controls(body,nodes,{single=false,final=[],complete=''}={}){
 let shown=0,completeOpen=false;const full=document.createElement('div');full.className='consistent-complete';full.innerHTML=complete;if(full.firstElementChild?.matches('.story-question'))full.firstElementChild.remove();full.hidden=true;body.appendChild(full);const nav=document.createElement('div');nav.className='consistent-solution-controls';nav.innerHTML='<button data-solution-action="back">← Back a step</button><button data-solution-action="next">Next step →</button><button data-solution-action="reset">Reset working</button><button data-solution-action="all">Complete solution</button><span data-solution-status role="status" aria-live="polite"></span>';
 const render=()=>{full.hidden=!completeOpen;nodes.forEach((node,i)=>{node.hidden=completeOpen||(single?i!==shown-1:i>=shown);node.toggleAttribute('hidden',node.hidden);node.inert=node.hidden;node.setAttribute('aria-hidden',String(node.hidden));});body.querySelectorAll('.solution-phase').forEach((phase,i)=>phase.hidden=i>0&&![...phase.querySelectorAll('[data-practice-solution-step]')].some(n=>!n.hasAttribute('hidden')));final.forEach(n=>{n.hidden=shown<nodes.length||completeOpen;n.inert=n.hidden;n.setAttribute('aria-hidden',String(n.hidden));});nav.querySelector('[data-solution-action="back"]').disabled=!shown;nav.querySelector('[data-solution-action="next"]').disabled=shown===nodes.length;nav.querySelector('[data-solution-status]').textContent=shown+' / '+nodes.length+' steps';};
 nav.querySelector('[data-solution-action="next"]').onclick=()=>{completeOpen=false;shown=Math.min(nodes.length,shown+1);render();nodes[shown-1]?.scrollIntoView({block:'nearest'});};nav.querySelector('[data-solution-action="back"]').onclick=()=>{completeOpen=false;shown=Math.max(0,shown-1);render();if(shown)nodes[shown-1].scrollIntoView({block:'nearest'});else body.scrollTop=0;};nav.querySelector('[data-solution-action="reset"]').onclick=()=>{completeOpen=false;shown=0;render();body.scrollTop=0;};nav.querySelector('[data-solution-action="all"]').onclick=()=>{shown=nodes.length;completeOpen=!!complete;render();body.scrollTop=0;};
 body.parentElement.appendChild(nav);render();return nav;
}
function open({question='',steps=[],answer='',single=false,complete=''}){
 let dialog=document.getElementById('consistent-practice-solution');if(!dialog){dialog=document.createElement('dialog');dialog.id='consistent-practice-solution';dialog.setAttribute('aria-labelledby','consistent-solution-title');document.body.appendChild(dialog);}
 dialog.innerHTML='<header><h2 id="consistent-solution-title">Worked solution</h2><button class="close" aria-label="Close worked solution">×</button></header><div class="consistent-solution-body"><div class="consistent-question">'+question+'</div><div class="consistent-solution-steps">'+steps.map((s,i)=>'<section data-practice-solution-step="'+i+'">'+s+'</section>').join('')+'</div><div class="consistent-final-answer">'+answer+'</div></div>';
 dialog.querySelectorAll('[data-zoom]').forEach(b=>b.remove());const body=dialog.querySelector('.consistent-solution-body');controls(body,[...body.querySelectorAll('[data-practice-solution-step]')],{single,complete,final:[body.querySelector('.consistent-final-answer')]});dialog.querySelector('.close').onclick=()=>dialog.close();dialog.showModal();return dialog;
}
function enhance(dialog){
 const body=dialog?.querySelector('#practice-solution-body,#solution-body');if(!body)return;
 dialog.querySelector('.consistent-solution-controls')?.remove();dialog.classList.add('consistent-practice-enhanced');let tail=body.nextElementSibling;while(tail){const next=tail.nextElementSibling;body.appendChild(tail);tail=next;}
 let nodes=[...body.querySelectorAll('.solution-step,.practice-step')];
 if(!nodes.length)nodes=[...body.querySelectorAll('.solution-phase math,.solution-phase .source-instruction')];
 if(!nodes.length)nodes=[...body.children].filter(n=>n.matches('math,.math-line,.maths,.source-instruction'));
 if(!nodes.length)throw Error('Worked solution has no authored steps');
 nodes.forEach((n,i)=>n.setAttribute('data-practice-solution-step',i));const final=[...body.querySelectorAll('.final-answer,.mark-disclaimer')];body.classList.add('consistent-solution-body');controls(body,nodes,{final});
}
const wrapped=new WeakMap();
function bind(stage,{getProblems,build,primary=false}={}){
 if(!getProblems)return;
 if(primary){const b=stage.querySelector('#worked-solution');if(b)b.onclick=()=>open(build(getProblems()[0],0,null));return;}
 const cards=[...stage.querySelectorAll('.question-card,.number-practice')];cards.forEach((card,i)=>{
  const index=Number(card.dataset.question??card.dataset.sourceQuestion??card.dataset.practiceCard??i);let b=card.querySelector('.working-toggle');
  if(build){if(!b){b=document.createElement('button');b.className='working-toggle';b.textContent='Worked solution';b.setAttribute('aria-haspopup','dialog');(card.querySelector('.question-response,.practice-actions,.question-actions')||card).appendChild(b);}b.onclick=()=>open(build(getProblems()[index],index,card));}
  else if(b&&wrapped.get(b)!==b.onclick){const native=b.onclick;b.onclick=e=>{native.call(b,e);enhance(document.querySelector('#practice-solution[open]'));};wrapped.set(b,b.onclick);b.textContent='Worked solution'+(b.textContent.includes('marks')?' & marks':'');b.setAttribute('aria-haspopup','dialog');}
 });
}
root.KaizenLessonPractice={bind,open,enhance,fractionSteps,countingSteps,math,stepLayout,stepMath,fitStage,esc};
})(window);
