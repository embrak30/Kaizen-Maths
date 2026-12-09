(function(root){
 'use strict';
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),Q=(n,d=1)=>{if(!d)throw Error('Zero denominator');if(d<0){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};},plus=(a,b)=>Q(a.n*b.d+b.n*a.d,a.d*b.d),minus=(a,b)=>Q(a.n*b.d-b.n*a.d,a.d*b.d),times=(a,b)=>Q(a.n*b.n,a.d*b.d),div=(a,b)=>Q(a.n*b.d,a.d*b.n),int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
 const types={add_first:'Addition: □ + a = b',add_second:'Addition: a + □ = b',add_result:'Addition: a + b = □',subtract_first:'Subtraction: □ − a = b',subtract_second:'Subtraction: a − □ = b',subtract_result:'Subtraction: a − b = □',multiply_first:'Multiplication: □ × a = b',multiply_second:'Multiplication: a × □ = b',multiply_result:'Multiplication: a × b = □',divide_first:'Division: □ ÷ a = b',divide_second:'Division: a ÷ □ = b',divide_result:'Division: a ÷ b = □'};
 const groups={add_positions:'Addition — all box positions',subtract_positions:'Subtraction — all box positions',multiply_positions:'Multiplication — all box positions',divide_positions:'Division — all box positions'};
 const levels={1:{title:'First steps — whole numbers to 20'},2:{title:'Whole numbers to 100'},3:{title:'Larger whole numbers to 1,000'},4:{title:'Decimal challenge — up to 3 decimal places'},5:{title:'Fraction challenge — positive fractions'}};
 const symbol={add:'+',subtract:'−',multiply:'×',divide:'÷'},calculate={add:plus,subtract:minus,multiply:times,divide:div};
 function format(q,level){if(level!==5){let n=q.d;while(n%2===0)n/=2;while(n%5===0)n/=5;if(n===1)return String(Number((q.n/q.d).toFixed(8)));}return q.d===1?String(q.n):q.n+'/'+q.d;}
 function html(q,level){if(level===5&&q.d!==1)return `<span class="fraction"><span class="numerator">${q.n}</span><span class="denominator">${q.d}</span></span>`;return format(q,level);}
 const blank='<span class="missing-number-box" style="display:inline-block;width:3.2em;height:1.8em;border:2px solid currentColor;vertical-align:middle;background:white" aria-label="Missing number"></span>';
 function generate(level,type){if(groups[type])type=type.split('_')[0]+'_'+pick(['first','second','result']);const [op,position]=type.split('_');if(!calculate[op])throw Error('Unknown question type');let a,b;
  if(level<=3){const max=[0,20,100,1000][level];if(op==='multiply'||op==='divide'){b=Q(int(2,Math.min(level===3?25:12,Math.floor(max/2))));const q=Q(int(1,Math.floor(max/b.n)));a=op==='divide'?times(b,q):q;}else{a=Q(int(1,max-1));b=Q(int(1,op==='add'?max-a.n:max-1));}}
  else if(level===4){const scale=pick([10,100]);a=Q(int(1,400),scale);b=Q(int(1,200),scale);if(op==='multiply')b=Q(int(1,200),10);if(op==='divide')a=times(b,Q(int(1,99),10));}
  else{a=Q(int(1,12),pick([2,3,4,5,6,8,10]));b=Q(int(1,12),pick([2,3,4,5,6,8,10]));}
  if(op==='subtract'&&a.n*b.d<b.n*a.d)[a,b]=[b,a];
  const result=calculate[op](a,b),values=[a,b,result],missing={first:0,second:1,result:2}[position],answer=values[missing],answerText=format(answer,level),display=values.map((q,i)=>i===missing?blank:html(q,level));
  let inverse;
  if(missing===2)inverse=`${html(a,level)} ${symbol[op]} ${html(b,level)}`;
  else if(op==='add')inverse=`${html(result,level)} − ${html(missing===0?b:a,level)}`;
  else if(op==='subtract')inverse=missing===0?`${html(result,level)} + ${html(b,level)}`:`${html(a,level)} − ${html(result,level)}`;
  else if(op==='multiply')inverse=`${html(result,level)} ÷ ${html(missing===0?b:a,level)}`;
  else inverse=missing===0?`${html(result,level)} × ${html(b,level)}`:`${html(a,level)} ÷ ${html(result,level)}`;
  const question=`${display[0]} ${symbol[op]} ${display[1]} = ${display[2]}`;
  return {level,type,op,position,values,missing,answerValue:answer,question,answer:answerText,answerHtml:html(answer,level),steps:[`Find the missing ${missing===2?'result':'number using the inverse operation'}.`,`□ = ${inverse}`,`□ = ${html(answer,level)}`,`Check: ${html(a,level)} ${symbol[op]} ${html(b,level)} = ${html(result,level)}.`]};
 }
 function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
 function set(level,type,count){if(!levels[level]||!Number.isInteger(count)||count<1||count>100||type!=='mixed'&&!types[type]&&!groups[type])throw Error('Invalid set');const seen=new Set(),out=[];let operations=[],forms={};while(out.length<count){let t=type;if(type==='mixed'||groups[type]){if(!operations.length)operations=shuffle(Object.keys(symbol));const op=groups[type]?type.split('_')[0]:operations.shift();if(!forms[op]?.length)forms[op]=shuffle(['first','second','result']);t=op+'_'+forms[op].shift();}let p,key;for(let retry=0;retry<30;retry++){p=generate(level,t);key=t+':'+p.values.map(q=>q.n+'/'+q.d).join(':');if(!seen.has(key))break;}p.repeated=seen.has(key);seen.add(key);out.push(p);}return out;}

 const api={Q,calculate,format,html,generate,set,types,groups,levels,symbol};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KaizenMissingNumbers=api;
})(typeof window==='undefined'?globalThis:window);
