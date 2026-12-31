'use strict';
const storageKey = 'kaizen:simultaneous-lesson-1:v4';
const practiceModel=window.KaizenSimultaneousLessonPractice;
let practiceSeeds={};const fivePracticeState={};
try{const saved=JSON.parse(localStorage.getItem(storageKey+':practice'));if(saved&&typeof saved==='object'&&!Array.isArray(saved))practiceSeeds=saved;}catch{}
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tokens(expression) {
  return (expression.match(/(?:\d+\/\d+|\d+(?:\.\d+)?)?[xy]|\d+\/\d+|\d+(?:\.\d+)?|[a-z]|[^\s]/g) || []).map(token => {
    if(/[xy]$/.test(token)){
      const variable=token.slice(-1),coefficient=token.slice(0,-1);
      const coefficientMarkup=coefficient.includes('/')?'<mfrac><mn>'+coefficient.split('/')[0]+'</mn><mn>'+coefficient.split('/')[1]+'</mn></mfrac>':coefficient?'<mn>'+coefficient+'</mn>':'';
      return '<mrow class="term-'+variable+'">'+coefficientMarkup+'<mi>'+variable+'</mi></mrow>';
    }
    if(token.includes('/')){
      const [num,den]=token.split('/');
      return '<mfrac><mn>'+num+'</mn><mn>'+den+'</mn></mfrac>';
    }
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
    '<g class="point"><circle cx="195" cy="220" r="8" fill="#00734e" stroke="white" stroke-width="3"/><text x="205" y="211" class="graph-label">(4, 3)</text><path d="M195 220V325 M195 220H55" stroke="#00734e" stroke-dasharray="5 5"/></g><text x="358" y="330">x</text><text x="52" y="28">y</text></svg>';
}
function labelledEquations(rows) {
  return '<div class="labelled-equations">'+rows.map((row,i)=>'<div class="labelled-row">'+maths(row)+'<span class="equation-label">('+(i+1)+')</span></div>').join('')+'</div>';
}
function verticalRows(rows) {
  const cancelAt=rows.find(row=>row.step && row.cells[0] && row.cells[1]==='')?.step || 0;
  return '<math class="vertical-working" data-cancel-at="'+cancelAt+'" xmlns="http://www.w3.org/1998/Math/MathML" display="block"><mtable columnalign="center right right center right left" columnspacing=".3em" rowspacing=".18em">'+rows.map(row=>{
    const parts=row.cells;
    return '<mtr'+(row.step?' class="reveal" data-step="'+row.step+'"':'')+'><mtd><mo>'+escapeHtml(row.operator||'')+'</mo></mtd>'+parts.map((part,index)=>'<mtd><mrow'+(cancelAt && (row.step||0)<cancelAt && index===1 && part.includes('y')?' class="cancel-term"':'')+'>'+tokens(part)+'</mrow></mtd>').join('')+'<mtd><mtext>'+escapeHtml(row.label||'')+'</mtext></mtd></mtr>';
  }).join('')+'</mtable></math>';
}
const methodQuestions = {
 'Opposite signs: addition': ['What will happen to each column if we add the equations?', 'Which terms cancel, and what equation remains?', 'What operation will leave x on its own?'],
 'Addition: find y': ['Where could you substitute x = 6?', 'What operation will isolate y?', 'What is the complete simultaneous solution?'],
 'Same signs: subtraction': ['Will addition or subtraction eliminate y? Explain why.', 'What remains in each column after subtracting equation (2)?'],
 'Subtraction: find y': ['How does equation (2) change when x = 5?', 'What should be subtracted from both sides?', 'How can you check the pair in both original equations?'],
 'Scale one equation': ['Which multiplier will turn the first y-coefficient into 2?', 'Which complete equation should be subtracted now?', 'What does the resulting equation tell you?'],
 'Scaling: back-substitute': ['Which original equation is convenient for finding y?', 'What equation remains after subtracting 8?', 'How do you complete and check the solution?'],
 'Scale both equations': ['What multiplier turns 2y into 6y?', 'What multiplier turns 3y into 6y, and which equations will you subtract?', 'What remains when the matching terms are eliminated?', 'What should you do to find x?'],
 'Both scaled: complete solution': ['What is 3x when x = 3?', 'Which operation isolates 2y?', 'What is y, and do both original equations hold?'],
 'Fractional solutions': ['What equation results when the originals are added?', 'What is the exact value of x?', 'Where can you substitute that exact value?', 'How can you find y and check the pair?']
};
function methodStage(config) {
  const {name,title,lead,original,rows,pointers,note}=config;
  const questions=config.questions||methodQuestions[name],hasSetup=rows.filter(row=>!row.step).length>=2,workingRows=rows.map((row,i)=>hasSetup&&i<2&&!row.step?{...row,label:row.label||'('+(i+1)+')'}:row);
  return {name,title,lead,steps:pointers.length,note,algebraMethod:config,content:()=>'<button class="complete-elimination" type="button">Show complete working</button><div class="grid cumulative-elimination">'+
    panel('Equations (1) and (2)',(hasSetup?'':labelledEquations(original))+verticalRows(workingRows))+
    panel('Explain the next step',pointers.map((pointer,i)=>'<div class="method-pointer" data-pointer="'+(i+1)+'"><p class="steps-label">REASONING FOR STEP '+(i+1)+'</p>'+callout(pointer)+'</div>').join('')+
    questions.map((question,i)=>'<div class="prediction" data-prediction="'+i+'"><p class="steps-label">BEFORE REVEALING STEP '+(i+1)+'</p><p>'+escapeHtml(question)+'</p><button class="hint-toggle" aria-expanded="false">Need a hint?</button><p class="hint" hidden>Look at the corresponding columns and the last equation you have established. Explain an operation that keeps the two sides equal.</p></div>').join('')+
    '<p class="key-pointer">Write or discuss your next step before checking it against the reveal.</p>','purple')+'</div>'};
}
function stationeryItem(kind) {
  const pencil=kind==='pencil';
  return '<svg class="stationery '+kind+'" viewBox="0 0 52 100" role="img" aria-label="'+kind+'">'+
    (pencil?'<path d="M15 20H37V75L26 96 15 75Z" fill="#ffe135" stroke="#112341" stroke-width="2"/><path d="M15 20V8H37V20Z" fill="#eb530d"/><path d="M26 20V75M15 75H37" stroke="#112341"/><path d="M22 89L26 96 30 89Z" fill="#112341"/>':
    '<path d="M17 10H35V78L26 96 17 78Z" fill="#682de6" stroke="#112341" stroke-width="2"/><path d="M17 10H35V43H17Z" fill="#164be9"/><path d="M35 17H41V47M22 85H30" stroke="#112341" stroke-width="3" fill="none"/>')+'</svg>';
}
function shoppingPicture() {
  const pencil=stationeryItem('pencil'),pen=stationeryItem('pen');
  return '<div class="purchases"><div class="purchase"><span class="purchase-name">Purchase A</span><div class="items">'+pencil+'<span class="common-item">'+pencil+'</span><span class="common-item">'+pen+'</span></div><span class="price">$13</span></div><div class="purchase"><span class="purchase-name">Purchase B</span><div class="items"><span class="common-item">'+pencil+'</span><span class="common-item">'+pen+'</span></div><span class="price">$8</span></div></div>';
}
function decisionStage({name,title,lead,original,question,choices,correct,reasons,support}) {
  return {name,title,lead,steps:0,note:'Ask students to select an answer or vote before opening the explanation. If the class is uncertain, use the support explanation, revisit the coefficients, and allow another attempt.',
    content:()=>'<div class="grid">'+panel('Consider the equations',labelledEquations(original))+
    panel(question,'<div class="decision" data-correct="'+correct+'">'+choices.map((choice,i)=>'<button class="decision-choice" data-choice="'+i+'" aria-pressed="false">'+escapeHtml(choice)+'</button>').join('')+
    '<button class="decision-check primary">Check this reasoning</button><div class="decision-feedback" aria-live="polite"></div><div class="decision-reasons" hidden>'+reasons.map((reason,i)=>'<p data-reason="'+i+'">'+escapeHtml(reason)+'</p>').join('')+'</div><button class="hint-toggle" aria-expanded="false">Explore this with support</button><p class="hint" hidden>'+escapeHtml(support)+'</p></div>','purple')+'</div>'};
}
function practiceQuestion(problem){
  return (problem.prompt?'<p>'+escapeHtml(problem.prompt)+'</p>':'')+(problem.original?labelledEquations(problem.original):problem.math?maths(problem.math):'');
}
function practiceStage(name,lead,items,kind='matching',title='Independent practice: elimination') {
  const selected=items.map(item=>Array.isArray(item)?practiceModel.fromRows(item[0]):item);
  const originals=[...selected];if(kind!=='starter'){const extra=practiceModel.generate(kind,20261231,20);for(const q of extra){if(originals.length>=5)break;if(!originals.some(x=>JSON.stringify(x.original)===JSON.stringify(q.original)))originals.push(q);}}
  function problems(){return Number.isInteger(practiceSeeds[name])?(kind==='starter'?practiceModel.starter(practiceSeeds[name]):practiceModel.generate(kind,practiceSeeds[name],5)):originals;}
  return {name,title,lead,steps:0,getProblems:problems,fivePractice:kind!=='starter',note:'Five questions stay visible. Students write on paper before revealing answers or working. Use the five-minute timer, generate fresh questions or return to the selected set. Each solution shows elimination, back-substitution and checks.',content:()=>{const qs=problems(),p=fivePracticeState[name]||(fivePracticeState[name]={index:0});p.fresh=Number.isInteger(practiceSeeds[name]);return window.KaizenFiveQuestionPractice.html({},p,qs,null,{question:practiceQuestion,answer:q=>equations(q.answer),working:fiveWorking});}};
}

function fiveWorking(q,r){const split=q.steps.length>9?Math.ceil(q.steps.length/2):q.steps.length,column=(start,end)=>'<div class="five-working-column">'+q.steps.slice(start,Math.min(end,r)).map(step=>'<div class="five-working-line">'+maths(step.math,true)+'</div>').join('')+'</div>';return '<div class="'+(q.steps.length>9?'five-working-columns':'five-working-single')+'">'+column(0,split)+(q.steps.length>9?column(split,q.steps.length):'')+'</div>';}
function fitFiveWorking(q){const panel=stage.querySelector('.terms-working-lines');if(!panel||innerWidth<=850)return;const copy=document.createElement('div');copy.className='five-working-measure';copy.innerHTML=fiveWorking(q,q.steps.length);panel.appendChild(copy);let font=24;panel.style.fontSize=font+'px';while(font>14&&(copy.scrollHeight>panel.clientHeight||copy.scrollWidth>panel.clientWidth)){font--;panel.style.fontSize=font+'px';}copy.remove();}
function workingHtml(problem){
  return practiceQuestion(problem)+problem.steps.map(step=>'<section class="practice-step'+(step.checked?' checked':'')+'"><p>'+escapeHtml(step.text)+'</p>'+maths(step.math,true)+'</section>').join('');
}
const slides = [
 {name:'Learning objectives',title:'Solving simultaneous equations by elimination',lead:'We will use two pieces of information to find two unknown values.',steps:0,note:'This is a complete elimination sequence. Plan 60–90 minutes or divide at the independent practice stages. Substitution as a separate solution method, linear–quadratic systems and further modelling can form later lessons.',
 content:()=>'<div class="grid">'+panel('What you will learn','<p class="lead">Understand what a simultaneous solution represents.</p><p class="lead">Choose addition or subtraction to eliminate a variable.</p>')+panel('A complete written solution','<p class="lead">Label the equations, show the elimination and find both unknowns.</p><p class="lead">Substitute to check both original equations.</p>','purple')+'</div>'},
 practiceStage('Starter: prerequisite check','Check signed arithmetic, substitution, solving and multiplying a complete equation.',practiceModel.starter(2026),'starter','Starter: skills for elimination'),
 {name:'A stationery shop',title:'What can the two purchases tell us?',lead:'The items have the same prices in both purchases. Find the price of one pencil and one pen.',steps:3,note:'Before the first reveal, ask students what is identical in both purchases. Remove one matching pencil and one matching pen from each purchase. Subtract the whole purchase totals, not an assumed price for either item. If students propose sharing the totals equally, ask whether the items must have equal prices.',
 content:()=>'<div class="grid">'+panel('Compare the purchases',shoppingPicture())+panel('Discuss before each reveal',
 '<div class="shop-question" data-shop-question="0"><p class="lead">Which identical items could be removed from both purchases? What would remain?</p></div>'+
 '<div class="shop-question" data-shop-question="1"><p class="lead">The common items are removed. What difference in the two totals must belong to the remaining pencil?</p></div>'+
 '<div class="shop-question" data-shop-question="2"><p class="lead">If a pencil costs $5, how could you use a purchase to find the pen price?</p></div>'+
 reveal(1,callout('Remove one pencil and one pen from each purchase. Purchase A has one extra pencil.'))+
 reveal(2,maths('13 − 8 = 5'))+reveal(3,maths('8 − 5 = 3')),'orange')+'</div>'},
 {name:'From purchases to equations',title:'The picture explains why subtraction works',lead:'Let x be the pencil price and y the pen price, in dollars.',steps:3,note:'Keep the same prices and quantities from the visual opening. Ask students to connect each term to an item. This introduces elimination before students follow an abstract algorithm.',
 content:()=>'<div class="grid">'+panel('Represent both purchases',labelledEquations(['2x + y = 13','x + y = 8']))+panel('Connect the representations',
 '<p class="lead">Which terms represent the matching items you removed?</p>'+reveal(1,maths('(2x + y) − (x + y) = 13 − 8',true))+
 reveal(2,callout('Removing the same pencil and pen corresponds to subtracting x + y. We must also subtract the second total.'))+
 reveal(3,maths('x = 5')),'purple')+'</div>'},
 {name:'What simultaneous means',title:'What are simultaneous equations?',lead:'Simultaneous equations contain the same unknowns, whose values must satisfy every equation at the same time.',steps:2,note:'Contrast a single equation in one unknown with one equation in two unknowns. The uniqueness claim applies to these examples; some systems have no solution or infinitely many.',
 content:()=>'<div class="grid">'+panel('One unknown',maths('x + 3 = 8')+reveal(1,callout('There is one unknown here, and x = 5 makes the equation true.')))+panel('Two unknowns',maths('x + y = 8')+reveal(1,callout('Many pairs work: (1, 7), (3, 5) and (5, 3).'))+reveal(2,callout('The second equation, 2x + y = 13, tells us which pair works for both.')),'purple')+'</div>'},
 {name:'Test a possible solution',title:'A solution must satisfy both equations',lead:'Test a pair in each equation. A successful check in just one equation is insufficient.',steps:0,note:'This interactive example uses x + y = 7 and x − y = 1. Start with (1, 6), then invite alternatives.',
 content:()=>'<div class="grid">'+panel('Two conditions',labelledEquations(['x + y = 7','x − y = 1']))+panel('Substitute your values','<div class="pair-input"><label>x <input id="pair-x" type="number" step="any" value="1"></label><label>y <input id="pair-y" type="number" step="any" value="6"></label><button id="test-pair">Test pair</button></div><div class="feedback" id="pair-feedback" aria-live="polite"></div>','purple')+'</div>'},
 {name:'Graphical meaning',title:'The intersection represents the simultaneous solution',lead:'Each point on a line satisfies that line’s equation. The intersection satisfies both.',steps:2,note:'Connect the shared point to the pair (4, 3). The graph explains the meaning; the following examples develop the algebraic procedure.',
 content:()=>'<div class="grid">'+panel('The two equations',graph())+panel('Interpreting the intersection',callout('The blue line represents x + y = 7.')+reveal(1,callout('The purple line represents x − y = 1.'))+reveal(2,callout('At (4, 3), both equations hold: 4 + 3 = 7 and 4 − 3 = 1.')),'purple')+'</div>'},
 {name:'Choosing the operation',title:'The elimination method',lead:'Elimination combines the equations so that one unknown cancels. We will begin by eliminating y.',steps:2,note:'These rules require equal magnitudes as well as the stated signs. Later stages show how multiplication creates equal coefficients.',
 content:()=>'<div class="grid">'+panel('Opposite signs, equal magnitudes',maths('y + (−y) = 0')+reveal(1,callout('Add the equations when the y-terms are +y and −y.')))+panel('Same signs, equal coefficients',maths('y − y = 0')+reveal(2,callout('Subtract one complete equation from the other when both y-terms are +y.')),'purple')+'</div><p class="key-pointer">Check the coefficients as well as the signs. These rules do not cancel 2y and 3y.</p>'},
 methodStage({name:'Opposite signs: addition',title:'Add equation (1) to equation (2)',lead:'The y-coefficients have equal magnitudes and opposite signs.',original:['x + y = 9','x − y = 3'],
 rows:[{cells:['x','+ y','=','9']},{cells:['+ x','− y','=','3']},{step:1,cells:['x + x','+ y − y','=','9 + 3']},{step:2,cells:['2x','','=','12']},{step:3,cells:['x','','=','6']}],
 pointers:['Add corresponding terms on the left and the constants on the right. This is (1) + (2).','The y-terms cancel because y + (−y) = 0. Collect x + x to obtain 2x.','Divide both sides of 2x = 12 by 2. We have found x; we must still find y.'],
 note:'Read the vertical columns aloud. Ask students to predict each row. The operation is applied to the complete equations.'}),
 methodStage({name:'Addition: find y',title:'Substitute x = 6 into an original equation',lead:'Use equation (1), x + y = 9, to find the remaining unknown.',original:['x + y = 9','x − y = 3'],
 rows:[{step:1,cells:['6','+ y','=','9']},{step:2,cells:['','y','=','9 − 6']},{step:3,cells:['','y','=','3']}],
 pointers:['Replace x by 6 in equation (1). The value of x has already been established.','Subtract 6 from both sides to leave y on its own.','State both values: x = 6 and y = 3. A value for x alone is an incomplete solution.'],
 note:'Explain that back-substitution completes elimination. It is not the separate substitution method for solving the original pair.'}),
 {name:'Addition: check both',title:'Check the solution in equations (1) and (2)',lead:'Substitute x = 6 and y = 3 into both original equations.',steps:2,note:'Use the original equations rather than only a derived equation. Ask students to identify which line each check refers to.',
 content:()=>'<div class="grid">'+panel('Equation (1)',maths('x + y = 9')+reveal(1,'<div class="checked">'+maths('6 + 3 = 9')+'</div>'))+panel('Equation (2)',maths('x − y = 3')+reveal(2,'<div class="checked">'+maths('6 − 3 = 3')+'</div>'),'purple')+'</div>'+reveal(2,callout('Both equations are satisfied. The simultaneous solution is x = 6, y = 3.'))},
 decisionStage({name:'Choose before calculating',title:'Which operation will eliminate y?',lead:'Decide what the operation will do before performing it.',original:['2x + y = 13','x + y = 8'],question:'Choose and justify your operation.',
 choices:['Add (1) and (2).','Subtract (2) from (1).','Remove y from just one equation.'],correct:1,
 reasons:['Adding gives 3x + 2y = 21. Neither variable is eliminated.','Subtracting gives y − y = 0, so only x remains. Apply the subtraction to both complete sides.','Removing a term from just one side changes the equation. It does not preserve the original solutions.'],
 support:'Write the y-column by itself: y + y or y − y. Which expression equals zero? Then apply that same operation to every column.'}),
 methodStage({name:'Same signs: subtraction',title:'Subtract equation (2) from equation (1)',lead:'Both y-terms are +y, so subtract the whole second equation.',original:['2x + y = 13','x + y = 8'],
 rows:[{cells:['2x','+ y','=','13']},{operator:'−',cells:['x','+ y','=','8']},{step:1,cells:['2x − x','+ y − y','=','13 − 8']},{step:2,cells:['x','','=','5']}],
 pointers:['This operation is (1) − (2). Subtract each term of equation (2), including its positive y-term, from equation (1).','The y-terms cancel and 2x − x = x. On the right, 13 − 8 = 5.'],
 note:'The minus applies to the entire second left side and to the right side. Show the corresponding columns. Keep the equations labelled throughout.'}),
 methodStage({name:'Subtraction: find y',title:'Complete the solution after eliminating y',lead:'Substitute x = 5 into equation (2), x + y = 8.',original:['2x + y = 13','x + y = 8'],
 rows:[{step:1,cells:['5','+ y','=','8']},{step:2,cells:['','y','=','8 − 5']},{step:3,cells:['','y','=','3']}],
 pointers:['Use the value x = 5 in equation (2).','Subtract 5 from both sides.','The solution is x = 5 and y = 3. Check equation (1): 2 × 5 + 3 = 13, and equation (2): 5 + 3 = 8.'],
 note:'Ask a student to use equation (1) instead, and compare the amount of arithmetic.'}),
 {name:'Complete a partially worked solution',title:'Complete the missing steps',lead:'The first decision has been made. Complete the working on paper before revealing each line.',steps:3,note:'This is the handover from a fully modelled solution. Students supply the reduced equation, the first value and the back-substitution themselves. If they can only copy the revealed line, return to the decision stage.',
 content:()=>'<div class="grid">'+panel('Subtract (2) from (1)',labelledEquations(['3x + y = 17','x + y = 7'])+'<div class="completion-question">'+maths('3x − x = 17 − 7')+'<p>What equation remains, and what is x?</p></div>'+reveal(1,maths('2x = 10'))+reveal(2,maths('x = 5')))+panel('Finish without a model','<p class="lead">Choose an original equation to find y. Then check your pair in both equations.</p>'+reveal(3,equations(['5 + y = 7','y = 2']))+reveal(3,callout('Check: 15 + 2 = 17 and 5 + 2 = 7.')),'purple')+'</div>'},
 practiceStage('Practice: matching coefficients','Solve each pair, showing the elimination and both values.',[
 [['x + y = 12','x − y = 4'],['x = 8','y = 4'],['2x = 16','x = 8','8 + y = 12','y = 4']],
 [['3x + y = 19','x + y = 9'],['x = 5','y = 4'],['2x = 10','x = 5','5 + y = 9','y = 4']],
 [['2x + y = 5','x + y = 1'],['x = 4','y = −3'],['x = 4','4 + y = 1','y = −3']]
 ]),
 {name:'Good, Better, Best',title:'Develop a complete simultaneous-equations response',lead:'For (1): 2x + y = 13 and (2): x + y = 8, explain what each response has achieved and how it can be developed.',steps:3,note:'All three responses show valid progress. Compare a correct elimination setup, the first value found, and a complete checked pair.',
 content:()=>'<div class="practice-grid comparison">'+panel('Good: a valid elimination setup',maths('2x − x = 13 − 8')+reveal(1,callout('The subtraction is set up correctly. Simplify both sides to find x.')),'orange')+panel('Better: the first value found',equations(['2x − x = 13 − 8','x = 5'])+reveal(2,callout('The value of x is correct. Substitute it into an original equation to find y.')),'purple')+panel('Best: a complete solution',equations(['x = 5','5 + y = 8','y = 3'])+reveal(3,callout('Both values have been found. Checks: 2 × 5 + 3 = 13 and 5 + 3 = 8.')))+'</div>'},
 {name:'When coefficients differ',title:'Create matching coefficients before eliminating',lead:'Multiplying every term of an equation by the same nonzero number preserves its solutions.',steps:2,note:'This extends the matching-coefficient examples to GCSE-style elimination. Emphasise both sides of the equation.',
 content:()=>'<div class="grid">'+panel('An equation with the same solutions',maths('2x + y = 11')+reveal(1,maths('4x + 2y = 22')))+panel('Key pointer',reveal(1,callout('Multiply every term of the equation by 2, including 11 on the right.'))+reveal(2,callout('Writing 4x + 2y = 11 changes the equation and loses the original solutions.')),'purple')+'</div>'},
 methodStage({name:'Scale one equation',title:'Multiply equation (1) by 2',lead:'The y-coefficients are 1 and 2. A common coefficient is 2.',original:['2x + y = 11','3x + 2y = 18'],
 rows:[{step:1,cells:['4x','+ 2y','=','22'],label:'(3)'},{step:2,operator:'−',cells:['3x','+ 2y','=','18'],label:'(2)'},{step:3,cells:['x','','=','4']}],
 pointers:['Equation (1) × 2 gives 4x + 2y = 22. This is our new equation (3).','Subtract equation (2) from equation (3). The subtraction sign applies to the complete second row.','The y-terms cancel, leaving x = 4. We must now substitute to find y.'],
 note:'Read the subtraction sign as (3) − (2), applied to both complete sides.'}),
 methodStage({name:'Scaling: back-substitute',title:'Use an original equation to find y',lead:'We found x = 4. Substitute it into equation (1).',original:['2x + y = 11','3x + 2y = 18'],
 rows:[{step:1,cells:['2 × 4','+ y','=','11']},{step:2,cells:['','y','=','11 − 8']},{step:3,cells:['','y','=','3']}],
 pointers:['Replace x with 4 in equation (1).','Evaluate 2 × 4, then subtract 8 from both sides.','Check both: 2 × 4 + 3 = 11 and 3 × 4 + 2 × 3 = 18. The solution is x = 4, y = 3.'],
 note:'Use original equation labels consistently. Students sometimes substitute into the wrong problem after switching examples.'}),
 methodStage({name:'Scale both equations',title:'Make both y-coefficients equal to 6',lead:'The lowest common multiple of 2 and 3 is 6.',original:['3x + 2y = 17','2x + 3y = 18'],
 rows:[{step:1,cells:['9x','+ 6y','=','51'],label:'(3)'},{step:2,operator:'−',cells:['4x','+ 6y','=','36'],label:'(4)'},{step:3,cells:['5x','','=','15']},{step:4,cells:['x','','=','3']}],
 pointers:['Multiply equation (1) by 3: 9x + 6y = 51. Label this equation (3).','Multiply equation (2) by 2: 4x + 6y = 36. Label it (4). Subtract (4) from (3); the leading subtraction sign applies to every term of (4).','Subtract corresponding terms: 9x − 4x = 5x and 51 − 36 = 15.','Divide by 5 to obtain x = 3. The y-value must still be found.'],
 note:'Ask students to compare eliminating x instead. Both procedures are valid, but the arithmetic may differ.'}),
 methodStage({name:'Both scaled: complete solution',title:'Find and check the second value',lead:'Substitute x = 3 into equation (1), 3x + 2y = 17.',original:['3x + 2y = 17','2x + 3y = 18'],
 rows:[{step:1,cells:['9','+ 2y','=','17']},{step:2,cells:['','2y','=','8']},{step:3,cells:['','y','=','4']}],
 pointers:['Since 3 × 3 = 9, equation (1) becomes 9 + 2y = 17.','Subtract 9 from both sides.','Divide by 2. Check: 9 + 8 = 17 and 6 + 12 = 18, so x = 3 and y = 4.'],
 note:'This stage makes the back-substitution explicit rather than leaving it in a summary sentence.'}),
 {name:'Plan the method independently',title:'Write a plan before calculating',lead:'Decide which equations to multiply and which operation to use. Explain why your plan will eliminate y.',steps:2,note:'This stage removes the scaffold of preselected multipliers. Ask for a written plan before any calculation. Reveal one possible plan, then allow students to solve before checking the answer.',
 content:()=>'<div class="grid">'+panel('Plan your solution',labelledEquations(['4x + 3y = 26','3x + 2y = 19']))+panel('Compare after writing your plan',
 reveal(1,callout('A common y-coefficient is 6. Multiply (1) by 2 and (2) by 3, then subtract the new first equation from the new second.'))+
 reveal(2,equations(['x = 5','y = 2']))+reveal(2,callout('Check: 20 + 6 = 26 and 15 + 4 = 19. Other valid methods are welcome.')),'purple')+'</div>'},
 practiceStage('Practice: scaling','Choose appropriate multipliers, then give complete solutions.',[
 [['2x + y = 13','3x + 2y = 22'],['x = 4','y = 5'],['4x + 2y = 26','x = 4','8 + y = 13','y = 5']],
 [['4x + 3y = 29','3x + 2y = 21'],['x = 5','y = 3'],['8x + 6y = 58','9x + 6y = 63','x = 5','20 + 3y = 29','y = 3']],
 [['2x − 3y = −11','3x + 2y = 3'],['x = −1','y = 3'],['4x − 6y = −22','9x + 6y = 9','13x = −13','x = −1','−2 − 3y = −11','y = 3']]
 ],'scaling'),
 methodStage({name:'Fractional solutions',title:'The method also works with fractional answers',lead:'Add the equations because the y-terms have equal magnitudes and opposite signs.',original:['x + y = 5','x − y = 2'],
 rows:[{step:1,cells:['2x','','=','7']},{step:2,cells:['x','','=','7/2']},{step:3,cells:['7/2','+ y','=','5']},{step:4,cells:['','y','=','3/2']}],
 pointers:['Add (1) and (2): 2x = 7.','Divide both sides by 2. A fractional answer is valid.','Substitute x = 7/2 into equation (1).','Subtract 7/2 from both sides: y = 3/2. Check: 3.5 + 1.5 = 5 and 3.5 − 1.5 = 2.'],
 note:'An optional extension. Ask students to retain exact fractions in the written solution, then use decimals to check. A fractional answer does not imply an error.'}),
 {name:'Exam-style question',title:'Attempt this question independently',lead:'Solve the simultaneous equations. Show your working. [4 marks]',steps:0,note:'Original exam-style question. Allow 5–6 minutes. Collect independent attempts before moving on. The next stage uses an illustrative M1/A1/M1/A1 scheme; exam-board schemes may allocate marks differently.',
 content:()=>'<div class="grid">'+panel('Question',labelledEquations(['3x + 2y = 16','x − 2y = 0']))+panel('Before you submit','<p class="lead">Have you shown a valid elimination?</p><p class="lead">Have you found both values?</p><p class="lead">Check both original equations.</p>','purple')+'</div>'},
 {name:'Exam marking',title:'Where the four marks come from',lead:'Compare your response with this complete solution. The annotations show an illustrative marking scheme.',steps:5,note:'Suggested allocation: M1 for adding both complete equations, A1 for x = 4, M1 for valid back-substitution, A1 for y = 2. Do not present this as an official board scheme. Checks strengthen the response but carry no extra mark in this illustrative scheme.',
 content:()=>'<div class="grid">'+panel('Worked response',labelledEquations(['3x + 2y = 16','x − 2y = 0'])+
 verticalRows([{step:1,cells:['4x','','=','16']},{step:2,cells:['x','','=','4']},{step:3,cells:['4','− 2y','=','0']},{step:4,cells:['','−2y','=','−4']},{step:5,cells:['','y','=','2']}]))+
 panel('Suggested mark annotations','<div class="marking-notes">'+reveal(1,callout('<strong>M1 · Method</strong><br>Add (1) + (2) to eliminate y.'))+reveal(2,callout('<strong>A1 · Accuracy</strong><br>Obtain x = 4.'))+reveal(3,callout('<strong>M1 · Method</strong><br>Substitute x = 4 into an original equation.'))+reveal(5,callout('<strong>A1 · Accuracy</strong><br>Obtain y = 2. Check: 12 + 4 = 16 and 4 − 4 = 0.'))+'</div>','purple')+'</div>'},
 {name:'Mark an incomplete response',title:'How much has this learner demonstrated?',lead:'Use the suggested four-mark scheme from the previous stage.',steps:2,note:'This is a teaching discussion about the illustrative scheme, not a guarantee of a particular examination-board award.',
 content:()=>'<div class="grid">'+panel('The response',equations(['4x = 16','x = 4'])+'<p>The learner stops here.</p>')+panel('Discuss the credit',reveal(1,callout('M1 + A1 = 2 marks: the elimination and x-value are correct.'))+reveal(2,callout('The second method mark requires valid back-substitution, and the last accuracy mark requires y = 2.')),'purple')+'</div>'},
 {name:'Independent transfer problem',title:'Apply the method to ticket sales',lead:'A venue sold 40 tickets. Adults paid $8 and children paid $5. Takings were $266. How many of each ticket were sold?',steps:4,note:'Students must decide what the unknowns represent and form the equations before seeing them. Ask why x and y are counts rather than prices. Support: separate the ticket-count information from the money information. Check that counts are whole numbers and add to 40.',
 content:()=>'<div class="grid">'+panel('Write a model before revealing','<p>Define your unknowns and write two equations. Then solve and interpret your answer.</p>'+
 reveal(1,'<p>Let x be the number of adult tickets and y the number of child tickets.</p>'+labelledEquations(['x + y = 40','8x + 5y = 266']))+
 reveal(2,maths('5x + 5y = 200'))+reveal(3,maths('3x = 66')))+panel('Explain the decisions',
 reveal(1,callout('The first equation counts tickets. The second represents the total money collected.'))+
 reveal(2,callout('Multiply equation (1) by 5. Then subtract this new equation from (2).'))+
 reveal(3,maths('x = 22'))+reveal(4,callout('There were 22 adult tickets and 18 child tickets. Check: 22 + 18 = 40 and 176 + 90 = 266.')),'purple')+'</div>'},
 practiceStage('Exit check','Solve independently. Explain your choice of operation and check both original equations.',[[['2x + y = 14','x + y = 9']],[['2x − y = 5','x + y = 4']]],'matching','Final check: a complete solution'),
 {name:'Review and next steps',title:'Review the elimination procedure',lead:'Choose a question you can now solve independently and explain each step.',steps:0,note:'Later lessons can develop substitution as a separate method, linear–quadratic equations and further modelling. Those lessons are not part of this pilot.',
 content:()=>'<div class="grid">'+panel('A complete procedure','<ol class="procedure"><li>Label the equations and line up corresponding terms.</li><li>Make the coefficients of y equal in magnitude if necessary.</li><li>Add or subtract both complete equations to eliminate y.</li><li>Solve for x, substitute to find y, then check both originals.</li></ol>')+panel('Use your work to decide','<p class="lead">I can choose the operation and explain why y cancels.</p><p class="lead">I can show enough working for method marks.</p><p class="lead">I can find both unknowns and check my result.</p><a target="_top" href="../../#/classroom/simultaneous-equations">Further practice in the question generator ↗</a>','purple')+'</div>'}
];
// Keep elimination, back-substitution and checks on the same problem page.
slides.forEach((slide,i)=>slide.originalIndex=i);
const combinedExamples=new Map(),removedExamples=new Set();
for(const slide of slides){if(!slide.algebraMethod)continue;const config=slide.algebraMethod,key=JSON.stringify(config.original);if(!combinedExamples.has(key)){combinedExamples.set(key,[slide]);}else combinedExamples.get(key).push(slide);}
for(const group of combinedExamples.values()){
 if(group.length<2)continue;
 const first=group[0],config={...first.algebraMethod,title:'Solve and check both equations',rows:[],pointers:[],questions:[],note:group.map(s=>s.note).join(' ')};
 for(const slide of group){const offset=config.pointers.length,item=slide.algebraMethod;config.rows.push(...item.rows.map(row=>({...row,...(row.step?{step:row.step+offset}:{})})));config.pointers.push(...item.pointers);config.questions.push(...(item.questions||methodQuestions[item.name]));if(slide!==first)removedExamples.add(slide);}
 for(const check of practiceModel.fromRows(config.original).steps.filter(step=>step.checked)){const parts=check.math.split(' = ');config.pointers.push(check.text);config.questions.push('Does this pair satisfy the original equation?');config.rows.push({step:config.pointers.length,cells:[parts[0],'','=',parts.slice(1).join(' = ')]});}
 Object.assign(first,methodStage(config));
}
for(let i=slides.length-1;i>=0;i--)if(removedExamples.has(slides[i])||slides[i].name==='Addition: check both')slides.splice(i,1);
slides.push(window.KaizenLessonSupport.reflectionSlide());
const lessonSections=[
 {start:0,end:3,label:'1 · Start with what you know'},
 {start:3,end:8,label:'2 · Establish the concept'},
 {start:8,end:15,label:'3 · Model the method'},
 {start:15,end:29,label:'4 · Work towards independence'},
 {start:29,end:slides.length,label:'5 · Check and reflect'}
];
function sectionFor(index){const item=slides[index];if(item.bookend==='start')return {label:'Getting Started'};if(item.bookend==='finish')return {label:'Thinking About Thinking'};const original=item.originalIndex??index;return lessonSections.find(section=>original>=section.start&&original<section.end)||lessonSections[0];}

window.KaizenLessonBookends.normalize(slides);
let state = {slide:0,reveal:0};
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored && Number.isInteger(stored.slide) && stored.slide>=0 && stored.slide<slides.length && Number.isInteger(stored.reveal) && stored.reveal>=0 && stored.reveal<=slides[stored.slide].steps) state=stored;
} catch {}
function save() { try {localStorage.setItem(storageKey,JSON.stringify(state));} catch {} }
state={slide:0,reveal:0};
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
  stage.querySelectorAll('[data-cancel-at]').forEach(el=>el.classList.toggle('cancelled',Number(el.dataset.cancelAt)>0 && state.reveal>=Number(el.dataset.cancelAt)));
  stage.querySelectorAll('[data-pointer]').forEach(el=>el.classList.toggle('current',Number(el.dataset.pointer)===state.reveal));
  stage.querySelectorAll('[data-prediction]').forEach(el=>el.classList.toggle('current',Number(el.dataset.prediction)===state.reveal));
  stage.querySelector('.purchases')?.classList.toggle('items-removed',state.reveal>=1);
  stage.querySelectorAll('[data-shop-question]').forEach(el=>el.classList.toggle('current',Number(el.dataset.shopQuestion)===state.reveal));
  const slide=slides[state.slide];
  document.getElementById('previous').disabled=state.slide===0&&state.reveal===0;
  document.getElementById('next').textContent=state.reveal<slide.steps?'Reveal next step →':state.slide===slides.length-1?'Lesson complete ✓':'Next →';
  document.getElementById('next').disabled=state.slide===slides.length-1&&state.reveal===slide.steps;
  document.getElementById('position').textContent=(state.slide+1)+' / '+slides.length+' · '+slide.name;
  document.getElementById('reveal-status').textContent=slide.steps?state.reveal+' / '+slide.steps+' reveals':'';
  document.getElementById('progress-bar').style.width=((state.slide+1)/slides.length*100)+'%';
  save();

 window.KaizenLessonPractice.bind(stage,{getProblems:slides[state.slide].getProblems});
 window.KaizenLessonConcepts?.present(stage,{slide:slides[state.slide],slideIndex:state.slide,reveal:state.reveal});window.KaizenLessonDiscussion?.present(stage,{slide:slides[state.slide],slideIndex:state.slide,reveal:state.reveal});
}
function render(){
  const slide=slides[state.slide];
  stage.dataset.fivePractice=String(!!slide.fivePractice);
  stage.innerHTML='<p class="eyebrow">'+sectionFor(state.slide).label+'<span class="term-legend"><span class="term-x">x · first unknown</span><span class="term-y">y · second unknown</span></span></p><h1 id="slide-title" tabindex="-1">'+slide.title+'</h1><p class="lead">'+slide.lead+'</p>'+slide.content();
  stage.scrollTop=0;
  window.KaizenLessonSupport.bind(stage);
  stage.querySelector('.complete-elimination')?.addEventListener('click',()=>{state.reveal=slide.steps;render();});
  document.getElementById('note-title').textContent=slide.name;
  document.getElementById('note-body').textContent=slide.note;
  document.getElementById('outline-links').innerHTML=slides.map((s,i)=>((i===0||sectionFor(i).label!==sectionFor(i-1).label)?'<h3 class="outline-section">'+sectionFor(i).label+'</h3>':'')+'<button data-slide="'+i+'"'+(i===state.slide?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+s.name+'</button>').join('');
  document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{state={slide:Number(b.dataset.slide),reveal:0};render();document.getElementById('lesson-outline').close();});
  stage.querySelectorAll('.answer-toggle,.working-toggle').forEach(button=>button.onclick=()=>{
    if(button.classList.contains('working-toggle')){
      const solution=document.getElementById('practice-solution');
      const problem=slide.getProblems()[Number(button.closest('.question-card').dataset.question)];
      document.getElementById('practice-solution-body').innerHTML=workingHtml(problem);
      solution.showModal();
      return;
    }
    const visible=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(visible));
    button.nextElementSibling.classList.toggle('shown',visible);
    button.textContent=(visible?'Hide ':'Show ')+(button.classList.contains('answer-toggle')?'answer':'working');
  });
  const fresh=document.getElementById('fresh-practice'),selectedSet=document.getElementById('selected-practice');
  if(fresh)fresh.onclick=()=>{
    const before=JSON.stringify(slide.getProblems());let seed=Math.floor(Math.random()*4294967296);
    do{practiceSeeds[slide.name]=seed>>>0;seed++;}while(JSON.stringify(slide.getProblems())===before);
    try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}
    state.reveal=0;render();
  };
  if(selectedSet)selectedSet.onclick=()=>{delete practiceSeeds[slide.name];try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}state.reveal=0;render();};
  stage.querySelectorAll('.hint-toggle').forEach(button=>button.onclick=()=>{
    const open=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(open));
    button.nextElementSibling.hidden=!open;
  });
  stage.querySelectorAll('.decision').forEach(decision=>{
    let selected=null;
    decision.querySelectorAll('.decision-choice').forEach(button=>button.onclick=()=>{
      selected=Number(button.dataset.choice);
      decision.querySelectorAll('.decision-choice').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
      decision.querySelector('.decision-feedback').replaceChildren();
    });
    decision.querySelector('.decision-check').onclick=()=>{
      const feedback=decision.querySelector('.decision-feedback');
      feedback.textContent=selected===null?'Choose an operation and explain your reason first.':decision.querySelector('[data-reason="'+selected+'"]').textContent;
    };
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
  if(slide.fivePractice){const p=fivePracticeState[slide.name],qs=slide.getProblems();window.KaizenFiveQuestionPractice.bind(stage,p,qs,{render,fresh:()=>{let seed;do{seed=Math.floor(Math.random()*4294967296);practiceSeeds[slide.name]=seed;}while(JSON.stringify(slide.getProblems())===JSON.stringify(qs));try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}p.index=0;},original:()=>{delete practiceSeeds[slide.name];try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}p.index=0;}});fitFiveWorking(qs[p.index]);}else window.KaizenFiveQuestionPractice.bind(stage,null);
}
window.addEventListener('resize',()=>{const s=slides[state.slide];if(s?.fivePractice)fitFiveWorking(s.getProblems()[fivePracticeState[s.name].index]);});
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


window.KaizenLessonSupport.install({
  restart:()=>{state={slide:0,reveal:0};render();},
  keyIdeas:()=>({
    title:'A complete elimination solution',
    html:'<p>A simultaneous solution must satisfy both original equations.</p><p>Make one pair of coefficients equal in magnitude, then add or subtract the complete equations so that one variable cancels.</p><p>Find the first value, substitute to find the second, and check both equations.</p>'
  })
});
