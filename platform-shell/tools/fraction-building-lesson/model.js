(function(root){
'use strict';
const base=root.KaizenFractionWhole,words={...base.words,5:'fifths'},unit={...base.unit,5:'fifth'};
function make(kind,n,count,shaded){const widths=Array(n).fill(1/n),tex='\\frac{'+count+'}{'+n+'}',p={kind,n,count,widths,shaded,tex};
 if(kind==='build')return {...p,shaded:[],questionTex:tex,prompt:'Build this fraction on paper. How many equal parts do you need? How many will you shade?',answer:'Divide the whole into '+n+' equal parts and shade '+count+'. The size of one piece is one '+unit[n]+'.'};
 if(kind==='missing')return {...p,prompt:'What fraction is shaded, and what fraction is still needed to fill the whole?',answer:count+' of '+n+' equal parts are shaded; '+(n-count)+' more '+(n-count===1?unit[n]:words[n])+' fill the whole.',tex};
 if(kind==='error')return {...p,questionTex:'\\frac{'+count+'}{'+(n-count)+'}',prompt:'Sam puts shaded parts on top and unshaded parts below. Is this a correct name for the shaded fraction?',answer:'No. The bottom number counts all '+n+' equal parts, not just the unshaded parts. '+count+' parts are shaded.'};
 return {...p,prompt:'What fraction is shaded? Explain what each number counts.',answer:count+' of the '+n+' equal parts are shaded.'+(count===n?' All the parts fill one whole.':'')};
}
function practice(kind,seed){const r=base.rng(seed),choices=kind==='starter'?[2,3,4]:[3,4,5,6,8],result=[];for(let i=0;i<3;i++){const n=choices[(i+Math.floor(r()*choices.length))%choices.length];let count=kind==='starter'?1:1+Math.floor(r()*(n-1));if(kind==='whole')count=n;const order=Array.from({length:n},(_,i)=>i);for(let j=n-1;j>0;j--){const k=Math.floor(r()*(j+1));[order[j],order[k]]=[order[k],order[j]];}result.push(make(kind==='mixed'?['name','build','missing'][i]:kind,n,count,order.slice(0,count)));}return result;}
root.KaizenFractionBuilding={...base,words,unit,practice,make};
})(window);
