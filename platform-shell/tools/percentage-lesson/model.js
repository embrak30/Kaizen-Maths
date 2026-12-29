(function(root){
'use strict';
const M=root.KaizenFractionQuantity,rates=[[1,10],[1,5],[1,4],[2,5],[1,2],[3,5],[3,4],[4,5]],P=n=>M.T(n+'\\%');
function make(type,o){const q=M.make(type,o),p=100*q.a/q.n,p2=100*q.b/q.d,W=M.T(M.quantity(q.whole,q.unit)),G=M.T(M.quantity(q.given,q.unit));
 q.percent=p;q.secondPercent=p2;
 q.steps[0].text+=type==='reverse-remainder'?' The amount before the second use is the 100% whole for this bar.':type.startsWith('reverse-')?' The original amount is 100%; the given changed amount is a different percentage.':' This full original amount represents 100%.';
 const noun=q.unit==='$'?'price':q.unit==='pupils'?'class':q.unit==='tickets'?'ticket allocation':'quantity';
 const defaults={
 of:['A '+noun+' totals ',W,'. Find ',P(p),' of it.'],
 reverse:[P(p),' of a '+noun+' is ',G,'. What is the whole?'],
 increase:['The original '+noun+' is ',W,'. It increases by ',P(p),' of the original amount. What is the new amount?'],
 decrease:['The original '+noun+' is ',W,'. It decreases by ',P(p),' of the original amount. What remains?'],
 'reverse-increase':['After a ',P(p),' increase, the '+noun+' is ',G,'. What was the original amount?'],
 'reverse-decrease':['After a ',P(p),' decrease, the '+noun+' is ',G,'. What was the original amount?'],
 remainder:['There is ',W,'. First ',P(p),' is used, then ',P(p2),' of the remainder is used. How much is left?'],
 'reverse-remainder':['First ',P(p),' is used, then ',P(p2),' of the remainder. There is ',G,' left. What was the original amount?'],
 'of-share':['There is ',W,'. ',P(p),' is shared equally among ',M.T(String(q.d)),' people. How much does each receive?']};
 q.parts=o.parts||defaults[type];
 q.steps=q.steps.map((s,i)=>({...s,ask:s.ask.replace('reference fraction','reference percentage').replace('that fraction','that percentage'),text:s.text.replace(/fractional change/g,'percentage change').replace(/first fraction/g,'first percentage').replace(/second fraction/g,'second percentage').replace(/\bfraction\b/g,'percentage'),title:s.title.replace('reference fraction','reference percentage')}));
 for(let i=0;i<q.steps.length;i++){
  const s=q.steps[i],v=q.frames[i],second=v.firstReady&&v.frame>=4;
  if(v.phase==='reference'){s.text+=(second&&type==='of-share'?' One equal share is the reference part of the selected amount.':type.startsWith('reverse-')&&!type.includes('remainder')?' The known changed amount represents '+(type==='reverse-increase'?100+p:100-p)+'% of the original.':second&&type==='remainder'?' The second percentage is '+p2+'% of the remainder.':second&&type==='reverse-remainder'?' The known span represents '+(100-p)+'% of the original amount.':type==='reverse-remainder'?' The final remainder represents '+(100-p2)+'% of the later whole.':' The reference percentage is '+p+'%.');}
  if(v.phase==='fit'){const unitPercent=100/(second?(type==='reverse-remainder'?q.n:q.d):type==='reverse-remainder'?q.d:q.n);s.text+=second&&type==='of-share'?' There are '+q.d+' equal shares of the selected amount.':' Each equal part represents '+unitPercent+(type==='reverse-increase'?'% of the original whole.':'% of this whole.');}
 }
 const last=q.steps.at(-1),percentTex=M.frac(p,100),w=M.tex(q.whole),g=M.tex(q.given);
 if(type==='of')last.tex=w+'\\times'+percentTex+'='+q.answerTex;
 if(type==='reverse')last.tex=g+'\\div'+percentTex+'='+q.answerTex;
 q.stageTitles=['',...q.steps.map(s=>s.title)];return q;
}
function practice(mode,seed,level){const r=M.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)],int=(a,b)=>a+Math.floor(r()*(b-a+1));return [0,1,2].map(i=>{
 const type=mode==='mixed'?pick(level===1?['of','reverse']:level===2?['increase','decrease','reverse-increase','reverse-decrease']:['remainder','reverse-remainder','of-share']):mode;
 const [a,n]=pick(rates),[b,d]=pick([[1,10],[1,5],[1,4],[1,2]]),unit=pick(i===0?['$','tickets']:i===1?['L','kg']:['m','$']);
 const factor=type==='reverse-increase'?n+a:type==='reverse-decrease'?n-a:type==='reverse-remainder'?(n-a)*(d-b):a;
 const q=make(type,{a,n,b,d,unit,whole:M.R(n*d*int(2,8)),given:M.R(factor*int(2,12))});
 const context=pick(unit==='$'?['A school fair budget','A club budget','A fundraising total']:unit==='tickets'?['A concert ticket allocation','A sports-day ticket allocation','A theatre ticket allocation']:unit==='L'?['A water tank','A juice dispenser','A paint supply']:unit==='kg'?['A flour supply','A rice delivery','An animal-feed delivery']:['A ribbon roll','A cable reel','A rope supply']);
 if(unit==='$'&&type!=='of-share'){
 q.product=pick(['backpack','coat','trainers']);const item=q.product==='trainers'?'A pair of trainers':'A '+q.product,W=M.T(M.quantity(q.whole,'$')),G=M.T(M.quantity(q.given,'$'));
 const shopping={of:[item+' costs ',W,'. What is ',P(q.percent),' of its price?'],reverse:[P(q.percent),' of the price of '+(q.product==='trainers'?'a pair of trainers':'a '+q.product)+' is ',G,'. What is the full price?'],increase:[item+' costs ',W,'. Its price increases by ',P(q.percent),'. What is the new price?'],decrease:[item+' costs ',W,'. There is a ',P(q.percent),' discount. What is the sale price?'],'reverse-increase':['After a ',P(q.percent),' increase, '+(q.product==='trainers'?'a pair of trainers':'a '+q.product)+' costs ',G,'. What was the original price?'],'reverse-decrease':[item+' has a sale price of ',G,' after a ',P(q.percent),' discount. What was the original price?'],remainder:[item+' costs ',W,'. It is reduced by ',P(q.percent),', then by ',P(q.secondPercent),' of the reduced price. What is the final price?'],'reverse-remainder':['After reductions of ',P(q.percent),' and then ',P(q.secondPercent),' of the reduced price, '+(q.product==='trainers'?'a pair of trainers':'a '+q.product)+' costs ',G,'. What was the original price?']};q.parts=shopping[type];
 }else q.parts=[context+': ',...q.parts];return {q,prompt:root.KaizenPercentagePictures?root.KaizenPercentagePictures.markup(q,M.promptHtml(q),false,true):M.promptHtml(q),tex:q.answerTex,answer:q.steps.at(-1).text};});}
root.KaizenPercentageLessonModel={...M,make,practice,P};
})(window);
