(function(root){
'use strict';
const base=root.KaizenFractionWhole,U=root.KaizenFractionSnap;
const R=(n,d=1)=>{if(!Number.isInteger(n)||!Number.isInteger(d)||d===0)throw Error('Use integer rational inputs');if(d<0){n=-n;d=-d;}const g=U.gcd(Math.abs(n),d);return {n:n/g,d:d/g};},add=(a,b)=>R(a.n*b.d+b.n*a.d,a.d*b.d),sub=(a,b)=>add(a,R(-b.n,b.d)),mul=(a,b)=>R(a.n*b.n,a.d*b.d),div=(a,b)=>R(a.n*b.d,a.d*b.n),frac=(a,n)=>'\\frac{'+a+'}{'+n+'}',tex=v=>v.d===1?String(v.n):frac(v.n,v.d),plain=v=>v.d===1?String(v.n):v.n+'/'+v.d,mixed=v=>{const w=Math.floor(v.n/v.d),r=v.n%v.d;return w&&r?w+'\\,'+frac(r,v.d):tex(v);},T=tex=>({tex}),F=(a,n)=>T(frac(a,n));
function quantity(v,unit){return (unit==='$'?'\\$':'')+mixed(v)+(unit==='$'?'':'\\text{ '+unit+'}');}
function promptHtml(q){return q.parts.map(p=>typeof p==='string'?p.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])):root.katex.renderToString(p.tex,{throwOnError:true})).join('');}
function make(type,o){const a=o.a||1,n=o.n||4,b=o.b||1,d=o.d||3,unit=o.unit||'m',whole=o.whole||R(30),given=o.given||R(18);let q={type,a,n,b,d,unit,title:o.title||'Use a bar to solve the problem',...o};
 if(['of','share','reverse','known'].includes(type)){
  if(type==='share'){q.a=1;q.n=o.n;q.whole=whole;q.partsCount=q.n;q.target=1;q.unitValue=div(whole,R(q.n));q.answer=q.unitValue;}
  else if(type==='known'){q.partsCount=U.lcm(n,d);q.knownCount=a*q.partsCount/n;q.target=b*q.partsCount/d;q.unitValue=div(given,R(q.knownCount));q.whole=mul(q.unitValue,R(q.partsCount));q.answer=mul(q.unitValue,R(q.target));}
  else{q.partsCount=n;q.target=a;q.whole=type==='reverse'?mul(div(given,R(a)),R(n)):whole;q.unitValue=div(q.whole,R(n));q.answer=type==='reverse'?q.whole:mul(q.unitValue,R(a));q.knownCount=a;}
  q.given=given;q.totalKnown=['of','share'].includes(type);
 }
 else if(['increase','decrease','reverse-increase','reverse-decrease'].includes(type)){
  q.up=type.includes('increase');q.reverse=type.startsWith('reverse');q.factor=q.up?n+a:n-a;if(q.factor<=0)throw Error('Decrease must be below the whole');q.whole=q.reverse?mul(div(given,R(q.factor)),R(n)):whole;q.unitValue=div(q.whole,R(n));q.change=mul(q.unitValue,R(a));q.final=q.up?add(q.whole,q.change):sub(q.whole,q.change);q.answer=q.reverse?q.whole:q.final;q.partsCount=n;q.target=a;q.given=given;
 }
 else if(type==='groups'){
  q.whole=whole;q.piece=o.piece||R(2,5);if(q.piece.n<=0)throw Error('Group size must be positive');q.common=U.lcm(whole.d,q.piece.d);q.available=whole.n*q.common/whole.d;q.groupSize=q.piece.n*q.common/q.piece.d;q.full=Math.floor(q.available/q.groupSize);q.left=sub(whole,mul(q.piece,R(q.full)));q.quotient=div(whole,q.piece);q.answer=o.measure?q.quotient:R(q.full);q.measure=!!o.measure;
 }
 else if(['remainder','reverse-remainder','of-share'].includes(type)){
  q.reverse=type==='reverse-remainder';q.partsCount=n*d;q.firstCells=a*d;q.secondCells=(n-a)*b;q.leftCells=(n-a)*(d-b);if(type==='of-share'){q.target=a*d;q.shareCells=a;q.whole=whole;q.selected=mul(whole,R(a,n));q.answer=div(q.selected,R(d));}
  else{q.whole=q.reverse?mul(given,R(n*d,q.leftCells)):whole;q.afterFirst=mul(q.whole,R(n-a,n));q.usedFirst=mul(q.whole,R(a,n));q.usedSecond=mul(q.afterFirst,R(b,d));q.final=sub(q.afterFirst,q.usedSecond);q.answer=q.reverse?q.whole:q.final;}
  q.unitValue=div(q.whole,R(q.partsCount));q.given=given;
 }
 else throw Error('Unknown bar problem');
 q.answerTex=quantity(q.answer,unit);q.answerText=(unit==='$'?'$':'')+plain(q.answer)+(unit==='$'?'':' '+unit);if(type==='groups'&&!q.measure){q.answerTex='\\text{complete pieces}='+q.full+',\\quad\\text{left}='+quantity(q.left,unit);q.answerText=q.full+' complete pieces, with '+plain(q.left)+' '+unit+' left.';}
 if(type==='groups'&&q.measure){q.answerTex=mixed(q.quotient)+'\\text{ groups}';q.answerText=plain(q.quotient)+' groups';}
 q.parts=o.parts||defaultParts(q);q.steps=steps(q);q.stageTitles=stageTitles(q);return q;
}
function defaultParts(q){const W=T(quantity(q.whole,q.unit)),G=T(quantity(q.given||q.answer,q.unit));
 switch(q.type){case 'of':return ['An amount measures ',W,'. ',F(q.a,q.n),' of it is used. How much is used?'];case 'reverse':return [F(q.a,q.n),' of a quantity is ',G,'. What is the whole quantity?'];case 'known':return [F(q.a,q.n),' of a quantity is ',G,'. What is ',F(q.b,q.d),' of that same quantity?'];case 'share':return [W,' is shared equally into ',T(String(q.n)),' portions. How much is in each portion?'];case 'increase':case 'decrease':return ['A quantity of ',W,' is ',q.up?'increased':'decreased',' by ',F(q.a,q.n),' of its original amount. What is the new amount?'];case 'reverse-increase':case 'reverse-decrease':return ['After a ',q.up?'increase':'decrease',' of ',F(q.a,q.n),' of the original amount, the new amount is ',G,'. What was the original amount?'];case 'groups':return ['An amount measures ',W,'. Each portion measures ',T(quantity(q.piece,q.unit)),q.measure?'. How many piece-sized groups fit in the ribbon?':'. How many complete pieces can be cut, and how much is left?'];case 'remainder':return ['There are ',W,'. ',F(q.a,q.n),' is used first, then ',F(q.b,q.d),' of what remains is used. How much is left?'];case 'reverse-remainder':return [F(q.a,q.n),' of a quantity is used first, then ',F(q.b,q.d),' of the remainder. There is ',G,' left. Find the original amount.'];case 'of-share':return ['There are ',W,'. ',F(q.a,q.n),' is shared equally among ',T(String(q.d)),' people. How much does each receive?'];}}
