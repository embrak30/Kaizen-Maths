'use strict';
const model=window.KaizenBinomialModel;
const lessonNumber=Number(document.body.dataset.lesson)||1;
const storageKey='kaizen:binomial-lessons:'+lessonNumber+':v1';
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formula=(tex,inline=false)=>'<span class="'+(inline?'inline-math':'math-line')+'">'+katex.renderToString(tex,{displayMode:!inline,throwOnError:true,strict:'error',output:'htmlAndMathml'})+'</span>';
const M=tex=>formula(tex);
const I=tex=>formula(tex,true);
const A=tex=>'\\textcolor{#174ddb}{'+tex+'}';
const B=tex=>'\\textcolor{#bd4200}{'+tex+'}';
const C=tex=>'\\textcolor{#6b2acb}{'+tex+'}';
const panel=(title,html,tone='blue')=>'<section class="panel '+tone+'"><h2>'+title+'</h2>'+html+'</section>';
const reveal=(i,html)=>'<div class="reveal" data-step="'+i+'">'+html+'</div>';
const prompt=html=>'<div class="student-prompt"><span>THINK BEFORE REVEALING</span><p>'+html+'</p></div>';
const checked=tex=>'<div class="checked">'+M(tex)+'</div>';
function colourGeneral(n='n',r='r'){
 return 'T_{'+r+'+1}='+C('\\binom{'+n+'}{'+r+'}')+A('a^{'+n+'-'+r+'}')+B('b^{'+r+'}');
}
function problemFormula(problem,source){
 let result=source;
 if(source.includes('(1+u)^n=')||source.includes('(1+u)^n&=')){
  return '\\begin{aligned}(1+'+B('u')+')^n&=1+'+C('n')+B('u')+'+'+C('\\frac{n(n-1)}{2!}')+B('u^2')+'\\\\&\\quad+'+C('\\frac{n(n-1)(n-2)}{3!}')+B('u^3')+'+\\cdots\\end{aligned}';
 }

 if(problem.parts){
  problem.parts.forEach((part,i)=>{result=result.split('('+part+')^').join('('+[A,B][i](part)+')^');});
  result=result.replace('\\left('+problem.parts[0],'\\left('+A(problem.parts[0]));
  const second=problem.parts[1],negative=second.startsWith('-'),magnitude=negative?second.slice(1):second;
  result=result.replace((negative?' - ':' + ')+magnitude+'\\right)',(negative?' - ':' + ')+B(magnitude)+'\\right)');
 }
 result=result.replace(/\\binom\{[^{}]*\}\{[^{}]*\}/g,match=>C(match));
 return result;
}
function description(problem){return '<p class="problem-prompt">'+escapeHtml(problem.prompt)+(problem.marks?' <strong>['+problem.marks+' marks]</strong>':'')+'</p>'+M(problemFormula(problem,problem.expression))+(problem.target?M('\\text{Required product: }'+problem.target):'');}
const sections=['Start with what you know','Establish the concept','Model the method','Work towards independence','Check and reflect'];
let practiceSeeds={};try{const saved=JSON.parse(localStorage.getItem(storageKey+':practice'));if(saved&&typeof saved==='object'&&!Array.isArray(saved))practiceSeeds=saved;}catch{}
function activity(name,phase,lead,selected,mode='practice',title=name){
 function getProblems(){return Number.isInteger(practiceSeeds[name])?(mode==='starter'?model.starter(lessonNumber,practiceSeeds[name]):model.practice(lessonNumber,practiceSeeds[name],mode)):selected;}
 const guided=mode==='starter'?null:window.KaizenALevelGuidedPractice.create({getProblems,getSeed:()=>practiceSeeds[name],setSeed:value=>{if(value===null)delete practiceSeeds[name];else practiceSeeds[name]=value;},maxSeed:4294967295});
 return {name,title,phase,lead:mode==='starter'?lead:'Work through one problem at a time. Keep exact values and show the reasoning.',steps:0,getProblems,guided,note:'Students work on paper. Guided practice displays one problem at a time with cumulative worked lines. Generate a fresh problem or restore an original example without leaving the lesson. Marks are illustrative Kaizen allocations.',content:()=>{
  if(mode==='starter')return '<div class="practice-grid starter-set">'+getProblems().map((p,i)=>'<section class="question-card" data-question="'+i+'"><h2>Question '+(i+1)+'</h2>'+description(p)+'<button class="answer-toggle" aria-expanded="false" aria-controls="answer-'+i+'">Show answer</button><div id="answer-'+i+'" hidden>'+checked(p.answer)+'</div><button class="working-toggle">Show worked solution</button></section>').join('')+'</div>';
  const p=guided.problem();return '<div class="guided-practice-toolbar"><button id="fresh-practice" class="primary">New practice problem</button><button id="selected-practice">Original example</button><button id="guided-reveal">Reveal next line</button><button id="guided-all">Show full working</button><button id="guided-hide">Hide working</button><button id="guided-answer">Show answer</button><details class="guided-practice-reference"><summary>Problem reference</summary><div class="guided-reference-fields"><label>Reopen a problem<input id="guided-reference" value="'+guided.reference()+'" autocomplete="off"></label><button id="guided-load">Reopen problem</button><p id="guided-reference-error" role="status"></p></div></details></div><div class="guided-practice"><section class="panel guided-question"><h2>Practice problem'+(p.marks?' · '+p.marks+' marks':'')+'</h2>'+description(p)+'</section><section class="panel guided-solution"><h2>Worked solution <span id="guided-progress" class="guided-working-status" aria-live="polite">'+guided.revealed+' of '+p.steps.length+' lines</span></h2><div class="guided-lines">'+p.steps.map((line,i)=>'<section class="guided-line" aria-hidden="'+(i>=guided.revealed)+'"><p>'+escapeHtml(line.text)+(line.mark?' <strong class="mark-tag">'+line.mark+'</strong>':'')+'</p>'+M(problemFormula(p,line.tex))+'</section>').join('')+'</div></section></div>';
 }};
}
function worked(problem,name,title,phase=2){
 const slides=[];const chunk=problem.steps.length;
 for(let start=0;start<problem.steps.length;start+=chunk){
  const end=Math.min(start+chunk,problem.steps.length),part=problem.steps.slice(start,end),last=end===problem.steps.length;
  slides.push({name:name+(problem.steps.length>chunk?' · '+(Math.floor(start/chunk)+1):''),title,phase,lead:start?'Continue the same example. Use the previous result; keep exact values.':'Plan the calculation before revealing the working.',steps:part.length,note:'Ask for the next line before each reveal. Keep signed bracket parts in parentheses. This is a selected example from the shared binomial model; no pupil answers are collected.',content:()=>'<div class="grid cumulative-example">'+panel('Selected teaching example',description(problem)+(start?'<div class="previous-result"><p>Carry forward</p>'+M(problemFormula(problem,problem.steps[start-1].tex))+'</div>':'')+prompt(problem.kind==='expand'?'Which coefficient, powers and sign belong in the next term?':'What should the next line show? Explain your choice before revealing.'))+panel('Develop the solution','<div class="worked-lines">'+part.map((s,i)=>reveal(i+1,'<div class="worked-step"><p>'+escapeHtml(s.text)+'</p>'+M(problemFormula(problem,s.tex))+'</div>')).join('')+'</div>'+(last?reveal(part.length,'<div class="final-answer">'+checked(problem.answer)+'</div>'):''),'purple')+'</div>'});
 }
 return slides;
}
function slide(name,title,phase,lead,steps,content,note='Ask students to commit to a prediction on paper or through discussion before revealing. Use the notebook key idea and support only when needed.') {return {name,title,phase,lead,steps,content,note};}
function decision(name,title,phase,lead,question,choices,reasons,correct){return slide(name,title,phase,lead,0,()=>'<div class="grid">'+panel('Discuss the mathematics',question)+panel('Choose, then justify','<div class="decision" data-correct="'+correct+'">'+choices.map((choice,i)=>'<button data-choice="'+i+'" aria-pressed="false">'+escapeHtml(choice)+'</button>').join('')+'<div class="decision-reasons" hidden>'+reasons.map((reason,i)=>'<p data-reason="'+i+'">'+escapeHtml(reason)+'</p>').join('')+'</div><button id="decision-check" class="primary">Check the reasoning</button><div id="decision-feedback" aria-live="polite"></div></div>','purple'),'Correct choice: '+(correct+1)+'. '+reasons[correct]+ ' Alternatives: '+reasons.filter((_,i)=>i!==correct).join(' '));}
const stationeryPaths=['aaa','aab','aba','baa','abb','bab','bba','bbb'];
function pathDiagram(){return '<div class="choice-paths">'+stationeryPaths.map(path=>'<div data-path="'+[...path].filter(c=>c==='b').length+'">'+[...path].map(c=>'<span class="part-'+c+'">'+c+'</span>').join('')+'</div>').join('')+'</div>';}
function pascalStage(){return slide('Build Pascal’s triangle','Where do the coefficients come from?',1,'Select an entry. Predict it by adding the two entries immediately above.',0,()=>'<div class="grid">'+panel('Build and explore','<label class="explorer-label">Last row <select id="pascal-depth">'+[4,5,6,7,8].map(n=>'<option'+(n===5?' selected':'')+'>'+n+'</option>').join('')+'</select></label><div id="pascal-board"></div>')+panel('Predict the selected entry','<div id="pascal-question"></div><button id="pascal-reveal">Reveal the addition</button><div id="pascal-answer" class="explorer-answer" aria-live="polite"></div><p>Row labels begin at '+I('n=0')+'. Every edge entry is 1.</p>','purple')+'</div>','The recurrence is C(n,r) = C(n−1,r−1) + C(n−1,r), with edge entries 1. Select the highlighted entry before opening the addition. The top row is row 0.');}
function generalTermStage(){return slide('Explore the general term','r counts choices of the second bracket part',1,'Move r. Track the term number, the combination factor and the powers together.',0,()=>'<div class="grid">'+panel('Choose a term','<label class="explorer-label">Power n <select id="term-n">'+[3,4,5,6,7,8,9,10].map(n=>'<option'+(n===6?' selected':'')+'>'+n+'</option>').join('')+'</select></label><label class="explorer-label">Second-part choices r <input id="term-r" type="range" min="0" max="6" value="2"></label><div id="term-badges"></div><div id="term-powers"></div>')+panel('Connect the representations','<div id="term-formula"></div><button id="term-reveal">Reveal this term</button><div id="term-answer" class="explorer-answer" aria-live="polite"></div>','purple')+'</div>','Keep the distinction between term number r + 1 and exponent counter r. This explorer uses (2 − 3x)^n. Both the coefficient and the signed power of −3 must be included.');}
function validityStage(){return slide('Explore validity','A small parameter controls the approximation',1,'Investigate the reciprocal series. Does adding more terms always improve the answer?',0,()=>'<div class="grid">'+panel('The interval matters',M('\\frac{1}{1+2x}=1-2x+4x^2-8x^3+\\cdots')+'<label class="explorer-label">x <input id="series-x" type="range" min="-70" max="70" value="10"></label><div class="validity-bar"><span class="valid-zone"></span><span id="validity-marker"></span></div><div class="validity-labels"><span>−0.7</span><span>−0.5</span><span>0</span><span>0.5</span><span>0.7</span></div><label class="explorer-label">Number of terms <input id="series-count" type="range" min="2" max="8" value="4"></label>')+panel('Compare the values','<div id="series-values" aria-live="polite"></div><p>Use the approximation only inside '+I('|2x|<1')+'. Close to a boundary, many more terms may be needed.</p>','purple')+'</div>','This explorer uses the geometric series for exponent −1, for which the strict interval is |2x| < 1. At x = −0.5 the reciprocal is undefined; at x = 0.5 the alternating partial sums do not converge. Do not generalise endpoint behaviour to every rational exponent.');}
let slides=[];
if(lessonNumber===1){
 const first=model.finite({a:1,b:2,n:3}),signed=model.finite({a:2,b:-1,n:4});
 slides=[
 slide('Learning objectives','Build binomial expansions from repeated multiplication',0,'Use Pascal’s triangle, organise powers and keep track of negative signs.',0,()=>'<div class="grid">'+panel('The route through this unit','<ol class="procedure"><li>Pascal’s triangle and full expansions.</li><li>Combinations, coefficients and general terms.</li><li>Fractional powers, approximations and exam practice.</li></ol>')+panel('Today’s complete response','<p>Identify the two bracket parts. Select the correct row, attach the powers, evaluate each term and check the result.</p>','purple')),
 activity('Starter: powers and multiplication',0,'Check the skills needed before building an expansion.',model.starter(1,111),'starter'),
 slide('Choose from three brackets','Why does the middle coefficient become 3?',0,'In each bracket, choose either a or b. Which products contain exactly one b?',2,()=>'<div class="grid">'+panel('Eight choices from three brackets',M('('+A('a')+'+'+B('b')+')^3')+pathDiagram())+panel('Predict before revealing',prompt('How many of the eight paths contain exactly one b?')+reveal(1,M(C('3')+A('a^2')+B('b')))+reveal(2,M('('+A('a')+'+'+B('b')+')^3='+A('a^3')+'+'+C('3')+A('a^2')+B('b')+'+'+C('3')+A('a')+B('b^2')+'+'+B('b^3'))),'purple')),
 pascalStage(),
 slide('Rows become coefficients','Attach powers to the Pascal row',1,'The first bracket-part power falls; the second rises. Their sum stays equal to n.',3,()=>'<div class="grid">'+panel('Row 3',M(C('1\\quad3\\quad3\\quad1'))+prompt('What powers belong to the first, second, third and fourth terms?'))+panel('Build each part',reveal(1,M(A('a^3')+'\\quad'+A('a^2')+B('b')+'\\quad'+A('a')+B('b^2')+'\\quad'+B('b^3')))+reveal(2,M(A('a^3')+'+'+C('3')+A('a^2')+B('b')+'+'+C('3')+A('a')+B('b^2')+'+'+B('b^3')))+reveal(3,'<p class="notebook-pointer">There are n + 1 terms for a positive integer power n, before any like terms are collected.</p>'),'purple')),
 ...worked(first,'Model: a scaled x-term','Expand (1 + 2x) cubed'),
 slide('Signs belong inside the powers','A negative second part changes the signs',2,'Keep the negative sign inside the bracket before raising it to a power.',3,()=>'<div class="grid">'+panel('Predict the sign',prompt('Which of these are positive, and which are negative?')+M('(-x)^1,\\quad(-x)^2,\\quad(-x)^3'))+panel('Explain the pattern',reveal(1,M(B('(-x)^1=-x')))+reveal(2,M(B('(-x)^2=x^2')))+reveal(3,M(B('(-x)^3=-x^3'))),'orange')),
 ...worked(signed,'Together: signed expansion','Expand (2 − x) to the fourth power'),
 decision('Spot the missing scaling','Which line has lost part of the second term?',3,'Explain the error before selecting an answer.',M('(1+2x)^3=1+3x+3x^2+x^3'),['The coefficients should be 1, 2, 2, 1.','The powers of 2 have been omitted.','Every sign should alternate.'],['Row 3 is 1, 3, 3, 1.','Each x-term is actually 2x; use (2x), (2x)² and (2x)³.','The second bracket part is positive, so alternating signs are not appropriate.'],1),
 activity('Practice: complete expansions',3,'Expand both expressions on paper. Include every power and coefficient.',model.practice(1,101)),
 slide('Good, Better, Best','Develop a complete expansion',3,'Compare the progress shown in the three responses to (1 + 2x) cubed.',3,()=>'<div class="comparison-grid">'+panel('Good: correct structure',M('1+3(2x)+3(2x)^2+(2x)^3')+reveal(1,'<p>The Pascal factors and complete bracket parts are present.</p>'),'orange')+panel('Better: simplified',M('1+6x+12x^2+8x^3')+reveal(2,'<p>Every power and numerical coefficient has been evaluated.</p>'),'purple')+panel('Best: verified',M('1+6x+12x^2+8x^3')+reveal(3,checked('x=1:\\;1+6+12+8=27=3^3')))+'</div>'),
 activity('Final check: Pascal and signs',4,'Work independently. Explain your choice of Pascal row and the signs.',[model.finite({a:1,b:-2,n:3}),model.finite({a:1,b:3,n:3,p:1,q:0})]),
 slide('Review and next lesson','From a row of numbers to a complete expansion',4,'Use an example from your book to explain what the coefficients count.',0,()=>'<div class="grid">'+panel('Notebook summary','<ol class="procedure"><li>Use row n, starting at row 0.</li><li>Use powers n − r and r.</li><li>Raise the whole signed bracket part.</li><li>Simplify and check first and last terms.</li></ol>')+panel('Continue the unit','<p>Next: calculate an individual coefficient without writing the whole Pascal row.</p><a target="_top" href="../../#/classroom/binomial-combinations-lesson">Lesson 2: Combinations and general terms →</a>','purple'))
 ];
}else if(lessonNumber===2){
 slides=[
 slide('Learning objectives','Find a particular term without expanding everything',0,'Use combinations, the general term and power matching.',0,()=>'<div class="grid">'+panel('Build on Lesson 1','<p>Pascal entries count choices. The combination formula calculates an entry directly, even for large n.</p>'+M('\\binom{n}{r}=\\frac{n!}{r!(n-r)!}'))+panel('Today’s complete response','<p>Identify r, calculate the coefficient, retain the signed bracket powers, and distinguish a coefficient from a whole term.</p>','purple')),
 activity('Starter: factorials and indices',0,'Check factorial notation, zero factorial and term numbering.',model.starter(2,212),'starter'),
 slide('A larger Pascal row','How could we find an entry in row 20?',0,'We need the coefficient of x squared in (1 + x) to the twentieth power.',2,()=>'<div class="grid">'+panel('Count the choices',prompt('How many ways can two of the twenty brackets supply x?')+M('(1+x)^{20}'))+panel('From counting to a formula',reveal(1,M('\\binom{20}{2}=\\frac{20\\times19}{2\\times1}'))+reveal(2,checked('\\binom{20}{2}=190')),'purple')),
 ...worked(model.combination(7,3),'Model: calculate a combination','Cancel factorials before multiplying',1),
 slide('The combination formula','Pascal’s entries and combinations are the same numbers',1,'For a positive integer n, choose which r brackets supply the second part.',2,()=>'<div class="grid">'+panel('Two notations',M(C('\\binom{n}{r}={}^nC_r=\\frac{n!}{r!(n-r)!}'))+M('0!=1'))+panel('Explain the symmetry',prompt('Why should choosing r positions give the same count as choosing the n − r remaining positions?')+reveal(1,M('\\binom{7}{2}=\\binom{7}{5}=21'))+reveal(2,'<p>Every selection has one complementary selection. The two counts are equal.</p>'),'purple')),
 generalTermStage(),
 ...worked(model.finite({a:2,b:-3,n:5,r:2,kind:'coefficient'}),'Model: a coefficient','Find the coefficient of x squared'),
 ...worked(model.finite({a:2,b:-1,n:6,p:1,q:-1,r:2,kind:'term'}),'Together: a numbered term','Find the third term, not the r = 3 term'),
 decision('Term or coefficient?','A coefficient is not the whole term',3,'The requested term contains a variable power. Explain what belongs in the answer.',M('T_3=240x^2'),['The coefficient is 240 and the term is 240x².','The coefficient is 240x² and the term is 240.','The third term always has x³.'],['The coefficient is the numerical multiplier; the whole term includes x².','These definitions have been reversed.','Term number and power are different. The expression being expanded determines the power.'],0),
 activity('Practice: coefficients and terms',3,'Select r carefully. State precisely what each question requests.',model.practice(2,202)),
 ...worked(model.finite({a:2,b:-1,n:6,p:2,q:-1,r:4,kind:'constant'}),'Model: constant term','Set the total power of x equal to zero',3),
 ...worked(model.finite({a:2,b:-3,n:5,p:1,q:0,r:2,kind:'coefficient',secondVariable:true}),'Challenge: two variables','Match both powers in a two-variable expansion',3),
 ...worked(model.equalCoefficients(6,1),'Challenge: equal coefficients','Keep every possible parameter value',3),
 decision('Do not lose a root','Can we divide by p squared immediately?',3,'The coefficients are equal, and no condition p ≠ 0 has been given.',M('p^2(15-20p)=0'),['Yes; p = 3/4 is the only solution.','No; p = 0 is also a solution.','No value of p can work.'],['Dividing by p² would discard the valid zero solution.','The zero-product rule gives p = 0 or 15 − 20p = 0.','Both 0 and 3/4 satisfy this equation.'],1),
 activity('Practice: constant terms and parameters',3,'Match the powers, then check whether division could discard a solution.',model.practice(2,203,'challenge'),'challenge'),
 slide('Good, Better, Best','Make the general term earn its place',3,'For the coefficient of x squared in (1 − 2x) to the fifth power, compare the responses.',3,()=>'<div class="comparison-grid">'+panel('Good: identify r',M('r=2')+reveal(1,'<p>The required power has been matched.</p>'),'orange')+panel('Better: substitute',M('\\binom52(-2)^2')+reveal(2,'<p>The combination and signed factor are included.</p>'),'purple')+panel('Best: answer the request',M('\\binom52(-2)^2=40')+reveal(3,'<p>The coefficient is 40. The whole term is '+I('40x^2')+'.</p>'))+'</div>'),
 activity('Final check: general-term reasoning',4,'Show how r is determined; do not rely on a full expansion.',[model.finite({a:1,b:-2,n:6,r:3,kind:'coefficient'}),model.finite({a:2,b:-1,n:6,p:1,q:-1,r:3,kind:'constant'})]),
 slide('Review and next lesson','Use the general term with a clear purpose',4,'Choose a term-finding example and explain each piece of the formula.',0,()=>'<div class="grid">'+panel('Notebook summary',M(colourGeneral())+'<p>Term number is r + 1. A constant term has total variable power zero. Do not divide by an unknown expression without checking zero.</p>')+panel('Continue the unit','<p>Next: negative and fractional indices, validity, approximations and exam-style applications.</p><a target="_top" href="../../#/classroom/binomial-exam-lesson">Lesson 3: Series and exam practice →</a>','purple'))
 ];
}else{
 slides=[
 slide('Learning objectives','Extend the theorem and apply it in exam questions',0,'Expand negative and fractional powers, justify validity and use your expansion.',0,()=>'<div class="grid">'+panel('What changes?','<p>For a non-integer or negative power, the expansion is an infinite series. Use the requested number of terms and state the validity condition.</p>')+panel('Exam practice','<p>Original Edexcel-style questions include product coefficients, an unknown parameter, approximation and given partial fractions.</p><p>Mark allocations are illustrative Kaizen schemes.</p>','purple')),
 activity('Starter: rational indices',0,'Check reciprocals, fractional powers, signed multiplication and bounds.',model.starter(3,313),'starter'),
 slide('An expansion that keeps going','Why does the series no longer stop?',0,'Compare a positive integer index with a negative or fractional index.',2,()=>'<div class="grid">'+panel('A positive integer',M('n(n-1)(n-2)\\cdots')+prompt('For n = 3, which later factor becomes zero?')+reveal(1,M('3\\times2\\times1\\times0=0')))+panel('A fractional index',M('\\frac12\\left(\\frac12-1\\right)\\left(\\frac12-2\\right)\\cdots')+reveal(2,'<p>No later factor becomes zero. The binomial series continues.</p>'),'purple')),
 slide('The generalised formula','Use falling factors for any rational index',1,'The factorial definition n! is for nonnegative integers. Use the falling-factor form for a rational index.',2,()=>'<div class="wide-formula">'+M('(1+'+B('u')+')^n=1+'+C('n')+B('u')+'+'+C('\\frac{n(n-1)}{2!}')+B('u^2')+'+'+C('\\frac{n(n-1)(n-2)}{3!}')+B('u^3')+'+\\cdots')+'</div><div class="grid">'+panel('Identify the parameter',prompt('Is the small quantity x, or a multiple of x?')+reveal(1,M('u=\\frac ba x')))+panel('State when it is valid',reveal(2,M('|u|<1\\quad\\Rightarrow\\quad\\left|\\frac{bx}{a}\\right|<1')),'purple')),
 validityStage(),
 ...worked(model.series({a:1,b:-2,n:model.Q(-1,2)}),'Model: a negative fractional power','Expand (1 − 2x) to the power −1/2'),
 ...worked(model.series({a:4,b:1,n:model.Q(-1,2)}),'Together: factor first','Expand a bracket whose constant is not 1'),
 ...worked(model.approximation({n:model.Q(1,2),b:1,x:model.Q(1,50)}),'Model: a numerical approximation','Use a small substitution, then round'),
 decision('Spot the validity error','Has the condition been applied to the right quantity?',3,'A learner expands (1 − 3x) to a negative fractional power and writes |x| < 1.',M('(1-3x)^{-1/2}'),['The condition is correct.','Use |−3x| < 1, giving |x| < 1/3.','Every real x is allowed.'],['The small quantity is −3x, not x alone.','Apply the condition to the complete substituted quantity.','This infinite series is not valid for all real x.'],1),
 activity('Practice: series and approximations',3,'Keep coefficients exact. Check validity before using an approximation.',model.practice(3,303)),
 ...worked(model.product({n:5,b:3,h:-2}),'Model: a product coefficient','Account for every contribution to x squared',3),
 slide('Good, Better, Best','A complete series answer includes its condition',3,'Compare the responses to expanding (4 + x) to the power −1/2 through x squared.',3,()=>'<div class="comparison-grid">'+panel('Good: factor first',M('\\frac12(1+\\frac{x}{4})^{-1/2}')+reveal(1,'<p>The constant factor has been handled correctly.</p>'),'orange')+panel('Better: terms evaluated',M('\\frac12-\\frac{x}{16}+\\frac{3x^2}{256}+\\cdots')+reveal(2,'<p>The terms are correct. State where this series applies.</p>'),'purple')+panel('Best: complete statement',M('\\frac12-\\frac{x}{16}+\\frac{3x^2}{256}+\\cdots')+reveal(3,checked('|x|<4')))+'</div>'),
 activity('Exam practice A: series and products',3,'Attempt these original Edexcel-style questions before opening the solutions. Suggested time: 12–15 minutes.',[model.examSeries({a:4,b:-1,n:model.Q(-1,2)}),model.product({n:6,b:2,h:-3})],'exam-a','Exam practice A: expansion and coefficient work'),
 activity('Exam practice B: parameters and rational functions',3,'Explain the reasoning and state every required restriction. Suggested time: 12–15 minutes.',[model.parameter({n:6,k:2}),model.partial({c:1,d:1})],'exam-b','Exam practice B: connected reasoning'),
 slide('Discuss method and accuracy marks','What does an unfinished response demonstrate?',3,'For (1 + kx) to the sixth power, the coefficient of x squared is 60 and k > 0.',3,()=>'<div class="grid">'+panel('A learner stops here',M('15k^2=60')+M('k^2=4')+prompt('What has been established, and what is missing?'))+panel('Illustrative marking',reveal(1,'<p><strong>M1 + A1:</strong> a valid coefficient equation and correct value of k squared.</p>')+reveal(2,'<p><strong>A1:</strong> '+I('k=2')+' uses the positive-root condition.</p>')+reveal(3,'<p><strong>M1 + A1:</strong> '+I('\\binom63 2^3=160')+' finds the requested cubic coefficient.</p>'),'purple'),'These five marks correspond to the parameter question’s Kaizen scheme. They are illustrative, not an official Edexcel scheme. Discuss how a correct method can earn credit even when the response is incomplete.'),
 activity('Final check: validity and transfer',4,'Choose the appropriate form of the theorem and explain your method.',[model.examSeries({a:9,b:2,n:model.Q(1,2)}),model.product({n:4,b:-2,h:3})],'exam-a'),
 slide('Review the whole unit','Choose the representation that makes the question manageable',4,'Use an example from each lesson to explain what you can now do.',0,()=>'<div class="grid">'+panel('Notebook summary','<ol class="procedure"><li>Pascal’s triangle reveals the coefficient pattern.</li><li>Combinations and the general term find a particular term.</li><li>Rational indices require falling factors and a validity check.</li><li>Applications may combine terms, solve for a parameter or estimate a value.</li></ol>')+panel('Continue practising','<a target="_top" href="../../#/classroom/binomial-expansion">Open the binomial practice tool →</a><p>Use the reflection board next to identify one secure skill and one example to revisit.</p>','purple'))
 ];
}
const reflection=window.KaizenLessonSupport.reflectionSlide();reflection.phase=4;slides.push(reflection);
window.KaizenLessonBookends.normalize(slides);
let state={slide:0,reveal:0};try{const saved=JSON.parse(localStorage.getItem(storageKey));if(saved&&Number.isInteger(saved.slide)&&saved.slide>=0&&saved.slide<slides.length&&Number.isInteger(saved.reveal)&&saved.reveal>=0&&saved.reveal<=slides[saved.slide].steps)state=saved;}catch{}
state={slide:0,reveal:0};
const stage=document.getElementById('stage');
function update(){
 stage.querySelectorAll('[data-step]').forEach(node=>node.classList.toggle('shown',Number(node.dataset.step)<=state.reveal));
 stage.querySelectorAll('[data-path]').forEach(node=>node.classList.toggle('path-highlight',state.reveal>=1&&Number(node.dataset.path)===1));
 const slide=slides[state.slide];document.getElementById('previous').disabled=state.slide===0&&state.reveal===0;
 document.getElementById('next').disabled=state.slide===slides.length-1&&state.reveal===slide.steps;
 document.getElementById('next').textContent=state.reveal<slide.steps?'Reveal next step →':state.slide===slides.length-1?'Lesson complete ✓':'Next →';
 document.getElementById('position').textContent=(state.slide+1)+' / '+slides.length+' · '+slide.name;
 document.getElementById('reveal-status').textContent=slide.steps?state.reveal+' / '+slide.steps+' reveals':'';
 document.getElementById('progress-bar').style.width=((state.slide+1)/slides.length*100)+'%';
 try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}

 window.KaizenLessonPractice.bind(stage,{getProblems:slides[state.slide].getProblems});
 window.KaizenLessonConcepts?.present(stage,{slide:slides[state.slide],slideIndex:state.slide,reveal:state.reveal});window.KaizenLessonDiscussion?.present(stage,{slide:slides[state.slide],slideIndex:state.slide,reveal:state.reveal});
}
function solution(problem){return description(problem)+problem.steps.map(s=>'<section class="solution-step"><p>'+escapeHtml(s.text)+(s.mark?' <strong class="mark-tag">'+s.mark+'</strong>':'')+'</p>'+M(problemFormula(problem,s.tex))+'</section>').join('')+'<div class="final-answer">'+checked(problem.answer)+'</div>'+(problem.marks?'<p class="mark-disclaimer">'+problem.marks+' marks · Illustrative Kaizen allocation; not an official Edexcel scheme.</p>':'');}
function render(){
 const slide=slides[state.slide];
 stage.classList.toggle('guided-practice-stage',Boolean(slide.guided));
 stage.innerHTML='<p class="eyebrow">'+(slide.phase+1)+' · '+sections[slide.phase]+'<span class="term-legend"><span class="part-a">First bracket part</span><span class="part-b">Second bracket part</span><span class="combination">Coefficient factor</span></span></p><h1 id="slide-title">'+slide.title+'</h1><p class="lead">'+slide.lead+'</p>'+slide.content();
 stage.scrollTop=0;window.KaizenLessonSupport.bind(stage);
 document.getElementById('note-title').textContent=slide.name;document.getElementById('note-body').textContent=slide.note;
 let lastPhase=-1;document.getElementById('outline-links').innerHTML=slides.map((s,i)=>{const head=s.phase!==lastPhase?'<h3>'+(s.phase+1)+' · '+sections[s.phase]+'</h3>':'';lastPhase=s.phase;return head+'<button data-slide="'+i+'"'+(i===state.slide?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+s.name+'</button>';}).join('');
 document.querySelectorAll('[data-slide]').forEach(button=>button.onclick=()=>{state={slide:Number(button.dataset.slide),reveal:0};render();document.getElementById('lesson-outline').close();});
 stage.querySelectorAll('.answer-toggle').forEach(button=>button.onclick=()=>{const answer=stage.querySelector('#'+button.getAttribute('aria-controls')),open=button.getAttribute('aria-expanded')!=='true';answer.hidden=!open;button.setAttribute('aria-expanded',String(open));button.textContent=open?'Hide answer':'Show answer';});
 stage.querySelectorAll('.working-toggle').forEach(button=>button.onclick=()=>{document.getElementById('practice-solution-body').innerHTML=solution(slide.getProblems()[Number(button.closest('[data-question]').dataset.question)]);document.getElementById('practice-solution').showModal();});
 const guided=slide.guided;
 function guidedWorking(){if(!guided)return;stage.querySelectorAll('.guided-line').forEach((line,i)=>line.setAttribute('aria-hidden',String(i>=guided.revealed)));stage.querySelector('#guided-progress').textContent=guided.revealed+' of '+guided.problem().steps.length+' lines';stage.querySelector('#guided-reveal').disabled=guided.revealed>=guided.problem().steps.length;}
 stage.querySelector('#fresh-practice')?.addEventListener('click',()=>{guided.fresh();savePractice();render();});
 stage.querySelector('#selected-practice')?.addEventListener('click',()=>{guided.original();savePractice();render();});
 stage.querySelector('#guided-load')?.addEventListener('click',()=>{try{guided.load(stage.querySelector('#guided-reference').value);savePractice();render();}catch(e){stage.querySelector('#guided-reference-error').textContent=e.message;}});
 stage.querySelector('#guided-reveal')?.addEventListener('click',()=>{guided.nextStep();guidedWorking();});
 stage.querySelector('#guided-all')?.addEventListener('click',()=>{guided.showAll();guidedWorking();});
 stage.querySelector('#guided-hide')?.addEventListener('click',()=>{guided.hide();guidedWorking();});
 stage.querySelector('#guided-answer')?.addEventListener('click',()=>{document.getElementById('practice-solution-body').innerHTML=description(guided.problem())+checked(guided.problem().answer);document.getElementById('practice-solution').showModal();});
 guidedWorking();
 const decision=stage.querySelector('.decision');if(decision){let choice=null;decision.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{choice=Number(button.dataset.choice);decision.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));stage.querySelector('#decision-feedback').textContent='';});stage.querySelector('#decision-check').onclick=()=>{stage.querySelector('#decision-feedback').textContent=choice===null?'Select an answer and explain your reasoning first.':decision.querySelector('[data-reason="'+choice+'"]').textContent;};}
 bindExplorers();update();fitGuidedPractice();
}
function fitGuidedPractice(){
 const guided=slides[state.slide].guided;if(!guided)return;
 let size=23;stage.style.setProperty('--working-math',size+'px');
 if(window.innerWidth>800)for(let i=0;i<9;i++){
  if(stage.scrollHeight<=stage.clientHeight+1&&![...stage.querySelectorAll('.guided-line .math-line')].some(n=>n.scrollWidth>n.clientWidth+2))break;
  size=Math.max(16,size-1);stage.style.setProperty('--working-math',size+'px');
 }
}
window.addEventListener('resize',fitGuidedPractice);document.fonts?.addEventListener('loadingdone',fitGuidedPractice);
function savePractice(){try{localStorage.setItem(storageKey+':practice',JSON.stringify(practiceSeeds));}catch{}}
function bindExplorers(){
 const depth=stage.querySelector('#pascal-depth');
 if(depth){
  let selected=[4,2];let open=false;
  function draw(){const n=Number(depth.value);if(selected[0]>n)selected=[n,Math.floor(n/2)];const [row,col]=selected;
   stage.querySelector('#pascal-board').innerHTML=Array.from({length:n+1},(_,i)=>'<div class="pascal-row"><span class="row-name">n = '+i+'</span>'+model.pascal(i).map((value,j)=>'<button class="pascal-cell'+(i===row&&j===col?' active':i===row-1&&(j===col-1||j===col)?' parent':'')+'" data-row="'+i+'" data-col="'+j+'" aria-label="Row '+i+', position '+j+', value '+value+'" aria-pressed="'+(i===row&&j===col)+'">'+value+'</button>').join('')+'</div>').join('');
   stage.querySelector('#pascal-question').innerHTML=M(C('\\binom{'+row+'}{'+col+'}'))+'<p>'+(col===0||col===row?'This is an edge entry. What is its value?':'Which two parent entries combine to make this entry?')+'</p>';
   stage.querySelector('#pascal-answer').innerHTML=open?checked(col===0||col===row?'\\binom{'+row+'}{'+col+'}=1':model.choose(row-1,col-1)+'+'+model.choose(row-1,col)+'='+model.choose(row,col)):'';
   stage.querySelectorAll('.pascal-cell').forEach(button=>button.onclick=()=>{selected=[Number(button.dataset.row),Number(button.dataset.col)];open=false;draw();});
  }
  depth.onchange=()=>{open=false;draw();};stage.querySelector('#pascal-reveal').onclick=()=>{open=true;draw();};draw();
 }
 const termN=stage.querySelector('#term-n');
 if(termN){const r=stage.querySelector('#term-r');let open=false;function draw(){const n=Number(termN.value);r.max=n;r.value=Math.min(Number(r.value),n);const k=Number(r.value),p=model.finite({a:2,b:-3,n,r:k,kind:'term'});
  stage.querySelector('#term-badges').innerHTML='<span class="count-badge">Term '+(k+1)+'</span><span class="count-badge">r = '+k+'</span>';
  stage.querySelector('#term-powers').innerHTML=M(A('a^{'+(n-k)+'}')+B('b^{'+k+'}'));
  stage.querySelector('#term-formula').innerHTML=M(colourGeneral(n,String(k)))+M(C('\\binom{'+n+'}{'+k+'}='+model.choose(n,k)));
  stage.querySelector('#term-answer').innerHTML=open?checked('T_{'+(k+1)+'}='+p.answer):'';
 }
 termN.onchange=r.oninput=()=>{open=false;draw();};stage.querySelector('#term-reveal').onclick=()=>{open=true;draw();};draw();}
 const xSlider=stage.querySelector('#series-x');if(xSlider){const count=stage.querySelector('#series-count');function draw(){const x=Number(xSlider.value)/100,n=Number(count.value),valid=Math.abs(2*x)<1,sum=Array.from({length:n},(_,i)=>(-2*x)**i).reduce((a,b)=>a+b,0);stage.querySelector('#validity-marker').style.left=((x+0.7)/1.4*100)+'%';const exact=Math.abs(1+2*x)<1e-10?'\\text{undefined}':(1/(1+2*x)).toFixed(6);stage.querySelector('#series-values').innerHTML=M('x='+x+',\\quad '+n+'\\text{ terms}')+'<p class="'+(valid?'valid-message':'invalid-message')+'">'+(valid?'Inside |2x| < 1':'Outside the series validity interval')+'</p>'+M('S_{'+n+'}\\approx '+sum.toFixed(6))+M('\\frac{1}{1+2x}'+(exact.includes('undefined')?'=':'\\approx ')+exact)+'<p>'+(valid?'Compare the subtotal with the reciprocal. Values shown are rounded to six decimal places.':'The displayed polynomial subtotal is not justified as an approximation here.')+'</p>';}
 xSlider.oninput=count.oninput=draw;draw();}
}
function next(){const slide=slides[state.slide];if(state.reveal<slide.steps){state.reveal++;update();}else if(state.slide<slides.length-1){state={slide:state.slide+1,reveal:0};render();}}
function previous(){if(state.reveal){state.reveal--;update();}else if(state.slide){state={slide:state.slide-1,reveal:slides[state.slide-1].steps};render();}}
function restart(){state={slide:0,reveal:0};slides.forEach(s=>s.guided?.hide());render();}
document.getElementById('next').onclick=next;document.getElementById('previous').onclick=previous;
document.getElementById('outline-button').onclick=()=>document.getElementById('lesson-outline').showModal();document.getElementById('notes-button').onclick=()=>document.getElementById('teacher-notes').showModal();
document.getElementById('restart').onclick=()=>{restart();document.getElementById('lesson-outline').close();};
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>document.getElementById(button.dataset.close).close());
document.getElementById('full-screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{document.getElementById('full-screen').textContent='Use browser full screen';}};
document.addEventListener('keydown',event=>{if(event.target.closest('input,select,textarea')||document.querySelector('dialog[open]'))return;if(event.key==='ArrowRight'){event.preventDefault();next();}if(event.key==='ArrowLeft'){event.preventDefault();previous();}});
window.KaizenLessonSupport.install({restart,keyIdeas:()=>lessonNumber===1?{title:'Build a binomial expansion',html:M('('+A('a')+'+'+B('b')+')^n')+'<p>Row n starts at row 0. Its entries are the coefficients. The two powers in each term add to n. Raise the complete signed bracket parts.</p>'}:lessonNumber===2?{title:'Find the required term',html:M(colourGeneral())+'<p>Use r = term number − 1. Match the total variable power for a coefficient or constant term. Keep possible zero solutions when solving for a parameter.</p>'}:{title:'A rational index needs a validity check',html:M('(a+bx)^n=a^n(1+\\frac{b}{a}x)^n')+M('\\left|\\frac{bx}{a}\\right|<1')+'<p>Use the falling-factor form; keep exact coefficients and substitute a small value only inside the validity interval. Endpoints require separate analysis.</p>'}});
render();
