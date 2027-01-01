(function(){
'use strict';
const model=window.KaizenALevelAlgebraModel,params=new URLSearchParams(location.search),lesson=Math.max(1,Math.min(3,Number(params.get('lesson'))||Number(document.body.dataset.lesson)||1)),L=model.lessons[lesson-1];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=t=>'<div class="math-line">'+katex.renderToString(t,{displayMode:true,throwOnError:true})+'</div>';
const describe=q=>'<p>'+esc(q.prompt)+'</p>'+M(q.tex);
const lines=(q,shown=q.steps.length)=>'<div class="working '+(q.steps.length>6?'working-dense':'')+'">'+q.steps.map((s,i)=>'<section class="line" aria-hidden="'+(i>=shown)+'"><p>'+esc(s.text)+(s.mark?' <strong class="mark-tag">'+s.mark+'</strong>':'')+'</p>'+M(s.tex)+'</section>').join('')+'</div>';
let slide=0,reveal=0,seed=null;
const stage=document.querySelector('#stage');
document.querySelector('[data-lesson-link="'+lesson+'"]')?.setAttribute('aria-current','page');
function starter(){return '<div class="starter-classroom"><aside class="starter-ready"><span class="starter-kicker">GETTING STARTED · A-LEVEL PURE</span><time class="starter-date">'+esc(new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</time><h2>Today’s objectives</h2><ul>'+L.objectives.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><p class="starter-book">Date, title and working in your notebook.</p><div class="starter-clock"><span class="starter-kicker">FIVE MINUTES</span><span id="starter-timer" role="timer">5:00</span><button id="starter-pause">Start timer</button><button id="starter-reset">Reset</button></div></aside><div class="getting-started-grid">'+model.starters[lesson].map((v,i)=>'<section class="getting-started-card"><span class="getting-started-number">'+(i+1)+'</span><div class="getting-started-question">'+M(v[0])+'</div><button class="starter-reveal" data-starter-answer aria-controls="starter-'+i+'" aria-expanded="false">Show answer</button><div id="starter-'+i+'" class="getting-started-answer" hidden>'+M(v[1])+'</div></section>').join('')+'</div></div>';}
function worked(q){return '<div class="module-layout worked-layout"><section class="panel"><h2>Question</h2>'+describe(q)+'</section><section class="panel purple"><h2>Worked solution · '+q.marks+' marks</h2>'+lines(q,reveal)+'</section></div>';}
function practice(){const qs=model.practice(lesson,seed);return '<p>Show each step on paper. Keep exact values and state any restrictions.</p><div class="practice-toolbar"><button id="fresh">Fresh questions</button><button id="selected">Selected questions</button><label>Set reference <input id="set-ref" inputmode="numeric" value="'+(seed??'')+'" placeholder="Selected"></label><button id="load-set">Open set</button><span>'+(seed===null?'Selected set':'Set '+seed)+'</span></div><div class="practice-grid">'+qs.map((q,i)=>'<section class="question-card"><h2>Question '+(i+1)+' · '+q.marks+' marks</h2>'+describe(q)+'<button data-answer="'+i+'" aria-haspopup="dialog">Show answer</button> <button data-work="'+i+'">Worked solution</button><div class="practice-answer" id="answer-'+i+'" hidden>'+M(q.answer)+'</div></section>').join('')+'</div>';}
const reflection=window.KaizenLessonSupport.reflectionSlide();
const standardSlides=[
 {title:'Getting Started',content:starter,note:'Use the four prerequisite questions diagnostically. Ask students to explain how they know; reteach only the prerequisite that is missing.'},
 {title:L.kickoff,content:()=>'<section class="kickoff"><p>What do you notice? Predict an exact result and explain your first step.</p>'+M(L.kickoffTex)+'</section>',note:'Keep the answer hidden. Collect contrasting suggestions, including an explanation of a plausible error. The question introduces the lesson, not a separate activity.'},
 {title:lesson===2?'Surds: definitions and examples':'Exact values and valid operations',content:()=>'<div class="concepts">'+L.terms.map(t=>'<section><h2>'+esc(t[0])+'</h2><p>'+esc(t[1])+'</p></section>').join('')+'</div><p class="key-line">'+esc(L.key)+'</p>'+M(lesson===1?'a^0=1\\;(a\\ne0),\\qquad 16^{-1/2}=\\frac14\\ne-4':lesson===2?'\\sqrt{9}=3,\\quad\\sqrt2+\\sqrt2=2\\sqrt2,\\quad\\sqrt{2+2}\\ne2\\sqrt2':'\\sqrt{x^2}=|x|,\\quad x\\ne0\\text{ before dividing by }x'),note:'Read the definitions precisely. In this module fractional powers of variables use positive bases. Distinguish √(x²) from x and a negative index from a negative value.'},
 {title:lesson===2?'Simplify surds step by step':'Find exact area and perimeter',steps:L.example.steps.length,content:()=>worked(L.example),note:'Reveal one vertical line at a time. Ask for the operation and its justification before each reveal. Earlier lines remain in place; no carrying between slides.'},
 {title:lesson===1?'A restriction changes the argument':lesson===2?'Rationalise without changing the value':'Connect the methods',steps:L.challenge.steps.length,content:()=>worked(L.challenge),note:'Use the complete selected example to move from fluency to connected reasoning. Marks are suggested Kaizen allocations. Discuss why a restriction is necessary before solving.'},
 {id:'practice',title:'Your turn · five questions',content:practice,note:'Allow independent paper work before answers. Each generated set has a reproducible reference; teachers can reopen the same questions using the set reference.'},
 {title:'Check the reasoning',content:()=>'<p>Is this argument complete? Identify the first invalid step and repair it.</p>'+M(lesson===1?'16^{-1/2}=-\\sqrt{16}=-4':lesson===2?'\\sqrt{9+16}=\\sqrt9+\\sqrt{16}=7':'\\sqrt{x^2}=x\\quad\\text{for every real }x')+'<div class="key-line">What example would convince someone that your correction is necessary?</div>',note:lesson===1?'The negative index means reciprocal; the correct answer is 1/4.':lesson===2?'The root of a sum cannot be split this way. √25 = 5, not 7.':'Use x = −2 as a counterexample. The valid statement is √(x²) = |x|.'},
 {title:'Thinking About Thinking',content:reflection.content,note:reflection.note}
];
function teachingPage(id,title,question,steps,note,extra=''){
 return {id,title,steps:steps.length,note,content:()=>'<div class="module-layout teaching-layout"><section class="panel"><h2>'+question+'</h2>'+extra+'</section><section class="panel"><h2>Build the reasoning</h2>'+lines({steps},reveal)+'</section></div>'};
}
const S=(text,tex)=>({text,tex});
const powerParts='<figure class="power-parts"><svg viewBox="0 0 500 190" role="img" aria-label="Five cubed. The base is five and the index is three."><text x="210" y="150" class="base-number">5</text><text x="274" y="76" class="index-number">3</text><path d="M65 125 H186" class="base-leader"/><text x="65" y="110" class="base-label">base</text><path d="M318 48 H438" class="index-leader"/><text x="346" y="35" class="index-label">index</text></svg><figcaption>The base is repeated as a factor. The index counts the factors.</figcaption></figure>';
const fractionalParts='<figure class="fractional-parts">'+M('16^{\\textcolor{#c25420}{\\frac{3}{4}}}')+'<dl><div><dt>Denominator: 4</dt><dd>Take the fourth root.</dd></div><div><dt>Numerator: 3</dt><dd>Raise that result to the third power.</dd></div></dl></figure>';
const indicesIntroduction=[
 teachingPage('power-parts','Base, index and value','What does the 3 in five cubed mean?',[
 S('The base is 5. Write three factors of 5.','5^3=5\\times5\\times5'),
 S('Multiply the first two factors.','=25\\times5'),
 S('Evaluate the power.','=125'),
 S('The index counts factors, not an extra multiplier.','5^3\\ne5\\times3')
 ],'Ask which number is the base, which is the index, and which is the value. Check whether a student confuses five cubed with five times three.',powerParts),
 teachingPage('multiply-law','Multiplying powers with the same base','How many factors are there altogether?',[
 S('Write each power as repeated multiplication.','2^3\\times2^2=(2\\times2\\times2)(2\\times2)'),
 S('Count all the factors of the same base.','=2^{3+2}'),
 S('Add the indices.','=2^5=32'),
 S('Generalise the pattern.','a^m a^n=a^{m+n}')
 ],'Start with positive integer indices before generalising. Say explicitly that adding indices requires the same base.',M('2^3\\times2^2')+'<p>How would the argument change if the bases were different?</p>'),
 teachingPage('divide-law','Dividing powers with the same base','What remains when equal factors cancel?',[
 S('Expand the numerator and denominator.','\\frac{2^5}{2^2}=\\frac{2\\times2\\times2\\times2\\times2}{2\\times2}'),
 S('Cancel two equal non-zero factors.','=2\\times2\\times2'),
 S('Subtract the number of cancelled factors.','=2^{5-2}=2^3=8'),
 S('State the division law and its restriction.','\\frac{a^m}{a^n}=a^{m-n},\\quad a\\ne0')
 ],'The cancellation is division, not crossing out unequal terms in a sum. Ask why the base must be non-zero.',M('\\frac{2^5}{2^2}')),
 teachingPage('power-law','Raising a power to another power','Why do we multiply the indices?',[
 S('The outer index means three factors of the bracket.','(2^2)^3=2^2\\times2^2\\times2^2'),
 S('Apply the multiplication law.','=2^{2+2+2}'),
 S('There are three groups of two factors.','=2^{2\\times3}=2^6=64'),
 S('State the power-of-a-power law.','(a^m)^n=a^{mn}')
 ],'Distinguish a power of a power from a product of powers. The six factors justify multiplication of the two indices.',M('(2^2)^3')+'<p>Would adding the two indices count the factors correctly?</p>'),
 teachingPage('zero-index','Why a non-zero number to power zero is one','What is the same non-zero number divided by itself?',[
 S('Evaluate the quotient directly.','\\frac{5^3}{5^3}=1'),
 S('Apply the division law to the same quotient.','\\frac{5^3}{5^3}=5^{3-3}'),
 S('Calculate the index.','=5^0'),
 S('Both expressions have the same value.','5^0=1;\\quad a^0=1\\ (a\\ne0)')
 ],'Do not include zero as the base. Zero to power zero is outside this law.',M('\\frac{5^3}{5^3}')+'<p>Explain its value in two different ways.</p>'),
 teachingPage('half-index','What does a half index mean?','Which positive number multiplied by itself gives 9?',[
 S('Use the multiplication law with two half indices.','9^{1/2}\\times9^{1/2}=9^{1/2+1/2}'),
 S('Add the indices.','=9^1=9'),
 S('A positive number whose square is 9 is its square root.','9^{1/2}=\\sqrt9=3'),
 S('For a positive base, the half index means square root.','a^{1/2}=\\sqrt a,\\quad a>0')
 ],'Establish why the half index is a root from the same-base multiplication law. Nine to the half is the principal positive square root, not plus or minus three.',M('9^{1/2}\\times9^{1/2}')),
 teachingPage('third-index','What does a third index mean?','What happens when three one-third powers multiply?',[
 S('Add the three indices.','8^{1/3}8^{1/3}8^{1/3}=8^{1/3+1/3+1/3}'),
 S('Three thirds make one.','=8^1=8'),
 S('Find the number whose cube is 8.','2\\times2\\times2=8'),
 S('Interpret the fractional index.','8^{1/3}=\\sqrt[3]8=2')
 ],'Compare the half and third indices. Ask students to predict the meaning of one fourth before revealing the general rule.',M('8^{1/3}\\times8^{1/3}\\times8^{1/3}')),
 teachingPage('fraction-parts','Read both parts of a fractional index','Which operation does each part of the index describe?',[
 S('Use the power-of-a-power law backwards.','16^{3/4}=\\left(16^{1/4}\\right)^3'),
 S('The denominator names the root.','=\\left(\\sqrt[4]{16}\\right)^3'),
 S('The numerator names the power of the root.','a^{m/n}=\\left(\\sqrt[n]{a}\\right)^m'),
 S('Use positive bases in this lesson.','a>0,\\quad n\\in\\mathbb{Z}_{>0}')
 ],'The denominator chooses the root, not a division of the original base by four. The numerator is a power, not multiplication by three.',fractionalParts),
 teachingPage('negative-index','Why a negative index means a reciprocal','How else could we evaluate this quotient?',[
 S('Calculate the quotient using ordinary division.','\\frac{2^2}{2^3}=\\frac48=\\frac12'),
 S('Apply the division law.','\\frac{2^2}{2^3}=2^{2-3}=2^{-1}'),
 S('These are two names for the same value.','2^{-1}=\\frac12'),
 S('Generalise for a positive base.','a^{-r}=\\frac1{a^r},\\quad a>0'),
 S('The negative sign belongs to the index.','2^{-1}\\ne-2')
 ],'Use a quotient whose numerator has fewer factors. A negative index instructs us to take a reciprocal; it does not make a positive base negative.',M('\\frac{2^2}{2^3}'))
];

const slides=lesson===1?[
 standardSlides[0],...indicesIntroduction,
 {id:'fractional-example',title:'Evaluate a fractional power',steps:L.example.steps.length,content:()=>worked(L.example),note:'Keep every intermediate line visible. Ask which operation the denominator specifies before applying the numerator power.'},
 {id:'negative-example',title:'Combine a negative and fractional index',steps:model.teaching.rational(2,4,3,true).steps.length,content:()=>worked(model.teaching.rational(2,4,3,true)),note:'First take the reciprocal, then the denominator root and numerator power. Keep the reciprocal visible on each relevant line.'},
 {id:'algebraic-laws',title:'Use index laws with fractional indices',steps:model.teaching.laws().steps.length,content:()=>worked(model.teaching.laws()),note:'Separate power-of-a-power, quotient and fraction arithmetic. Do not skip the common-denominator line.'},
 {id:'solve-power',title:'Solve an equation with a fractional index',steps:model.teaching.equation().steps.length,content:()=>worked(model.teaching.equation()),note:'Undo the cube before the square root. Substitute the solution into the original equation.'},
 {id:'restriction-example',title:'Solve a negative fractional power',steps:L.challenge.steps.length,content:()=>worked(L.challenge),note:'State the domain first. Reveal reciprocals, roots, squaring, addition and the check separately.'},
 ...standardSlides.slice(5)
]:standardSlides;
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
function render(){const s=slides[slide];stage.classList.toggle('practice-stage',s.id==='practice');stage.innerHTML='<p class="eyebrow">A-LEVEL PURE · MODULE 1 · LESSON '+lesson+'</p><h1 id="slide-title">'+esc(s.title)+'</h1>'+s.content();window.KaizenLessonSupport.bind(stage);stage.scrollTop=0;fitWorking();
 document.querySelector('#position').textContent=(slide+1)+' / '+slides.length;document.querySelector('#reveal-status').textContent=s.steps?'Step '+reveal+' of '+s.steps:'';document.querySelector('#next').textContent=s.steps&&reveal<s.steps?'Reveal next line →':'Next →';document.querySelector('#next').disabled=slide===slides.length-1;document.querySelector('#previous').disabled=slide===0&&reveal===0;document.querySelector('#note-body').textContent=s.note;
 document.querySelector('#outline-links').innerHTML=slides.map((v,i)=>'<button data-slide="'+i+'">'+(i+1)+'. '+esc(v.title)+'</button>').join('');document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{slide=Number(b.dataset.slide);reveal=0;document.querySelector('#lesson-outline').close();render();});
 stage.querySelector('#fresh')?.addEventListener('click',()=>{seed=Math.floor(Math.random()*2147483648);render();});stage.querySelector('#selected')?.addEventListener('click',()=>{seed=null;render();});stage.querySelector('#load-set')?.addEventListener('click',()=>{const text=stage.querySelector('#set-ref').value.trim();if(text!==''&&!/^\d{1,10}$/.test(text))return;const n=text===''?null:Number(text);if(n!==null&&n>2147483647)return;seed=n;render();});
 stage.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const q=model.practice(lesson,seed)[Number(b.dataset.answer)];document.querySelector('#practice-solution-body').innerHTML=describe(q)+M(q.answer);document.querySelector('#practice-solution').showModal();fitSolutionDialog();});
 stage.querySelectorAll('[data-work]').forEach(b=>b.onclick=()=>{const q=model.practice(lesson,seed)[Number(b.dataset.work)];document.querySelector('#practice-solution-body').innerHTML='<div class="solution-full">'+describe(q)+lines(q)+'<p>'+q.marks+' marks · Suggested Kaizen allocation.</p></div>';document.querySelector('#practice-solution').showModal();fitSolutionDialog();});
}
document.querySelector('#next').onclick=()=>{if(reveal<(slides[slide].steps||0)){reveal++;stage.querySelectorAll('.line').forEach((n,i)=>n.setAttribute('aria-hidden',String(i>=reveal)));document.querySelector('#reveal-status').textContent='Step '+reveal+' of '+slides[slide].steps;document.querySelector('#next').textContent=reveal<slides[slide].steps?'Reveal next line →':'Next →';}else if(slide<slides.length-1){slide++;reveal=0;render();}};
document.querySelector('#previous').onclick=()=>{if(reveal>0){reveal--;render();}else if(slide>0){slide--;reveal=slides[slide].steps||0;render();}};
document.querySelector('#outline-button').onclick=()=>document.querySelector('#lesson-outline').showModal();document.querySelector('#notes-button').onclick=()=>document.querySelector('#teacher-notes').showModal();
document.querySelector('#full-screen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelector('#source-tool').href='../../#/classroom/'+L.tool;document.querySelector('#source-pack').href='../../assets/alevel-maths/edexcel-9ma0/'+L.pack+'-student.pdf';
window.addEventListener('resize',()=>{fitWorking();fitSolutionDialog();});document.fonts?.ready.then(fitWorking);document.fonts?.addEventListener('loadingdone',()=>{fitWorking();fitSolutionDialog();});
window.KaizenLessonSupport.install({restart:()=>{slide=0;reveal=0;render();},keyIdeas:()=>({title:L.title,html:'<p>'+esc(L.key)+'</p>'})});render();
})();
