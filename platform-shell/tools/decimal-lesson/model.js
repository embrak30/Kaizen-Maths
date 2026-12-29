(function(root){
'use strict';
const base=root.KaizenFractionWhole,clone=x=>JSON.parse(JSON.stringify(x));
function parse(value){const str=String(value);if(!/^\d+(?:\.\d+)?$/.test(str))throw Error('Use a non-negative finite decimal');const [whole,fraction='']=str.split('.');return {n:Number(whole+fraction),dp:fraction.length,str};}
function decimal(n,dp,trim=true){let str=String(n).padStart(dp+1,'0');if(dp)str=str.slice(0,-dp)+'.'+str.slice(-dp);return trim&&dp?str.replace(/0+$/,'').replace(/\.$/,''):str;}
const names={3:'thousands',2:'hundreds',1:'tens',0:'ones','-1':'tenths','-2':'hundredths','-3':'thousandths','-4':'ten-thousandths','-5':'hundred-thousandths','-6':'millionths'};
const op={add:'+',subtract:'-',multiply:'\\times',divide:'\\div'};
function make(type,a,b,o={}){const A=parse(a),B=parse(b);let q={type,a:A.str,b:B.str,A,B,unit:o.unit||'',...o};q.expression=q.a+op[type]+q.b;q.parts=o.parts||null;
 const list=[];function push(title,ask,text,tex,changes={}){state={...state,...changes};list.push({title,ask,text,tex:tex||'',state:clone(state)});}let state={phase:'chart'};
 if(type==='add'||type==='subtract'){
 const dp=Math.max(A.dp,B.dp),an=A.n*10**(dp-A.dp),bn=B.n*10**(dp-B.dp);if(type==='subtract'&&an<bn)throw Error('Subtraction must have non-negative result');q.answer=decimal(type==='add'?an+bn:an-bn,dp);q.dp=dp;
 const whole=Math.max(q.a.split('.')[0].length,q.b.split('.')[0].length,q.answer.split('.')[0].length);q.powers=Array.from({length:whole+dp},(_,i)=>whole-1-i);
 const count=q.powers.length,ad=String(an).padStart(count,'0').split('').map(Number),bd=String(bn).padStart(count,'0').split('').map(Number);q.ad=ad;q.bd=bd;
 state={phase:'chart',working:[...ad],carry:Array(count).fill(0),result:Array(count).fill(null),active:-1,showA:false,showB:false,pad:false,unknown:false};
 push('Draw the place-value chart','Which columns will we need?','Each column is ten times the value of the column to its right. The decimal point marks the boundary after ones.','');
 push('Place the first number','What is the value of each digit?', 'Place '+q.a+' with its ones digit in the ones column.','',{showA:true});
 push('Align the second number','Which digits have the same place value?','Place like-valued digits in the same column. Align the decimal points, not the last digits.','',{showB:true});
 push('Make the empty places explicit','Does adding a trailing zero change the number?','Use placeholder zeros to show matching decimal places. The value of each number is unchanged.',decimal(an,dp,false)+'='+q.a+'\\quad;\\quad'+decimal(bn,dp,false)+'='+q.b,{pad:true});
 push('Mark the unknown result','Where should the answer’s decimal point go?','Keep the same place-value columns. Work from the smallest place value towards the left.','',{unknown:true});
 for(let i=count-1;i>=0;i--){const place=names[q.powers[i]];
 push('Focus on '+place,'What calculation belongs in this column?','Compare the '+place+' only. Keep the other columns unchanged.','',{active:i});
 if(type==='add'){
 const sum=ad[i]+bd[i]+state.carry[i];
 if(sum>=10){const carry=[...state.carry];if(i===0)throw Error('Missing leading place');carry[i-1]+=Math.floor(sum/10);push('Exchange ten '+place,'How can these units be regrouped?','Exchange ten '+place+' for one '+names[q.powers[i-1]]+'. Keep '+sum%10+' '+place+' in this column.',sum+'=10+'+(sum%10),{carry,exchange:{from:i,to:i-1}});}
 const result=[...state.result];result[i]=sum%10;push('Write the '+place+' digit','Which digit stays in this column?','Record '+sum%10+' '+place+'. Any exchanged unit belongs in the column to the left.',ad[i]+'+'+bd[i]+(state.carry[i]?'+'+state.carry[i]:'')+'='+sum,{result,exchange:null});
 }else{
 if(state.working[i]<bd[i]){let donor=i-1;while(donor>=0&&state.working[donor]===0)donor--;if(donor<0)throw Error('No unit available to exchange');for(let j=donor;j<i;j++){const working=[...state.working];working[j]--;working[j+1]+=10;push('Exchange one '+names[q.powers[j]],'What does one unit become in the next column?','Exchange one '+names[q.powers[j]]+' for ten '+names[q.powers[j+1]]+'. The total value is unchanged.','1\\text{ '+names[q.powers[j]]+'}=10\\text{ '+names[q.powers[j+1]]+'}',{working,exchange:{from:j,to:j+1}});}}
 const result=[...state.result];result[i]=state.working[i]-bd[i];push('Subtract the '+place,'How many '+place+' remain?','Subtract within this place-value column.',state.working[i]+'-'+bd[i]+'='+result[i],{result,exchange:null});
 }}
 push('Read and check the result','Does the answer have a sensible size?','Read the result using its place values. Check by '+(type==='add'?'estimating the sum.':'adding the result back to the subtracted amount.'),type==='add'?q.expression+'='+q.answer:q.answer+'+'+q.b+'='+q.a,{phase:'complete',active:-1});
 }else if(type==='multiply'){
 q.answer=decimal(A.n*B.n,A.dp+B.dp);q.dp=A.dp+B.dp;
 function split(p){return String(p.n).split('').flatMap((d,i)=>{const power=String(p.n).length-i-1-p.dp;if(!Number(d))return [];return [{digit:Number(d),power,n:Number(d)*10**Math.max(0,power),dp:Math.max(0,-power),value:decimal(Number(d)*10**Math.max(0,power),Math.max(0,-power))}];});}
 q.at=split(A);q.bt=split(B);q.cells=q.bt.flatMap((b,row)=>q.at.map((a,col)=>({row,col,a:a.value,b:b.value,digitA:a.digit,digitB:b.digit,power:a.power+b.power,coefficient:a.digit*b.digit,n:a.n*b.n,dp:a.dp+b.dp,value:decimal(a.n*b.n,a.dp+b.dp)})));
 state={phase:'chart',showA:false,showB:false,revealed:[],active:-1,sum:null};
 push('Draw the place-value chart','What does each digit represent?','Multiplication uses the values of the digits, not just their symbols.','');
 push('Place the first factor','How is the first factor built?',q.a+' is a sum of place-value parts.','',{showA:true});
 push('Place the second factor','Which places appear in the second factor?',q.b+' is also a sum of place-value parts.','',{showB:true});
 push('Partition the first factor','What values will the first factor contribute?','Keep the value of every digit when splitting the factor.',q.a+'='+q.at.map(t=>t.value).join('+'),{phase:'split-a'});
 push('Partition the second factor','Which products will we need?','Every part of the first factor must multiply every part of the second factor.',q.b+'='+q.bt.map(t=>t.value).join('+'),{phase:'grid'});
 push('Mark the unknown products','Have we included every pair of parts?','Each cell holds one place-value product. None may be left out.','',{phase:'products',unknown:true});
 q.cells.forEach((c,i)=>{push('Predict this product’s place value','What size will this product be?','Consider '+c.a+' multiplied by '+c.b+'. Will it be larger than, smaller than or equal to each factor?','',{active:i});push('Count the product units','What units does this multiplication produce?','Multiply the digits. The resulting count is in '+(names[c.power]||'place-value units')+'.',c.digitA+'\\times'+c.digitB+'='+c.coefficient,{pending:{count:c.coefficient,units:names[c.power]||'units'}});const revealed=[...state.revealed,i];push('Rename the partial product','What value do these units represent?',c.coefficient+' '+(names[c.power]||'units')+' has value '+c.value+'. Keep every other cell unchanged.',c.coefficient+(c.power>=0?'\\times'+10**c.power:'\\div'+10**(-c.power))+'='+c.value,{revealed,pending:null});});
 let sum=0;for(const c of q.cells){sum+=c.n*10**(q.dp-c.dp);push('Combine the partial products','How much have we combined so far?','Add the next known partial product to the running total.',(state.sum||'0')+'+'+c.value+'='+decimal(sum,q.dp),{sum:decimal(sum,q.dp),active:q.cells.indexOf(c)});}
 push('Connect the integer product','How does the integer calculation relate?','The integer factors are '+10**A.dp+' and '+10**B.dp+' times the original factors.',A.n+'\\times'+B.n+'='+(A.n*B.n),{active:-1});
 push('Rename the product','How much scaling must be undone?','Divide the integer product by '+10**q.dp+' to restore the value. Confirm that this matches the partial products.',(A.n*B.n)+'\\div'+10**q.dp+'='+q.answer,{phase:'complete'});
 }else if(type==='divide'){
 if(B.n===0)throw Error('Cannot divide by zero');const factor=10**B.dp,scaledAN=A.n*factor;let num=scaledAN,den=10**A.dp*B.n;function gcd(a,b){while(b)[a,b]=[b,a%b];return a;}const g=gcd(num,den);num/=g;den/=g;let residual=den;while(residual%2===0)residual/=2;while(residual%5===0)residual/=5;if(residual!==1)throw Error('Use a terminating quotient');
 let dp=0;while(10**dp%den!==0&&dp<8)dp++;if(dp>6)throw Error('Quotient too long');q.answer=decimal(num*(10**dp/den),dp);q.factor=factor;q.divisor=B.n;q.scaledA=decimal(A.n,Math.max(0,A.dp-B.dp));if(B.dp>A.dp)q.scaledA=decimal(A.n*10**(B.dp-A.dp),0);q.scaledB=String(B.n);
 state={phase:'chart',showA:false,showB:false,shiftA:false,shiftB:false,quotient:[],read:-1,partial:null,product:null,remainder:null,dot:false};
 push('Draw the place-value chart','Which number is being divided by which?','Identify the dividend and the divisor before changing anything.','');
 push('Place the dividend','What is the value of the dividend?',q.a+' is the amount being divided.','',{showA:true});
 push('Place the divisor','What is the divisor’s value?',q.b+' is the size or number used to divide the dividend.','',{showB:true});
 if(factor>1){push('Choose a common scale factor','What makes the divisor a whole number?','Multiply both numbers by '+factor+'. The quotient stays the same because both are scaled equally.','\\frac{'+q.a+'}{'+q.b+'}=\\frac{'+q.a+'\\times'+factor+'}{'+q.b+'\\times'+factor+'}');
 push('Scale the dividend','How does each digit’s place value change?','Each dividend digit moves '+B.dp+' place'+(B.dp===1?'':'s')+' to the left. The decimal-point boundary stays fixed.',q.a+'\\times'+factor+'='+q.scaledA,{shiftA:true,phase:'scale-a'});
 push('Scale the divisor','Have we applied the same factor to both numbers?','Move each divisor digit by the same number of places.',q.b+'\\times'+factor+'='+q.scaledB,{shiftB:true,phase:'scale-b'});}
 push('Set up the equivalent division','Is the quotient unchanged?','The divisor is now a whole number. Divide in place-value columns.',q.expression+'='+q.scaledA+'\\div'+q.scaledB,{phase:'long'});
 let dividend=q.scaledA,[whole,fraction='']=dividend.split('.'),digits=(whole+fraction).split('').map(Number),rem=0,quotient=[];
 // A finite decimal quotient may require extra zero digits in the dividend.
 const originalDigits=digits.length;let targetDp=parse(q.answer).dp;while(digits.length<whole.length+targetDp)digits.push(0);q.divisionDigits=digits;q.wholeDigits=whole.length;q.originalDigits=originalDigits;
 for(let i=0;i<digits.length;i++){
 if(i===whole.length)push('Place the quotient’s decimal point','Which place value comes next?','The next digit is in tenths. Align the quotient’s decimal point with the dividend’s decimal point.','',{dot:true});
 if(i>=originalDigits)push('Append a placeholder zero','Can we continue without changing the dividend?','Append a zero in the next decimal place. This renames the same amount.','',{appended:i});
 const partial=rem*10+digits[i],power=whole.length-1-i,digit=Math.floor(partial/q.divisor),product=digit*q.divisor,newRem=partial-product;
 push('Read the next place-value part','What can we divide at this stage?',i?'Regroup the previous remainder into the next place value, then include the next digit.':'Start with the leftmost digit.',i?rem+'\\times10+'+digits[i]+'='+partial:'',{phase:'long',read:i,partial,product:null,remainder:null});
 quotient=[...quotient,digit];push('Choose one quotient digit','How many whole groups fit?',partial+' '+(names[power]||'units')+' contains '+digit+' complete groups of '+q.divisor+'.','\\text{complete groups}='+digit,{quotient:[...quotient]});
 push('Multiply back','How much do those groups account for?','Multiply the new quotient digit by the divisor before subtracting.',digit+'\\times'+q.divisor+'='+product,{product});
 push('Subtract and retain the remainder','What remains in this place?', 'Keep the remainder for the next place-value step.',partial+'-'+product+'='+newRem,{remainder:newRem});rem=newRem;
 }
 push('Check by multiplication','Does the quotient rebuild the dividend?','Multiply the quotient by the original divisor, not just the scaled divisor.',q.answer+'\\times'+q.b+'='+q.a,{phase:'complete'});
 }else throw Error('Unknown decimal operation');
 q.steps=list;q.stageTitles=['',...list.map(s=>s.title)];q.answerTex=q.answer+(q.unit?'\\text{ '+q.unit+'}':'');return q;
}
function promptHtml(q){return q.parts?root.KaizenFractionQuantity.promptHtml(q):'Calculate '+root.katex.renderToString(q.expression,{throwOnError:true})+'.';}
function practice(mode,seed,level){const r=base.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)],int=(a,b)=>a+Math.floor(r()*(b-a+1));return [0,1,2].map(i=>{const type=mode==='mixed'?pick(level===1?['add','subtract']:level===2?['multiply']:['divide']):mode;let a,b;
 if(type==='add'||type==='subtract'){const da=pick([1,2,3]),db=pick([1,2,3]);a=decimal(int(1,6000),da,false);b=decimal(int(1,4000),db,false);if(type==='subtract'){const A=parse(a),B=parse(b);if(A.n*10**B.dp<B.n*10**A.dp)[a,b]=[b,a];}}
 if(type==='multiply'){a=decimal(int(11,99),pick([1,2]),false);b=decimal(int(2,35),1,false);}
 if(type==='divide'){const divisor=pick(['2','4','5','0.2','0.4','0.5','0.8','1.2','1.5','2.5','0.25']),B=parse(divisor),dp=Math.min(pick([0,1,2]),3-B.dp),quotient=int(1,90);a=decimal(B.n*quotient,B.dp+dp);b=divisor;}
 const q=make(type,a,b,{unit:i===2?(type==='add'?'m':type==='subtract'?'L':type==='multiply'?'square metres':'lengths'):''});if(i===2){const T=tex=>({tex}),A=T(q.a),B=T(q.b);const contexts=type==='add'?['A ribbon measures ',A,' m and a second ribbon measures ',B,' m. What is their combined length?']:type==='subtract'?['A tank contains ',A,' L. ',B,' L is used. How much remains?']:type==='multiply'?['A rectangular mat is ',A,' m long and ',B,' m wide. What is its area?']:['A ribbon is ',A,' m long. Each full length to be measured is ',B,' m. How many of these lengths does the ribbon represent?'];q.parts=contexts;q.contextPicture=type==='subtract'?'tank':type==='multiply'?'mat':'ribbon';}
 return {q,prompt:root.KaizenLessonPictures?root.KaizenLessonPictures.prompt(q,promptHtml(q)):promptHtml(q),tex:q.answerTex,answer:'Check the place values and verify the result with an estimate or inverse operation.'};});}
root.KaizenDecimalModel={...base,parse,decimal,names,make,promptHtml,practice};
})(window);
