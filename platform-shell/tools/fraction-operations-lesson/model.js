(function(root){
'use strict';
const base=root.KaizenFractionWhole,snap=root.KaizenFractionSnap,frac=(a,n)=>'\\frac{'+a+'}{'+n+'}';
const presets=[
 {label:'Join two fifths and one fifth',op:'+',a:2,b:5,c:1,d:5},
 {label:'Four fifths take away two fifths',op:'-',a:4,b:5,c:2,d:5},
 {label:'One half plus one quarter',op:'+',a:1,b:2,c:1,d:4},
 {label:'Three quarters take away one half',op:'-',a:3,b:4,c:1,d:2},
 {label:'One third plus one sixth',op:'+',a:1,b:3,c:1,d:6},
 {label:'Five sixths take away one quarter',op:'-',a:5,b:6,c:1,d:4},
 {label:'Three quarters plus five eighths',op:'+',a:3,b:4,c:5,d:8},
 {label:'One quarter plus one quarter',op:'+',a:1,b:4,c:1,d:4}
];
function question(op,a,b,c,d){if(!['+','-'].includes(op))throw Error('Choose addition or subtraction');const q=snap.question(a,b,c,d),total=op==='+'?q.total:q.na-q.nb;if(total<0)throw Error('The removed amount must not exceed the starting amount');const g=snap.gcd(total,q.unit),reduced=[total/g,q.unit/g],whole=Math.floor(total/q.unit),remainder=total%q.unit;
 return {...q,op,total,reduced,whole,remainder,sourceTex:frac(a,b)+op+frac(c,d),commonTex:frac(q.na,q.unit)+op+frac(q.nb,q.unit),resultTex:total===0?'0':frac(total,q.unit),simplestTex:total===0?'0':reduced[1]===1?String(reduced[0]):whole?whole+'\\,'+frac(remainder/snap.gcd(remainder,q.unit),q.unit/snap.gcd(remainder,q.unit)):frac(...reduced)};
}
function create(q){return {q,addition:q.op==='+'?snap.create(q):null,removed:[]};}
function place(state,id){return state.q.op==='+'?snap.place(state.addition,id):false;}
function undo(state){if(state.q.op==='+'){const id=state.addition.placed.at(-1);return id?snap.remove(state.addition,id):false;}if(!state.removed.length)return false;state.removed.pop();return true;}
function remove(state,index){if(state.q.op!=='-'||!Number.isInteger(index)||index<0||index>=state.q.na||state.removed.includes(index)||state.removed.length>=state.q.nb)return false;state.removed.push(index);return true;}
function next(state){if(state.q.op==='+'){const card=snap.cards(state.q).find(c=>!state.addition.placed.includes(c.id));return card?place(state,card.id):false;}for(let i=state.q.na-1;i>=0;i--)if(remove(state,i))return true;return false;}
function complete(state){return state.q.op==='+'?state.addition.placed.length===state.q.total:state.removed.length===state.q.nb;}
function inputs(q,{common=false}={}){let out='';for(const [a,b,y,color,name]of[[q.a,q.b,65,'#174ddb','A'],[q.c,q.d,165,'#bd4200','B']]){out+='<text x="27" y="'+(y+17)+'" text-anchor="middle">'+a+'</text><line x1="14" x2="40" y1="'+(y+25)+'" y2="'+(y+25)+'" stroke="#172b49"/><text x="27" y="'+(y+47)+'" text-anchor="middle">'+b+'</text><rect x="60" y="'+y+'" width="480" height="58" fill="white"/><rect data-source="'+name+'" x="60" y="'+y+'" width="'+(480*a/b)+'" height="58" fill="'+color+'"/>';const n=common?q.unit:b;for(let i=1;i<n;i++)out+='<line class="partition'+(common&&(i*b)%n!==0?' snap-cut':'')+'" x1="'+(60+480*i/n)+'" x2="'+(60+480*i/n)+'" y1="'+y+'" y2="'+(y+58)+'"/>';out+='<rect class="bar-outline" x="60" y="'+y+'" width="480" height="58" fill="none"/>';}
 return '<svg class="fraction-bar operation-inputs" viewBox="0 0 600 260" role="img" aria-label="Two fractions on same-sized whole bars"><path class="whole-bracket" d="M60 39V28H540V39"/><text x="300" y="18" text-anchor="middle">Same-sized wholes</text>'+out+'</svg>';
}
function make(kind,q,index){let prompt=q.op==='+'?'Join the selected amounts. What fraction is there altogether?':'Take the second amount away from the first. What fraction remains?';const contexts=['Two pieces of ribbon are measured against the same one-metre whole. Find their combined length.','A full bottle is the whole. Start with the first amount, then pour out the second. How much remains?','Use equal pieces to explain the calculation.'];if(kind==='mixed')prompt=q.op==='+'?contexts[index===0?0:2]:contexts[index===1?1:2];
 const suffix=q.resultTex===q.simplestTex?'':'='+q.simplestTex;
 return {kind,q,questionTex:q.sourceTex,prompt,tex:q.resultTex+suffix,answer:(q.b===q.d?'The pieces already have the same size.':'Rename both amounts in '+q.name+' first.')+' '+q.na+(q.op==='+'?' plus ':' take away ')+q.nb+(q.op==='+'?' makes ':' leaves ')+q.total+' '+q.name+'.'};
}
function practice(kind,seed){const r=base.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)];return [0,1,2].map(i=>{let q;
 if(kind==='starter'){const n=pick([3,4,5,6,8]),a=1+Math.floor(r()*(n-1));q=question('+',a,n,1,n);return {...make(kind,q,i),questionTex:frac(a,n),prompt:'Name the selected fraction. What size is one piece?',tex:frac(a,n),answer:a+' of '+n+' equal parts are selected.',starter:true};}
 if(kind==='same-add'||kind==='same-sub'){const n=pick([3,4,5,6,8]);if(kind==='same-add'){const a=1+Math.floor(r()*(n-1)),c=1+Math.floor(r()*(n-a));q=question('+',a,n,c,n);}else{const a=2+Math.floor(r()*(n-2)),c=1+Math.floor(r()*(a-1));q=question('-',a,n,c,n);}}
 else if(kind==='beyond')q=question('+',...pick([[3,4,5,8],[2,3,3,4],[3,5,7,10]]));
 else{const pairs=[[2,4],[2,3],[3,6],[4,6],[3,4],[4,8],[5,10]],op=kind==='unlike-add'?'+':kind==='unlike-sub'?'-':i%2===0?'+':'-';let tries=0;do{const [b,d]=pick(pairs),a=1+Math.floor(r()*(b-1)),c=1+Math.floor(r()*(d-1));if(op==='-'&&a*d<c*b)q=question(op,c,d,a,b);else q=question(op,a,b,c,d);tries++;}while(tries<50&&(q.total===0||kind==='unlike-add'&&q.total>q.unit));}
 return make(kind,q,i);});}
root.KaizenFractionOperations={...base,snap,frac,presets,question,create,place,remove,next,undo,complete,inputs,practice};
})(window);
