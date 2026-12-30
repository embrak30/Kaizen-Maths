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
 const snapshots=nodes.map(n=>n.innerHTML),visual=n=>[...n.querySelectorAll('svg')].some(svg=>!svg.closest('.katex,math'))||!!n.querySelector('.area-model,.shape-model,.operation-model,.count-collection,.base-layout');
 single=single||nodes.some(visual);if(!single&&nodes.some(n=>sourceMath(n).length)){const seenMath=new Set();nodes=nodes.filter(n=>{const maths=sourceMath(n);preserveNotes(body,n.innerHTML);if(!maths.length){n.remove();return false;}const unique=maths.filter(m=>{const key=m.querySelector('annotation')?.textContent||m.textContent.trim();if(seenMath.has(key))return false;seenMath.add(key);return true;});if(!unique.length){n.remove();return false;}if(!unique.includes(n)){const marks=[...n.querySelectorAll('.mark-tag,.mark-label,[data-mark]')].map(m=>m.outerHTML).join('');n.innerHTML=unique.map(m=>m.outerHTML).join('')+marks;}return true;});}const history=single?sceneHistory(snapshots):[];let ledger;
 if(single){if(complete)preserveNotes(body,complete);const parent=nodes[0]?.parentElement;if(parent){parent.classList.add('cumulative-scene-layout');nodes.forEach(node=>{node.dataset.visualFrame=String(visual(node));node.classList.add('cumulative-scene');cumulativeScene(node);});ledger=document.createElement('ol');ledger.className='cumulative-calculations consistent-calculation-history';ledger.setAttribute('data-cumulative-stack','');ledger.innerHTML=history.map(record=>'<li data-history-at="'+record.at+'">'+record.html+'</li>').join('');parent.appendChild(ledger);}}
 else{nodes.forEach(node=>{if(sourceMath(node).length){const paragraphs=[...node.querySelectorAll('p,h3')];paragraphs.forEach(p=>{if(!p.querySelector('.katex,math,.fraction,.frac')&&!/[=<>±÷×^]/.test(p.textContent)&&!p.closest('.area-model,.shape-model,.operation-model,.model-drawing')){preserveNotes(body,p.outerHTML);p.remove();}});}});const parent=nodes[0]?.parentElement;if(parent&&nodes.length>10&&nodes.every(n=>n.parentElement===parent)){const variable=n=>sourceMath(n).map(m=>m.querySelector('annotation')?.textContent||m.textContent).join(' ').replace(/\\text\{[^}]*\}|\\[A-Za-z]+/g,''),main=nodes.filter(n=>/[xyt]/.test(variable(n))),support=nodes.filter(n=>!main.includes(n));if(main.length>1&&support.length>1){parent.classList.add('cumulative-scene-layout','cumulative-split-working');for(const [name,items] of [['Supporting calculations',support],['Working',main]]){const column=document.createElement('section');column.className='consistent-working-column';column.innerHTML='<h3>'+name+'</h3><div class="cumulative-calculations" data-cumulative-stack></div>';const stack=column.lastElementChild;items.forEach(n=>stack.appendChild(n));parent.appendChild(column);}}}nodes[0]?.parentElement?.setAttribute('data-cumulative-stack','');nodes[0]?.parentElement?.classList.add('cumulative-calculations');}
 body.closest('dialog')?.classList.add('cumulative-solution-dialog');
 let shown=0,completeOpen=false;const full=document.createElement('div');full.className='consistent-complete';full.innerHTML=complete;if(full.firstElementChild?.matches('.story-question'))full.firstElementChild.remove();full.hidden=true;body.appendChild(full);const nav=document.createElement('div');nav.className='consistent-solution-controls';nav.innerHTML='<button data-solution-action="back">← Back a step</button><button data-solution-action="next">Next step →</button><button data-solution-action="reset">Reset working</button><button data-solution-action="all">Complete solution</button><span data-solution-status role="status" aria-live="polite"></span>';
 const render=()=>{full.hidden=!completeOpen;let visualIndex=shown-1;if(single)while(visualIndex>=0&&nodes[visualIndex].dataset.visualFrame!=='true')visualIndex--;ledger?.querySelectorAll('[data-history-at]').forEach(n=>n.hidden=Number(n.dataset.historyAt)>shown);nodes.forEach((node,i)=>{node.hidden=completeOpen||(single?i!==visualIndex:i>=shown);node.toggleAttribute('hidden',node.hidden);node.inert=node.hidden;node.setAttribute('aria-hidden',String(node.hidden));});body.querySelectorAll('.solution-phase').forEach((phase,i)=>phase.hidden=i>0&&![...phase.querySelectorAll('[data-practice-solution-step]')].some(n=>!n.hasAttribute('hidden')));final.forEach(n=>{n.hidden=shown<nodes.length||completeOpen;n.inert=n.hidden;n.setAttribute('aria-hidden',String(n.hidden));});nav.querySelector('[data-solution-action="back"]').disabled=!shown;nav.querySelector('[data-solution-action="next"]').disabled=shown===nodes.length;nav.querySelector('[data-solution-status]').textContent=shown+' / '+nodes.length+' steps';if(ledger)fitCalculationHost(ledger);else body.querySelectorAll('[data-cumulative-stack]').forEach(fitCalculationHost);};
 nav.querySelector('[data-solution-action="next"]').onclick=()=>{completeOpen=false;shown=Math.min(nodes.length,shown+1);render();nodes[shown-1]?.scrollIntoView({block:'nearest'});};nav.querySelector('[data-solution-action="back"]').onclick=()=>{completeOpen=false;shown=Math.max(0,shown-1);render();if(shown)nodes[shown-1].scrollIntoView({block:'nearest'});else body.scrollTop=0;};nav.querySelector('[data-solution-action="reset"]').onclick=()=>{completeOpen=false;shown=0;render();body.scrollTop=0;};nav.querySelector('[data-solution-action="all"]').onclick=()=>{shown=nodes.length;completeOpen=!single&&!!complete;render();body.scrollTop=0;};
 body.parentElement.appendChild(nav);render();return nav;
}
function open({question='',steps=[],answer='',single=false,complete=''}){
 let dialog=document.getElementById('consistent-practice-solution');if(!dialog){dialog=document.createElement('dialog');dialog.id='consistent-practice-solution';dialog.setAttribute('aria-labelledby','consistent-solution-title');document.body.appendChild(dialog);}
 dialog.innerHTML='<header><h2 id="consistent-solution-title">Worked solution</h2><button class="close" aria-label="Close worked solution">×</button></header><div class="consistent-solution-body"><div class="consistent-question">'+question+'</div><div class="consistent-solution-steps">'+steps.map((s,i)=>'<section data-practice-solution-step="'+i+'">'+s+'</section>').join('')+'</div><div class="consistent-final-answer">'+answer+'</div></div>';
 dialog.querySelectorAll('[data-zoom]').forEach(b=>b.remove());const body=dialog.querySelector('.consistent-solution-body');controls(body,[...body.querySelectorAll('[data-practice-solution-step]')],{single,complete,final:[body.querySelector('.consistent-final-answer')]});dialog.querySelector('.close').onclick=()=>dialog.close();dialog.showModal();return dialog;
}
let solutionVisualId=0;
function enhance(dialog){
 const body=dialog?.querySelector('#practice-solution-body,#solution-body');if(!body)return;
 let nodes=[...body.querySelectorAll('.solution-step,.practice-step')];
 if(!nodes.length)nodes=[...body.querySelectorAll('.solution-phase math,.solution-phase .source-instruction')];
 if(!nodes.length)nodes=[...body.children].filter(n=>n.matches('math,.math-line,.maths,.source-instruction'));
 if(!nodes.length)throw Error('Worked solution has no authored steps');
 const full=body.innerHTML,question=body.cloneNode(true),answer=[...body.querySelectorAll('.final-answer,.mark-disclaimer')].map(n=>n.outerHTML).join('');
 question.querySelectorAll('.solution-step,.practice-step,.solution-phase,.final-answer,.mark-disclaimer,.lesson-diagram,.source-diagram,.solution-triangle').forEach(n=>n.remove());
 const visual=body.querySelector('.lesson-diagram,.source-diagram,.solution-triangle');
 const steps=nodes.map(node=>{const figure=node.closest('.solution-phase')?.querySelector('.source-diagram')||visual;if(!figure)return node.outerHTML;const copy=figure.cloneNode(true),prefix='solution-visual-'+(++solutionVisualId)+'-',ids=new Map();copy.querySelectorAll('[id]').forEach(n=>{ids.set(n.id,prefix+n.id);n.id=prefix+n.id;});copy.querySelectorAll('*').forEach(n=>{for(const attr of [...n.attributes]){let value=attr.value;for(const [old,id] of ids){value=value.split('url(#'+old+')').join('url(#'+id+')');if(value==='#'+old)value='#'+id;}if(value!==attr.value)n.setAttribute(attr.name,value);}});return '<div class="cumulative-single-model">'+copy.outerHTML+'</div>'+node.outerHTML;});
 dialog.close();const result=open({question:question.innerHTML,steps,answer,single:!!visual});preserveNotes(body,full);return result;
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
/* Cumulative classroom working: preserve the model while calculations grow vertically. */
function calculationStack(steps,reveal,{renderMath=stepMath,groupBy,groupLabel='Part'}={}){
 const seen=new Set(),rows=[],notes=[],hasMath=steps.some(s=>typeof s==='object'&&(s.tex||s.calculation));let group=0;
 steps.forEach((step,i)=>{const s=typeof step==='string'?{text:step}:step,tex=s.tex??s.calculation,text=s.text??s.reason??'';if(groupBy)group=groupBy(s)??group;notes.push('<li>'+esc(text)+(tex?renderMath(tex):'')+'</li>');if(hasMath&&!tex)return;const key=(groupBy?'group:'+group+':':'')+(tex?'math:'+tex:'text:'+text);if(!(tex||text)||seen.has(key))return;seen.add(key);const html=tex?renderMath(tex):'<p>'+esc(text)+'</p>';rows.push({group,html:'<li data-cumulative-line="'+(i+1)+'"'+(i<reveal?'':' hidden aria-hidden="true" inert')+'>'+html+'</li>'});});
 const groups=new Map();rows.forEach(row=>{if(!groups.has(row.group))groups.set(row.group,[]);groups.get(row.group).push(row.html);});const grouped=groups.size>1,entries=[...groups];let content=rows.map(row=>row.html).join('');if(grouped){const weights=entries.map(([,items])=>items.length+1),total=weights.reduce((a,b)=>a+b,0);let cut=1,best=Infinity,sum=0;for(let i=1;i<entries.length;i++){sum+=weights[i-1];const score=Math.max(sum,total-sum);if(score<best){best=score;cut=i;}}const groupHtml=([key,items])=>'<section class="cumulative-calculation-group"><h3>'+esc(typeof groupLabel==='function'?groupLabel(key):groupLabel+' '+(Number(key)+1))+'</h3><ol>'+items.join('')+'</ol></section>';content=[entries.slice(0,cut),entries.slice(cut)].map(column=>'<li class="cumulative-group-column">'+column.map(groupHtml).join('')+'</li>').join('');}
 return '<ol class="cumulative-calculations'+(grouped?' cumulative-grouped':'')+'" data-cumulative-stack>'+content+'</ol><template class="cumulative-explanations"><ol>'+notes.join('')+'</ol></template>';
}
function stageStack(stages){const split=stages.length>=3,cut=Math.ceil(stages.length/2);return '<div data-cumulative-stack class="cumulative-calculations cumulative-stage-history'+(split?' cumulative-stage-columns':'')+'">'+(split?[stages.slice(0,cut),stages.slice(cut)].map(items=>'<div class="cumulative-stage-column">'+items.join('')+'</div>').join(''):stages.join(''))+'</div>';}
function retainWorking(html){const t=document.createElement('template');t.innerHTML=html;t.content.querySelectorAll('[hidden],[aria-hidden="true"],.explanation-hidden').forEach(n=>{if(!n.closest('.katex,math'))n.remove();});return t.innerHTML;}
function sourceMath(scope){const selector='.katex-display,math,.number-math,.step-equation,.math-line';return [...(scope.matches?.(selector)?[scope]:[]),...scope.querySelectorAll(selector)].filter(n=>!n.parentElement?.closest(selector)&&!n.closest('[hidden],[aria-hidden="true"],.model-covered,.explanation-hidden'));}
function preserveNotes(stage,html){const target=document.getElementById('note-body');if(!target||!html)return;let notes=target.querySelector('.cumulative-explanation-notes');if(!notes){notes=document.createElement('div');notes.className='cumulative-explanation-notes';notes.innerHTML='<h3>Working explained</h3>';target.appendChild(notes);}if(!notes._cumulativeSeen)notes._cumulativeSeen=new Set();if(notes._cumulativeSeen.has(html))return;notes._cumulativeSeen.add(html);const part=document.createElement('div');part.innerHTML=html;notes.appendChild(part);}
function completeCurrent(stage){for(let i=0;i<200;i++){const control=stage.querySelector('#procedure-next,#model-next,#explore-next')||document.getElementById('next');if(!control||control.disabled)break;if(control.id==='next'&&!/^(?:Reveal|Show bars|Show equal parts)/i.test(control.textContent.trim()))break;const before=document.getElementById('reveal-status')?.textContent+'|'+stage.innerHTML;control.click();if(!stage.isConnected)break;const after=document.getElementById('reveal-status')?.textContent+'|'+stage.innerHTML;if(before===after)break;}}
function fitCalculationHost(host){
 if(root.innerWidth<=850)return;if(!host)return;const stack=host.matches?.('[data-cumulative-stack]')?host:host.querySelector('[data-cumulative-stack]')||host.querySelector('.source-worked-lines,.worked-lines');if(!stack)return;
 const copy=stack.cloneNode(true);copy.classList.add('cumulative-measure');copy.style.removeProperty('--cumulative-size');copy.querySelectorAll('[hidden],[aria-hidden]').forEach(n=>{n.removeAttribute('hidden');n.removeAttribute('aria-hidden');n.removeAttribute('inert');});copy.querySelectorAll('.reveal,.working-row,.number-reveal').forEach(n=>n.classList.add('shown','visible'));stack.appendChild(copy);
 let size=25;stack.style.setProperty('--cumulative-size',size+'px');while(size>12&&(copy.scrollHeight>stack.clientHeight-6||copy.scrollWidth>stack.clientWidth+1)){size--;stack.style.setProperty('--cumulative-size',size+'px');}copy.remove();
}
function presentCumulative(stage,{slide,isDialog=false}={}){
 if(!stage||isDialog||stage.querySelector('.cumulative-work,.cumulative-elimination'))return;
 // Native reveal lists already retain earlier rows. Compact their explanations,
 // rather than rebuilding their mathematical content or duplicating diagrams.
 stage.querySelectorAll('.cumulative-example .worked-step,.source-worked-lines>[data-step]').forEach(node=>{if(!sourceMath(node).length&&!node.querySelector('.katex-display,math'))return;node.querySelectorAll(':scope>p,:scope>[data-source-step]>p.source-instruction').forEach(p=>{preserveNotes(stage,p.outerHTML);p.remove();});});
 stage.querySelectorAll('.method-working,.bar-working,.worked-lines').forEach(n=>{if(!n.closest('[data-cumulative-stack]')&&!n.querySelector('[data-cumulative-stack]')&&n.querySelector('.katex-display,math,.number-math')){n.setAttribute('data-cumulative-stack','');n.classList.add('cumulative-calculations');}});
 stage.querySelectorAll('.cumulative-example>.panel:last-child').forEach(panel=>{if(panel.querySelector('.worked-lines'))return;const lines=[...panel.children].filter(n=>n.matches('.reveal'));if(!lines.length)return;const wrap=document.createElement('div');wrap.className='worked-lines';wrap.setAttribute('data-cumulative-stack','');panel.insertBefore(wrap,lines[0]);lines.forEach(n=>wrap.appendChild(n));});
 stage.querySelectorAll('.shape-workspace .shape-reasoning>.shape-result').forEach(result=>{const model=result.closest('.shape-workspace').querySelector('.shape-model');if(model)model.appendChild(result);});
 const stacks=[...stage.querySelectorAll('[data-cumulative-stack],.source-worked-lines,.cumulative-example .worked-lines')];
 const hosts=[...new Set(stacks.map(n=>n.closest('.area-reasoning,.shape-reasoning,.operation-method,.panel,.number-panel')||n.parentElement))];
 stage.querySelectorAll('template.cumulative-explanations').forEach(t=>{preserveNotes(stage,t.innerHTML);t.remove();});
 hosts.forEach(host=>{host.classList.add('cumulative-work-panel');[...host.children].filter(n=>n.matches('p:not([class])')&&!n.querySelector('.katex,math')&&!/[=<>±÷×]/.test(n.textContent)).forEach(p=>{preserveNotes(stage,p.outerHTML);p.remove();});const workspace=host.closest('.area-workspace,.shape-workspace,.operation-grid,.bar-lesson-grid,.cumulative-example,.grid');if(workspace){workspace.classList.add('cumulative-workspace');if(root.innerWidth>850){const footer=stage.querySelector('.practice-footer,.practice-actions'),bottom=stage.getBoundingClientRect().bottom-(parseFloat(getComputedStyle(stage).paddingBottom)||0)-2-(footer?footer.getBoundingClientRect().height+14:0);workspace.style.height=Math.max(220,bottom-workspace.getBoundingClientRect().top)+'px';}}});
 const eligible=hosts.length||slide?.q||slide?.problem||stage.querySelector('.question-introduction .katex,.question-introduction math');if(eligible&&!stage.querySelector('[data-cumulative-all]')){const b=document.createElement('button');b.type='button';b.className='cumulative-complete-button';b.dataset.cumulativeAll='';b.textContent='Show complete working';b.onclick=()=>completeCurrent(stage);const host=hosts[0]||stage.querySelector('.question-introduction');if(host)host.insertBefore(b,host.firstChild);}
 hosts.forEach(fitCalculationHost);
}
function sceneHistory(steps){const seen=new Map(),out=[];steps.forEach((html,i)=>{const t=document.createElement('template');t.innerHTML=html;const maths=sourceMath(t.content),facts=maths.length?maths:[...t.content.querySelectorAll('.shape-reasoning .slow-explanation p,.sort-current')].filter(n=>!n.closest('[hidden],[aria-hidden="true"],.explanation-hidden'));facts.forEach(n=>{const key=n.querySelector('annotation')?.textContent||n.textContent.trim(),owner=n.closest('.solution-step,.practice-step'),marks=owner?[...owner.querySelectorAll('.mark-tag,.mark-label,[data-mark]')].map(m=>m.outerHTML).join(''):'';if(!key)return;if(seen.has(key)){const previous=seen.get(key);if(marks&&!previous.html.includes(marks))previous.html+=marks;return;}const record={at:i+1,html:n.outerHTML+marks};seen.set(key,record);out.push(record);});});return out;}

function cumulativeScene(node){node.querySelectorAll('.area-reasoning,.shape-reasoning,.operation-method,.bar-lesson-grid>.panel:nth-child(2),.stage-result-strip,.practice-footer,.grid-controls,.solid-controls').forEach(n=>n.remove());sourceMath(node).filter(n=>!n.closest('.area-model,.shape-model,.operation-model,.model-drawing')).forEach(n=>n.remove());node.querySelectorAll('svg').forEach(svg=>{if(svg.closest('.katex,math'))return;svg.style.maxHeight='280px';});}

root.KaizenLessonPractice={bind,open,enhance,fractionSteps,countingSteps,math,stepLayout,stepMath,fitStage,esc,calculationStack,stageStack,presentCumulative,retainWorking,fitCalculationHost};
})(window);
