'use strict';
const storageKey = 'kaizen:simultaneous-lesson-1:v2';
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tokens(expression) {
  return (expression.match(/\d+\/\d+|\d+(?:\.\d+)?|[a-z]|[^\s]/g) || []).map(token => {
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
    '<g class="point"><circle cx="195" cy="220" r="8" fill="#eb530d" stroke="white" stroke-width="3"/><text x="205" y="211" class="graph-label">(4, 3)</text><path d="M195 220V325 M195 220H55" stroke="#eb530d" stroke-dasharray="5 5"/></g><text x="358" y="330">x</text><text x="52" y="28">y</text></svg>';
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
function methodStage({name,title,lead,original,rows,pointers,note}) {
  return {name,title,lead,steps:pointers.length, note, content:()=>'<div class="grid">'+
    panel('Equations (1) and (2)',labelledEquations(original)+verticalRows(rows))+
    panel('Method and key pointers',pointers.map((pointer,i)=>'<div class="method-pointer" data-pointer="'+(i+1)+'"><p class="steps-label">STEP '+(i+1)+'</p>'+callout(pointer)+'</div>').join('')+'<p class="key-pointer">Keep the x-terms, y-terms and equals signs in their columns. Apply the operation to both sides.</p>','purple')+'</div>'};
}
function practiceStage(name,lead,items) {
  return {name,title:'Independent practice: elimination',lead,steps:0,note:'Allow students to write a full solution before revealing. Ask for the operation, both values and checks in both original equations. Use the worked solution to review the procedure.',
    content:()=>'<div class="practice-grid">'+items.map(([rows,answer,working],i)=>'<section class="question-card"><h2>Question '+(i+1)+'</h2>'+labelledEquations(rows)+
    '<button class="answer-toggle" aria-expanded="false">Show answer</button><div class="answer reveal">'+equations(answer)+'</div>'+
    '<button class="working-toggle" aria-expanded="false">Show working</button><div class="mini reveal">'+equations(working)+'</div></section>').join('')+'</div>'};
}
const slides = [
 {name:'Learning objectives',title:'Solving simultaneous equations by elimination',lead:'We will use two pieces of information to find two unknown values.',steps:0,note:'This is a complete elimination sequence. Plan 60–90 minutes or divide at the independent practice stages. Substitution as a separate solution method, linear–quadratic systems and further modelling can form later lessons.',
 content:()=>'<div class="grid">'+panel('What you will learn','<p class="lead">Understand what a simultaneous solution represents.</p><p class="lead">Choose addition or subtraction to eliminate a variable.</p>')+panel('A complete written solution','<p class="lead">Label the equations, show the elimination and find both unknowns.</p><p class="lead">Substitute to check both original equations.</p>','purple')+'</div>'},
 {name:'Prerequisite questions',title:'Check the skills we will use',lead:'Answer these on paper before discussing the methods.',steps:3,note:'Check signed arithmetic, substitution and solving a linear equation. Revisit any insecure skill before elimination.',
 content:()=>'<div class="practice-grid">'+panel('1. Calculate',maths('8 − (−2)')+reveal(1,maths('8 + 2 = 10')))+panel('2. Substitute','<p>Find 2x − y when x = 4 and y = 3.</p>'+reveal(2,maths('2 × 4 − 3 = 5')),'purple')+panel('3. Solve',maths('2x = 10')+reveal(3,maths('x = 5')),'orange')+'</div>'},
 {name:'A stationery shop',title:'Can we find the price of each item?',lead:'Two pencils and one pen cost $13. One pencil and one pen cost $8.',steps:3,note:'Use identical items with constant prices. Invite a verbal solution before introducing algebra. The difference between the purchases is one pencil.',
 content:()=>'<div class="grid">'+panel('Represent the purchases','<p>Let x be the price of one pencil and y the price of one pen, in dollars.</p>'+labelledEquations(['2x + y = 13','x + y = 8']))+panel('Compare the purchases',reveal(1,callout('The first purchase contains one extra pencil. The pen is the same in both purchases.'))+reveal(2,maths('13 − 8 = 5'))+reveal(3,callout('One pencil costs $5. One pen costs $3 because $5 + $3 = $8.')),'orange')+'</div>'},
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
 content:()=>'<div class="grid">'+panel('Equation (1)',maths('x + y = 9')+reveal(1,maths('6 + 3 = 9')))+panel('Equation (2)',maths('x − y = 3')+reveal(2,maths('6 − 3 = 3')),'purple')+'</div>'+reveal(2,callout('Both equations are satisfied. The simultaneous solution is x = 6, y = 3.'))},
 methodStage({name:'Same signs: subtraction',title:'Subtract equation (2) from equation (1)',lead:'Both y-terms are +y, so subtract the whole second equation.',original:['2x + y = 13','x + y = 8'],
 rows:[{cells:['2x','+ y','=','13']},{operator:'−',cells:['x','+ y','=','8']},{step:1,cells:['2x − x','+ y − y','=','13 − 8']},{step:2,cells:['x','','=','5']}],
 pointers:['This operation is (1) − (2). Subtract each term of equation (2), including its positive y-term, from equation (1).','The y-terms cancel and 2x − x = x. On the right, 13 − 8 = 5.'],
 note:'The minus applies to the entire second left side and to the right side. Show the corresponding columns. Keep the equations labelled throughout.'}),
 methodStage({name:'Subtraction: find y',title:'Complete the solution after eliminating y',lead:'Substitute x = 5 into equation (2), x + y = 8.',original:['2x + y = 13','x + y = 8'],
 rows:[{step:1,cells:['5','+ y','=','8']},{step:2,cells:['','y','=','8 − 5']},{step:3,cells:['','y','=','3']}],
 pointers:['Use the value x = 5 in equation (2).','Subtract 5 from both sides.','The solution is x = 5 and y = 3. Check equation (1): 2 × 5 + 3 = 13, and equation (2): 5 + 3 = 8.'],
 note:'Ask a student to use equation (1) instead, and compare the amount of arithmetic.'}),
 practiceStage('Practice: matching coefficients','Solve each pair, showing the elimination and both values.',[
 [['x + y = 11','x − y = 3'],['x = 7','y = 4'],['2x = 14','x = 7','7 + y = 11','y = 4']],
 [['3x + y = 17','x + y = 7'],['x = 5','y = 2'],['2x = 10','x = 5','5 + y = 7','y = 2']],
 [['2x + y = 4','x + y = 1'],['x = 3','y = −2'],['x = 3','3 + y = 1','y = −2']]
 ]),
 {name:'Bad, Better, Best',title:'Compare the quality of these responses',lead:'For equations (1): 2x + y = 13 and (2): x + y = 8, identify what each response demonstrates.',steps:3,note:'These labels describe the responses, never the learners. Invite students to judge before revealing the commentary. All three responses stay alongside one another.',
 content:()=>'<div class="practice-grid comparison">'+panel('Bad: an incorrect second value',equations(['2x − x = 5','y = 8'])+reveal(1,callout('The x-value is correct, but the learner has copied the total 8 as y. They needed to substitute x = 5 into an original equation. The pair (5, 8) fails both checks.')),'orange')+panel('Better: correct but incomplete',equations(['2x − x = 13 − 8','x = 5'])+reveal(2,callout('The elimination is correct, but y has not been found. Substitute x = 5 into an original equation to finish.')),'purple')+panel('Best: a complete solution',equations(['2x − x = 13 − 8','x = 5','5 + y = 8','y = 3'])+reveal(3,callout('The solution includes both values and checks: 2 × 5 + 3 = 13 and 5 + 3 = 8.')))+'</div>'},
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
 practiceStage('Practice: scaling','Choose appropriate multipliers, then give complete solutions.',[
 [['2x + y = 11','3x + 2y = 18'],['x = 4','y = 3'],['4x + 2y = 22','x = 4','8 + y = 11','y = 3']],
 [['4x + 3y = 26','3x + 2y = 19'],['x = 5','y = 2'],['8x + 6y = 52','9x + 6y = 57','x = 5','20 + 3y = 26','y = 2']],
 [['2x − 3y = −5','3x + 2y = 12'],['x = 2','y = 3'],['4x − 6y = −10','9x + 6y = 36','13x = 26','x = 2','4 − 3y = −5','y = 3']]
 ]),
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
 {name:'Real-life application',title:'Use equations to solve the stationery problem',lead:'Three pencils and two pens cost $19. Two pencils and two pens cost $14. Find the price of each item.',steps:4,note:'Students first define x and y. This is one modelling application in the elimination lesson; further word-problem lessons can develop more involved contexts.',
 content:()=>'<div class="grid">'+panel('Form the equations','<p>Let x be the pencil price and y the pen price, in dollars.</p>'+reveal(1,labelledEquations(['3x + 2y = 19','2x + 2y = 14']))+reveal(2,maths('x = 5'))+reveal(3,equations(['10 + 2y = 14','2y = 4','y = 2'])))+panel('Interpret the result',reveal(1,callout('Use the totals to form one equation for each purchase.'))+reveal(2,callout('Subtract equation (2) from equation (1) to eliminate y.'))+reveal(3,callout('Substitute x = 5 into equation (2).'))+reveal(4,callout('A pencil costs $5 and a pen costs $2. Check: 15 + 4 = 19 and 10 + 4 = 14.')),'purple')+'</div>'},
 {name:'Exit check',title:'Explain the method as well as giving the answer',lead:'Solve the pair independently. Explain why you add or subtract.',steps:3,note:'Use this response to decide whether students need more matching-coefficient work or are ready for mixed applications. The answer is x = 5, y = 4.',
 content:()=>'<div class="grid">'+panel('Final question',labelledEquations(['2x + y = 14','x + y = 9'])+reveal(1,maths('x = 5'))+reveal(2,equations(['5 + y = 9','y = 4'])))+panel('Review your solution',reveal(1,callout('Subtract (2) from (1) because both y-terms are +y.'))+reveal(2,callout('Substitute x = 5 into (2) and subtract 5.'))+reveal(3,callout('Check: 10 + 4 = 14 and 5 + 4 = 9. Both original equations hold.')),'purple')+'</div>'},
 {name:'Review and next steps',title:'Review the elimination procedure',lead:'Choose a question you can now solve independently and explain each step.',steps:0,note:'Later lessons can develop substitution as a separate method, linear–quadratic equations and further modelling. Those lessons are not part of this pilot.',
 content:()=>'<div class="grid">'+panel('A complete procedure','<ol class="procedure"><li>Label the equations and line up corresponding terms.</li><li>Make the coefficients of y equal in magnitude if necessary.</li><li>Add or subtract both complete equations to eliminate y.</li><li>Solve for x, substitute to find y, then check both originals.</li></ol>')+panel('Use your work to decide','<p class="lead">I can choose the operation and explain why y cancels.</p><p class="lead">I can show enough working for method marks.</p><p class="lead">I can find both unknowns and check my result.</p><a target="_top" href="../../#/classroom/simultaneous-equations">Further practice in the question generator ↗</a>','purple')+'</div>'}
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
  stage.querySelectorAll('[data-cancel-at]').forEach(el=>el.classList.toggle('cancelled',Number(el.dataset.cancelAt)>0 && state.reveal>=Number(el.dataset.cancelAt)));
  stage.querySelectorAll('[data-pointer]').forEach(el=>el.classList.toggle('current',Number(el.dataset.pointer)===Math.max(1,state.reveal)));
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
  stage.innerHTML='<p class="eyebrow">SIMULTANEOUS EQUATIONS · ELIMINATION METHOD</p><h1 id="slide-title" tabindex="-1">'+slide.title+'</h1><p class="lead">'+slide.lead+'</p>'+slide.content();
  stage.scrollTop=0;
  document.getElementById('note-title').textContent=slide.name;
  document.getElementById('note-body').textContent=slide.note;
  document.getElementById('outline-links').innerHTML=slides.map((s,i)=>'<button data-slide="'+i+'"'+(i===state.slide?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+s.name+'</button>').join('');
  document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>{state={slide:Number(b.dataset.slide),reveal:0};render();document.getElementById('lesson-outline').close();});
  stage.querySelectorAll('.answer-toggle,.working-toggle').forEach(button=>button.onclick=()=>{
    if(button.classList.contains('working-toggle')){
      const solution=document.getElementById('practice-solution');
      document.getElementById('practice-solution-body').innerHTML=button.closest('.question-card').querySelector('.labelled-equations').outerHTML+button.nextElementSibling.innerHTML;
      solution.showModal();
      return;
    }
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
