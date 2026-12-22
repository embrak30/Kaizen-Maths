'use strict';
let currentLevel=4,currentType='__kaizen_mixed_practice__',problems=[],answersVisible=false,stepsVisible=false;
const levelConfigs={1:{title:'Linked angle facts',description:'Connect triangle, line, bisector and quadrilateral properties.',types:AdvancedAngles.groups[1]},2:{title:'Circle theorems & mixed methods',description:'Connect circle theorems with triangles, lines and radii.',types:AdvancedAngles.groups[2]},3:{title:'Algebra & spot the error',description:'Form an equation, evaluate angles or correct a mistaken theorem.',types:AdvancedAngles.groups[3]},4:{title:'Complete mixed practice',description:'Find the unknowns. Give a reason for each deduction.',types:AdvancedAngles.groups[4]}};
const typeDisplayNames={...AdvancedAngles.names,__kaizen_mixed_practice__:'Mixed practice'};
const escapeText=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function createProblem(kind){const model=AdvancedAngles.generate(kind),diagram=AdvancedAngleDiagrams.render(model).svg;return {model,diagram,revealed:0,answerVisible:false,equation:`<div class="shape-row"><div class="shape-diagram">${diagram}</div><div class="question-text">${escapeText(model.prompt)}</div></div>`,question:model.prompt,answer:model.answer,steps:model.steps.map(s=>s.reason+' '+s.calculation),marks:model.steps.length};}
function generateProblem(){const pool=levelConfigs[currentLevel].types;return createProblem(pool.includes(currentType)?currentType:pool[Math.floor(Math.random()*pool.length)]);}
function updateTypes(){const dd=document.getElementById('type-dropdown');dd.innerHTML='<option value="__kaizen_mixed_practice__">Mixed practice</option>'+levelConfigs[currentLevel].types.map(k=>`<option value="${k}">${escapeText(typeDisplayNames[k])}</option>`).join('');dd.value=currentType='__kaizen_mixed_practice__';generateNewSet();}
function generateNewSet(){
 const pool=levelConfigs[currentLevel].types,selected=pool.includes(currentType)?currentType:null,available=pool.slice();problems=[];
 for(let i=0;i<2;i++){const kind=selected||available.splice(Math.floor(Math.random()*available.length),1)[0];let p;for(let retry=0;retry<20;retry++){p=createProblem(kind);if(!problems.some(q=>q.question===p.question))break;}p.revealed=0;p.answerVisible=false;problems.push(p);}
 document.getElementById('set-status').textContent='Two questions · Diagrams not drawn to scale';answersVisible=false;document.getElementById('all-answers').textContent='Show answers';renderProblems();
}
function solutionHtml(p,all=false){const count=all?p.model.steps.length:p.revealed;return `${(all||p.answerVisible)?`<p class="answer">${escapeText(p.answer)}</p>`:''}${count?p.model.steps.slice(0,count).map((s,i)=>`<p><strong>${i+1}.</strong> ${escapeText(s.reason)}<span class="calculation">${escapeText(s.calculation)}</span></p>`).join(''):(!p.answerVisible?'<p class="solution-placeholder">Work on paper. Reveal an answer or a worked step when you are ready.</p>':'')}`;}
function renderProblems(){
 const dropdown=document.getElementById('type-dropdown'),ids=['__kaizen_mixed_practice__',...levelConfigs[currentLevel].types];
 if(!ids.includes(currentType))currentType=ids[0];
 if(Array.from(dropdown.options).map(o=>o.value).join('|')!==ids.join('|'))dropdown.innerHTML=ids.map(id=>`<option value="${id}">${escapeText(typeDisplayNames[id])}</option>`).join('');
 dropdown.value=currentType;document.getElementById('level').value=String(currentLevel);
 for(const p of problems){p.revealed=Number.isFinite(p.revealed)?p.revealed:0;p.answerVisible=Boolean(p.answerVisible);}
 const cfg=levelConfigs[currentLevel];document.getElementById('level-title').textContent=cfg.title;document.getElementById('level-description').textContent=cfg.description;
 document.getElementById('problem-list').innerHTML=problems.map((p,i)=>`<li class="problem-item"><div class="question-head"><span class="question-number">${i+1}</span><h3>${escapeText(p.model.title)}</h3></div><div class="shape-diagram">${p.diagram}</div><p class="question-text">${escapeText(p.question)}</p><p class="angle-key">${p.model.targets.map(t=>`${escapeText(t.label)} marks ∠${t.angle}`).join(' · ')}</p><div class="print-working" aria-hidden="true"><strong>Working</strong></div><div class="card-actions"><button data-answer="${i}" aria-pressed="${p.answerVisible}">${p.answerVisible?'Hide':'Show'} answer</button><button data-next="${i}" ${p.revealed>=p.model.steps.length?'disabled':''}>Next worked step</button><button data-solution="${i}">${p.revealed===p.model.steps.length?'Hide':'Full'} solution</button></div><div class="solution-panel" id="solution-${i}" role="region" aria-label="Question ${i+1} worked solution">${solutionHtml(p)}</div></li>`).join('');
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const p=problems[Number(b.dataset.answer)];p.answerVisible=!p.answerVisible;updateCard(Number(b.dataset.answer));});
 document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>{const p=problems[Number(b.dataset.next)];p.revealed=Math.min(p.model.steps.length,p.revealed+1);updateCard(Number(b.dataset.next));document.getElementById('solution-'+b.dataset.next).scrollTop=10000;});
 document.querySelectorAll('[data-solution]').forEach(b=>b.onclick=()=>{const p=problems[Number(b.dataset.solution)];p.revealed=p.revealed===p.model.steps.length?0:p.model.steps.length;updateCard(Number(b.dataset.solution));});
}
function updateCard(i){const p=problems[i];document.getElementById('solution-'+i).innerHTML=solutionHtml(p);const answer=document.querySelector(`[data-answer="${i}"]`);answer.textContent=(p.answerVisible?'Hide':'Show')+' answer';answer.setAttribute('aria-pressed',String(p.answerVisible));document.querySelector(`[data-next="${i}"]`).disabled=p.revealed>=p.model.steps.length;document.querySelector(`[data-solution="${i}"]`).textContent=p.revealed===p.model.steps.length?'Hide solution':'Full solution';document.getElementById('set-status').textContent=`Question ${i+1} · ${p.revealed} of ${p.model.steps.length} worked steps shown`;}
document.getElementById('level').onchange=e=>{currentLevel=Number(e.target.value);updateTypes();};
document.getElementById('type-dropdown').onchange=e=>{currentType=e.target.value;generateNewSet();};
document.getElementById('all-answers').onclick=()=>{answersVisible=!answersVisible;problems.forEach((p,i)=>{p.answerVisible=answersVisible;updateCard(i);});document.getElementById('all-answers').textContent=answersVisible?'Hide answers':'Show answers';};
document.getElementById('teacher-button').onclick=()=>document.getElementById('teacher-guide').showModal();document.getElementById('close-guide').onclick=()=>document.getElementById('teacher-guide').close();
document.getElementById('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{document.getElementById('set-status').textContent='Use the classroom view full-screen control above the tool.';}};
function printSet(mode){
 const sheet=document.getElementById('print-solution-sheet');
 document.body.dataset.print=mode;
 if(mode==='solutions'){
  sheet.innerHTML=`<h2>Worked solutions</h2><div class="print-solution-columns">${problems.map((p,i)=>`<article><h3>${i+1}. ${escapeText(p.model.title)}</h3>${solutionHtml(p,true)}</article>`).join('')}</div>`;
 }
 window.print();
}
window.addEventListener('afterprint',()=>{
 delete document.body.dataset.print;
 document.getElementById('print-solution-sheet').replaceChildren();
});
document.getElementById('print-questions').onclick=()=>printSet('questions');document.getElementById('print-solutions').onclick=()=>printSet('solutions');
updateTypes();
