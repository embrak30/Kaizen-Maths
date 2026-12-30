(function(root){
'use strict';
const M=root.KaizenRatioModel,B=root.KaizenRatioBars,level=Number(document.body.dataset.unit)||1;
function bareView(q,step,math){if(!step)return '<section class="panel blue question-introduction"><h2>The problem</h2><p class="word-question">'+M.promptHtml(q)+'</p><p>What is known? What must be found?</p></section>';const now=q.steps[step-1],trail=q.steps.slice(0,step).filter(s=>s.tex);return '<p class="retained-problem">'+M.promptHtml(q)+'</p><div class="grid bar-lesson-grid"><section class="panel blue"><h2>'+now.title+'</h2>'+B.draw(q,step)+'</section><section class="panel purple"><h2>Reason from the bar</h2><div class="student-prompt"><p>'+now.ask+'</p></div><p>'+now.text+'</p><div class="bar-working">'+root.KaizenLessonPractice.calculationStack(q.steps,step,{renderMath:math})+'</div></section></div>';}
function view(q,step,math){const html=bareView(q,step,math);return root.KaizenLessonPictures?root.KaizenLessonPictures.decorate(q,html,step):html;}
function build({S,P,G,Q,R,math,activity,revealCount}){
 const worked=(name,title,type,o)=>{const q=M.make(type,o);return {...S(name,title,'',q.steps.length,()=>view(q,revealCount(),math),'Begin with the written question. Ask what the ratio compares and which span is known. Reveal the whole, equal units, reference span, matching units and question marks separately. Find one unit, then build each requested amount on a separate click. Do not equate one ratio part with the whole. For inverse proportion discuss identical constant rates and a fixed job. Pupils explain and work on paper.'),q,questionFirst:'manual'};};
 const reflect=(title,ask)=>({...S('Explain your reasoning',title,'',1,()=>G(P('Your explanation',Q(ask)),P('Key idea',R(1,'<p>Identify what is fixed, what is known, and what one equal unit represents. Check that the answer satisfies the original relationship.</p>'),'purple')),'Accept a drawn model and a written explanation. Look for an identified reference span and a justified scaling operation.'),questionFirst:'manual'});
 if(level===1)return [
 worked('Starter: equal-sized groups','What does 2 : 3 mean?','equivalent',{weights:[2,3],given:M.R(4),unit:'counters',parts:['Blue and orange counters are grouped in the ratio ',M.T('2:3'),'. Each ratio unit contains ',M.T('4'),' counters. How many counters of each colour are there?']}),
 activity('Your turn: equivalent ratios','equivalent',1501),
 worked('Share a total','How should $40 be shared?','share',{weights:[2,3],given:M.R(40),unit:'$'}),
 activity('Your turn: share in a ratio','share',1502),
 worked('Three groups','How do three shares fit into the whole?','three',{weights:[1,2,3],given:M.R(48),unit:'$'}),
 activity('Final check: equivalent and shared amounts','mixed',1503),
 reflect('Is 2 : 3 the same as two thirds of the whole?','Use a bar to explain why the first group in a 2 : 3 sharing ratio receives two fifths of the total.'),
 reflect('Does adding preserve a ratio?','Compare 2 : 3 with 4 : 5 and 4 : 6. Which is equivalent? Explain using equal-sized units.')];
 if(level===2)return [
 worked('Known first share','What if only one share is known?','known',{weights:[2,3],given:M.R(18),unit:'$'}),
 activity('Your turn: a known share','known',1601),
 worked('Known difference','Which part of the diagram is the difference?','difference',{weights:[2,5],given:M.R(24),unit:'$'}),
 activity('Your turn: use the difference','difference',1602),
 worked('A measured difference','How much ribbon is on each roll?','difference',{weights:[3,5],given:M.R(5),unit:'m',contextPicture:'ribbon',parts:['Two ribbon lengths are in the ratio ',M.T('3:5'),'. The longer is ',M.T('5\\text{ m}'),' longer than the shorter. Find both lengths.']}),
 worked('A changed amount','Does the ratio stay the same?','change',{weights:[2,3],given:M.R(40),added:M.R(16),unit:'$'}),
 activity('Final check: total, share or difference?','mixed',1603),
 reflect('Why is choosing the reference important?','For a 2 : 5 ratio, compare knowing the total, the first share and the difference. How many units would each known amount cover?')];
 return [
 worked('Scale through one item','What stays the same when we buy more?','direct',{oldCount:3,newCount:5,given:M.R(12),unit:'$',contextPicture:'notebooks',parts:['Three identical notebooks cost ',M.T('\\$12'),'. At the same price per notebook, what do five cost?']}),
 activity('Your turn: fixed unit prices','direct',1701),
 worked('A decimal unit price','Can a unit price be a decimal?','direct',{oldCount:4,newCount:6,given:M.R(10),unit:'$',contextPicture:'notebooks',parts:['Four identical notebooks cost ',M.T('\\$10'),'. At the same price per notebook, what do six cost?']}),
 worked('A recipe scale factor','How much flour is needed?','direct',{oldCount:4,newCount:10,given:M.R(300),unit:'g',contextPicture:'flour',parts:['A recipe for four people uses ',M.T('300\\text{ g}'),' of flour. At the same amount per person, how much is needed for ten people?']}),
 worked('Inverse proportion','Will more pumps take more or less time?','inverse',{oldCount:3,newCount:6,given:M.R(8),unit:'hours',contextPicture:'pump'}),
 activity('Your turn: fixed work','inverse',1702),
 activity('Final check: same rate or same work?','mixed',1703),
 reflect('When is the model appropriate?','Explain why identical pumps working together on one fixed job give inverse proportion. Would the same reasoning work if their rates were different?')];
}
root.KaizenRatioView={view};root.KaizenFractionLesson={model:{...M,practice:(mode,seed)=>M.practice(mode,seed,level)},storageKey:'kaizen:ratio-lesson:'+level+':v1',heading:'Ratio and proportion · '+({1:'Ratio and sharing',2:'Missing amounts and changes',3:'Direct and inverse proportion'}[level]),build,bind:(stage,{math,problems=[]})=>root.KaizenRatioDialog.bind(stage,problems,math),animateProblem:true,workingLabel:'Bar-model working',picture:p=>B.draw(p.q,3),keyIdea:({math})=>({title:'One equal unit',html:'<p>Match the known amount to its actual span. Find one equal unit, then build the required quantity. In direct proportion the unit rate stays constant; in inverse proportion the product stays constant.</p>'+math('\\text{one ratio unit}=\\frac{\\text{known amount}}{\\text{known unit count}}')})};
})(window);
