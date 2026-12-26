'use strict';
const storageKey = 'kaizen:simultaneous-lesson-1:v1';
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tokens(expression) {
  return (expression.match(/\d+(?:\.\d+)?|[a-z]|[^\s]/g) || []).map(token => {
    const type = /^\d/.test(token) ? 'mn' : /^[a-z]$/.test(token) ? 'mi' : 'mo';
    return '<'+type+'>'+escapeHtml(token)+'</'+type+'>';
  }).join('');
}
function maths(expression, small = false) {
  return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"'+(small?' class="small"':'')+'><mrow>'+tokens(expression)+'</mrow></math>';
}
function equations(rows) {
  return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mtable columnalign="right center left" columnspacing=".25em" rowspacing=".2em">'+rows.map(expression=>{
    const [left,right] = expression.split('=');
    return '<mtr><mtd><mrow>'+tokens(left)+'</mrow></mtd><mtd><mo>=</mo></mtd><mtd><mrow>'+tokens(right)+'</mrow></mtd></mtr>';
  }).join('')+'</mtable></math>';
}
const reveal = (step,html) => '<div class="reveal" data-step="'+step+'">'+html+'</div>';
const panel = (title,html,colour='blue') => '<section class="panel '+colour+'"><h2>'+title+'</h2>'+html+'</section>';
const callout = html => '<div class="callout">'+html+'</div>';
const pair = '<div class="large-pair">(4, 3)</div>';
function graph() {
  let lines='';
  const X=x=>55+x*35, Y=y=>325-y*35;
  for(let i=0;i<=8;i++){
    lines+='<path d="M'+X(i)+' 45V325 M55 '+Y(i)+'H335" stroke="#d2dbea" fill="none"/>';
    if(i<8) lines+='<text x="'+(X(i)-4)+'" y="347">'+i+'</text><text x="32" y="'+(Y(i)+5)+'">'+i+'</text>';
  }
  return '<svg class="graph" viewBox="0 0 420 380" role="img" aria-label="Graph of x plus y equals 7 and x minus y equals 1. The lines intersect at (4, 3).">'+lines+
    '<path d="M55 35V325H350" stroke="#112341" fill="none" stroke-width="2"/>'+
    '<path d="M55 80L300 325" stroke="#164be9" stroke-width="4"/>'+
    '<g class="reveal" data-step="1"><path d="M90 325L335 80" stroke="#682de6" stroke-width="4"/></g>'+
    '<text x="180" y="58" class="graph-label">x + y = 7</text><text x="285" y="140" class="graph-label">x − y = 1</text>'+
    '<g class="point"><circle cx="195" cy="220" r="8" fill="#eb530d" stroke="white" stroke-width="3"/><text x="205" y="211" class="graph-label">(4, 3)</text><path d="M195 220V325 M195 220H55" stroke="#eb530d" stroke-dasharray="5 5"/></g><text x="358" y="330">x</text><text x="52" y="28">y</text></svg>';
}
const slides = [
 {name:'Start here',title:'One pair. Both equations.',lead:'Can two clues lead us to the same answer?',content:()=>'<div class="grid">'+panel('Two clues',equations(['x + y = 7','x − y = 1']))+panel('Today, you will…','<p class="lead">Find a pair that satisfies both equations.</p><p class="lead">Explain why a variable can be eliminated.</p><p class="lead">Find the second value and check your solution.</p>','purple')+'</div>',steps:0,note:'Suggested time 45–60 minutes. This first lesson concentrates on the meaning of a shared solution and elimination with matching coefficients. Scaling belongs in the next lesson.'},
 {name:'Prerequisite starter',title:'Before we start…',lead:'Work on paper. Explain your thinking to a partner.',content:()=>'<div class="practice-grid">'+panel('1 · Signed arithmetic',maths('8 − (−2)')+reveal(1,callout('8 + 2 = 10')))+panel('2 · Substitution','<p>When x = 4 and y = 3, find:</p>'+maths('2x − y')+reveal(2,callout('2 × 4 − 3 = 5')),'purple')+panel('3 · Solve',maths('2x = 10')+reveal(3,callout('x = 5')),'orange')+'</div>',steps:3,note:'Allow 3–5 minutes. Reveal each answer only after discussion. If substitution is insecure, model replacing each letter with its value. Revisit subtraction of a negative before asking students to subtract equations.'},
 {name:'One equation',title:'How many pairs can work?',lead:'Find at least three whole-number pairs.',content:()=>'<div class="grid">'+panel('The first clue',maths('x + y = 7')+'<p class="mini">Write each pair in the order (x, y).</p>')+panel('Possible pairs',reveal(1,maths('(1, 6)'))+reveal(2,maths('(4, 3)'))+reveal(3,maths('(7, 0)')),'purple')+'</div>'+reveal(3,callout('One equation can have many solutions. These are three examples.')),steps:3,note:'Ask whether zero and negative values are permitted. There are infinitely many real-number solutions. (8, −1) is also valid. Avoid suggesting the three examples are the whole solution set.'},
 {name:'Try a pair',title:'Does your pair fit both clues?',lead:'Choose a pair, then test it against each equation.',content:()=>'<div class="grid">'+panel('Two equations',equations(['x + y = 7','x − y = 1']))+panel('Test your idea','<div class="pair-input"><label>x <input id="pair-x" type="number" step="any" value="1"></label><label>y <input id="pair-y" type="number" step="any" value="6"></label><button id="test-pair">Test pair</button></div><div class="feedback" id="pair-feedback" aria-live="polite"></div>','purple')+'</div>',steps:0,note:'Start with (1, 6), which fits only the first equation. Invite another pair. Feedback checks both equations independently. Do not treat a single successful check as sufficient.'},
 {name:'The shared solution',title:'Both must be true.',lead:'A simultaneous solution satisfies both equations at the same time.',content:()=>'<div class="grid">'+panel('The shared pair',pair,'purple')+panel('Check each clue',reveal(1,maths('4 + 3 = 7'))+reveal(2,maths('4 − 3 = 1'))+reveal(3,callout('x = 4 and y = 3 satisfy both.')))+'</div>',steps:3,note:'Ask a student to name what each coordinate means. Then ask why (3, 4) is different. Keep this distinction visible when interpreting pairs later.'},
 {name:'See the intersection',title:'The same pair, on a graph.',lead:'Every point on a line satisfies its equation.',content:()=>'<div class="grid">'+panel('Two conditions',graph())+panel('Read the picture',callout('The blue line shows x + y = 7.')+reveal(1,callout('The purple line shows x − y = 1.'))+reveal(2,callout('The intersection belongs to both lines: (4, 3).')),'purple')+'</div>',steps:2,note:'The graph connects the algebra to a shared point. Advance to add the second line, then reveal the intersection. Ask students to explain why a point on just one line is insufficient.'},
 {name:'Prepare to eliminate',title:'What could we remove?',lead:'This time, find the pair using algebra.',content:()=>'<div class="grid">'+panel('Keep both equations',equations(['x + y = 9','x − y = 3']))+panel('Look at the y-terms',reveal(1,maths('y + (−y) = 0'))+reveal(2,callout('Add the two complete equations. The y-terms cancel.')),'purple')+'</div>',steps:2,note:'This is a new example with solution (6, 3). Ask students to predict addition or subtraction. Emphasise that elimination removes one variable from the combined equation, not from the original system.'},
 {name:'Animate elimination',title:'Add vertically. Watch y cancel.',lead:'Add the left sides and add the right sides.',content:()=>'<div class="grid">'+panel('Add the equations','<div class="calculation-stack" id="elimination"><div class="math-row"><span class="tag">①</span>'+maths('x + y = 9')+'</div><div class="math-row"><span class="tag">+ ②</span><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mrow><mi>x</mi><mo>−</mo><mi class="cancel-term">y</mi><mo>=</mo><mn>3</mn></mrow></math></div>'+reveal(1,'<div class="math-row purple-math">'+maths('x + x + y − y = 9 + 3')+'</div>')+reveal(2,'<div class="math-row blue-math">'+maths('2x = 12')+'</div>')+reveal(3,'<div class="math-row orange-math">'+maths('x = 6')+'</div>')+'</div>')+panel('Explain each change',reveal(1,callout('Add the whole left side to the other left side. Do the same on the right.'))+reveal(2,callout('y − y = 0. The x-terms give 2x.'))+reveal(3,callout('Divide both sides by 2.')),'purple')+'</div>',steps:3,note:'Advance slowly. Ask students to predict the next row. Addition preserves equality because each original left side equals its original right side. Check the cancellation and then the division as separate moves.'},
 {name:'Find the second value',title:'One value found. One to go.',lead:'Put x = 6 into either original equation.',content:()=>'<div class="grid">'+panel('Substitute, then solve','<div class="calculation-stack"><div>'+maths('x + y = 9')+'</div>'+reveal(1,maths('6 + y = 9'))+reveal(2,maths('y = 9 − 6'))+reveal(3,maths('y = 3'))+'</div>')+panel('The complete solution',reveal(3,'<div class="large-pair">(6, 3)</div>')+reveal(3,callout('We need both x and y.')),'purple')+'</div>',steps:3,note:'Ask students to substitute into x − y = 3 as an alternative. Discuss 6 − y = 3 carefully. A solution is not complete after finding only x.'},
 {name:'Check the pair',title:'Check against the original clues.',lead:'Use the original equations to catch an error.',content:()=>'<div class="grid">'+panel('Equation 1',maths('x + y = 9')+reveal(1,maths('6 + 3 = 9')))+panel('Equation 2',maths('x − y = 3')+reveal(2,maths('6 − 3 = 3')),'purple')+'</div>'+reveal(2,'<div class="ribbon">Both checks work. The solution is x = 6, y = 3.</div>'),steps:2,note:'Checking a derived equation alone can repeat an earlier mistake. Return to both originals. Ask students what the graph intersection would be.'},
 {name:'Subtract instead',title:'What if the y-terms have the same sign?',lead:'Choose the operation before calculating.',content:()=>'<div class="grid">'+panel('The new pair',equations(['2x + y = 13','x + y = 8'])+reveal(1,maths('(2x + y) − (x + y) = 13 − 8',true))+reveal(2,maths('x = 5')))+panel('Then find y',reveal(1,callout('Subtract equation 2 from equation 1. The whole second left side is subtracted.'))+reveal(3,equations(['5 + y = 8','y = 3']))+reveal(4,callout('Check: 2 × 5 + 3 = 13 and 5 + 3 = 8.')),'purple')+'</div>',steps:4,note:'This contrasting example uses subtraction. Expand the brackets verbally: 2x + y − x − y. Ask why subtracting just one y-term from the first equation would not be valid.'},
 {name:'Your turn',title:'Choose. Solve. Check.',lead:'Work on paper. Reveal an answer only when you are ready.',content:()=>'<div class="practice-grid">'+[
  ['1',['x + y = 11','x − y = 3'],'x = 7, y = 4','Add: 2x = 14. Then 7 + y = 11, so y = 4. Check: 7 + 4 = 11 and 7 − 4 = 3.'],
  ['2',['3x + y = 17','x + y = 7'],'x = 5, y = 2','Subtract: 2x = 10. Then 5 + y = 7, so y = 2. Check: 15 + 2 = 17 and 5 + 2 = 7.'],
  ['3',['x + 2y = 12','x + y = 7'],'x = 2, y = 5','Subtract: y = 5. Then x + 5 = 7, so x = 2. Check: 2 + 10 = 12 and 2 + 5 = 7.']
 ].map(([id,rows,answer,working])=>'<section class="question-card"><h2>'+id+'</h2>'+equations(rows)+'<button class="answer-toggle" aria-expanded="false">Show answer</button><div class="answer reveal">'+escapeHtml(answer)+'</div><button class="working-toggle" aria-expanded="false">Show working</button><div class="mini reveal">'+escapeHtml(working)+'</div></section>').join('')+'</div>',steps:0,note:'Allow 6–8 minutes. Q3 eliminates x, so do not assume y must be eliminated. Support: ask which coefficient matches. Challenge: solve one pair by a different method. Each card has independent answer and worked-solution controls.'},
 {name:'Spot the error',title:'“I checked it, so it must be right.”',lead:'Is this learner’s reasoning enough?',content:()=>'<div class="grid">'+panel('The question',equations(['2x + y = 8','x − y = 1']))+panel('The learner says…','<p class="lead">“The answer is (2, 4), because 2 × 2 + 4 = 8.”</p>'+reveal(1,maths('2 − 4 = −2'))+reveal(2,callout('−2 is not 1. Their pair fits only the first equation.')),'orange')+'</div>',steps:2,note:'Ask students to commit to agree or disagree before revealing. Then ask for the correct pair: (3, 2). This checks the meaning of simultaneous solution rather than arithmetic alone.'},
 {name:'A little more challenge',title:'Can x be a fraction?',lead:'Use the same method. Keep exact values.',content:()=>'<div class="grid">'+panel('Try it',equations(['x + y = 5','x − y = 2'])+reveal(1,maths('2x = 7'))+reveal(2,'<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mi>x</mi><mo>=</mo><mfrac><mn>7</mn><mn>2</mn></mfrac></math>'))+panel('Complete the pair',reveal(3,'<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mi>y</mi><mo>=</mo><mn>5</mn><mo>−</mo><mfrac><mn>7</mn><mn>2</mn></mfrac><mo>=</mo><mfrac><mn>3</mn><mn>2</mn></mfrac></math>')+reveal(4,callout('Check: 3.5 + 1.5 = 5 and 3.5 − 1.5 = 2.')),'purple')+'</div>',steps:4,note:'This is optional challenge. A non-integer answer does not mean the method failed. Use the vertical fractions to connect exact values to decimals when checking.'},
 {name:'Exit question',title:'Show what you understand.',lead:'Solve independently, then explain why your operation works.',content:()=>'<div class="grid">'+panel('Your final pair',equations(['2x + y = 14','x + y = 9'])+reveal(1,maths('x = 5'))+reveal(2,maths('y = 4')))+panel('Explain and check',reveal(1,callout('Subtract the complete second equation. y − y = 0.'))+reveal(3,callout('2 × 5 + 4 = 14 and 5 + 4 = 9. Both original equations hold.')),'purple')+'</div>',steps:3,note:'Collect the independent work before revealing. Look for choice of subtraction, both values and both checks. If students can calculate but cannot explain why y cancels, revisit the elimination stage.'},
 {name:'Reflect',title:'What can you do now?',lead:'Choose one statement and explain your choice.',content:()=>'<div class="practice-grid">'+panel('I can start','<p class="lead">I can decide whether to add or subtract.</p>')+panel('I can explain','<p class="lead">I can explain why the chosen variable cancels.</p>','purple')+panel('I can check','<p class="lead">I can find both values and check both equations.</p>','orange')+'</div><div class="ribbon">Choose one question to retry with the answer covered.</div><p class="mini"><a target="_top" href="../../#/classroom/simultaneous-equations">More practice in the simultaneous equations generator ↗</a></p>',steps:0,note:'Use student explanations to decide whether to revisit the lesson or move to equations that need scaling. This pilot contains Lesson 1 only.'}
];
let state = {slide:0,reveal:0};
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored && Number.isInteger(stored.slide) && stored.slide>=0 && stored.slide<slides.length && Number.isInteger(stored.reveal) && stored.reveal>=0 && stored.reveal<=slides[stored.slide].steps) state=stored;
} catch {}
function save() { try {localStorage.setItem(storageKey,JSON.stringify(state));} catch {} }
const stage = document.getElementById('stage');
function updateReveals(){
  stage.querySelectorAll('[data-step]').forEach(el=>el.classList.toggle('shown',Number(el.dataset.step)<=state.reveal));
  stage.querySelector('.graph')?.classList.toggle('point-visible',state.reveal>=2);
  const cancellation=stage.querySelector('#elimination');
  cancellation?.classList.toggle('cancelled',state.reveal>=2);
  if(cancellation){
    const firstY=cancellation.querySelector('.math-row mi:last-of-type');
    firstY?.classList.add('cancel-term');
  }
  const slide=slides[state.slide];
  document.getElementById('previous').disabled=state.slide===0&&state.reveal===0;
  document.getElementById('next').textContent=state.reveal<slide.steps?'Reveal next step →':state.slide===slides.length-1?'Lesson complete ✓':'Next →';
  document.getElementById('next').disabled=state.slide===slides.length-1&&state.reveal===slide.steps;
  document.getElementById('position').textContent=(state.slide+1)+' / '+slides.length+' · '+slide.name;
  document.getElementById('reveal-status').textContent=slide.steps?state.reveal+' / '+slide.steps+' reveals':'';
  document.getElementById('progress-bar').style.width=((state.slide+1)/slides.length*100)+'%';
  save();
}
function render(){
  const slide=slides[state.slide];
  stage.innerHTML='<p class="eyebrow">ONE PAIR · BOTH EQUATIONS</p><h1 id="slide-title" tabindex="-1">'+slide.title+'</h1><p class="lead">'+slide.lead+'</p>'+slide.content();
  stage.scrollTop=0;
  document.getElementById('note-title').textContent=slide.name;
  document.getElementById('note-body').textContent=slide.note;
  document.getElementById('outline-links').innerHTML=slides.map((s,i)=>'<button data-slide="'+i+'"'+(i===state.slide?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+s.name+'</button>').join('');
  document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{state={slide:Number(b.dataset.slide),reveal:0};render();document.getElementById('lesson-outline').close();});
  stage.querySelectorAll('.answer-toggle,.working-toggle').forEach(button=>button.onclick=()=>{
    const visible=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(visible));
    button.nextElementSibling.classList.toggle('shown',visible);
    button.textContent=(visible?'Hide ':'Show ')+(button.classList.contains('answer-toggle')?'answer':'working');
  });
  const test=document.getElementById('test-pair');
  if(test) test.onclick=()=>{
    const xInput=document.getElementById('pair-x'),yInput=document.getElementById('pair-y');
    const x=xInput.valueAsNumber,y=yInput.valueAsNumber;
    const feedback=document.getElementById('pair-feedback');
    if(!Number.isFinite(x)||!Number.isFinite(y)){feedback.textContent='Enter a number for both x and y.';return;}
    const sum=x+y,difference=x-y;
    const first=Math.abs(sum-7)<1e-9,second=Math.abs(difference-1)<1e-9;
    feedback.innerHTML='<p>'+escapeHtml(x)+' + ('+escapeHtml(y)+') = '+escapeHtml(Number(sum.toPrecision(10)))+' · '+(first?'Fits equation 1.':'Does not fit equation 1.')+'</p><p>'+escapeHtml(x)+' − ('+escapeHtml(y)+') = '+escapeHtml(Number(difference.toPrecision(10)))+' · '+(second?'Fits equation 2.':'Does not fit equation 2.')+'</p><strong>'+(first&&second?'Both fit! You found the shared solution.':'Keep looking for a pair that fits both.')+'</strong>';
  };
  updateReveals();
}
function next(){const slide=slides[state.slide];if(state.reveal<slide.steps)state.reveal++;else if(state.slide<slides.length-1){state.slide++;state.reveal=0;render();return;}updateReveals();}
function previous(){if(state.reveal>0){state.reveal--;updateReveals();}else if(state.slide>0){state.slide--;state.reveal=slides[state.slide].steps;render();}}
document.getElementById('next').onclick=next;
document.getElementById('previous').onclick=previous;
document.getElementById('notes-button').onclick=()=>document.getElementById('teacher-notes').showModal();
document.getElementById('outline-button').onclick=()=>document.getElementById('lesson-outline').showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());
document.getElementById('restart').onclick=()=>{state={slide:0,reveal:0};render();document.getElementById('lesson-outline').close();};
document.getElementById('full-screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{document.getElementById('full-screen').textContent='Use browser full screen';}};
document.addEventListener('keydown',event=>{
  if(event.target.closest('input,select,textarea')||document.querySelector('dialog[open]'))return;
  if(event.key==='ArrowRight'){event.preventDefault();next();}
  if(event.key==='ArrowLeft'){event.preventDefault();previous();}
});
render();
