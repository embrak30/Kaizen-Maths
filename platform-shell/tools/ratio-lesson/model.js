(function(root){
'use strict';
const M=root.KaizenFractionQuantity,T=M.T,R=M.R,tex=M.tex,Q=M.quantity,ratio=xs=>xs.join(':'),s=(title,ask,text,tex='',phase)=>({title,ask,text,tex,phase:phase||title});
function make(type,o={}){
 const weights=o.weights||[2,3],totalParts=weights.reduce((a,b)=>a+b,0),given=o.given||R(40),labels=o.labels||['Blue','Orange','Green'];let q={type,weights,totalParts,given,labels,unit:o.unit||'$',...o};
 if(type==='equivalent'){q.unitValue=given;q.amounts=weights.map(n=>M.mul(given,R(n)));q.answerTex=ratio(q.amounts.map(tex));}
 else if(['share','known','difference','three','change'].includes(type)){
 const count=type==='known'?weights[0]:type==='difference'?weights[1]-weights[0]:totalParts;if(count<=0)throw Error('Known span must contain positive parts');
 q.unitValue=M.div(given,R(count));q.amounts=weights.map(n=>M.mul(q.unitValue,R(n)));q.whole=M.mul(q.unitValue,R(totalParts));q.answerTex=q.amounts.map(v=>Q(v,q.unit)).join('\\quad,\\quad');
 if(type==='change'){q.added=o.added||R(10);q.newAmounts=[M.add(q.amounts[0],q.added),q.amounts[1]];const den=root.KaizenFractionSnap.lcm(q.newAmounts[0].d,q.newAmounts[1].d),nums=q.newAmounts.map(v=>v.n*den/v.d),g=root.KaizenFractionSnap.gcd(nums[0],nums[1]);q.newRatio=nums.map(n=>n/g);q.answerTex=ratio(q.newRatio);}
 }else if(type==='direct'){
 q.oldCount=o.oldCount||3;q.newCount=o.newCount||5;q.itemName=o.itemName||(q.unit==='$'?'items':'people');q.unitValue=M.div(given,R(q.oldCount));q.answer=M.mul(q.unitValue,R(q.newCount));q.answerTex=Q(q.answer,q.unit);
 }else if(type==='inverse'){
 q.oldCount=o.oldCount||3;q.newCount=o.newCount||6;q.work=M.mul(given,R(q.oldCount));q.answer=M.div(q.work,R(q.newCount));q.unitValue=given;q.unit='hours';q.answerTex=Q(q.answer,'hours');
 }else throw Error('Unknown ratio lesson problem');
 const g=T(Q(given,q.unit));
 const prompts={
 equivalent:['Each ratio unit is worth ',T(tex(given)),'. Complete the equivalent ratio ',T(ratio(weights)),' by multiplying both parts by this amount.'],
 share:['Share ',g,' between two groups in the ratio ',T(ratio(weights)),'. How much does each group receive?'],
 three:['Share ',g,' among three groups in the ratio ',T(ratio(weights)),'. How much does each group receive?'],
 known:['The amounts for two groups are in the ratio ',T(ratio(weights)),'. The first group has ',g,'. Find the second amount and the total.'],
 difference:['Two amounts are in the ratio ',T(ratio(weights)),'. The second is ',g,' more than the first. Find both amounts.'],
 change:['Share ',g,' in the ratio ',T(ratio(weights)),'. Then add ',T(Q(q.added||R(10),q.unit)),' to the first share only. What is the new ratio, in simplest form?'],
 direct:[T(String(q.oldCount)), ' identical items cost ',g,'. At the same price per item, what do ',T(String(q.newCount)),' items cost?'],
 inverse:[T(String(q.oldCount)),' identical pumps empty a tank in ',T(Q(given,'hours')),'. How long would ',T(String(q.newCount)),' identical pumps take? Assume they work together at the same constant rate.']};
 q.parts=o.parts||prompts[type];q.steps=steps(q);q.stageTitles=['',...q.steps.map(s=>s.title)];return q;
}
function steps(q){const a=q.weights[0],b=q.weights[1],n=q.totalParts,known=q.type==='known'?a:q.type==='difference'?b-a:n,g=tex(q.given),u=tex(q.unitValue),t=q.type;
 if(t==='direct'||t==='inverse'){
 const inverse=t==='inverse';return [
 s('Draw the first bar','What does the known bar represent?',inverse?'The first bar represents the fixed job of emptying one tank.':'The first bar represents the given amount for '+q.oldCount+' '+q.itemName+'.','', 'whole'),
 s('Divide the first bar','How many equal units belong in this bar?',inverse?'Divide the job equally among '+q.oldCount+' pumps.':'Divide the amount into '+q.oldCount+' equal units, one per '+(q.itemName==='people'?'person':'item')+'.','', 'divide'),
 s('Identify the reference','Which quantity is known?',inverse?'Each pump works for '+g+' hours.':'The complete amount for '+q.oldCount+' '+q.itemName+' is known.','', 'reference'),
 s('Fit the reference','What stays the same?',inverse?'Each pump has the same constant work rate. Together they complete one fixed job.':'The amount per '+(q.itemName==='people'?'person':'item')+' is constant. Compare equal-width units.','', 'fit'),
 s('Mark the unknown','What must we calculate before scaling?',inverse?'How much work is needed in total, measured in pump-hours?':'What amount belongs to one unit?','', 'questions'),
 s(inverse?'Calculate the fixed work':'Find one unit',inverse?'How many pump-hours make this job?':'How much belongs to one unit?',inverse?'Multiply the number of pumps by the hours each works.':'Divide the given amount by its known unit count.',inverse?q.oldCount+'\\times'+g+'='+tex(q.work)+'\\text{ pump-hours}':g+'\\div'+q.oldCount+'='+u,'unit'),
 s('Draw a separate target bar','What will the second bar represent?',inverse?'Draw the same fixed job again. Its total work is unchanged.':'Draw the required amount for '+q.newCount+' '+q.itemName+', using the same unit width.','', 'second'),
 s('Divide the target bar','How many equal parts are needed now?',inverse?'Share the fixed work among '+q.newCount+' identical pumps.':'Make '+q.newCount+' equal units.','', 'second-divide'),
 s('Identify the new reference','What does one new part mean?',inverse?'One new part is the work assigned to one of the '+q.newCount+' pumps.':'Each new part has the same value as one unit in the first bar.','', 'second-reference'),
 s('Mark the target unknowns','What is the value of one target part?',inverse?'Each part gives the hours worked by one new pump.':'Copy the known unit value before combining the target parts.','', 'second-questions'),
 s('Calculate the target',inverse?'How long does each pump need?':'What is the required total amount?',inverse?'Divide fixed work by the new number of pumps.':'Multiply the unit value by the target count.',inverse?tex(q.work)+'\\div'+q.newCount+'='+q.answerTex:u+'\\times'+q.newCount+'='+q.answerTex,'answer'),
 s('Check the relationship','Does the answer make sense?',inverse?'More identical pumps need less time for the same job. Number of pumps × time stays constant.':'The total amount scales with the count. The amount per unit stays constant.',inverse?q.newCount+'\\times'+tex(q.answer)+'='+tex(q.work):tex(q.answer)+'\\div'+q.newCount+'='+u,'check')];
 }
 const intro=[s('Draw the whole','What do the ratio numbers compare?',t==='difference'?'Compare two amounts. The extra length will represent their difference.':t==='known'?'The known amount belongs to the first group, not the combined total.':'The whole contains all the groups together.','', 'whole'),s('Divide into equal units','How many equal units does the ratio describe?','Make '+n+' equal-sized ratio units: '+q.weights.join(' + ')+'.','', 'divide'),s('Identify the reference','Which span belongs to the given information?',t==='difference'?'The extra '+(b-a)+' units represent the known difference.':t==='known'?'The first '+a+' units represent the known amount.':t==='equivalent'?'One unit has the given value; all units have that same value.':'The given total covers all '+n+' units.','', 'reference'),s('Fit the reference','How do the units build the amounts?','Match the ratio units across the groups. Their sizes stay equal; only their counts differ.','', 'fit'),s('Mark the unknowns','What is each equal unit worth?','Put question marks in the units before calculating.','', 'questions'),s('Find one unit','How does the known span give one unit?',t==='equivalent'?'One unit already has the stated value.':'Divide the known amount by the number of units it actually covers.',t==='equivalent'?'\\text{one unit}='+u:g+'\\div'+known+'='+u,'unit')];
 q.weights.forEach((v,i)=>intro.push(s('Build '+q.labels[i]+'\'s amount','How many units belong to '+q.labels[i]+'?', 'Combine '+v+' copies of the same unit value.',u+'\\times'+v+'='+Q(q.amounts[i],q.unit),'amount-'+i)));
 if(t==='known')intro.push(s('Find the combined total','How much is there altogether?','Combine all '+n+' equal units.',u+'\\times'+n+'='+Q(q.whole,q.unit),'total'));
 if(t==='change')intro.push(
 s('Draw a separate changed model','Which amount changes?','Copy both original shares into a separate model. Keep the first model as a reference.','', 'changed'),
 s('Add to the first share only','Does the second share change?','Append the extra amount to the first share. The second share stays fixed.',Q(q.amounts[0],q.unit)+'+'+Q(q.added,q.unit)+'='+Q(q.newAmounts[0],q.unit),'changed-add'),
 s('Compare the new amounts','Can we still use the original ratio?','Use the two new amounts, then divide both by the same common factor.',q.newAmounts.map(tex).join(':')+'='+ratio(q.newRatio),'changed-answer'));
 intro.push(s('Check and connect','How can the model check the answer?',t==='change'?'Check the new ratio against the changed amounts.':t==='difference'?'Check both the ratio and the stated difference.':'Check that both amounts use the same ratio unit.',q.answerTex,'check'));return intro;
}
function promptHtml(q){return M.promptHtml(q);}
function practice(mode,seed,level){const r=M.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)],int=(a,b)=>a+Math.floor(r()*(b-a+1));return [0,1,2].map(i=>{
 const type=mode==='mixed'?pick(level===1?['share','equivalent','three']:level===2?['known','difference','change']:['direct','inverse']):mode;
 const weights=type==='three'?pick([[1,2,3],[2,3,4],[1,3,4]]):pick([[1,2],[2,3],[2,5],[3,4],[3,5]]),parts=weights.reduce((a,b)=>a+b,0),unit=int(2,10),count=type==='known'?weights[0]:type==='difference'?weights[1]-weights[0]:parts,oldCount=pick([2,3,4,5]),newCount=pick([2,4,6,8].filter(n=>n!==oldCount));
 const q=make(type,{weights,given:R(type==='equivalent'?unit:type==='direct'?oldCount*unit:type==='inverse'?newCount*unit:count*unit),oldCount,newCount,added:R(int(1,5)*unit),unit:type==='inverse'?'hours':type==='equivalent'?'units':'$'});
 const context=pick(type==='direct'?['Notebooks','Entry tickets','Identical art kits']:type==='inverse'?['A tank-emptying job','A reservoir-emptying job','A pool-emptying job']:['A class project budget','A club activity fund','A school event fund']);if(type==='inverse')q.parts=q.parts.map(p=>typeof p==='string'?p.replace('a tank',context.includes('reservoir')?'a reservoir':context.includes('pool')?'a pool':'a tank'):p);q.parts=[context+': ',...q.parts];if(type==='inverse')q.contextPicture='pump';if(type==='direct'&&context==='Notebooks'){q.contextPicture='notebooks';q.parts=[T(String(q.oldCount)),' identical notebooks cost ',T(Q(q.given,q.unit)),'. At the same price per notebook, what do ',T(String(q.newCount)),' notebooks cost?'];}return {q,prompt:root.KaizenLessonPictures?root.KaizenLessonPictures.prompt(q,promptHtml(q)):promptHtml(q),tex:q.answerTex,answer:'Check the given reference span and use one equal ratio unit throughout.'};});}
root.KaizenRatioModel={...M,make,practice,promptHtml};
})(window);
