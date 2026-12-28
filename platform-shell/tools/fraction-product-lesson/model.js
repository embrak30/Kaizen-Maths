(function(root){
'use strict';
const base=root.KaizenFractionWhole,units=root.KaizenFractionSnap,frac=(a,b)=>'\\frac{'+a+'}{'+b+'}';
function question(op,a,b,c,d){if(!['*','/'].includes(op)||![a,b,c,d].every(Number.isInteger)||a<0||c<0||b<=0||d<=0||op==='/'&&c===0)throw Error('Use valid fractions and a nonzero divisor');const N=op==='*'?a*c:a*d,D=op==='*'?b*d:b*c,g=units.gcd(N,D),rn=N/g,rd=D/g,whole=Math.floor(rn/rd),rem=rn%rd;return {op,a,b,c,d,N,D,g,rn,rd,whole,rem,sourceTex:(b===1?String(a):frac(a,b))+(op==='*'?'\\times':'\\div')+(d===1?String(c):frac(c,d)),answerTex:rd===1?String(rn):frac(rn,rd),mixedTex:whole&&rem?whole+'\\,'+frac(rem,rd):null};}
function phases(q){return ['question',...(q.b===1||q.d===1?['whole']:[]),...(q.op==='/'?['reciprocal']:[]),'numerators','denominators','products',...(q.g>1?['reduce']:[]),'answer'];}
function operands(q){const wholeCount=Math.max(1,Math.ceil(q.a/q.b),Math.ceil(q.c/q.d)),W=480/wholeCount;let out='<text x="300" y="18" text-anchor="middle">Each outlined frame is one whole</text>';for(const [a,b,y,color]of[[q.a,q.b,65,'#174ddb'],[q.c,q.d,170,'#bd4200']]){out+='<text x="27" y="'+(y+17)+'" text-anchor="middle">'+a+'</text><line x1="14" x2="40" y1="'+(y+25)+'" y2="'+(y+25)+'" stroke="#172b49"/><text x="27" y="'+(y+47)+'" text-anchor="middle">'+b+'</text>';for(let j=0;j<wholeCount;j++){const x=60+j*W;out+='<rect x="'+x+'" y="'+y+'" width="'+W+'" height="58" fill="white"/><rect x="'+x+'" y="'+y+'" width="'+(W*Math.max(0,Math.min(1,a/b-j)))+'" height="58" fill="'+color+'"/>';for(let i=1;i<b;i++)out+='<line class="partition" x1="'+(x+i*W/b)+'" x2="'+(x+i*W/b)+'" y1="'+y+'" y2="'+(y+58)+'"/>';out+='<rect class="bar-outline" x="'+x+'" y="'+y+'" width="'+W+'" height="58" fill="none"/>';}}
return '<svg class="fraction-bar operand-bars" viewBox="0 0 600 270" role="img" aria-label="Given fraction amounts on whole frames">'+out+'</svg>';}
function area(q,stage){if(q.a>q.b||q.c>q.d)throw Error('Area model uses fractions no larger than one');const X=130,Y=60,W=360,H=210;let body='<text x="310" y="24" text-anchor="middle">One whole rectangle</text><rect x="130" y="60" width="360" height="210" fill="white"/>';
if(stage>=2)body+='<rect class="area-first" x="130" y="60" width="'+(W*q.a/q.b)+'" height="210" fill="#174ddb" fill-opacity=".2"/>';
if(stage>=3)body+='<rect class="area-second" x="130" y="60" width="360" height="'+(H*q.c/q.d)+'" fill="#bd4200" fill-opacity=".2"/>';
if(stage>=4)body+='<rect class="area-overlap" data-selected-cells="'+q.N+'" x="130" y="60" width="'+(W*q.a/q.b)+'" height="'+(H*q.c/q.d)+'" fill="#00734e"/>';
if(stage>=2)for(let i=1;i<q.b;i++)body+='<line class="partition" x1="'+(X+i*W/q.b)+'" x2="'+(X+i*W/q.b)+'" y1="60" y2="270"/>';
if(stage>=3)for(let i=1;i<q.d;i++)body+='<line class="partition" x1="130" x2="490" y1="'+(Y+i*H/q.d)+'" y2="'+(Y+i*H/q.d)+'"/>';
body+='<rect class="bar-outline" x="130" y="60" width="360" height="210" fill="none"/><text x="310" y="303" text-anchor="middle">'+(stage>=2?q.a+' of '+q.b+' columns':'')+'</text><text x="310" y="333" text-anchor="middle">'+(stage>=3?q.c+' of '+q.d+' rows':'')+'</text>';return '<svg class="fraction-bar area-model" viewBox="0 0 620 355" role="img" aria-label="Taking a fraction of a fraction using equal-area cells">'+body+'</svg>';}
function svgFraction(x,y,a,b){return '<text x="'+x+'" y="'+(y-10)+'" text-anchor="middle">'+a+'</text><line x1="'+(x-12)+'" x2="'+(x+12)+'" y1="'+y+'" y2="'+y+'" stroke="#172b49" stroke-width="1.5"/><text x="'+x+'" y="'+(y+22)+'" text-anchor="middle">'+b+'</text>';}
function grouping(q,stage){
 const u=units.lcm(q.b,q.d),available=q.a*u/q.b,group=q.c*u/q.d,full=Math.floor(available/group),left=available%group,extent=Math.max(1,Math.ceil(available/group)*q.c/q.d),W=450/Math.max(1,Math.ceil(extent));
 let body='<text x="310" y="22" text-anchor="middle">How many divisor-sized groups fit?</text>';
 const wholes=Math.max(1,Math.ceil(extent));for(let j=0;j<wholes;j++)body+='<rect x="'+(70+j*W)+'" y="70" width="'+W+'" height="74" fill="white" class="bar-outline"/>';
 body+='<rect x="70" y="70" width="'+(W*q.a/q.b)+'" height="74" fill="#174ddb" fill-opacity=".22"/><text x="70" y="171">Blue: the starting amount</text>'+svgFraction(580,106,q.a,q.b);
 if(stage>=2)for(let i=1;i<wholes*u;i++)body+='<line class="partition" x1="'+(70+i*W/u)+'" x2="'+(70+i*W/u)+'" y1="70" y2="144"/>';
 if(stage>=3)for(let i=0;i<Math.ceil(available/group);i++){
  const x=70+i*group*W/u,cx=x+group*W/u/2;
  body+='<rect class="group-outline" x="'+x+'" y="65" width="'+(group*W/u)+'" height="84" fill="none" stroke="'+(i<full?'#00734e':'#bd4200')+'" stroke-width="4" stroke-dasharray="'+(i<full?'0':'7 4')+'"/>';
  body+=i<full?'<text x="'+cx+'" y="205" text-anchor="middle">1 group</text>':'<g data-group-fraction="'+left+'/'+group+'">'+svgFraction(cx-25,200,left,group)+'<text x="'+(cx+12)+'" y="207">group</text></g>';
 }
 body+='<rect x="70" y="250" width="'+(W*q.c/q.d)+'" height="74" fill="#bd4200" fill-opacity=".2" class="bar-outline"/><text x="70" y="352">One group:</text>'+svgFraction(220,345,q.c,q.d)+'<text x="260" y="352">of a whole</text>';
 return '<svg class="fraction-bar grouping-model" viewBox="0 0 640 375" role="img" aria-label="Count complete divisor groups and the fraction of a final group">'+body+'</svg>';
}
function practice(kind,seed,op){const r=base.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)];return [0,1,2].map(i=>{let q;
 if(kind==='starter'){const n=pick([3,4,5,6]),a=1+Math.floor(r()*(n-1));q=question('*',a,n,1,1);return {q,questionTex:frac(a,n),tex:frac(a,n),prompt:'Draw this fraction. How many equal parts fill the whole, and how many are selected?',answer:a+' of '+n+' equal parts are selected.',starter:true};}
 if(kind==='whole'){q=op==='*'?question('*',pick([2,3]),1,1,pick([3,4,5,6])):question('/',pick([1,2,3]),pick([3,4,5]),pick([2,3]),1);}
 else{const b=pick([2,3,4,5,6]),d=pick([2,3,4,5,6]),a=1+Math.floor(r()*(b-1)),c=1+Math.floor(r()*(d-1));q=question(op,a,b,c,d);}
 if(kind==='estimate'&&i>0)q=question(op,q.a,q.b,i===1?2:1,1);
 const commonOp=q.op==='*'?'multiply':'divide';return {q,questionTex:q.sourceTex,tex:frac(q.N,q.D)+(q.g>1?'='+q.answerTex:''),prompt:kind==='estimate'?'Will the result be larger or smaller than the first amount? Explain, then calculate.':'Show each step of the '+(commonOp==='multiply'?'multiplication':'division')+' and simplify the result.',answer:'Numerator: '+q.a+' × '+(q.op==='*'?q.c:q.d)+' = '+q.N+'. Denominator: '+q.b+' × '+(q.op==='*'?q.d:q.c)+' = '+q.D+'. '+(q.g>1?'Divide both by '+q.g+'.':'Already in simplest form.')};});}
root.KaizenFractionProduct={...base,units,frac,question,phases,operands,area,grouping,practice};
})(window);