function steps(q){const W=tex(q.whole),V=tex(q.given||q.answer),u=tex(q.unitValue||R(1,q.common||1)),ans=tex(q.answer),step=(ask,text,tex='')=>({ask,text,tex});let list=[step('What does the full bar represent?','Draw one bar and identify its whole.'),step('How many equal parts are needed?','Partition the bar before assigning values.'),step('Which parts are known, and which are wanted?','Mark the relevant parts. Keep the whole clearly identified.')];
 if(q.type==='groups')return [step('What does the whole bar represent?','Draw the full ribbon or available amount.'),step('What common-sized unit can measure both quantities?','Rename both lengths using the same measurement unit.',mixed(q.whole)+'='+frac(q.available,q.common)+',\\quad'+tex(q.piece)+'='+frac(q.groupSize,q.common)),step('How many small units make one piece?','Outline one divisor-sized group.',String(q.groupSize)+'\\text{ small units per piece}'),step('How many full groups fit?','Count complete pieces before interpreting the remainder.',q.available+'='+q.full+'\\times'+q.groupSize+'+'+(q.available%q.groupSize)),step(q.measure?'What fraction of another group remains?':'Can another complete piece be cut?',q.measure?'Measure the leftover against one group, not against one whole.':'A partial group cannot count as a complete cut piece.',q.measure?quantity(q.left,q.unit)+'\\div'+quantity(q.piece,q.unit)+'='+tex(div(q.left,q.piece))+'\\text{ of a group}':'\\text{left}='+quantity(q.left,q.unit)),step('What does the answer mean in this context?',q.measure?'The quotient counts divisor-sized groups.':'Give complete pieces and the leftover measurement separately.',mixed(q.whole)+'\\div'+tex(q.piece)+'='+mixed(q.quotient)+'\\text{ groups}')];
 if(q.type==='of'){list[1]=step('Why divide the whole into '+q.n+' parts?','The denominator names the number of equal parts in the whole.');list[2]=step('Which '+q.a+' parts are wanted?','Select '+q.a+' of the '+q.n+' equal parts before finding their value.');}
 if(q.type==='share'){list[0]=step('What amount is being shared?','The entire bar is the given measured quantity, not necessarily one unit of measure.');list[1]=step('Why make '+q.n+' equal parts?','There are '+q.n+' equal portions or recipients.');list[2]=step('How much is one share?','Each share is one of the '+q.n+' equal parts of this quantity.');}
 if(q.type==='reverse'){list[1]=step('How many equal parts form the original whole?','The whole has '+q.n+' equal parts.');list[2]=step('How many of those parts make the known amount?','The known amount covers '+q.a+' parts; the required whole contains '+q.n+'.');}
 if(q.type==='known'){list[1]=step('What equal units can show both fractions?','Use '+q.partsCount+' equal parts so both fractions can be represented.',frac(q.a,q.n)+'='+frac(q.knownCount,q.partsCount)+',\\quad'+frac(q.b,q.d)+'='+frac(q.target,q.partsCount));list[2]=step('How many units are known, and how many are wanted?','The known amount covers '+q.knownCount+' units. The target covers '+q.target+' units.');}
 if(q.type==='reverse'||q.type==='known'){const k=q.type==='known'?q.knownCount:q.a,target=q.type==='known'?q.target:q.n;return [...list,step('What is the value of one equal part?','Divide the known amount by its number of parts.',V+'\\div'+k+'='+u),step('How many parts make the required amount?','Build the target from equal parts.',u+'\\times'+target+'='+ans),step('How does the bar justify the calculation?','The same unit value links the known and unknown amounts.',V+'\\div'+k+'\\times'+target+'='+q.answerTex)];}
 if(['increase','decrease','reverse-increase','reverse-decrease'].includes(q.type)){
 list[0]=step(q.reverse?'Does the given amount describe the original or the new quantity?':'Which quantity is the original whole?',q.reverse?'The original and new quantities must have different labels.':'The fractional change is based on the original amount.');
 list[1]=step('If the original has '+q.n+' equal parts, how many parts is the change?', 'The change is '+q.a+' original-sized parts. The new amount has '+q.factor+' parts.',q.n+(q.up?'+':'-')+q.a+'='+q.factor);
 list[2]=step('Which part count belongs to the known amount?',q.reverse?'The given new amount covers '+q.factor+' parts. The original contains '+q.n+' parts.':'The original amount covers '+q.n+' parts. The new amount will cover '+q.factor+'.');
 const count=q.reverse?q.factor:q.n;return [...list,step('How much is one original-size part worth?','Use the known amount and the correct part count.',(q.reverse?V:W)+'\\div'+count+'='+u),step(q.reverse?'How many parts were in the original?':'How many parts are in the new amount?',q.reverse?'Rebuild the original whole.':'The change uses the original part size.',u+'\\times'+(q.reverse?q.n:q.factor)+'='+ans),step('Why is this the correct whole?',q.reverse?'The given new amount and original amount have different part counts.':'Add or remove the fractional change; do not confuse it with the new total.',(q.reverse?V+'\\div'+q.factor+'\\times'+q.n:W+(q.up?'+':'-')+tex(q.change))+'='+q.answerTex)];}
 if(q.type==='remainder')return [
 ...list.slice(0,2),
 step('What remains after the first use?','Finish the first calculation before introducing the second fraction.',W+'\\div'+q.n+'\\times'+(q.n-q.a)+'='+tex(q.afterFirst)),
 step('What quantity will the new bar represent?','Draw a separate bar for the remainder. This is now the whole for the second fraction.'),
 step('How many equal parts does this new whole need?','Divide only the new bar into '+q.d+' equal parts. Mark '+q.b+' of them for the second use.'),
 step('How much is one new part, then the second use?','Calculate from the new whole, not the original amount.','\\begin{aligned}'+tex(q.afterFirst)+'\\div'+q.d+'&='+tex(div(q.afterFirst,R(q.d)))+'\\\\'+tex(div(q.afterFirst,R(q.d)))+'\\times'+q.b+'&='+tex(q.usedSecond)+'\\end{aligned}'),
 step('What remains in the new bar?','Remove the second use from this new whole.',tex(q.afterFirst)+'-'+tex(q.usedSecond)+'='+ans),
 step('How do the two bars explain the complete calculation?','The first bar finds a remainder. The second applies a fraction to that remainder.',W+'\\times'+frac(q.n-q.a,q.n)+'\\times'+frac(q.d-q.b,q.d)+'='+q.answerTex)
 ];
 if(q.type==='reverse-remainder')return [
 step('Which whole comes just before the second use?','Start by reconstructing the later whole, using the final known remainder.'),
 step('How many parts did that later whole contain?','Divide it into '+q.d+' equal parts, matching the second fraction.'),
 step('Which parts are still known?','The final amount covers '+(q.d-q.b)+' of these '+q.d+' parts.'),
 step('How much was there before the second use?','Finish this first reverse calculation.',V+'\\div'+(q.d-q.b)+'\\times'+q.d+'='+tex(q.afterFirst)),
 step('What must a separate original-whole bar show?','Draw another bar for the original amount. The reconstructed quantity is only part of this original whole.'),
 step('How does the reconstructed quantity fit the original whole?','Divide the original bar into '+q.n+' equal parts. The known quantity covers '+(q.n-q.a)+' of them.'),
 step('What is one original part, then the original whole?','Work back using the second bar.','\\begin{aligned}'+tex(q.afterFirst)+'\\div'+(q.n-q.a)+'&='+tex(div(q.afterFirst,R(q.n-q.a)))+'\\\\'+tex(div(q.afterFirst,R(q.n-q.a)))+'\\times'+q.n+'&='+ans+'\\end{aligned}'),
 step('Why did we use two bars in reverse order?','Each bar represents a different whole.',V+'\\div'+(q.d-q.b)+'\\times'+q.d+'\\div'+(q.n-q.a)+'\\times'+q.n+'='+q.answerTex)
 ];
 if(q.type==='of-share')return [
 ...list,
 step('How much is selected for sharing?','Finish the first calculation on the original bar.',W+'\\div'+q.n+'\\times'+q.a+'='+tex(q.selected)),
 step('What does a new sharing bar represent?','Draw a separate bar for the selected quantity. Only that amount is shared.'),
 step('How many equal shares does the new bar need?','Divide the new bar into '+q.d+' equal shares, one for each recipient.'),
 step('What is the size of one share?','Now calculate using the new sharing bar.',tex(q.selected)+'\\div'+q.d+'='+ans),
 step('How do the two bars connect the operations?','First select the fraction. Then share that selected amount.',W+'\\div'+q.n+'\\times'+q.a+'\\div'+q.d+'='+q.answerTex)
 ];
 return [...list,step('How much is one equal part?','Divide the whole by the number of parts.',W+'\\div'+q.n+'='+u),step('How many parts are wanted?','Combine the required equal parts.',u+'\\times'+q.target+'='+ans),step('What calculation does the bar explain?','Divide to find one part, then scale to the wanted amount.',W+'\\div'+q.n+'\\times'+q.target+'='+q.answerTex)];
}
function stageTitles(q){if(q.type==='remainder')return ['','Draw the original bar','Divide the original bar','Finish the first step','Draw a separate remainder bar','Divide the new bar','Calculate the second use','Find what remains','Connect the two bars'];if(q.type==='reverse-remainder')return ['','Draw the later whole','Divide the later whole','Mark the known remainder','Finish the first reverse step','Draw the original-whole bar','Divide the original bar','Rebuild the original amount','Connect the reverse steps'];if(q.type==='of-share')return ['','Draw the original bar','Divide the original bar','Mark the selected parts','Finish the first calculation','Draw a separate sharing bar','Divide into equal shares','Find one share','Connect the two bars'];return ['','Draw the bar','Divide the bar','Mark the parts','Use the known amount','Build the answer','Explain the logic'];}
function practice(mode,seed,level){const r=base.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)],int=(lo,hi)=>lo+Math.floor(r()*(hi-lo+1));return [0,1,2].map(i=>{let type=mode==='mixed'?pick(level===8?['of','reverse','known']:level===9?['increase','decrease','reverse-increase','reverse-decrease']:level===10?['groups','share']:['remainder','reverse-remainder','of-share']):mode;
 const n=pick([3,4,5,6]),a=int(1,n-1),d=pick([2,3,4]),b=int(1,d-1),whole=R(n*d*int(2,6)),given=R(a*int(3,10));let o={a,n,b,d,whole,given,unit:pick(['m','L','kg'])};
 if(type==='groups'){o.whole=R(2*int(2,5)+1,2);o.piece=pick([R(2,5),R(1,3),R(1,2),R(2,3),R(3,4)]);o.measure=i===1;o.unit=i===0?'m':i===1?'L':'kg';}
 if(type==='of')o.unit=i===0?'L':'kg';
 if(type.includes('increase')||type.includes('decrease'))o.unit=i===0?(type.includes('increase')?'cm':'m'):i===1?'$':'L';
 if(type==='share'){o.n=pick([2,3,4,5]);o.whole=R(o.n*int(1,5),4);}
 if(type==='reverse-remainder')o.given=R((n-a)*(d-b)*int(2,5));
 if(type==='reverse-increase'||type==='reverse-decrease')o.given=R((type==='reverse-increase'?n+a:n-a)*int(3,10));
 let q=make(type,o);const contexts=type==='of'?[
 ['A tank contains ',T(quantity(q.whole,q.unit)),'. ',F(a,n),' is used. How much is used?'],
 ['A delivery contains ',T(quantity(q.whole,q.unit)),'. ',F(a,n),' goes to the first customer. How much is that?'],
 ['A recipe starts with ',T(quantity(q.whole,q.unit)),'. It uses ',F(a,n),' of this amount. How much is used?']
 ]:type==='groups'?[
 ['A cable is ',T(quantity(q.whole,q.unit)),'. Sections of ',T(quantity(q.piece,q.unit)),' are needed. How many complete sections and how much left?'],
 ['There is ',T(quantity(q.whole,q.unit)),'. How many groups of ',T(quantity(q.piece,q.unit)),' does this represent?'],
 ['A stock of ',T(quantity(q.whole,q.unit)),' is packed in portions of ',T(quantity(q.piece,q.unit)),'. How many full portions can be made, and how much is left?']
 ]:null;
 if(contexts){q.parts=contexts[i];if(type==='groups'&&i===0)q.parts=['A ribbon is ',T(quantity(q.whole,q.unit)),'. It is cut into ',T(quantity(q.piece,q.unit)),' lengths. How many complete lengths and how much left?'];}
 if(type.includes('increase')||type.includes('decrease')){const noun=i===0?(q.up?'plant height':'ribbon length'):i===1?'price':'amount in a tank',change=q.up?'increase':'decrease';q.parts=q.reverse?['After a fractional '+change+' of ',F(a,n),' of its original amount, the '+noun+' is ',T(quantity(q.given,q.unit)),'. Find its original amount.']:['The original '+noun+' is ',T(quantity(q.whole,q.unit)),'. It '+(q.up?'increases':'decreases')+' by ',F(a,n),' of that original amount. Find the new amount.'];}
 return {q,prompt:'',tex:q.answerTex,answer:q.steps.at(-1).text};});}
root.KaizenFractionQuantity={...base,R,add,sub,mul,div,frac,tex,plain,mixed,T,F,quantity,promptHtml,make,practice};
})(window);
