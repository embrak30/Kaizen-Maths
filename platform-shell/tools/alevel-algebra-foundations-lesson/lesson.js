(function(){
'use strict';
const model=window.KaizenALevelAlgebraModel,params=new URLSearchParams(location.search),lesson=Math.max(1,Math.min(model.lessons.length,Number(params.get('lesson'))||Number(document.body.dataset.lesson)||1)),L=model.lessons[lesson-1];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=t=>'<div class="math-line">'+katex.renderToString(t.replace(/\^\{(-?)(\d+)\/(\d+)\}/g,(_,sign,n,d)=>'^{'+sign+'\\frac{'+n+'}{'+d+'}}'),{displayMode:true,throwOnError:true})+'</div>';
const describe=(q,compact=false)=>'<p>'+esc(q.prompt)+'</p>'+M(compact?q.tex:(q.displayTex||q.tex));
const lines=(q,shown=q.steps.length)=>'<div class="working '+(q.steps.length>6?'working-dense':'')+'">'+q.steps.map((s,i)=>'<section class="line" aria-hidden="'+(i>=shown)+'"><p>'+esc(s.text)+(s.mark?' <strong class="mark-tag">'+s.mark+'</strong>':'')+'</p>'+M(s.tex)+'</section>').join('')+'</div>';
let slide=0,reveal=0,seed=null;
const guided=window.KaizenALevelGuidedPractice.create({getProblems:()=>model.practice(lesson,seed),getSeed:()=>seed,setSeed:value=>seed=value});
const stage=document.querySelector('#stage');
document.querySelector('[data-lesson-link="'+lesson+'"]')?.setAttribute('aria-current','page');
function starter(){return '<div class="starter-classroom"><aside class="starter-ready"><span class="starter-kicker">GETTING STARTED · A-LEVEL PURE</span><time class="starter-date">'+esc(new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</time><h2>Today’s objectives</h2><ul>'+L.objectives.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><p class="starter-book">Date, title and working in your notebook.</p><div class="starter-clock"><span class="starter-kicker">FIVE MINUTES</span><span id="starter-timer" role="timer">5:00</span><button id="starter-pause">Start timer</button><button id="starter-reset">Reset</button></div></aside><div class="getting-started-grid">'+model.starters[lesson].map((v,i)=>'<section class="getting-started-card"><span class="getting-started-number">'+(i+1)+'</span><div class="getting-started-question">'+M(v[0])+'</div><button class="starter-reveal" data-starter-answer aria-controls="starter-'+i+'" aria-expanded="false">Show answer</button><div id="starter-'+i+'" class="getting-started-answer" hidden>'+M(v[1])+'</div></section>').join('')+'</div></div>';}
function worked(q){return '<div class="module-layout worked-layout"><section class="panel"><h2>Question</h2>'+describe(q)+(q.integrationDiagram&&window.KaizenIntegrationGraphs?window.KaizenIntegrationGraphs.draw(q.integrationDiagram):'')+(q.differentiationDiagram&&window.KaizenDifferentiationGraphs?window.KaizenDifferentiationGraphs.draw(q.differentiationDiagram):'')+(q.exponentialDiagram&&window.KaizenExponentialGraphs?window.KaizenExponentialGraphs.draw(q.exponentialDiagram):'')+(q.trigDiagram&&window.KaizenTrigDiagrams?window.KaizenTrigDiagrams.draw(q.trigDiagram):'')+(q.synthetic&&window.KaizenSyntheticDivision?window.KaizenSyntheticDivision.draw(q.synthetic):'')+(q.graph&&window.KaizenFunctionGraphs?window.KaizenFunctionGraphs.draw(q.graph):'')+'</section><section class="panel purple"><h2>Worked solution · '+q.marks+' marks</h2>'+lines(q,reveal)+'</section></div>';}
function practice(){const q=guided.problem();return '<div class="guided-practice-toolbar"><button id="fresh" class="primary">New practice problem</button><button id="selected">Original example</button><button id="practice-reveal">Reveal next line</button><button id="practice-all">Show full working</button><button id="practice-hide">Hide working</button><button data-answer>Show answer</button><details class="guided-practice-reference"><summary>Problem reference</summary><div class="guided-reference-fields"><label>Reopen a problem<input id="practice-ref" value="'+esc(guided.reference())+'" autocomplete="off"></label><button id="load-problem">Reopen problem</button><p id="reference-error" role="status"></p></div></details></div><div class="guided-practice"><section class="panel guided-question"><h2>Practice problem · '+q.marks+' marks</h2>'+describe(q)+(q.integrationDiagram&&window.KaizenIntegrationGraphs?window.KaizenIntegrationGraphs.draw(q.integrationDiagram):'')+(q.differentiationDiagram&&window.KaizenDifferentiationGraphs?window.KaizenDifferentiationGraphs.draw(q.differentiationDiagram):'')+(q.exponentialDiagram&&window.KaizenExponentialGraphs?window.KaizenExponentialGraphs.draw(q.exponentialDiagram):'')+(q.trigDiagram&&window.KaizenTrigDiagrams?window.KaizenTrigDiagrams.draw(q.trigDiagram):'')+(q.graph&&window.KaizenFunctionGraphs?window.KaizenFunctionGraphs.draw(q.graph):'')+'</section><section class="panel guided-solution"><h2>Worked solution <span class="guided-working-status" aria-live="polite" id="practice-progress">'+guided.revealed+' of '+q.steps.length+' lines</span></h2>'+lines(q,guided.revealed)+'</section></div>';}
const reflection=window.KaizenLessonSupport.reflectionSlide();
const recall=[
 [['Index laws','a^ma^n=a^{m+n},\\quad\\frac{a^m}{a^n}=a^{m-n},\\quad(a^m)^n=a^{mn}'],['Fractional indices','a^{\\frac{m}{n}}=(\\sqrt[n]{a})^m'],['Negative indices','a^{-r}=\\frac1{a^r}']],
 [['Simplify first','\\sqrt{k^2d}=k\\sqrt d\\quad(k>0)'],['Conjugates','(a+\\sqrt b)(a-\\sqrt b)=a^2-b'],['Check after squaring','\\sqrt{x^2}=|x|']],
 [['Recognise repeated powers','x^{2/3}=(x^{1/3})^2'],['Preserve exact values','(a+b)(a-b)=a^2-b^2'],['Retain restrictions','\\sqrt{f(x)}=g(x)\\Rightarrow g(x)\\ge0']]
];
const starterSlide={id:'starter',title:'Getting Started',content:starter,note:'A short retrieval check, not a reteaching sequence. Use the four questions to identify any gaps; move on promptly when students are fluent. Optional vocabulary reminders belong in teacher guidance.'};
const refreshSlide={id:'refresh',title:'Quick refresh',content:()=>'<p class="refresh-lead">Recall the relationships you will need. State any restrictions.</p><div class="recall-grid">'+(L.recall||recall[lesson-1]).map(([title,tex])=>'<section><h2>'+esc(title)+'</h2>'+M(tex)+'</section>').join('')+'</div><p class="refresh-condition">'+(L.condition||(lesson===1?'Use positive bases for fractional powers in this lesson.':lesson===2?'Conjugate factors used as denominators must be non-zero.':'Check every candidate in the original equation.'))+'</p>',note:'Keep this to a brief recall. Ask for the law and its conditions, then proceed. Do not explain base, exponent or surd terminology from scratch unless the retrieval check shows a specific gap.'};
const kickoffSlide={id:'kickoff',title:L.kickoff,content:()=>'<section class="kickoff">'+M(L.kickoffTex)+'<p>'+esc(L.kickoffPrompt||(lesson===1?'What repeated power could you replace with a single variable?':lesson===2?'Predict whether any surd terms will remain. Use the structure of the denominators to justify your prediction.':'What restriction must a solution satisfy before you square both sides?'))+'</p></section>',note:'Collect a method and justification before the worked example. The challenge is intended to use existing knowledge; keep preparatory discussion short.'};
function exampleSlide(id,title,problem,note){return{id,title,steps:problem.steps.length,content:()=>worked(problem),note};}
const T=model.teaching;
const examples=L.examples?L.examples.map(e=>exampleSlide(e.id,e.title,e.problem,e.note)):lesson===1?[
 exampleSlide('negative-example','Evaluate an exact fractional power',L.example,'A brief bridge into the application questions. Retain the root, power and reciprocal lines; do not reteach basic arithmetic.'),
 exampleSlide('combined-laws','Combine several index laws',T.multiLaws(),'Require the power to distribute to both factors. Show common denominators explicitly and end with positive indices.'),
 exampleSlide('substitution-exam','Exam practice: a disguised quadratic',L.challenge,'Ask for a substitution before revealing. Require students to return to x and check both exact solutions.'),
 exampleSlide('domain-exam','Exam practice: domain and reciprocal powers',T.parameter(5,3),'State the restriction before taking reciprocals. Reveal each algebraic operation on its own line.')
]:lesson===2?[
 exampleSlide('conjugate-example','Rationalise an exact expression',L.example,'Use one familiar example to reconnect the method, then move to the sum and equation. Keep the full expansion visible.'),
 exampleSlide('conjugate-sum','Exam practice: a rational result from surds',T.conjugateSum(),'Ask why a rational answer is expected. Show the common denominator and both cancellations, rather than jumping to the result.'),
 exampleSlide('surd-equation','Exam practice: reject an extraneous root',L.challenge,'The sign restriction is essential. Retain both quadratic candidates until the original equation is checked.')
]:[
 exampleSlide('mixed-indices','Exam practice: connected index laws',T.multiLaws(4,2),'Students choose the laws; the full vertical solution is available one line at a time.'),
 exampleSlide('root-substitution','Exam practice: a square-root substitution',L.example,'Record the new variable and its restriction. Do not accept t values as final x values.'),
 exampleSlide('root-check','Exam practice: which roots survive?',T.surdEquation(3,4),'Relate this example to the opening question. Squaring is not reversible without checking the sign condition.'),
 exampleSlide('fractional-substitution','Exam practice: a fractional-power substitution',L.challenge,'Compare this substitution with the square-root substitution. Return to the original variable and check both answers.')
];
const practiceSlide={id:'practice',title:'Guided exam-style practice',content:practice,note:'Work through one problem at a time. Ask for the next line before revealing it; earlier lines stay visible. Generate another problem or return to the original example. Marks are illustrative Kaizen guidance.'};
const originalReasoningSlide={id:'reasoning',title:'Is the argument valid?',content:()=>'<p>'+esc(lesson===1?'A student makes this deduction. Is the last line a solution of the original equation?':lesson===2?'A student claims that squaring both sides always gives an equivalent equation. Explain what is missing.':'A student substitutes for a fractional power but gives the new variable as the final answer. Complete the argument.')+'</p>'+M(lesson===1?'x^{-1/2}=-2\\quad\\Rightarrow\\quad x=\\frac14':lesson===2?'\\sqrt{x+10}=x-2\\quad\\Rightarrow\\quad(x-6)(x+1)=0':'t=x^{1/3},\\quad(t-2)(t-5)=0')+'<p>Justify your conclusion using the original equation or the substitution.</p>',note:lesson===1?'For x > 0 the left side is positive, so there is no solution. Substitution of 1/4 gives 2, not −2.':lesson===2?'The original right side must be non-negative: x ≥ 2. Reject −1 and check 6 in the original equation.':"The roots are t = 2 or 5; return to x = t³ to obtain x = 8 or 125, then check."};
const reasoningSlide=L.reasoning?{id:'reasoning',title:'Is the argument valid?',content:()=>'<p>'+esc(L.reasoning.prompt)+'</p>'+M(L.reasoning.tex),note:L.reasoning.note}:originalReasoningSlide;
const slides=[starterSlide,refreshSlide,kickoffSlide,...examples,practiceSlide,reasoningSlide,{id:'reflection',title:'Thinking About Thinking',content:reflection.content,note:reflection.note}];
function fitWorking(){
 const working=stage.querySelector('.working');if(!working)return;
 let size=working.classList.contains('working-dense')?20:23;
 stage.style.setProperty('--working-math',size+'px');
 if(window.innerWidth>800){
  for(let i=0;i<6;i++){
   const overflow=stage.scrollHeight>stage.clientHeight+1;
   const wide=[...working.querySelectorAll('.math-line')].some(n=>n.scrollWidth>n.clientWidth+2);
   if(!overflow&&!wide)break;
   size=Math.max(16.5,size-1.3);stage.style.setProperty('--working-math',size+'px');
  }
 }
}
function fitSolutionDialog(){
 const box=document.querySelector('#practice-solution');if(!box.open)return;
 const working=box.querySelector('.working');if(!working)return;
 let size=working.classList.contains('working-dense')?18:20;box.style.setProperty('--working-math',size+'px');
 if(window.innerWidth>800)for(let i=0;i<5;i++){
  if(box.scrollHeight<=box.clientHeight+1&&![...working.querySelectorAll('.math-line')].some(n=>n.scrollWidth>n.clientWidth+2))break;
  size=Math.max(16,size-1);box.style.setProperty('--working-math',size+'px');
 }
}
function render(){const s=slides[slide];stage.classList.remove('practice-stage','synthetic-stage');stage.classList.toggle('guided-practice-stage',s.id==='practice');stage.innerHTML='<p class="eyebrow">A-LEVEL PURE · '+esc(L.unit||'Algebraic foundations')+' · LESSON '+(L.unitLesson||lesson)+'</p><h1 id="slide-title">'+esc(s.title)+'</h1>'+s.content();window.KaizenLessonSupport.bind(stage);stage.scrollTop=0;window.KaizenSyntheticDivision?.update(stage,reveal);window.KaizenFunctionGraphs?.update(stage,s.id==='practice'?guided.revealed:reveal);window.KaizenDifferentiationGraphs?.update(stage,s.id==='practice'?guided.revealed:reveal);window.KaizenIntegrationGraphs?.update(stage,s.id==='practice'?guided.revealed:reveal);fitWorking();
 document.querySelector('#position').textContent=(slide+1)+' / '+slides.length;document.querySelector('#reveal-status').textContent=s.steps?'Step '+reveal+' of '+s.steps:'';document.querySelector('#next').textContent=s.steps&&reveal<s.steps?'Reveal next line →':'Next →';document.querySelector('#next').disabled=slide===slides.length-1;document.querySelector('#previous').disabled=slide===0&&reveal===0;document.querySelector('#note-body').textContent=s.note;
 document.querySelector('#outline-links').innerHTML=slides.map((v,i)=>'<button data-slide="'+i+'">'+(i+1)+'. '+esc(v.title)+'</button>').join('');document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{slide=Number(b.dataset.slide);reveal=0;document.querySelector('#lesson-outline').close();render();});
 stage.querySelector('#fresh')?.addEventListener('click',()=>{guided.fresh();render();});
 stage.querySelector('#selected')?.addEventListener('click',()=>{guided.original();render();});
 stage.querySelector('#load-problem')?.addEventListener('click',()=>{try{guided.load(stage.querySelector('#practice-ref').value);render();}catch(e){stage.querySelector('#reference-error').textContent=e.message;}});
 function practiceWorking(){stage.querySelectorAll('.guided-solution .line').forEach((line,i)=>line.setAttribute('aria-hidden',String(i>=guided.revealed)));stage.querySelector('#practice-progress').textContent=guided.revealed+' of '+guided.problem().steps.length+' lines';stage.querySelector('#practice-reveal').disabled=guided.revealed>=guided.problem().steps.length;window.KaizenFunctionGraphs?.update(stage,guided.revealed);window.KaizenDifferentiationGraphs?.update(stage,guided.revealed);window.KaizenIntegrationGraphs?.update(stage,guided.revealed);}
 stage.querySelector('#practice-reveal')?.addEventListener('click',()=>{guided.nextStep();practiceWorking();});
 stage.querySelector('#practice-all')?.addEventListener('click',()=>{guided.showAll();practiceWorking();});
 stage.querySelector('#practice-hide')?.addEventListener('click',()=>{guided.hide();practiceWorking();});
 stage.querySelector('[data-answer]')?.addEventListener('click',()=>{const q=guided.problem();document.querySelector('#practice-solution-body').innerHTML=describe(q)+M(q.answer);document.querySelector('#practice-solution').showModal();fitSolutionDialog();});
 if(s.id==='practice')practiceWorking();

}
document.querySelector('#next').onclick=()=>{if(reveal<(slides[slide].steps||0)){reveal++;stage.querySelectorAll('.line').forEach((n,i)=>n.setAttribute('aria-hidden',String(i>=reveal)));window.KaizenSyntheticDivision?.update(stage,reveal);window.KaizenFunctionGraphs?.update(stage,reveal);window.KaizenDifferentiationGraphs?.update(stage,reveal);window.KaizenIntegrationGraphs?.update(stage,reveal);document.querySelector('#reveal-status').textContent='Step '+reveal+' of '+slides[slide].steps;document.querySelector('#next').textContent=reveal<slides[slide].steps?'Reveal next line →':'Next →';}else if(slide<slides.length-1){slide++;reveal=0;render();}};
document.querySelector('#previous').onclick=()=>{if(reveal>0){reveal--;render();}else if(slide>0){slide--;reveal=slides[slide].steps||0;render();}};
document.querySelector('#outline-button').onclick=()=>document.querySelector('#lesson-outline').showModal();document.querySelector('#notes-button').onclick=()=>document.querySelector('#teacher-notes').showModal();
document.querySelector('#full-screen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelector('#source-tool').href='../../#/classroom/'+L.tool;document.querySelector('#source-pack').href='../../assets/alevel-maths/edexcel-9ma0/'+L.pack+'-student.pdf';
window.addEventListener('resize',()=>{fitWorking();fitSolutionDialog();});document.fonts?.ready.then(fitWorking);document.fonts?.addEventListener('loadingdone',()=>{fitWorking();fitSolutionDialog();});
// Only pages that load the bridge participate in the Connect pilot.
window.KaizenLessonConnect?.register({
 getState:()=>{
  const current=slides[slide],isPractice=current.id==='practice',q=isPractice?guided.problem():null;
  // Examples are kept by the model; the player renders them without a second generator.
  const example=L.examples?.find(e=>e.id===current.id)?.problem;
  const problem=isPractice?q:example,count=isPractice?guided.revealed:reveal;
  return {lessonId:'alevel-integration-basics-lesson',title:L.title,slideIndex:slide,slideTitle:current.title,slideCount:slides.length,
   revealed:count,revealCount:isPractice?guided.problem().steps.length:(current.steps||0),
   map:slides.map((s,index)=>({index,title:s.title})),notes:window.KaizenLessonConnect.visibleText(document.querySelector('#teacher-notes')),
   pageText:window.KaizenLessonConnect.visibleText(stage),practiceKey:isPractice?guided.reference():'',
   question:problem?{prompt:problem.prompt,tex:problem.displayTex||problem.tex}:null,
   practice:isPractice?[{index:0,question:guided.problem().prompt,tex:guided.problem().displayTex||guided.problem().tex}]:[],
   working:problem?problem.steps.slice(0,count).map(s=>({text:s.text,tex:s.tex})):[],
   canFresh:isPractice,canOriginal:isPractice};
 },
 run:(action,payload)=>{
  const current=slides[slide],isPractice=current.id==='practice';
  const press=selector=>{const b=document.querySelector(selector);if(!b||b.disabled)return false;b.click();return true;};
  if(action==='lesson-start'){slide=0;reveal=0;guided.hide();render();return true;}
  if(action==='lesson-goto'){const n=payload.slideIndex;if(!Number.isInteger(n)||n<0||n>=slides.length)return false;slide=n;reveal=0;render();return true;}
  if(action==='lesson-next'){if(slide>=slides.length-1)return false;slide++;reveal=0;render();return true;}
  if(action==='lesson-reveal'){if(isPractice)return press('#practice-reveal');if(reveal>=(current.steps||0))return false;return press('#next');}
  if(action==='lesson-back'){if(isPractice&&guided.revealed>0){const count=guided.revealed-1;guided.hide();for(let i=0;i<count;i++)guided.nextStep();render();return true;}return press('#previous');}
  if(action==='lesson-show-all'){if(isPractice)return press('#practice-all');reveal=current.steps||0;render();return true;}
  if(action==='lesson-hide-working'){if(isPractice)return press('#practice-hide');reveal=0;render();return true;}
  if(action==='lesson-fresh')return isPractice&&press('#fresh');
  if(action==='lesson-original')return isPractice&&press('#selected');
  if(action==='lesson-practice-answer')return isPractice&&press('[data-answer]');
  return false;
 }
});
window.KaizenLessonSupport.install({restart:()=>{slide=0;reveal=0;guided.hide();render();},keyIdeas:()=>({title:L.title,html:'<p>'+esc(L.key)+'</p>'})});render();
})();
