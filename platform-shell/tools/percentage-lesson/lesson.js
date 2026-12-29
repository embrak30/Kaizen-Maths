(function(root){
'use strict';
const M=root.KaizenPercentageLessonModel,B=root.KaizenQuantityBars,level=Number(document.body.dataset.unit||document.body.dataset.lesson)||1;
const model={...M,practice:(mode,seed)=>M.practice(mode,seed,level)};
const baseView=root.KaizenQuantityView.view;
function view(q,step,math){const html=baseView(q,step,math);if(!root.KaizenPercentagePictures?.products[q.product])return html;return html.replace(/<p class="(?:word-question|retained-problem)">[\s\S]*?<\/p>/,question=>root.KaizenPercentagePictures.markup(q,question,step===0));}
root.KaizenQuantityView={...root.KaizenQuantityView,view};
function build({S,P,G,Q,R,math,activity,revealCount}){
 const worked=(name,title,type,o)=>{const q=M.make(type,o);return {...S(name,title,'',q.steps.length,()=>view(q,revealCount(),math),'Begin with the question. Identify what represents 100%. Reveal the full bar, equal divisions, reference percentage, matching parts and question marks separately. Calculate one part before rebuilding an amount. For reverse changes the given amount is not 100%. Use Back to revisit a reveal; keep all learner working on paper.'),q,questionFirst:'manual'};};
 const reflection=(title,ask)=>({...S('Explain your reasoning',title,'',1,()=>G(P('Your explanation',Q(ask)),P('Key idea',R(1,'<p>Always identify the amount that represents 100%. Equal-sized parts represent equal percentages of that same whole.</p>'),'purple')),'Accept a bar drawing and a written explanation. Ask which quantity represents 100% and whether the answer is reasonable.'),questionFirst:'manual'});
 const start={...S('Starter: connect what you know','What does 100% represent?','A school has 200 pupils. What would 50% of the pupils mean?',4,()=>G(P('One whole school',revealCount()?M.bar({widths:revealCount()>=2?[.5,.5]:[1],shaded:revealCount()>=3?[0]:[],label:'200 pupils = 100%',animate:true}):'<p>What is the whole quantity? What does “half” mean here?</p>'),P('Connect the representations',R(1,'<p>The whole school is 200 pupils. This is 100%.</p>')+R(2,'<p>Two equal halves each represent 50%.</p>')+R(3,math('50\\%=\\frac{50}{100}=\\frac12'))+R(4,math('200\\div2=100\\text{ pupils}')),'purple')),'Check that pupils distinguish 100% from the number 100. Invite a prediction before the bar appears. A percentage compares a part with its own whole.'),questionFirst:'manual'};
 if(level===1)return [start,
 worked('Find a percentage','How many pupils attend the club?','of',{whole:M.R(80),a:1,n:4,unit:'pupils',parts:['A year group has ',M.T('80'),' pupils. ',M.P(25),' attend a club. How many attend?']}),
 activity('Your turn: percentages of quantities','of',1201),
 worked('A measured amount','How much paint is used?','of',{whole:M.R(15),a:2,n:5,unit:'L',parts:['A decorator has ',M.T('15\\text{ L}'),' of paint and uses ',M.P(40),'. How much is used?']}),
 worked('Find the missing whole','How many tickets were available?','reverse',{given:M.R(36),a:3,n:5,unit:'tickets',parts:[M.P(60),' of the tickets is ',M.T('36'),' tickets. How many tickets were available?']}),
 activity('Your turn: find the whole','reverse',1202),
 activity('Final check: choose the whole','mixed',1203),
 reflection('Does 25% always mean 25?','Compare 25% of 80 and 25% of 200. Why can the same percentage give different amounts?')];
 if(level===2)return [
 worked('Increase an original amount','What is the new price?','increase',{whole:M.R(80),a:1,n:4,unit:'$',product:'trainers',parts:['Trainers priced at ',M.T('\\$80'),' increase in price by ',M.P(25),'. What is the new price?']}),
 activity('Your turn: percentage increases','increase',1301),
 worked('Decrease an original amount','What is the sale price?','decrease',{whole:M.R(45),a:1,n:5,unit:'$',product:'backpack',parts:['A backpack costs ',M.T('\\$45'),'. It is reduced by ',M.P(20),'. What is its sale price?']}),
 activity('Your turn: percentage decreases','decrease',1302),
 worked('Reverse an increase','Which price represents 100%?','reverse-increase',{given:M.R(60),a:1,n:4,unit:'$',product:'trainers',parts:['After a ',M.P(25),' increase, trainers cost ',M.T('\\$60'),'. What was the original price?']}),
 worked('Reverse a decrease','What was the price before the sale?','reverse-decrease',{given:M.R(64),a:1,n:5,unit:'$',product:'backpack',parts:['A backpack’s sale price after a ',M.P(20),' discount is ',M.T('\\$64'),'. What was the original price?']}),
 activity('Final check: original or changed amount?','mixed',1303),
 reflection('Can we undo a 25% increase by subtracting 25%?','Use an original price of $80. Compare 25% of the original price with 25% of the increased price. Explain the difference.')];
 return [
 worked('Two successive uses','What does the second percentage refer to?','remainder',{whole:M.R(80),a:1,n:4,b:1,d:5,unit:'L',parts:['A tank has ',M.T('80\\text{ L}'),'. First ',M.P(25),' is used, then ',M.P(20),' of the remainder. How much remains?']}),
 activity('Your turn: a new whole','remainder',1401),
 worked('Two successive discounts','Do the discounts simply add?','remainder',{whole:M.R(120),a:1,n:4,b:1,d:5,unit:'$',product:'coat',parts:['A coat costs ',M.T('\\$120'),'. It has a ',M.P(25),' reduction, followed by ',M.P(20),' off the reduced price. What is the final price?']}),
 worked('Work backwards through two stages','What was the original stock?','reverse-remainder',{given:M.R(48),a:1,n:4,b:1,d:5,unit:'kg',parts:['A bakery uses ',M.P(25),' of its flour, then ',M.P(20),' of the remainder. There is ',M.T('48\\text{ kg}'),' left. How much was there originally?']}),
 activity('Your turn: work backwards','reverse-remainder',1402),
 worked('Select then share','How much does each group receive?','of-share',{whole:M.R(80),a:3,n:4,d:3,unit:'$',parts:['A club shares ',M.P(75),' of its ',M.T('\\$80'),' budget equally among three groups. How much does each group receive?']}),
 activity('Final check: explain both stages','mixed',1403),
 reflection('Why do we need a second bar?','Explain what represents 100% at each stage. Why is a 25% reduction followed by a 20% reduction not a 45% reduction?')];
}
root.KaizenFractionLesson={model,storageKey:'kaizen:percentage-lesson:'+level+':v1',heading:'Percentages · '+({1:'Quantities and the whole',2:'Changes and original amounts',3:'Multi-step problems'}[level]),build,bind:(stage,{math,problems=[]})=>root.KaizenQuantityDialog.bind(stage,problems,math),animateProblem:true,workingLabel:'Bar-model working',picture:p=>B.draw(p.q,3),keyIdea:({math})=>({title:'Identify 100%',html:'<p>A percentage is a part of its own whole. Identify 100%, find one equal part, and build the required amount. A new stage may have a new whole.</p>'+math('p\\%=\\frac{p}{100}')})};
})(window);
