(function(root){
'use strict';
const M=root.KaizenDecimalModel,D=root.KaizenDecimalDiagrams,level=Number(document.body.dataset.unit)||1;
function decimalGroups(q){if(q.type==='multiply')return {groupBy:s=>s.title==='Combine the partial products'||s.title==='Connect the integer product'||s.title==='Rename the product'?'total':s.state.active>=0?'product'+s.state.active:'setup',groupLabel:key=>key==='setup'?'Partition':key==='total'?'Combine and check':'Partial product '+(Number(key.slice(7))+1)};if(q.type==='divide')return {groupBy:s=>s.title==='Check by multiplication'?'check':s.state.read>=0?'digit'+s.state.read:'setup',groupLabel:key=>key==='setup'?'Equivalent division':key==='check'?'Check':'Quotient digit '+(Number(key.slice(5))+1)};return {};}
function bareView(q,step,math){if(!step)return '<section class="panel blue question-introduction"><h2>The problem</h2><p class="word-question">'+M.promptHtml(q)+'</p><p>What do the digits represent? What size of answer would you expect?</p></section>';const now=q.steps[step-1],trail=q.steps.slice(0,step).filter(s=>s.tex);return '<p class="retained-problem">'+M.promptHtml(q)+'</p><div class="grid bar-lesson-grid"><section class="panel blue"><h2>'+now.title+'</h2>'+D.draw(q,step)+'</section><section class="panel purple"><h2>Reason from place value</h2><div class="student-prompt"><p>'+now.ask+'</p></div><p>'+now.text+'</p><div class="bar-working">'+root.KaizenLessonPractice.calculationStack(q.steps,step,{renderMath:math,...decimalGroups(q)})+'</div></section></div>';}
function view(q,step,math){const html=bareView(q,step,math);return root.KaizenLessonPictures?root.KaizenLessonPictures.decorate(q,html,step):html;}
function build({S,P,G,Q,R,math,activity,revealCount}){
 const worked=(name,title,type,a,b,o={})=>{const q=M.make(type,a,b,o);return {...S(name,title,'',q.steps.length,()=>view(q,revealCount(),math),'Begin with the written question and an estimate. Name the place value of selected digits before calculation. Reveal chart, first number, aligned second number and unknowns separately. Each exchange, column result, partial product or division action has its own click. Use Back to revisit any change. Students explain and work on paper; no online submission is required.'),q,questionFirst:'manual'};};
 const reflect=(title,ask)=>({...S('Explain your reasoning',title,'',1,()=>G(P('Your explanation',Q(ask)),P('Key idea',R(1,'<p>The digit’s position determines its value. Explain every exchange or scaling step using place value, then check the result with an estimate or inverse operation.</p>'),'purple')),'Accept a chart, annotated calculation and written explanation. Look for an explanation of value rather than a remembered instruction to “move the decimal point”.'),questionFirst:'manual'});
 if(level===1)return [
 worked('Starter: like place values','Where should the digits line up?','add','12.4','3.27',{unit:'m',contextPicture:'ribbon',parts:['One ribbon is ',{tex:'12.4\\text{ m}'},' long and another is ',{tex:'3.27\\text{ m}'},' long. What is their combined length?']}),
 activity('Your turn: add decimals','add',1801),
 worked('Exchanging in addition','What happens when a column totals ten or more?','add','9.876','2.345'),
 worked('Subtract with an exchange','Can we subtract eight hundredths from zero?','subtract','8.5','2.78',{unit:'L',contextPicture:'tank',parts:['A tank contains ',{tex:'8.5\\text{ L}'},' of water. ',{tex:'2.78\\text{ L}'},' is used. How much remains?']}),
 activity('Your turn: subtract decimals','subtract',1802),
 worked('Exchange across zero','How can the ones help the thousandths?','subtract','5.002','1.785'),
 activity('Final check: addition and subtraction','mixed',1803),
 reflect('Why is lining up the last digits unreliable?','Compare 0.4 + 0.35 with 0.04 + 0.35. Explain how a place-value chart prevents the digits being combined incorrectly.')];
 if(level===2)return [
 worked('Start with tenths','What is three lots of 1.6?','multiply','1.6','3'),
 activity('Your turn: decimal multiplication','multiply',1901),
 worked('Two decimal factors','Which partial products make the whole product?','multiply','2.4','1.3'),
 worked('Both factors below one','Can multiplication make a smaller number?','multiply','0.24','0.3'),
 worked('More place-value parts','What must we keep when splitting 4.25?','multiply','4.25','1.2'),
 worked('A measured application','What is the area of the rectangle?','multiply','3.5','2.4',{unit:'square metres',contextPicture:'mat',parts:['A rectangular mat is ',{tex:'3.5\\text{ m}'},' long and ',{tex:'2.4\\text{ m}'},' wide. What is its area?']}),
 activity('Final check: explain the product','mixed',1902),
 reflect('Is counting decimal places enough?','Use 0.24 × 0.3 to explain why the product is smaller than both factors. Connect the partial products with the integer calculation 24 × 3.')];
 return [
 worked('Divide into equal groups','How can 0.84 be shared in four equal parts?','divide','0.84','4'),
 activity('Your turn: decimal division','divide',2001),
 worked('A decimal divisor','How many 0.4s fit into 8.4?','divide','8.4','0.4'),
 worked('Keep the dividend’s place values','What changes when both numbers are scaled?','divide','7.56','0.6'),
 worked('Continue into tenths','What happens when a remainder is left?','divide','3.75','1.5'),
 worked('A whole number divided by a decimal','How many equal lengths can be cut?','divide','6','0.24',{unit:'lengths',contextPicture:'ribbon',parts:['A ribbon is ',{tex:'6\\text{ m}'},' long. Each length is ',{tex:'0.24\\text{ m}'},'. How many complete lengths can be cut?']}),
 activity('Final check: keep the quotient unchanged','mixed',2002),
 reflect('Why must we scale both numbers?','Explain why 7.56 ÷ 0.6 equals 75.6 ÷ 6, but not 7.56 ÷ 6. Check a quotient by multiplying it by the original divisor.')];
}
root.KaizenDecimalView={view};root.KaizenFractionLesson={model:{...M,practice:(mode,seed)=>M.practice(mode,seed,level)},storageKey:'kaizen:decimal-lesson:'+level+':v1',heading:'Decimals · '+({1:'Addition and subtraction',2:'Multiplication',3:'Division'}[level]),build,bind:(stage,{math,problems=[]})=>root.KaizenDecimalDialog.bind(stage,problems,math),animateProblem:true,workingLabel:'Place-value working',picture:p=>D.draw(p.q,3),keyIdea:({math})=>({title:'Keep track of value',html:'<p>Ten units in one place equal one unit in the next place to the left. Add and subtract like place values; multiply all place-value parts; scale both numbers equally in division.</p>'+math('1=10\\times0.1=100\\times0.01')})};
})(window);
