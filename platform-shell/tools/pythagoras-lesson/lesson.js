'use strict';
const lessonMode=document.body.dataset.lesson==='applications'?'applications':'core';
const storageKey='kaizen:pythagoras-lesson:'+lessonMode+':v4';
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tokens(expression) {
  const parts=expression.replace(/\^2/g,'²').match(/hypotenuse|known side|Perimeter|Area|length|width|height|base|cm|mm|\d+\/\d+|\d+(?:\.\d+)?|[a-zA-Z]|[^\s]/g)||[];
  let position=0;
  function atom(){
    const token=parts[position++];
    let markup;
    if(/^\d+\/\d+$/.test(token)){
      const [num,den]=token.split('/');
      markup='<mfrac><mn>'+num+'</mn><mn>'+den+'</mn></mfrac>';
    }else if(token.length>1 && /[a-z]/i.test(token)){
      markup='<mtext>'+escapeHtml(token)+'</mtext>';
    }else if(token==='√'){
      markup='<msqrt>'+atom()+'</msqrt>';
    }else if(token==='('){
      let group='';
      while(position<parts.length && parts[position]!==')')group+=atom();
      if(parts[position]===')')position++;
      markup='<mrow><mo>(</mo>'+group+'<mo>)</mo></mrow>';
    }else{
      const tag=/^\d/.test(token)?'mn':/^[a-zA-Z]$/.test(token)?'mi':'mo';
      markup='<'+tag+'>'+escapeHtml(token)+'</'+tag+'>';
    }
    if(parts[position]==='²'){
      position++;
      markup='<msup>'+markup+'<mn>2</mn></msup>';
    }
    return markup;
  }
  let result='';
  while(position<parts.length)result+=atom();
  return result;
}
function maths(expression, small = false) {
  return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block" data-expression="'+escapeHtml(expression)+'"'+(small?' class="small"':'')+'><mrow>'+tokens(expression)+'</mrow></math>';
}
function equations(rows) {
  return '<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mtable columnalign="right center left" columnspacing=".25em" rowspacing=".2em">'+rows.map(expression=>{
    const [left,right] = expression.split('=');
    return '<mtr data-expression="'+escapeHtml(expression)+'"><mtd><mrow>'+tokens(left)+'</mrow></mtd><mtd><mo>=</mo></mtd><mtd><mrow>'+tokens(right)+'</mrow></mtd></mtr>';
  }).join('')+'</mtable></math>';
}
const reveal = (step,html) => '<div class="reveal" data-step="'+step+'">'+html+'</div>';
const panel = (title,html,colour='blue') => '<section class="panel '+colour+'"><h2>'+title+'</h2>'+html+'</section>';
const callout = html => '<div class="callout">'+html+'</div>';
function triangle({a='3 cm',b='4 cm',c='5 cm',rotate=false,right=true}={}) {
  if(right) return '<div class="source-diagram">'+window.KaizenPythagoras.diagram(a==='a'&&b==='b'?a:b,a==='a'&&b==='b'?b:a,c,rotate?3:0)+'</div>';
  // Rotate the entire representation so the right-angle mark and side labels stay attached.
  return '<svg class="triangle" viewBox="0 -25 420 360" role="img" aria-label="'+escapeHtml((right?'Right-angled triangle':'Triangle without a specified right angle')+', sides '+a+', '+b+', '+c)+'"><g transform="'+(rotate?'rotate(90 190 150)':'')+'"><path d="M70 230H310L140 70Z" fill="#f5f7ff" stroke="#164be9" stroke-width="4"/>'+
    (right?'<path d="M70 210H90V230" stroke="#eb530d" fill="none" stroke-width="3"/>':'')+
    '<text x="43" y="150" text-anchor="end" transform="'+(rotate?'rotate(-90 43 150)':'')+'">'+escapeHtml(a)+'</text><text x="185" y="262" text-anchor="middle" transform="'+(rotate?'rotate(-90 185 262)':'')+'">'+escapeHtml(b)+'</text><text x="200" y="132" text-anchor="middle" transform="'+(rotate?'rotate(-90 200 132)':'')+'">'+escapeHtml(c)+'</text></g></svg>';
}
function squareModel(){
  let tiles='';
  for(let i=0;i<25;i++){
    const sx=i<16?(i%4)*40:-120+((i-16)%3)*40;
    const sy=i<16?Math.floor(i/4)*40:-120+Math.floor((i-16)/3)*40;
    const tx=160-32*(i%5)+24*Math.floor(i/5);
    const ty=-24*(i%5)-32*Math.floor(i/5);
    tiles+='<g class="area-tile" data-start="translate('+sx+'px,'+sy+'px)" data-end="translate('+tx+'px,'+ty+'px) rotate(-143.130102deg)" style="transform:translate('+sx+'px,'+sy+'px);transition-delay:'+(i*16)+'ms"><rect width="40" height="40" fill="'+(i<16?'#164be9':'#eb530d')+'" stroke="white" stroke-width="1.5"/></g>';
  }
  let target='';
  for(let i=0;i<=5;i++)target+='<path d="M'+i*40+' 0V200 M0 '+i*40+'H200" stroke="#aab9d5" stroke-width="1"/>';
  return '<svg data-pythagoras-diagram="triangle" class="square-model" viewBox="-155 -315 480 540" role="img" aria-label="Squares on a 3, 4, 5 right-angled triangle. Nine and sixteen unit tiles can be moved into the twenty-five-cell hypotenuse square."><g transform="translate(160 0) rotate(-143.130102)"><rect width="200" height="200" fill="none" stroke="#682de6" stroke-width="3"/>'+target+'</g><path d="M0 0H160V160H0Z M0 0H-120V-120H0Z" fill="#f6f8ff" stroke="#aab9d5" stroke-width="2"/>'+tiles+
    '<path d="M0 0H160L0 -120Z" fill="white" stroke="#112341" stroke-width="3"/><path d="M0 -16H16V0" fill="none" stroke="#eb530d" stroke-width="2"/>'+
    '<path data-side-key="leg-a" class="pythagoras-side" d="M0 0H160"/><path data-side-key="leg-b" class="pythagoras-side" d="M0 0V-120"/><path data-side-key="hypotenuse" class="pythagoras-side" d="M160 0L0 -120"/><text data-side-key="leg-b" x="15" y="-50">3</text><text data-side-key="leg-a" x="72" y="-9">4</text><text data-side-key="hypotenuse" x="80" y="-52">5</text><text data-side-key="leg-b" x="-92" y="-140">9 cm²</text><text data-side-key="leg-a" x="45" y="192">16 cm²</text><text data-side-key="hypotenuse" x="122" y="-245">25 cm²</text></svg>';
}
function sourceStep(step) {
  const text=String(step).replace(/\^2/g,'²').replace(/ - /g,' − ');
  if(text.startsWith('Keep ')) return '<p class="source-instruction">Keep the squared value exact:</p>'+maths(text.slice(5).replace(/ without rounding\.$/,''),true);
  if(text.startsWith('Use ')) return '<p class="source-instruction">Use the relationship:</p>'+maths(text.slice(4).replace(/\.$/,''),true);
  if(text.startsWith('In simplified surd form, ')) return '<p class="source-instruction">In simplified surd form:</p>'+maths(text.slice(25).replace(/\.$/,''),true);
  if(text.includes('=') && !text.startsWith('First ')){
    return maths(text.replace(/ to 2 d\.p\.?/,'').replace(/\.$/,''),true)+(text.includes('to 2 d.p.')?'<p class="source-instruction">to 2 decimal places</p>':'');
  }
  return '<p class="source-instruction">'+escapeHtml(text)+'</p>';
}
function questionPrompt(step) {
  if(step.startsWith('Use ')) return 'Which relationship applies to this right-angled triangle? Identify the hypotenuse before writing it.';
  if(step.startsWith('The vertical pole')) return 'Which two directions establish a right angle in this situation?';
  if(step.startsWith('Allow extra')) return 'What extra lengths must be added after finding the sloping edge?';
  if(step.startsWith('First find ')) return 'Which intermediate length is needed before you can answer the original question?';
  if(step.startsWith('Find the floor diagonal')) return 'Which two perpendicular floor edges can be used to calculate the squared diagonal f²?';
  if(step.startsWith('Now use ')) return 'Locate the right angle in the second triangle. Which side is its hypotenuse?';
  if(step.startsWith('Keep ')) return 'Do you need a decimal value of f, or can you carry f² exactly into the next calculation?';
  if(step.startsWith('The height is perpendicular')) return 'Why do the floor diagonal and height form a right-angled triangle, and which side is its hypotenuse?';
  if(step.startsWith('In simplified')) return 'Can you simplify the square root without rounding the answer?';
  if(step.includes('hypotenuse^2')) return 'How can you isolate the square of the unknown shorter side?';
  if(step.includes('Perimeter')) return 'Which three lengths belong in the triangle’s perimeter, and what must be calculated?';
  if(step.includes('Area')) return 'Which sides are perpendicular, and how should their lengths be combined for the area?';
  if(step.includes('√')) return 'What positive square root gives the missing length?';
  if(step.includes('^2')) return 'What should be substituted or evaluated in the next line? Explain whether to add or subtract.';
  return 'What is the complete answer, including its units and any required rounding?';
}
function worked({name,title,lead,problem,note,showFinal=true}) {
  return {name,title,lead,problem,steps:problem.steps.length,note,
    content:()=>'<div class="grid">'+panel('Selected teaching example','<div class="source-diagram">'+problem.diagram+'</div>')+
      panel('Worked solution','<div class="source-worked-lines">'+problem.steps.map((step,i)=>reveal(i+1,'<div data-source-step="'+i+'">'+sourceStep(step)+'</div>')).join('')+'</div>'+
      problem.steps.map((step,i)=>'<div class="method-pointer" data-question="'+i+'"><p class="steps-label">PREDICT BEFORE REVEALING</p><p>'+escapeHtml(questionPrompt(step))+'</p></div>').join('')+
      (showFinal?reveal(problem.steps.length,'<div class="source-final">'+escapeHtml(problem.answer.replace(/\^2/g,'²'))+'</div>'):''),'purple')+'</div>'};
}
const selected = {
  diagonal: window.KaizenPythagoras.generate('hypotenuse_basic',{triple:[4,3,5],unit:'m',letter:'d',orientation:0}),
  together: window.KaizenPythagoras.generate('hypotenuse_basic',{triple:[8,6,10],unit:'cm',letter:'x',orientation:1}),
  shorter: window.KaizenPythagoras.generate('short_side_basic',{triple:[12,5,13],missingA:true,unit:'cm',letter:'x',orientation:0}),
  completeShorter: window.KaizenPythagoras.generate('short_side_basic',{triple:[8,6,10],missingA:false,unit:'m',letter:'x',orientation:3}),
  exact: window.KaizenPythagoras.generate('exact_surd_hypotenuse',{legs:[5,4],unit:'cm',letter:'x',orientation:0}),
  rounded: window.KaizenPythagoras.generate('decimal_units',{seed:31,unit:'cm',letter:'x',orientation:2})
};
const practiceSelections = {
  'Independent practice: hypotenuse': [
    ['hypotenuse_basic',{triple:[5,12,13],unit:'cm',letter:'x',orientation:0}],
    ['hypotenuse_basic',{triple:[8,15,17],unit:'m',letter:'y',orientation:3}]
  ],
  'Independent practice: mixed side types': [
    ['short_side_basic',{triple:[9,12,15],missingA:false,unit:'cm',letter:'x',orientation:1}],
    ['hypotenuse_basic',{triple:[9,12,15],unit:'m',letter:'a',orientation:2}]
  ],
  'Further practice: applications': [
    ['perimeter_with_pythagoras',{seed:41,unit:'cm',letter:'x',orientation:1}],
    ['area_with_pythagoras',{seed:73,unit:'cm',letter:'h',orientation:2}]
  ]
};
Object.assign(practiceSelections,{
  'Starter: Squares and roots': [
    ['starter',{seed:29,starterKind:'square'}],
    ['starter',{seed:173,starterKind:'root'}],
    ['starter',{seed:423,starterKind:'difference'}],
    ['starter',{seed:731,starterKind:'positive'}]
  ],
  'Starter: Ready for connected problems': [
    ['starter',{seed:1131,starterKind:'square'}],
    ['starter',{seed:4173,starterKind:'root'}],
    ['starter',{seed:8423,starterKind:'difference'}],
    ['starter',{seed:1731,starterKind:'positive'}]
  ],
  'Final check: Find and explain': [
    ['hypotenuse_basic',{triple:[8,15,17],unit:'cm',letter:'x',orientation:1}],
    ['short_side_basic',{triple:[8,15,17],unit:'cm',letter:'y',missingA:true,orientation:2}]
  ],
  'Practice: Connected triangles': [
    ['linked_triangles',{seed:153}],
    ['linked_triangles',{seed:723}]
  ],
  'Practice: Space diagonals': [
    ['cuboid_diagonal',{seed:319}],
    ['cuboid_diagonal',{seed:945}]
  ],
  'Practice: Three-stage applications': [
    ['cuboid_hidden_width',{seed:257}],
    ['cuboid_hidden_width',{seed:831}]
  ],
  'Final check: Connected Pythagoras': [
    ['linked_triangles',{seed:413}],
    ['cuboid_hidden_width',{seed:923}]
  ]
});
practiceSelections['Practice: Decimal situations']=[
  ['decimal_context',{seed:193,context:'ladder'}],
  ['decimal_context',{seed:537,context:'shadow'}]
];
practiceSelections['Practice: Decimal challenges']=[
  ['decimal_context',{seed:427,context:'ramp'}],
  ['decimal_context',{seed:819,context:'panel'}]
];
let practiceSeeds={};
try{
  const saved=JSON.parse(localStorage.getItem(storageKey+':practice'));
  if(saved && typeof saved==='object' && !Array.isArray(saved))practiceSeeds=saved;
}catch{}
function makePracticeProblem(type,options){
  return type==='starter'?window.KaizenPythagoras.starter(options):window.KaizenPythagoras.generate(type,options);
}
function practiceProblems(name){
  const selections=practiceSelections[name];
  const seed=practiceSeeds[name];
  if(!Number.isInteger(seed)) return selections.map(([type,options])=>makePracticeProblem(type,options));
  return selections.map(([type,options],i)=>makePracticeProblem(type,{
    seed:(seed+i*13007)>>>0,
    ...(type==='starter'?{starterKind:options.starterKind}:{orientation:(seed+i*2)%4,...(options.context?{context:options.context}:{})})
  }));
}
function practiceQuestion(problem){
  if(problem.kind){
    const expression=problem.kind==='positive'
      ?problem.question.split(' when ')[1].replace(/\.$/,'')
      :problem.question.replace(/^Calculate /,'').replace(/\.$/,'');
    return (problem.kind==='positive'?'<p>Find the positive length x.</p>':'<p>Calculate.</p>')+maths(expression);
  }
  return problem.equation;
}
function practice(name){
  const starter=name.startsWith('Starter:'),exit=name.startsWith('Final check:');
  const explanation=lessonMode==='applications'
    ? 'Name the first triangle and the intermediate result you used. Explain why the next triangle is right-angled, and keep intermediate squared values exact.'
    : 'For a missing hypotenuse, add the smaller squares. For a missing shorter side, subtract the known shorter-side square from the hypotenuse square.';
  return {name,title:starter?'Starter: prepare for the lesson':exit?'Final mathematics check':'Solve independently and show your working',
    lead:starter?'Calculate independently. Show your working before checking an answer.':exit?'Complete both questions independently and explain how you chose your method.':'Identify the right-angled triangles and show how each calculation leads to the next.',
    steps:exit?1:0,note:starter?'Use this prerequisite check to decide which skill needs revisiting. Fresh questions preserve the same four skills.':exit?'Collect independent work before revealing answers. Ask for the calculation and a written explanation. Use the result to choose secure, more practice, or revisit together. The complete working is available separately.':'The selected teaching set and fresh questions use the same generator, diagrams and worked steps. A new set replaces only this stage and hides its answers.',
    getProblems:()=>practiceProblems(name),
    content:()=>'<div class="practice-toolbar"><p>'+ (starter?'Starter · 4 questions':exit?'Final check · 2 questions':'Work on paper before revealing an answer.')+'</p><button id="fresh-practice">Generate fresh questions</button><button id="selected-practice">Return to selected set</button></div>'+
      '<div class="practice-grid source-practice'+(starter?' starter-set':'')+'">'+practiceProblems(name).map((problem,i)=>'<section class="question-card" data-source-question="'+i+'"><h2>Question '+(i+1)+'</h2><div class="source-question">'+practiceQuestion(problem)+'</div>'+
      '<button class="answer-toggle" aria-expanded="false">Show answer</button><div class="answer reveal">'+escapeHtml(problem.answer.replace(/\^2/g,'²'))+'</div>'+
      '<button class="working-toggle">Show working</button><template>'+problem.steps.map(sourceStep).join('')+'</template></section>').join('')+'</div>'+
      (exit?reveal(1,'<div class="exit-feedback">'+escapeHtml(explanation)+'</div>'):'')};
}
let slides=[

 {name:'Learning objectives',title:'Pythagoras’ theorem: from areas to lengths',lead:'We will use a relationship between the areas of squares to find missing lengths in right-angled triangles.',steps:0,note:'Suggested sequence: 60–90 minutes, or pause at a practice stage. The core route covers identification, missing hypotenuse and missing shorter side; exact answers and the converse offer further challenge.',
 content:()=>'<div class="grid">'+panel('By the end of the lesson','<p class="lead">Identify the hypotenuse in any orientation.</p><p class="lead">Choose and explain the correct calculation.</p><p class="lead">Find missing lengths and interpret answers in context.</p>')+panel('A complete solution','<div class="intro-diagram">'+triangle({a:'a',b:'b',c:'c'})+'</div>'+'<p>Show the relationship, substitute lengths, calculate and take the positive square root.</p>','purple')+'</div>'},
 practice('Starter: Squares and roots'),
 {name:'A diagonal shortcut',title:'Which information would help you find the shortcut?',lead:'A rectangular garden is 3 m wide and 4 m long. A path runs straight between opposite corners.',steps:2,note:'Ask students to sketch the garden, compare the diagonal with the route along two edges and identify a right angle. Do not give the diagonal length yet.',
 content:()=>'<div class="grid">'+panel('Sketch the situation','<svg data-pythagoras-diagram="triangle" class="triangle" viewBox="0 0 420 280" role="img" aria-label="A rectangular 4 metre by 3 metre garden, with a diagonal path of unknown length."><rect x="70" y="45" width="250" height="170" fill="#eff5ff" stroke="#164be9" stroke-width="4"/><path data-side-key="hypotenuse" class="pythagoras-side" d="M70 215L320 45" stroke="#eb530d" stroke-width="4" stroke-dasharray="8 5"/><path d="M70 195H90V215" stroke="#112341" fill="none"/><path data-side-key="leg-a" class="pythagoras-side" d="M70 215H320"/><path data-side-key="leg-b" class="pythagoras-side" d="M70 215V45"/><text data-side-key="leg-a" x="195" y="250">4 m</text><text data-side-key="leg-b" x="17" y="140">3 m</text><text data-side-key="hypotenuse" x="188" y="118">d</text></svg>')+panel('Discuss before revealing','<p class="lead">Why is adding 3 and 4 not the length of the straight path?</p>'+reveal(1,callout('3 + 4 = 7 m is the route along the edges. The diagonal cuts across the garden.'))+reveal(2,callout('The diagonal and two edges form a right-angled triangle. We need a relationship between its three sides.')),'purple')+'</div>'},
 {name:'Find the hypotenuse',title:'Which side is the hypotenuse?',lead:'The hypotenuse is opposite the right angle. Use the right-angle mark to identify it.',steps:1,note:'Point to the right-angle mark and trace to the opposite side. The longest side is the hypotenuse, but orientation or which side appears sloped is not a reliable definition.',
 content:()=>'<div class="grid">'+panel('Locate the right angle',triangle({a:'a',b:'b',c:'c',rotate:true}))+panel('Explain your choice','<p class="lead">Is the hypotenuse always the side that slopes upwards? Explain using this diagram.</p>'+reveal(1,callout('Side c is opposite the right angle. Turning the triangle does not change which side is the hypotenuse.')),'purple')+'</div>'},
 {name:'Visual area relationship',title:'What happens to the areas of the squares?',lead:'Each small tile represents 1 cm². Predict whether the two smaller squares can fill the square on the hypotenuse.',steps:3,note:'This rearrangement verifies the relationship for a 3–4–5 example; it is not a proof for every right-angled triangle. Use the linked Pythagoras proof tool to explore the general rearrangement proof.',
 content:()=>'<div class="grid">'+panel('Count the unit squares',squareModel())+panel('Predict, then compare','<p class="lead">How many tiles are in the 3 cm square and the 4 cm square? How many spaces are in the 5 cm square?</p>'+reveal(1,maths('9 + 16 = 25'))+reveal(2,callout('Move the same 25 tiles into the large square. No tile has changed its area.'))+reveal(3,callout('The two smaller square areas add to the larger square area in this example.'))+'<p><a href="../../#/classroom/pythagoras-proof" target="_top">Explore the animated proof ↗</a></p>','purple')+'</div>'},
 {name:'State the theorem',title:'Pythagoras’ theorem',lead:'For every right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.',steps:2,note:'The letter c is a convention; the crucial decision is identifying the hypotenuse. All three measurements must use the same units. The area animation was an example, while the theorem applies generally.',
 content:()=>'<div class="grid">'+panel('Name the sides',triangle({a:'a',b:'b',c:'c'}))+panel('Write the relationship',reveal(1,maths('a² + b² = c²'))+reveal(2,callout('c is the hypotenuse. This relationship is about squared lengths, not a + b = c.'))+'<p class="key-pointer">Use this theorem only when a right angle is established.</p>','purple')+'</div>'},
 worked({name:'Model: find the hypotenuse',title:'Find the length of the diagonal',lead:'Return to the 3 m by 4 m garden. Predict each step before revealing the working.',problem:selected.diagonal,note:'Model the full sequence and ask students to explain each next step. This example uses the tool’s diagram and worked solution.'}),
 {name:'Choose the calculation',title:'Which calculation finds the missing hypotenuse?',lead:'A right-angled triangle has shorter sides 6 cm and 8 cm. Select a calculation and explain your choice.',steps:0,note:'Choices expose adding lengths, subtracting squares for a hypotenuse, and correct use of Pythagoras. Students can revise a choice after discussion.',
 content:()=>'<div class="grid">'+panel('Identify the unknown',triangle({a:'6 cm',b:'8 cm',c:'x'}))+panel('Commit to a reason','<div class="choice-set"><button data-choice="0">A · 6 + 8</button><button data-choice="1">B · √(6² + 8²)</button><button data-choice="2">C · √(8² − 6²)</button><button id="check-choice" class="primary">Discuss this choice</button><p id="choice-feedback" aria-live="polite"></p></div>','purple')+'</div>'},
 worked({name:'Together: complete the working',title:'Complete the solution before each reveal',lead:'Calculate on paper, then compare each line with the worked solution.',problem:selected.together,note:'Reduce the support: let students supply the next calculation before advancing.'}),
 practice('Independent practice: hypotenuse'),
 {name:'When the missing side changes',title:'Do we still add the known squares?',lead:'The hypotenuse is 13 cm and one shorter side is 5 cm. Predict whether the unknown side is longer or shorter than 13 cm.',steps:2,note:'Ask students to write the equation before choosing subtraction. The largest square is known. The unknown must be shorter than the hypotenuse.',
 content:()=>'<div class="grid">'+panel('Identify the known hypotenuse',triangle({a:'5 cm',b:'x',c:'13 cm'}))+panel('Decide before calculating','<p class="lead">Explain what would be wrong with finding √(13² + 5²) for x.</p>'+reveal(1,maths('5² + x² = 13²'))+reveal(2,callout('Subtract 5² from the known hypotenuse square. Adding would produce a side longer than the hypotenuse.')),'purple')+'</div>'},
 worked({name:'Model: find a shorter side',title:'Rearrange to find the missing shorter side',lead:'Identify the known hypotenuse, then justify the subtraction before revealing it.',problem:selected.shorter,note:'The tool’s solution isolates the missing squared length. Ask students to derive that rearrangement from the theorem.'}),
 worked({name:'You complete the shorter-side example',title:'Supply the missing steps with less support',lead:'Write your starting equation independently, then use the reveals to check your method.',problem:selected.completeShorter,note:'Do not reveal the first equation until students have written a starting relationship themselves.'}),
 practice('Independent practice: mixed side types'),
 {name:'Good, Better, Best',title:'How can each response be developed?',lead:'The shorter sides are 6 cm and 8 cm. Find the hypotenuse x. Explain what each response has achieved and what is needed next.',steps:3,note:'All three responses show valid progress. Good establishes the relationship, Better calculates the squared length, and Best completes the length with units and a reasonableness check.',
 content:()=>'<div class="practice-grid comparison">'+panel('Good: a valid starting point',maths('x² = 6² + 8²')+reveal(1,callout('The relationship is correct. The next step is to evaluate the squares and add them.')),'orange')+panel('Better: the squared length found',equations(['x² = 36 + 64','x² = 100'])+reveal(2,callout('The squared length is correct. Take the positive square root to obtain the length.')),'purple')+panel('Best: a complete solution',equations(['x² = 6² + 8²','x² = 100','x = 10'])+reveal(3,callout('State x = 10 cm. It exceeds both shorter sides, as a hypotenuse should.')))+'</div>'},
 worked({name:'Exact answers',title:'Keep the missing length in exact form',lead:'Explain the next calculation before comparing your work with the tool’s solution.',problem:selected.exact,note:'Use the exact-form question type from the source tool. Do not replace the surd by an approximation.'}),
 worked({name:'Rounded answers',title:'Round only after finding the missing length',lead:'Find the labelled side to 2 decimal places. Keep the full calculator value until the final step.',problem:selected.rounded,note:'This selected decimal-units example uses the source tool’s rounding instructions and worked steps.'}),
 practice('Further practice: applications'),
 {name:'Check the conditions',title:'Can we use Pythagoras without a right angle?',lead:'A triangle has two sides 6 cm and 8 cm, but no right angle is given. Is its third side necessarily 10 cm?',steps:2,note:'The drawing is schematic and deliberately has no right-angle mark. Its apparent shape is not evidence of a right angle. The statement is underdetermined without another condition.',
 content:()=>'<div class="grid">'+panel('What is established?',triangle({a:'6 cm',b:'8 cm',c:'x',right:false}))+panel('Explain your judgement','<p class="lead">What extra information would justify using the theorem?</p>'+reveal(1,callout('The side lengths alone do not establish a right angle. We cannot assume x = 10 cm.'))+reveal(2,callout('We need to know that the 6 cm and 8 cm sides meet at a right angle, or establish it from other information.')),'orange')+'</div>'},
 {name:'A test for a right angle',title:'Use the converse to classify a triangle',lead:'A triangle has side lengths 7 cm, 24 cm and 25 cm. Decide whether it is right-angled.',steps:3,note:'Explain the converse explicitly: if the square of the longest side equals the sum of the other two squares, the triangle is right-angled. The longest side must be tested.',
 content:()=>'<div class="grid">'+panel('Compare the squared lengths',reveal(1,maths('7² + 24² = 625'))+reveal(2,maths('25² = 625')))+panel('Interpret the equality','<p class="lead">Why should 25 be the side tested on its own?</p>'+reveal(3,callout('The longest side satisfies the required equality. By the converse of Pythagoras’ theorem, the triangle is right-angled.')),'purple')+'</div>'},
 worked({name:'Transfer: ladder problem',title:'Use the right-angled triangle in the ladder problem',lead:'A 6.5 m ladder reaches 6 m up a vertical wall on horizontal ground. Find the distance of its foot from the wall.',problem:window.KaizenPythagoras.generate('decimal_context',{context:'ladder',triple:[5,12,13],scale:0.5,orientation:0}),note:'The ladder is the hypotenuse. The ground and wall establish the right angle. This context is a mathematical model rather than guidance for positioning a ladder.'}),
 worked({name:'Transfer: pole and shadow',title:'Find the distance from the pole top to the shadow tip',lead:'A vertical pole and its shadow on horizontal ground form two perpendicular sides. Identify the distance being asked for before choosing a calculation.',problem:window.KaizenPythagoras.generate('decimal_context',{context:'shadow',triple:[5,12,13],scale:0.25,orientation:1}),note:'The pole is 3 m tall and its shadow is 1.25 m long. The unknown is the straight line from the top to the tip, not the height of the pole. Shadow length alone would not determine pole height.'}),
 practice('Practice: Decimal situations'),
 {name:'Independent transfer',title:'Does the cable reach?',lead:'A rectangular stage is 6 m by 8 m. A cable must cross the diagonal and allow 0.5 m extra at each end. Is a 10.8 m cable long enough?',steps:3,note:'Allow independent attempts before revealing. This combines the diagonal calculation with two allowances. A correct diagonal alone is incomplete.',
 content:()=>'<div class="grid">'+panel('Plan the calculation',triangle({a:'6 m',b:'8 m',c:'diagonal'})+'<p>First sketch the stage and identify the diagonal. Then account for both extra lengths.</p>')+panel('Compare your reasoning',reveal(1,maths('d² = 6² + 8²'))+reveal(2,maths('d = 10'))+reveal(3,callout('Required: 10 + 0.5 + 0.5 = 11 m. The cable is 0.2 m too short.')),'purple')+'</div>'},
 {name:'Exam-style question',title:'Attempt the question before seeing the mark scheme',lead:'A rectangle has length 12 cm and diagonal 13 cm. Find its perimeter. Show your working. [5 marks]',steps:0,note:'Original exam-style problem with a suggested five-mark allocation on the next stage. Students must find the width before the perimeter. Give 5–6 minutes.',
 content:()=>'<div class="grid">'+panel('Find the missing dimension',triangle({a:'w',b:'12 cm',c:'13 cm'})+'<p>The triangle is half of the rectangle.</p>')+panel('Write a complete response','<p class="lead">Identify the hypotenuse, show your calculation for the width, then answer the perimeter question.</p><p>Keep the width and the final perimeter clearly labelled.</p>','purple')+'</div>'},
 {name:'Exam marking',title:'Where method and accuracy marks can be earned',lead:'Compare your response with this illustrative marking scheme. It is not an official exam-board scheme.',steps:5,note:'Suggested marks: M1 for w² + 12² = 13²; M1 for w² = 169 − 144; A1 for w = 5; M1 for 2(12 + 5); A1 for 34 cm. Accept equivalent valid methods.',
 content:()=>'<div class="grid">'+panel('Worked response','<div class="worked-lines">'+['w² + 12² = 13²','w² = 169 − 144','w = 5','P = 2 × (12 + 5)','P = 34'].map((line,i)=>reveal(i+1,maths(line,true))).join('')+'</div>')+panel('Suggested mark annotations','<div class="marking-notes">'+[
 'M1 · Method: write a correct Pythagoras relationship for the width.',
 'M1 · Method: subtract the square of the known shorter side from the hypotenuse square.',
 'A1 · Accuracy: obtain width 5 cm.',
 'M1 · Method: use both length and width to calculate the rectangle’s perimeter.',
 'A1 · Accuracy: state the requested perimeter, 34 cm.'
 ].map((line,i)=>reveal(i+1,callout(line))).join('')+'</div>','purple')+'</div>'},
 {name:'Mark an incomplete answer',title:'What does this response show?',lead:'For the rectangle question, a learner correctly finds w = 5 cm, then stops. Discuss the credit and the missing work.',steps:2,note:'Under the illustrative scheme this receives three of five marks if the valid Pythagoras setup and rearrangement are shown. Do not award three marks for an unsupported 5 alone.',
 content:()=>'<div class="grid">'+panel('The learner’s working',equations(['w² + 12² = 13²','w² = 25','w = 5']))+panel('Assess and improve',reveal(1,callout('Under the suggested scheme, the shown setup, valid rearrangement and correct width earn 3 marks.'))+reveal(2,callout('The question asks for perimeter. Add P = 2(12 + 5) = 34 cm to finish the response.')),'purple')+'</div>'},
 practice('Final check: Find and explain'),
 {name:'Review and next steps',title:'Explain the procedure in your own words',lead:'Choose one question you can now solve independently. Explain what made you add or subtract.',steps:0,note:'Use the exit response to decide whether to revisit the visual relationship, practise side identification or continue to more involved applications.',
 content:()=>'<div class="grid">'+panel('A complete procedure','<ol class="procedure"><li>Establish a right angle and identify the hypotenuse.</li><li>Write the relationship using the correct sides.</li><li>Substitute and rearrange if needed.</li><li>Take the positive square root, give units and check the size.</li></ol>')+panel('Continue learning','<p><a href="../../#/classroom/pythagoras-applications-lesson" target="_top">Continue to Lesson 2: Connected problems ↗</a></p><p><a href="../../#/classroom/pythagoras-proof" target="_top">Explore the animated proof ↗</a></p><p><a href="../../#/classroom/pythagoras-theorem" target="_top">Generate fresh practice questions ↗</a></p><p><a href="../../#/workbooks" target="_top">Find the trigonometry workbook ↗</a></p><p class="lead">Record whether you are secure, need more practice, or want to revisit an example together.</p>','purple')+'</div>'}
];
if(lessonMode==='applications'){
  const joined=window.KaizenPythagoras.generate('linked_triangles',{seed:29});
  const room=window.KaizenPythagoras.generate('cuboid_diagonal',{seed:41});
  const hidden=window.KaizenPythagoras.generate('cuboid_hidden_width',{seed:73});
  const phases=(name,titles,problem,ends,contexts)=>[worked({name,title:titles[0],lead:problem.question||'Plan the connected triangles, then work through the complete problem.',problem:{...problem,colourBreaks:ends},showFinal:true,note:'Keep every calculation on this page. Identify each right triangle and preserve exact intermediate values. The diagram and full mathematical working come from the existing Pythagoras generator.'})];
  slides=[
    {name:'Lesson 2 objectives',title:'Pythagoras in connected problems',lead:'Decide which triangle to use first, carry an intermediate result into another triangle and answer the original question.',steps:0,note:'Suggested time: 60–90 minutes. Students should already be able to find a hypotenuse and a shorter side. Return to Lesson 1 if the starter exposes difficulty with squaring, roots or rearrangement.',
      content:()=>'<div class="grid">'+panel('What changes in this lesson','<p class="lead">Some required lengths are not given directly.</p><p class="lead">An answer from one triangle becomes information for the next.</p>')+panel('Plan before calculating','<ol class="procedure"><li>Mark the right angles.</li><li>Name the intermediate length.</li><li>Find that length before using the next triangle.</li><li>Keep exact values until the final rounding.</li></ol>','purple')+'</div>'},
    practice('Starter: Ready for connected problems'),
    {name:'Plan two connected triangles',title:'Which triangle can you solve first?',lead:joined.question,steps:2,note:'The right-angle marks are at B and C. AC is shared. Students should name AC before calculating AD. Do not treat AB and CD as two sides in the same right-angled triangle.',
      content:()=>'<div class="grid">'+panel('Trace the shared side','<div class="source-diagram">'+joined.diagram+'</div>')+panel('Write your plan','<p class="lead">Can you calculate AD directly from the three given lengths? Which length will connect the two triangles?</p>'+reveal(1,callout('Use triangle ABC first to find the shared side AC, labelled p.'))+reveal(2,callout('Then use triangle ACD, with the right angle at C, to find AD, labelled x.')),'purple')+'</div>'},
    ...phases('Connected triangles',['Find the shared length first','Use the shared side in the second triangle'],joined,[3,7],['','The shared side is p = '+joined.geometry.shared+' m. Use it as a side of triangle ACD.']),
    {name:'Check the two-stage plan',title:'Why can the first answer be used again?',lead:'Explain why the same shared side can belong to two different right-angled triangles.',steps:1,note:'Use this discussion to check geometry rather than only arithmetic. The position of the right angle identifies the hypotenuse in each triangle.',
      content:()=>'<div class="grid">'+panel('Keep track of the triangles','<div class="source-diagram">'+joined.diagram+'</div>')+panel('Explain the role of AC','<p class="lead">AC is a hypotenuse in triangle ABC. Is it still a hypotenuse in triangle ACD?</p>'+reveal(1,callout('No. AC is opposite the right angle at B in the first triangle. In the second triangle, AD is opposite the right angle at C, so AC is now a shorter side.')),'purple')+'</div>'},
    practice('Practice: Connected triangles'),
    {name:'Plan a cuboid diagonal',title:'How can two right-angled triangles help?',lead:room.question,steps:2,note:'A cuboid has rectangular faces and a height perpendicular to its floor. Identify the floor diagonal f before the space diagonal x. Do not add the three side lengths.',
      content:()=>'<div class="grid">'+panel('Identify an intermediate diagonal','<div class="source-diagram">'+room.diagram+'</div>')+panel('Plan the two calculations','<p class="lead">Which two given lengths can find f? Which additional length is needed to find x?</p>'+reveal(1,callout('Use the length and width to find the squared floor diagonal f².'))+reveal(2,callout('Then use f and the perpendicular height to find the space diagonal x.')),'purple')+'</div>'},
    ...phases('Space diagonal',['Find the floor diagonal squared','Use the floor diagonal with the height'],room,[3,7],['','From the floor triangle, f² = '+room.geometry.floorSquared+'. Keep this value exact.']),
    {name:'Reason about rounding',title:'Which intermediate result should be kept?',lead:'A learner rounds the floor diagonal before calculating the space diagonal. How could that affect the final answer?',steps:1,note:'This addresses premature rounding. Using f² directly avoids taking and rounding an intermediate square root.',
      content:()=>'<div class="grid">'+panel('Retain the useful quantity',maths('f² = '+room.geometry.floorSquared))+panel('Explain your choice','<p class="lead">Do you need a decimal value of f to substitute f² into the next calculation?</p>'+reveal(1,callout('No. Substitute the exact squared value into x² = f² + h². Take a square root and round only after the final squared length is known.')),'purple')+'</div>'},
    practice('Practice: Space diagonals'),
    {name:'Plan three stages',title:'What is missing before the floor triangle can be solved?',lead:hidden.question,steps:2,note:'Three Pythagoras calculations are required. The side-face diagonal and height reveal w. Then find f² from the length and width, and x² from f² and the height.',
      content:()=>'<div class="grid">'+panel('Follow the side-face diagonal','<div class="source-diagram">'+hidden.diagram+'</div>')+panel('Write an ordered plan','<p class="lead">List the three unknowns in the order you can find them. Explain which right angle supports each calculation.</p>'+reveal(1,callout('First use the side-face diagonal and the height to find the width w.'))+reveal(2,callout('Next use w to find the floor diagonal squared, f². Finally use f² and the height to find x.')),'purple')+'</div>'},
    ...phases('Three-stage cable problem',['Find the hidden width','Find the floor diagonal squared','Calculate the required cable length'],hidden,[3,6,10],['','The side-face calculation gives w = '+hidden.geometry.width+' m. Use it with the given length.','From the floor calculation, f² = '+hidden.geometry.floorSquared+'. Use it with the perpendicular height.']),
    {name:'Good, Better, Best: connected problems',title:'Develop a complete response to the cable problem',lead:'Each response makes valid progress. Explain the next step that would improve it.',steps:3,note:'Good identifies a valid first relationship; Better finds the width; Best carries the intermediate result through to the requested cable length.',
      content:()=>'<div class="practice-grid comparison">'+panel('Good: a valid first relationship',maths('w² = '+hidden.geometry.face+'² − '+hidden.geometry.height+'²')+
        reveal(1,callout('The side-face relationship is correct. Calculate w before using the floor triangle.')),'orange')+
        panel('Better: a useful intermediate result',maths('w = '+hidden.geometry.width)+
        reveal(2,callout('The width is correct. Use it to find the floor diagonal squared, then the space diagonal.')),'purple')+
        panel('Best: the full calculation',equations(['w = '+hidden.geometry.width,'f² = '+hidden.geometry.floorSquared,'x² = '+hidden.geometry.targetSquared])+
        reveal(3,callout('The complete response gives '+escapeHtml(hidden.answer)+', to 2 decimal places.')))+'</div>'},
    practice('Practice: Three-stage applications'),
    {name:'Exam-style multi-stage question',title:'Solve and explain the full method',lead:hidden.question+' [6 marks]',steps:0,note:'Original question using the shared generator. Suggested six-mark teaching allocation: M1 width relationship, A1 correct width, M1 floor relationship, A1 correct f², M1 space-diagonal relationship, A1 final length and requested rounding. Accept equivalent valid methods.',
      content:()=>'<div class="grid">'+panel('Attempt independently','<div class="source-diagram">'+hidden.diagram+'</div>')+panel('Check your response before submitting','<p class="lead">Have you shown the width calculation, the floor calculation and the space-diagonal calculation?</p><p class="lead">Have you answered in metres to 2 decimal places?</p>','purple')+'</div>'},
    {name:'Suggested six-mark allocation',title:'Where the method and accuracy marks come from',lead:'Use this illustrative teaching scheme to review your work. It is not an official exam-board mark scheme.',steps:3,note:'Each stage can earn a method mark and an accuracy mark under this illustrative scheme. Students should identify the exact line in their own work that demonstrates each step.',
      content:()=>'<div class="grid">'+panel('Three connected calculations',reveal(1,equations(['w² = '+hidden.geometry.width+'²','w = '+hidden.geometry.width]))+reveal(2,maths('f² = '+hidden.geometry.floorSquared))+reveal(3,maths('x² = '+hidden.geometry.targetSquared)))+panel('Suggested marking',reveal(1,callout('M1: use the face diagonal and height to find w². A1: obtain w = '+hidden.geometry.width+' m.'))+reveal(2,callout('M1: use length and width to find f². A1: obtain f² = '+hidden.geometry.floorSquared+'.'))+reveal(3,callout('M1: use f² and height to find x². A1: give '+escapeHtml(hidden.answer)+' with correct rounding.')),'purple')+'</div>'},
    practice('Practice: Decimal challenges'),
    practice('Final check: Connected Pythagoras'),
    {name:'Review the unit',title:'Explain how you can plan a Pythagoras problem',lead:'Use your exit-ticket work to identify the next step in your learning.',steps:0,note:'Record whether pupils can identify the first triangle, carry the intermediate value accurately, and distinguish intermediate results from the required answer. Revisit the named stage that addresses the difficulty.',
      content:()=>'<div class="grid">'+panel('What you should now be able to explain','<ol class="procedure"><li>Why each triangle is right-angled.</li><li>Which side is the hypotenuse at each stage.</li><li>Which intermediate value is needed next.</li><li>Why the final result is sensible and correctly rounded.</li></ol>')+panel('Choose a next step','<p class="lead">Secure / more practice / revisit together.</p><p>Choose one corrected question and solve it again with the answer covered.</p><a href="../../#/classroom/pythagoras-theorem" target="_top">More questions in the Pythagoras tool ↗</a>','purple')+'</div>'}
  ];
}

