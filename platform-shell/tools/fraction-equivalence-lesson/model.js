(function(root){
'use strict';
const base=root.KaizenFractionWhole,frac=(a,n)=>'\\frac{'+a+'}{'+n+'}';
function pair(a,n,k=2,b=a*k,d=n*k,{animate=false}={}){
 if(!Number.isInteger(n)||!Number.isInteger(d)||n<2||d<2||a<0||a>n||b<0||b>d)throw Error('Invalid fraction bars');
 let out='<path class="whole-bracket" d="M60 38V28H540V38"/><text x="300" y="18" text-anchor="middle">Same-sized wholes</text>';
 for(const [numerator,denominator,y,row]of[[a,n,65,'original'],[b,d,205,'renamed']]){
  out+='<rect x="60" y="'+y+'" width="480" height="65" fill="white"/><rect data-shade="'+row+'" x="60" y="'+y+'" width="'+(480*numerator/denominator)+'" height="65" fill="#174ddb"/>';
  for(let i=1;i<denominator;i++){const extra=row==='renamed'&&denominator===n*k&&i%k!==0;out+='<line class="partition'+(extra?' subdivision':'')+(extra&&animate?' animate-refine':'')+'" x1="'+(60+480*i/denominator)+'" x2="'+(60+480*i/denominator)+'" y1="'+y+'" y2="'+(y+65)+'" style="transform-origin:0 '+y+'px"/>';}
  out+='<rect class="bar-outline" x="60" y="'+y+'" width="480" height="65" fill="none"/><text x="300" y="'+(y+91)+'" text-anchor="middle">'+(row==='original'?'Bar A':'Bar B')+'</text>';
 }
 return '<svg class="fraction-bar equivalent-pair" viewBox="0 0 600 325" role="img" aria-label="Two same-sized whole bars partitioned into '+n+' and '+d+' equal parts">'+out+'</svg>';
}
function make(kind,a,n,k,index=0){const d=n*k,b=a*k,tex=frac(a,n)+'='+frac(b,d),p={kind,a,n,k,b,d,widths:Array(n).fill(1/n),shaded:Array.from({length:a},(_,i)=>i),tex};
 if(kind==='starter')return {...p,tex:frac(a,n),prompt:'What fraction is shaded? Explain what each number counts.',answer:a+' of '+n+' equal parts are shaded.'};
 if(kind==='missing'){const bottom=index%2===1;return {...p,questionTex:frac(a,n)+'='+frac(bottom?b:'?',bottom?'?':d),prompt:'Complete the missing number. How do the bars support your answer?',answer:bottom?'The missing denominator is '+d+'. Each original part was split into '+k+'.':'The missing numerator is '+b+'. Each selected part was split into '+k+'.'};}
 if(kind==='group')return {...p,tex:frac(b,d)+'='+frac(a,n),questionTex:frac(b,d)+'='+frac('?',n),prompt:'Give the same amount a name using fewer equal parts.',answer:'Group '+k+' small parts to make each larger part: '+b+' out of '+d+' becomes '+a+' out of '+n+'.'};
 if(kind==='compare'){const same=index!==1,other=same?b:(b===d-1?b-1:b+1);return {...p,b:other,equivalent:same,tex:frac(a,n)+(same?'=':'\\ne')+frac(other,d),prompt:'Are the two fractions equivalent? What evidence can you see?',answer:same?'Yes. The same proportion of each same-sized whole is shaded.':'No. The shaded amounts end at different places on same-sized wholes.'};}
 if(kind==='error')return {...p,questionTex:frac(a,n)+'='+frac(a+1,n+1),prompt:'Sam added one to both numbers. Does this keep the shaded amount the same?',answer:'No. Adding one to each number changes the fraction. Splitting every original part into '+k+' gives '+b+' out of '+d+'.'};
 return {...p,prompt:'Name both shaded amounts. What changes, and what stays the same?',answer:'There are '+k+' times as many equal parts and selected parts. The shaded amount is unchanged.'};
}
function practice(kind,seed){const r=base.rng(seed);return [0,1,2].map(i=>{const n=[2,3,4,5][Math.floor(r()*4)],a=1+Math.floor(r()*(n-1)),k=n<=4&&r()>.5?3:2,mode=kind==='mixed'?['missing','compare','group'][i]:kind;return make(mode,a,n,k,i);});}
root.KaizenFractionEquivalence={...base,frac,pair,make,practice};
})(window);
