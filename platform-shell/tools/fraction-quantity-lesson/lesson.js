(function(root){
'use strict';
const M=root.KaizenFractionQuantity,B=root.KaizenQuantityBars,level=Number(document.body.dataset.lesson)||8;
const m={...M,practice:(mode,seed)=>M.practice(mode,seed,level).map((p,i)=>{const item=root.KaizenFractionContext?root.KaizenFractionContext.prepare(p,i):p,prompt=M.promptHtml(item.q);return {...item,prompt:root.KaizenLessonPictures?root.KaizenLessonPictures.prompt(item.q,prompt):prompt};})};
function bareView(q,step,math){if(step===0)return '<section class="panel blue question-introduction"><h2>The problem</h2><p class="word-question">'+M.promptHtml(q)+'</p><p>What is known? What must be found?</p></section>';const current=q.steps[step-1],trail=q.steps.slice(0,step).filter(s=>s.tex);return '<p class="retained-problem">'+M.promptHtml(q)+'</p><div class="grid bar-lesson-grid"><section class="panel blue"><h2>'+q.stageTitles[step]+'</h2>'+B.draw(q,step)+'</section><section class="panel purple"><h2>Reason from the bar</h2><div class="student-prompt"><p>'+current.ask+'</p></div><p>'+current.text+'</p><div class="bar-working">'+root.KaizenLessonPractice.calculationStack(q.steps,step,{renderMath:math})+'</div>'+(step===q.steps.length?'<p class="context-answer">'+(q.type==='groups'&&!q.measure?'The quotient is '+M.promptHtml({parts:[M.T(M.mixed(q.quotient))]})+' groups, but only '+q.full+' complete pieces can be cut.':q.type==='groups'?'The answer counts piece-sized groups.':'Check that the answer is the quantity asked for, with the correct unit.')+'</p>':'')+'</section></div>';}
function view(q,step,math){const html=bareView(q,step,math);return root.KaizenLessonPictures?root.KaizenLessonPictures.decorate(q,html,step):html;}
function build({S,P,G,Q,R,math,activity}){const worked=(name,title,type,o)=>{const q=M.make(type,{...o,title});return {...S(name,title,'',q.steps.length,()=>view(q,window.KaizenQuantityReveal(),math),'Begin with the written problem and ask pupils to identify the whole. Reveal the outline, partitions and marked parts separately. Ask for the unit value before the calculation appears. The final expression summarises reasoning already explained by the bar. Colours distinguish selected/changed/remaining parts; the labels and brackets carry their meanings. Use Back to revisit a stage.'),questionFirst:'manual',q};},reflect=(title,ask)=>({...S('Reflect and explain',title,'Use a bar drawing to support your explanation.',1,()=>G(P('Your explanation',Q(ask)),P('Key idea',R(1,'<p>Identify the whole, divide it into equal parts, and use what is known to find what is wanted.</p>'),'purple')),'Accept a spoken explanation, sketch or written response. Check the choice of whole, equal units, quantity labels and interpretation of the final answer.'),questionFirst:'manual'});
 if(level===8)return [
 worked('Fraction of a quantity','How many pupils walk to school?','of',{whole:M.R(30),a:2,n:5,unit:'pupils',parts:['A class has ',M.T('30'),' pupils. ',M.F(2,5),' walk to school. How many pupils walk?']}),
 activity('Your turn: find a fraction','of',801),
 worked('A measured amount','How much liquid is used?','of',{whole:M.R(8),a:3,n:4,unit:'L',contextPicture:'juice',parts:['A container holds ',M.T('8\\text{ L}'),' of juice. A recipe uses ',M.F(3,4),' of the liquid. How much does it use?']}),
 worked('Find the missing whole','What was the whole collection?','reverse',{given:M.R(18),a:3,n:5,unit:'stickers',contextPicture:'stickers',parts:[M.F(3,5),' of a collection is ',M.T('18'),' stickers. How many stickers are in the whole collection?']}),
 activity('Your turn: find the whole','reverse',802),
 worked('Known fraction to another fraction','If a half is known, what is a quarter?','known',{given:M.R(18),a:1,n:2,b:1,d:4,unit:'m',contextPicture:'ribbon',parts:['Half of a ribbon measures ',M.T('18\\text{ m}'),'. How long is one quarter of the same ribbon?']}),
 activity('Final check: known and unknown quantities','mixed',803),
 reflect('What did one bar unit represent?','How does the known amount tell you the value of one part? How do you rebuild the required quantity?')
 ];
 if(level===9)return [
 worked('Increase an original amount','What is the new amount after an increase?','increase',{whole:M.R(24),a:1,n:3,unit:'cm',contextPicture:'plant',parts:['A plant is ',M.T('24\\text{ cm}'),' tall. It grows by ',M.F(1,3),' of its original height. What is its new height?']}),
 activity('Your turn: fractional increases','increase',901),
 worked('Decrease an original amount','How much rope remains?','decrease',{whole:M.R(45),a:2,n:5,unit:'m',parts:['A rope is ',M.T('45\\text{ m}'),' long. It is shortened by ',M.F(2,5),' of its original length. How much remains?']}),
 activity('Your turn: fractional decreases','decrease',902),
 worked('Reverse an increase','Which amount is the original whole?','reverse-increase',{given:M.R(60),a:1,n:4,unit:'$',parts:['After a price increases by ',M.F(1,4),' of its original value, it is ',M.T('\\$60'),'. What was the original price?']}),
 worked('Reverse a decrease','How much was there before the decrease?','reverse-decrease',{given:M.R(64),a:1,n:5,unit:'L',contextPicture:'tank',parts:['After ',M.F(1,5),' of the original water is used, ',M.T('64\\text{ L}'),' remains. How much water was there originally?']}),
 activity('Final check: original or new whole?','mixed',903),
 reflect('Why is the choice of whole important?','Which amount is the fractional change based on? Why can we not treat a new total as the original whole?')
 ];
 if(level===10)return [
 worked('Cut complete fractional lengths','How many complete pieces can be cut?','groups',{whole:M.R(11,2),piece:M.R(2,5),unit:'m',contextPicture:'ribbon',parts:['A ribbon is ',M.T('5\\frac12\\text{ m}'),' long. Each piece must be ',M.F(2,5),' m long. How many complete pieces can be cut, and how much is left?']}),
 activity('Your turn: groups and leftovers','groups',1001),
 worked('Count thirds in a quantity','How many thirds are in two and a half?','groups',{whole:M.R(5,2),piece:M.R(1,3),unit:'m',measure:true,contextPicture:'ribbon',parts:['A ribbon length is ',M.T('2\\frac12\\text{ m}'),'. How many ',M.F(1,3),' m groups does it represent? Include any fraction of a final group.']}),
 worked('Share a fractional quantity','How much does each person receive?','share',{whole:M.R(3,4),n:3,unit:'kg',contextPicture:'rice',parts:[M.F(3,4),' kg of rice is shared equally among three people. How much does each receive?']}),
 activity('Your turn: share equally','share',1002),
 worked('Share a mixed quantity','How much juice is in each equal portion?','share',{whole:M.R(5,2),n:5,unit:'L',contextPicture:'juice',parts:[M.T('2\\frac12\\text{ L}'),' of juice is poured into five equal portions. How much is in each portion?']}),
 activity('Final check: groups or equal shares?','mixed',1003),
 reflect('What does the quotient count?','When does the answer mean complete pieces, when can it include part of a group, and when is it the size of one equal share?')
 ];
 return [
 worked('A fraction of the remainder','What is the second fraction taken from?','remainder',{whole:M.R(48),a:1,n:4,b:1,d:3,unit:'stickers',contextPicture:'stickers',parts:['A pupil has ',M.T('48'),' stickers. ',M.F(1,4),' are given away, then ',M.F(1,3),' of the remainder are used. How many stickers are left?']}),
 activity('Your turn: two stages of use','remainder',1101),
 worked('Work back through two fractions','What was the original collection?','reverse-remainder',{given:M.R(24),a:1,n:4,b:1,d:3,unit:'stickers',contextPicture:'stickers',parts:['A pupil gives away ',M.F(1,4),' of a collection, then uses ',M.F(1,3),' of the remainder. There are ',M.T('24'),' stickers left. How many were there originally?']}),
 activity('Your turn: reconstruct the whole','reverse-remainder',1102),
 worked('Find a fraction, then share it','How much does each friend get?','of-share',{whole:M.R(30),a:2,n:5,d:3,unit:'cards',parts:['There are ',M.T('30'),' cards. ',M.F(2,5),' are shared equally among three friends. How many cards does each receive?']}),
 worked('A two-stage measured problem','How much flour remains?','remainder',{whole:M.R(12),a:1,n:3,b:1,d:4,unit:'kg',contextPicture:'flour',parts:['A bakery has ',M.T('12\\text{ kg}'),' of flour. It uses ',M.F(1,3),' in the morning and ',M.F(1,4),' of the remainder later. How much is left?']}),
 activity('Final check: choose and justify the bar','mixed',1103),
 reflect('How did the whole change between stages?','Explain why a fraction of the remainder is different from the same fraction of the original amount. Show how a bar helps you work backwards.')
 ];
}
function bind(stage,{math,problems=[]}){root.KaizenQuantityDialog.bind(stage,problems,math);}
root.KaizenFractionLesson={model:m,storageKey:'kaizen:quantity-bar-lesson:'+level+':v1',heading:'Fractions · '+({8:'Quantities and the whole',9:'Increases and decreases',10:'Groups and sharing',11:'Multi-step problems'}[level]),build:(U)=>{root.KaizenQuantityReveal=U.revealCount;return build(U);},bind,animateProblem:true,workingLabel:'Bar-model working',picture:p=>B.draw(p.q,3),keyIdea:({math})=>({title:'Reason with the bar',html:'<p>Read the problem. Draw the whole. Divide into equal parts. Mark what is known and what is wanted. Find one unit, then rebuild the answer.</p>'+math('\\text{one part}=\\text{known amount}\\div\\text{known parts}')})};
root.KaizenQuantityView={view};
})(window);