slides.push(window.KaizenLessonSupport.reflectionSlide());

window.KaizenLessonBookends.normalize(slides);
let state={slide:0,reveal:0};
try{
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved && Number.isInteger(saved.slide) && saved.slide>=0 && saved.slide<slides.length && Number.isInteger(saved.reveal) && saved.reveal>=0 && saved.reveal<=slides[saved.slide].steps)state=saved;
}catch{}
state={slide:0,reveal:0};
const stage=document.getElementById('stage');
function update(){
  const slide=slides[state.slide];
  stage.querySelectorAll('[data-step]').forEach(el=>el.classList.toggle('shown',Number(el.dataset.step)<=state.reveal));
  stage.querySelectorAll('[data-question]').forEach(el=>el.classList.toggle('current',Number(el.dataset.question)===state.reveal));
  stage.querySelectorAll('[data-reason]').forEach(el=>el.classList.toggle('current',Number(el.dataset.reason)===state.reveal));
  stage.querySelectorAll('.area-tile').forEach(tile=>{tile.style.transform=state.reveal>=2?tile.dataset.end:tile.dataset.start;});
  document.getElementById('previous').disabled=state.slide===0&&state.reveal===0;
  document.getElementById('next').disabled=state.slide===slides.length-1&&state.reveal===slide.steps;
  document.getElementById('next').textContent=state.reveal<slide.steps?'Reveal next step →':state.slide===slides.length-1?'Lesson complete ✓':'Next →';
  document.getElementById('position').textContent=(state.slide+1)+' / '+slides.length+' · '+slide.name;
  document.getElementById('reveal-status').textContent=slide.steps?state.reveal+' / '+slide.steps+' reveals':'';
  document.getElementById('progress-bar').style.width=((state.slide+1)/slides.length*100)+'%';
  try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}

 window.KaizenLessonPractice.bind(stage,{getProblems:slides[state.slide].getProblems});
 window.KaizenLessonConcepts?.present(stage,{slide:slides[state.slide],slideIndex:state.slide,reveal:state.reveal});window.KaizenLessonDiscussion?.present(stage,{slide:slides[state.slide],slideIndex:state.slide,reveal:state.reveal});window.KaizenLessonExplorers?.present(stage,{slide:slides[state.slide]});
}
function render(){
  const slide=slides[state.slide];
  stage.innerHTML='<p class="eyebrow">PYTHAGORAS’ THEOREM · RIGHT-ANGLED TRIANGLES</p><h1 id="slide-title">'+slide.title+'</h1><p class="lead">'+slide.lead+'</p>'+slide.content();
  const colourPhase=slide.problem?.colourBreaks?.filter(end=>end<state.reveal).at(-1)||0;window.KaizenPythagorasColours.apply(stage,slide.problem?.colourBreaks?{...slide.problem,colourPhase}:slide.problem);
  stage.querySelectorAll('[data-source-question]').forEach(card=>window.KaizenPythagorasColours.apply(card,slide.getProblems?.()[Number(card.dataset.sourceQuestion)]));
  if(stage.querySelector('[data-side-role]'))stage.querySelector('.eyebrow').insertAdjacentHTML('beforeend','<span class="side-legend"><span data-side-role="leg-a">Shorter side</span><span data-side-role="leg-b">Shorter side</span><span data-side-role="hypotenuse">Hypotenuse</span></span>');
  stage.scrollTop=0;
  window.KaizenLessonSupport.bind(stage);
  document.getElementById('note-title').textContent=slide.name;
  document.getElementById('note-body').textContent=slide.note;
  document.getElementById('outline-links').innerHTML=slides.map((item,i)=>'<button data-slide="'+i+'"'+(state.slide===i?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+item.name+'</button>').join('');
  document.querySelectorAll('[data-slide]').forEach(button=>button.onclick=()=>{state={slide:Number(button.dataset.slide),reveal:0};render();document.getElementById('lesson-outline').close();});
  stage.querySelectorAll('.answer-toggle').forEach(button=>button.onclick=()=>{
    const open=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(open));button.textContent=open?'Hide answer':'Show answer';button.nextElementSibling.classList.toggle('shown',open);
  });
  stage.querySelectorAll('.working-toggle').forEach(button=>button.onclick=()=>{
    document.getElementById('practice-solution-body').innerHTML=button.closest('.question-card').querySelector('.source-question').innerHTML+button.nextElementSibling.innerHTML;
    const solutionBody=document.getElementById('practice-solution-body');
    const problem=slide.getProblems?.()[Number(button.closest('.question-card').dataset.sourceQuestion)];
    if(problem?.geometry&&/data-pythagoras-diagram="(?:linked|cuboid)"/.test(problem.diagram)){
      const starts=problem.geometry.face?[0,3,6]:[0,3];
      solutionBody.innerHTML=starts.map((start,i)=>'<section class="solution-phase" data-colour-phase="'+start+'"><h3>Triangle '+(i+1)+'</h3><div class="source-diagram">'+problem.diagram+'</div>'+problem.steps.slice(start,starts[i+1]).map(sourceStep).join('')+'</section>').join('');
      solutionBody.querySelectorAll('.solution-phase').forEach(section=>window.KaizenPythagorasColours.apply(section,{...problem,colourPhase:Number(section.dataset.colourPhase)}));
    }else window.KaizenPythagorasColours.apply(solutionBody,problem);
    document.getElementById('practice-solution').showModal();
  });
  const fresh=document.getElementById('fresh-practice');
  if(fresh)fresh.onclick=()=>{
    const name=slides[state.slide].name;
    const previous=JSON.stringify(practiceProblems(name));
    let seed=Math.floor(Math.random()*4294967296);
    do{practiceSeeds[name]=seed>>>0;seed++;}while(JSON.stringify(practiceProblems(name))===previous);
    try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}
    state.reveal=0;
    render();
  };
  const selectedSet=document.getElementById('selected-practice');
  if(selectedSet)selectedSet.onclick=()=>{
    delete practiceSeeds[slides[state.slide].name];
    state.reveal=0;
    try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}
    render();
  };
  let choice=null;
  stage.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{
    choice=Number(button.dataset.choice);
    stage.querySelectorAll('[data-choice]').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
    document.getElementById('choice-feedback').textContent='';
  });
  const check=document.getElementById('check-choice');
  if(check)check.onclick=()=>{
    const feedback=[
      'This adds the lengths along two sides. Pythagoras relates their squares.',
      'Correct. The unknown is the hypotenuse, so add the two smaller squares and take the positive square root.',
      'Subtracting would find a shorter side if 8 cm were the hypotenuse. Here both known sides are shorter sides.'
    ];
    document.getElementById('choice-feedback').textContent=choice===null?'Choose an answer and explain your reasoning first.':feedback[choice];
  };
  update();
}
function next(){
  if(state.reveal<slides[state.slide].steps){state.reveal++;update();}
  else if(state.slide<slides.length-1){state={slide:state.slide+1,reveal:0};render();}
}
function previous(){
  if(state.reveal>0){state.reveal--;update();}
  else if(state.slide>0){state.slide--;state.reveal=slides[state.slide].steps;render();}
}
document.getElementById('next').onclick=next;
document.getElementById('previous').onclick=previous;
document.getElementById('notes-button').onclick=()=>document.getElementById('teacher-notes').showModal();
document.getElementById('outline-button').onclick=()=>document.getElementById('lesson-outline').showModal();
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>document.getElementById(button.dataset.close).close());
document.getElementById('restart').onclick=()=>{state={slide:0,reveal:0};render();document.getElementById('lesson-outline').close();};
document.getElementById('full-screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{document.getElementById('full-screen').textContent='Use browser full screen';}};
document.addEventListener('keydown',event=>{
  if(event.target.closest('input,textarea,select')||document.querySelector('dialog[open]'))return;
  if(event.key==='ArrowRight'){event.preventDefault();next();}
  if(event.key==='ArrowLeft'){event.preventDefault();previous();}
});
render();


window.KaizenLessonSupport.install({
  restart:()=>{state={slide:0,reveal:0};render();},
  keyIdeas:()=>{
    const name=slides[state.slide].name;
    if(lessonMode==='applications')return {
      title:'Plan the order of the triangles',
      html:'<p>Identify the right angle and hypotenuse in each triangle. An intermediate side may be the hypotenuse in one triangle and a shorter side in the next.</p><p>Keep exact squared values between stages and round only the final answer.</p>'+maths('x² = f² + h²',true)
    };
    if(/shorter|mixed side|ladder/i.test(name))return {
      title:'When the hypotenuse is known',
      html:'<p>Write the theorem first. Subtract the square of the known shorter side from the hypotenuse square, then take the positive square root.</p>'+maths('a² = c² − b²',true)
    };
    if(/Exact|Rounded|Decimal/i.test(name))return {
      title:'Keep accuracy until the last step',
      html:'<p>Square the measured lengths before adding or subtracting. Keep the calculator value or exact square root until the final rounding.</p><p>Give lengths in ordinary units and areas in square units.</p>'
    };
    return {
      title:'Pythagoras’ theorem',
      html:'<p>In a right-angled triangle, c is the hypotenuse opposite the right angle.</p>'+maths('a² + b² = c²',true)+'<p>Find a length by taking the positive square root. Check the answer against the other sides and give units.</p>'
    };
  }
});

// Connect pilot: use the same state, diagrams, generators and buttons as local teaching.
window.KaizenLessonConnect?.register({
  getState:()=>{
    const current=slides[state.slide],problems=current.getProblems?.()||[];
    return {lessonId:'pythagoras-lesson',title:'Pythagoras’ theorem',slideIndex:state.slide,slideTitle:current.title,
      slideCount:slides.length,revealed:state.reveal,revealCount:current.steps||0,
      map:slides.map((s,index)=>({index,title:s.name})),
      notes:window.KaizenLessonConnect.visibleText(document.getElementById('teacher-notes')),
      pageText:window.KaizenLessonConnect.visibleText(stage),
      practiceKey:problems.length?current.name+':'+(practiceSeeds[current.name]??'selected'):'',
      question:current.problem?{prompt:current.problem.question||current.lead}:null,
      practice:problems.map((q,index)=>({index,canOpenWorking:true,question:q.question||q.prompt||'Question '+(index+1),answerShowing:stage.querySelectorAll('.answer-toggle')[index]?.getAttribute('aria-expanded')==='true'})),
      canFresh:!!stage.querySelector('#fresh-practice'),canOriginal:!!stage.querySelector('#selected-practice'),
      working:current.problem?current.problem.steps.slice(0,state.reveal).map(text=>({text})):[]};
  },
  run:(action,payload)=>{
    if(action==='lesson-reveal'){if(state.reveal>=slides[state.slide].steps)return false;next();return true;}
    if(action==='lesson-back'){if(!state.slide&&!state.reveal)return false;previous();return true;}
    if(action==='lesson-next'){if(state.slide>=slides.length-1)return false;state={slide:state.slide+1,reveal:0};render();return true;}
    if(action==='lesson-start'){state={slide:0,reveal:0};render();return true;}
    if(action==='lesson-goto'){const n=payload.slideIndex;if(!Number.isInteger(n)||n<0||n>=slides.length)return false;state={slide:n,reveal:0};render();return true;}
    if(action==='lesson-show-all'||action==='lesson-hide-working'){state.reveal=action==='lesson-show-all'?slides[state.slide].steps:0;update();return true;}
    const selectors={'lesson-fresh':'#fresh-practice','lesson-original':'#selected-practice'};
    if(selectors[action]){const b=stage.querySelector(selectors[action]);if(!b)return false;b.click();return true;}
    if(action==='lesson-practice-open'||action==='lesson-practice-answer'){
      const index=payload.questionIndex;if(!Number.isInteger(index)||index<0)return false;
      const card=stage.querySelectorAll('.question-card')[index],b=card?.querySelector(action==='lesson-practice-open'?'.working-toggle':'.answer-toggle');
      if(!b)return false;b.click();return true;
    }
    return false;
  }
});
