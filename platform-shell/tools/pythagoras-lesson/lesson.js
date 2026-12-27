'use strict';
const storageKey='kaizen:pythagoras-lesson:v1';
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tokens(expression) {
  const parts=expression.match(/\d+(?:\.\d+)?|[a-zA-Z]|[^\s]/g)||[];
  let position=0;
  function atom(){
    const token=parts[position++];
    let markup;
    if(token==='√'){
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
function triangle({a='3 cm',b='4 cm',c='5 cm',rotate=false,right=true}={}) {
  // Rotate the entire representation so the right-angle mark and side labels stay attached.
  return '<svg class="triangle" viewBox="0 -25 420 360" role="img" aria-label="'+escapeHtml((right?'Right-angled triangle':'Triangle without a specified right angle')+', sides '+a+', '+b+', '+c)+'"><g transform="'+(rotate?'rotate(90 190 150)':'')+'"><path d="M70 230H310L70 70Z" fill="#f5f7ff" stroke="#164be9" stroke-width="4"/>'+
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
  return '<svg class="square-model" viewBox="-155 -315 480 540" role="img" aria-label="Squares on a 3, 4, 5 right-angled triangle. Nine and sixteen unit tiles can be moved into the twenty-five-cell hypotenuse square."><g transform="translate(160 0) rotate(-143.130102)"><rect width="200" height="200" fill="none" stroke="#682de6" stroke-width="3"/>'+target+'</g><path d="M0 0H160V160H0Z M0 0H-120V-120H0Z" fill="#f6f8ff" stroke="#aab9d5" stroke-width="2"/>'+tiles+
    '<path d="M0 0H160L0 -120Z" fill="white" stroke="#112341" stroke-width="3"/><path d="M0 -16H16V0" fill="none" stroke="#eb530d" stroke-width="2"/>'+
    '<text x="15" y="-50">3</text><text x="72" y="-9">4</text><text x="80" y="-52">5</text><text x="-92" y="-140">9 cm²</text><text x="45" y="192">16 cm²</text><text x="122" y="-245">25 cm²</text></svg>';
}
function worked({name,title,lead,diagram,lines,questions,reasons,note}) {
  return {name,title,lead,steps:lines.length,note,content:()=>'<div class="grid">'+panel('Identify the sides',diagram)+panel('Write the calculation vertically',
    '<div class="worked-lines">'+lines.map((line,i)=>reveal(i+1,maths(line,true))).join('')+'</div>'+
    questions.map((question,i)=>'<div class="method-pointer" data-question="'+i+'"><p class="steps-label">BEFORE THE NEXT REVEAL</p><p>'+escapeHtml(question)+'</p></div>').join('')+
    reasons.map((reason,i)=>'<div class="method-pointer" data-reason="'+(i+1)+'">'+callout(reason)+'</div>').join(''),'purple')+'</div>'};
}
function practice(name,items){
  return {name,title:'Solve independently and show your working',lead:'Identify the hypotenuse before choosing addition or subtraction. Give units with every final length.',steps:0,
    note:'Allow time for a complete written solution before showing answers. The worked solution opens separately. Ask students to explain the operation and check whether the answer is a sensible length.',
    content:()=>'<div class="practice-grid">'+items.map(([diagram,answer,lines],i)=>'<section class="question-card"><h2>Question '+(i+1)+'</h2>'+triangle(diagram)+
    '<button class="answer-toggle" aria-expanded="false">Show answer</button><div class="answer reveal">'+escapeHtml(answer)+'</div>'+
    '<button class="working-toggle">Show working</button><template>'+lines.map(line=>maths(line,true)).join('')+'</template></section>').join('')+'</div>'};
}
const slides=[
 {name:'Learning objectives',title:'Pythagoras’ theorem: from areas to lengths',lead:'We will use a relationship between the areas of squares to find missing lengths in right-angled triangles.',steps:0,note:'Suggested sequence: 60–90 minutes, or pause at a practice stage. The core route covers identification, missing hypotenuse and missing shorter side; exact answers and the converse offer further challenge.',
 content:()=>'<div class="grid">'+panel('By the end of the lesson','<p class="lead">Identify the hypotenuse in any orientation.</p><p class="lead">Choose and explain the correct calculation.</p><p class="lead">Find missing lengths and interpret answers in context.</p>')+panel('A complete solution','<div class="intro-diagram">'+triangle({a:'a',b:'b',c:'c'})+'</div>'+'<p>Show the relationship, substitute lengths, calculate and take the positive square root.</p>','purple')+'</div>'},
 {name:'Prerequisite check',title:'Check squares, square roots and equations',lead:'Answer on paper before the answers are revealed.',steps:3,note:'Check the distinction between doubling and squaring. A square root reverses squaring for a positive length. If students struggle, use a 4 by 4 array before moving on.',
 content:()=>'<div class="practice-grid">'+panel('1. Square a number',maths('4²')+reveal(1,maths('4 × 4 = 16')))+panel('2. Find a square root',maths('√81')+reveal(2,maths('√81 = 9')),'purple')+panel('3. Solve for a length',maths('x² = 49')+reveal(3,maths('x = 7'))+'<p>Here x represents a positive length.</p>','orange')+'</div>'},
 {name:'A diagonal shortcut',title:'Which information would help you find the shortcut?',lead:'A rectangular garden is 3 m wide and 4 m long. A path runs straight between opposite corners.',steps:2,note:'Ask students to sketch the garden, compare the diagonal with the route along two edges and identify a right angle. Do not give the diagonal length yet.',
 content:()=>'<div class="grid">'+panel('Sketch the situation','<svg class="triangle" viewBox="0 0 420 280" role="img" aria-label="A rectangular 4 metre by 3 metre garden, with a diagonal path of unknown length."><rect x="70" y="45" width="250" height="170" fill="#eff5ff" stroke="#164be9" stroke-width="4"/><path d="M70 215L320 45" stroke="#eb530d" stroke-width="4" stroke-dasharray="8 5"/><path d="M70 195H90V215" stroke="#112341" fill="none"/><text x="195" y="250">4 m</text><text x="17" y="140">3 m</text><text x="188" y="118">d</text></svg>')+panel('Discuss before revealing','<p class="lead">Why is adding 3 and 4 not the length of the straight path?</p>'+reveal(1,callout('3 + 4 = 7 m is the route along the edges. The diagonal cuts across the garden.'))+reveal(2,callout('The diagonal and two edges form a right-angled triangle. We need a relationship between its three sides.')),'purple')+'</div>'},
 {name:'Find the hypotenuse',title:'Which side is the hypotenuse?',lead:'The hypotenuse is opposite the right angle. Use the right-angle mark to identify it.',steps:1,note:'Point to the right-angle mark and trace to the opposite side. The longest side is the hypotenuse, but orientation or which side appears sloped is not a reliable definition.',
 content:()=>'<div class="grid">'+panel('Locate the right angle',triangle({a:'a',b:'b',c:'c',rotate:true}))+panel('Explain your choice','<p class="lead">Is the hypotenuse always the side that slopes upwards? Explain using this diagram.</p>'+reveal(1,callout('Side c is opposite the right angle. Turning the triangle does not change which side is the hypotenuse.')),'purple')+'</div>'},
 {name:'Visual area relationship',title:'What happens to the areas of the squares?',lead:'Each small tile represents 1 cm². Predict whether the two smaller squares can fill the square on the hypotenuse.',steps:3,note:'This rearrangement verifies the relationship for a 3–4–5 example; it is not a proof for every right-angled triangle. Use the linked Pythagoras proof tool to explore the general rearrangement proof.',
 content:()=>'<div class="grid">'+panel('Count the unit squares',squareModel())+panel('Predict, then compare','<p class="lead">How many tiles are in the 3 cm square and the 4 cm square? How many spaces are in the 5 cm square?</p>'+reveal(1,maths('9 + 16 = 25'))+reveal(2,callout('Move the same 25 tiles into the large square. No tile has changed its area.'))+reveal(3,callout('The two smaller square areas add to the larger square area in this example.'))+'<p><a href="../../#/classroom/pythagoras-proof" target="_top">Explore the animated proof ↗</a></p>','purple')+'</div>'},
 {name:'State the theorem',title:'Pythagoras’ theorem',lead:'For every right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.',steps:2,note:'The letter c is a convention; the crucial decision is identifying the hypotenuse. All three measurements must use the same units. The area animation was an example, while the theorem applies generally.',
 content:()=>'<div class="grid">'+panel('Name the sides',triangle({a:'a',b:'b',c:'c'}))+panel('Write the relationship',reveal(1,maths('a² + b² = c²'))+reveal(2,callout('c is the hypotenuse. This relationship is about squared lengths, not a + b = c.'))+'<p class="key-pointer">Use this theorem only when a right angle is established.</p>','purple')+'</div>'},
 worked({name:'Model: find the hypotenuse',title:'Find the length of the diagonal',lead:'Return to the 3 m by 4 m garden. Identify the hypotenuse before writing the relationship.',diagram:triangle({a:'3 m',b:'4 m',c:'d'}),
 lines:['d² = 3² + 4²','d² = 9 + 16','d² = 25','d = √25','d = 5'],
 questions:['Which side is opposite the right angle, and where must its square appear?','What is each squared length?','What is the total area?','What operation changes the squared length into a length?','Which square root represents the positive path length?'],
 reasons:['The unknown diagonal is the hypotenuse, so its square is the sum of the other squares.','Square each known length. Do not double the numbers.','The square on the diagonal has area 25 m².','Take the positive square root to find the length.','The path is 5 m long. It is longer than 4 m and shorter than the 7 m edge route.'],
 note:'Model the full sequence and ask students to predict before every reveal. The displayed final numerical result is 5; make the final answer 5 m when writing it.'}),
 {name:'Choose the calculation',title:'Which calculation finds the missing hypotenuse?',lead:'A right-angled triangle has shorter sides 6 cm and 8 cm. Select a calculation and explain your choice.',steps:0,note:'Choices expose adding lengths, subtracting squares for a hypotenuse, and correct use of Pythagoras. Students can revise a choice after discussion.',
 content:()=>'<div class="grid">'+panel('Identify the unknown',triangle({a:'6 cm',b:'8 cm',c:'x'}))+panel('Commit to a reason','<div class="choice-set"><button data-choice="0">A · 6 + 8</button><button data-choice="1">B · √(6² + 8²)</button><button data-choice="2">C · √(8² − 6²)</button><button id="check-choice" class="primary">Discuss this choice</button><p id="choice-feedback" aria-live="polite"></p></div>','purple')+'</div>'},
 worked({name:'Together: complete the working',title:'Complete the solution before each reveal',lead:'The relationship is supplied. You now calculate the missing steps on paper.',diagram:triangle({a:'6 cm',b:'8 cm',c:'x'}),
 lines:['x² = 6² + 8²','x² = 36 + 64','x² = 100','x = 10'],
 questions:['Why are we adding the squares here?','What should replace 6² and 8²?','What equation remains after adding?','What is the positive square root of 100?'],
 reasons:['The missing side is the hypotenuse.','The squares are 36 and 64.','The squared length is 100 cm².','The missing length is 10 cm. Check that it is the longest side.'],
 note:'Give students more time to supply the arithmetic than in the first model. The teacher should reveal to check, not to initiate each calculation.'}),
 practice('Independent practice: hypotenuse',[
 [{a:'5 cm',b:'12 cm',c:'x'},'13 cm',['x² = 5² + 12²','x² = 25 + 144','x² = 169','x = 13']],
 [{a:'8 m',b:'15 m',c:'x',rotate:true},'17 m',['x² = 8² + 15²','x² = 64 + 225','x² = 289','x = 17']],
 [{a:'7 cm',b:'24 cm',c:'x'},'25 cm',['x² = 7² + 24²','x² = 49 + 576','x² = 625','x = 25']]
 ]),
 {name:'When the missing side changes',title:'Do we still add the known squares?',lead:'The hypotenuse is 13 cm and one shorter side is 5 cm. Predict whether the unknown side is longer or shorter than 13 cm.',steps:2,note:'Ask students to write the equation before choosing subtraction. The largest square is known. The unknown must be shorter than the hypotenuse.',
 content:()=>'<div class="grid">'+panel('Identify the known hypotenuse',triangle({a:'5 cm',b:'x',c:'13 cm'}))+panel('Decide before calculating','<p class="lead">Explain what would be wrong with finding √(13² + 5²) for x.</p>'+reveal(1,maths('5² + x² = 13²'))+reveal(2,callout('Subtract 5² from the known hypotenuse square. Adding would produce a side longer than the hypotenuse.')),'purple')+'</div>'},
 worked({name:'Model: find a shorter side',title:'Rearrange to find the missing shorter side',lead:'Begin with the theorem in its original form so you can justify the subtraction.',diagram:triangle({a:'5 cm',b:'x',c:'13 cm'}),
 lines:['5² + x² = 13²','25 + x² = 169','x² = 169 − 25','x² = 144','x = 12'],
 questions:['Where should the known hypotenuse appear?','What are the two squares?','What must be subtracted from both sides?','What is the squared length of the missing side?','How do we obtain the positive length?'],
 reasons:['The hypotenuse square is 13².','Calculate the squares before subtracting.','Subtract 25 from both sides to isolate x².','The missing square area is 144 cm².','The length is 12 cm. Check: 25 + 144 = 169.'],
 note:'Keep subtraction as a justified rearrangement rather than a memorised rule about the letter x.'}),
 worked({name:'You complete the shorter-side example',title:'Supply the missing steps with less support',lead:'Write the first equation independently. Then compare your steps with the reveals.',diagram:triangle({a:'x',b:'8 m',c:'10 m',rotate:true}),
 lines:['x² + 8² = 10²','x² = 100 − 64','x² = 36','x = 6'],
 questions:['Which known side is the hypotenuse?','How will you isolate x²?','What is 100 − 64?','What length gives this square?'],
 reasons:['Rotation does not change the side opposite the right angle.','Subtract the square of the known shorter side.','The squared length is 36 m².','The missing side is 6 m. Check: 36 + 64 = 100.'],
 note:'Do not provide the starting equation until students have attempted it. Ask them to annotate the hypotenuse first.'}),
 practice('Independent practice: mixed side types',[
 [{a:'9 cm',b:'x',c:'15 cm'},'12 cm',['9² + x² = 15²','x² = 225 − 81','x² = 144','x = 12']],
 [{a:'12 m',b:'x',c:'13 m',rotate:true},'5 m',['12² + x² = 13²','x² = 169 − 144','x² = 25','x = 5']],
 [{a:'9 cm',b:'12 cm',c:'x'},'15 cm',['x² = 9² + 12²','x² = 81 + 144','x² = 225','x = 15']]
 ]),
 {name:'Bad, Better, Best',title:'Judge the responses before revealing the feedback',lead:'The shorter sides are 6 cm and 8 cm. Find the hypotenuse, x. Improve each response that is incorrect or incomplete.',steps:3,note:'These headings describe responses, not learners. Ask which part is wrong and which part deserves credit before revealing the commentary.',
 content:()=>'<div class="practice-grid comparison">'+panel('Bad: the wrong relationship',maths('x = 6 + 8')+maths('x = 14')+reveal(1,callout('Adding lengths gives the route along two sides, not the hypotenuse. The squares must be added.')),'orange')+panel('Better: correct but incomplete',maths('x² = 36 + 64')+maths('x² = 100')+reveal(2,callout('The squared length is correct, but the requested length has not been found. Take the positive square root.')),'purple')+panel('Best: a complete solution',maths('x² = 6² + 8²')+maths('x = √100')+maths('x = 10')+reveal(3,callout('The calculation finds the length. State 10 cm and check that it exceeds both shorter sides.')))+'</div>'},
 {name:'Exact answers and rounding',title:'What if the answer is not a whole number?',lead:'A right-angled triangle has shorter sides 4 cm and 5 cm. Find the hypotenuse exactly and then to 3 significant figures.',steps:3,note:'Use the square-root key. Keep √41 until the final rounding. 6.40 has three significant figures. If pupils have not studied surds, focus on retaining the square-root expression before using a calculator.',
 content:()=>'<div class="grid">'+panel('Use the same relationship',triangle({a:'4 cm',b:'5 cm',c:'x'})+reveal(1,maths('x² = 16 + 25')))+panel('Keep the exact value',reveal(2,maths('x = √41'))+reveal(3,maths('x ≈ 6.40'))+reveal(3,callout('The exact length is √41 cm. To 3 significant figures it is 6.40 cm. Round only at the end.')),'purple')+'</div>'},
 {name:'Check the conditions',title:'Can we use Pythagoras without a right angle?',lead:'A triangle has two sides 6 cm and 8 cm, but no right angle is given. Is its third side necessarily 10 cm?',steps:2,note:'The drawing is schematic and deliberately has no right-angle mark. Its apparent shape is not evidence of a right angle. The statement is underdetermined without another condition.',
 content:()=>'<div class="grid">'+panel('What is established?',triangle({a:'6 cm',b:'8 cm',c:'x',right:false}))+panel('Explain your judgement','<p class="lead">What extra information would justify using the theorem?</p>'+reveal(1,callout('The side lengths alone do not establish a right angle. We cannot assume x = 10 cm.'))+reveal(2,callout('We need to know that the 6 cm and 8 cm sides meet at a right angle, or establish it from other information.')),'orange')+'</div>'},
 {name:'A test for a right angle',title:'Use the converse to classify a triangle',lead:'A triangle has side lengths 7 cm, 24 cm and 25 cm. Decide whether it is right-angled.',steps:3,note:'Explain the converse explicitly: if the square of the longest side equals the sum of the other two squares, the triangle is right-angled. The longest side must be tested.',
 content:()=>'<div class="grid">'+panel('Compare the squared lengths',reveal(1,maths('7² + 24² = 625'))+reveal(2,maths('25² = 625')))+panel('Interpret the equality','<p class="lead">Why should 25 be the side tested on its own?</p>'+reveal(3,callout('The longest side satisfies the required equality. By the converse of Pythagoras’ theorem, the triangle is right-angled.')),'purple')+'</div>'},
 {name:'Transfer: ladder problem',title:'Model the situation before calculating',lead:'A 6.5 m ladder reaches a point 6 m up a vertical wall. The ground is horizontal. Find the distance of the foot of the ladder from the wall.',steps:4,note:'Students should sketch and annotate before revealing. Identify the ladder as the hypotenuse. The physical assumptions establish perpendicular wall and ground. This is a mathematical model, not ladder-use guidance.',
 content:()=>'<div class="grid">'+panel('Choose the right-angled triangle',triangle({a:'6 m',b:'d',c:'6.5 m'})+reveal(1,maths('d² + 6² = 6.5²')))+panel('Explain your model','<p class="lead">Which length is the hypotenuse, and how do you know?</p>'+reveal(2,maths('d² = 42.25 − 36'))+reveal(3,maths('d = √6.25'))+reveal(4,callout('The foot of the ladder is 2.5 m from the wall. Check: 6.25 + 36 = 42.25.')),'purple')+'</div>'},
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
 {name:'Exit question',title:'Show that you can choose the calculation independently',lead:'A right-angled triangle has hypotenuse 17 cm and one shorter side 8 cm. Find the other side and explain your operation.',steps:3,note:'Collect independent work before revealing. Look for correct identification, subtraction, square root and units.',
 content:()=>'<div class="grid">'+panel('Work on paper',triangle({a:'x',b:'8 cm',c:'17 cm',rotate:true}))+panel('Check your procedure',reveal(1,maths('x² + 8² = 17²'))+reveal(2,maths('x² = 289 − 64'))+reveal(3,maths('x = 15'))+reveal(3,callout('The missing side is 15 cm. We subtract because the hypotenuse is already known.')),'purple')+'</div>'},
 {name:'Review and next steps',title:'Explain the procedure in your own words',lead:'Choose one question you can now solve independently. Explain what made you add or subtract.',steps:0,note:'Use the exit response to decide whether to revisit the visual relationship, practise side identification or continue to more involved applications.',
 content:()=>'<div class="grid">'+panel('A complete procedure','<ol class="procedure"><li>Establish a right angle and identify the hypotenuse.</li><li>Write the relationship using the correct sides.</li><li>Substitute and rearrange if needed.</li><li>Take the positive square root, give units and check the size.</li></ol>')+panel('Continue learning','<p><a href="../../#/classroom/pythagoras-proof" target="_top">Explore the animated proof ↗</a></p><p><a href="../../#/classroom/pythagoras-theorem" target="_top">Generate fresh practice questions ↗</a></p><p><a href="../../#/workbooks" target="_top">Find the trigonometry workbook ↗</a></p><p class="lead">Record whether you are secure, need more practice, or want to revisit an example together.</p>','purple')+'</div>'}
];
let state={slide:0,reveal:0};
try{
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved && Number.isInteger(saved.slide) && saved.slide>=0 && saved.slide<slides.length && Number.isInteger(saved.reveal) && saved.reveal>=0 && saved.reveal<=slides[saved.slide].steps)state=saved;
}catch{}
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
}
function render(){
  const slide=slides[state.slide];
  stage.innerHTML='<p class="eyebrow">PYTHAGORAS’ THEOREM · RIGHT-ANGLED TRIANGLES</p><h1 id="slide-title">'+slide.title+'</h1><p class="lead">'+slide.lead+'</p>'+slide.content();
  stage.scrollTop=0;
  document.getElementById('note-title').textContent=slide.name;
  document.getElementById('note-body').textContent=slide.note;
  document.getElementById('outline-links').innerHTML=slides.map((item,i)=>'<button data-slide="'+i+'"'+(state.slide===i?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+item.name+'</button>').join('');
  document.querySelectorAll('[data-slide]').forEach(button=>button.onclick=()=>{state={slide:Number(button.dataset.slide),reveal:0};render();document.getElementById('lesson-outline').close();});
  stage.querySelectorAll('.answer-toggle').forEach(button=>button.onclick=()=>{
    const open=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(open));button.textContent=open?'Hide answer':'Show answer';button.nextElementSibling.classList.toggle('shown',open);
  });
  stage.querySelectorAll('.working-toggle').forEach(button=>button.onclick=()=>{
    document.getElementById('practice-solution-body').innerHTML=button.closest('.question-card').querySelector('svg').outerHTML+button.nextElementSibling.innerHTML;
    document.getElementById('practice-solution').showModal();
  });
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
