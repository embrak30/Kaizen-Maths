(function(root){
'use strict';
const words={2:'halves',3:'thirds',4:'quarters',6:'sixths',8:'eighths'},unit={2:'half',3:'third',4:'quarter',6:'sixth',8:'eighth'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rng(seed){let s=seed>>>0;return()=>{s+=0x6d2b79f5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function equal(widths){return widths.every(x=>Math.abs(x-widths[0])<1e-8);}
function validate(widths,shaded=[]){if(!widths.length||widths.some(x=>!Number.isFinite(x)||x<=0)||Math.abs(widths.reduce((a,b)=>a+b,0)-1)>1e-8)throw Error('Parts must fill one whole');if(shaded.some(i=>!Number.isInteger(i)||i<0||i>=widths.length))throw Error('Invalid shaded part');}
function bar({widths=[1],shaded=[],label='One whole',width=480,interactive=false,split=true,animate=false,color='#174ddb'}={}){
 validate(widths,shaded);let x=60,body='';const y=65,h=82;
 widths.forEach((v,i)=>{const w=v*width;body+='<rect class="bar-piece'+(shaded.includes(i)?' shaded':'')+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(shaded.includes(i)?color:'#fff')+'"'+(interactive?' tabindex="0" role="button" aria-label="Part '+(i+1)+'" aria-pressed="'+shaded.includes(i)+'" data-piece="'+i+'"':'')+'/>';if(i&&split)body+='<line class="partition'+(animate?' animate-split':'')+'" x1="'+x+'" x2="'+x+'" y1="'+y+'" y2="'+(y+h)+'"/>';x+=w;});
 return '<svg class="fraction-bar" viewBox="0 0 600 200" role="'+(interactive?'group':'img')+'" aria-label="'+esc(label)+'"><title>'+esc(label)+'</title>'+body+'<rect x="60" y="65" width="'+width+'" height="82" fill="none" class="bar-outline"/><path class="whole-bracket" d="M60 39V28H'+(60+width)+'V39"/><text x="'+(60+width/2)+'" y="18" text-anchor="middle">'+esc(label)+'</text></svg>';
}
function question(kind,r,index){const n=[2,3,4][Math.floor(r()*3)],isEqual=index===0?true:index===1?false:r()>.5,widths=Array(n).fill(1/n),shade=Math.floor(r()*n);
 if(kind==='equal'||kind==='starter'){
  if(!isEqual){const shift=1/(n*3);widths[0]+=shift;widths[n-1]-=shift;}
  return {kind,widths,shaded:[shade],prompt:kind==='starter'?'Are all the parts the same size? How can you tell?':'Can the shaded part be called one '+unit[n]+'? Explain.',answer:isEqual?(kind==='starter'?'Yes. All '+n+' parts have the same size.':'Yes. The whole has '+n+' equal parts; one is shaded.'):'No. The parts are unequal. Counting '+n+' parts is not enough.',equal:isEqual,n};
 }
 if(kind==='whole'){const longer=r()>.5,same=index===1,small=[240,300,360][Math.floor(r()*3)],large=small+(same?0:120);return {kind,n,small,large,longer,same,prompt:'Each bar has one '+unit[n]+' shaded. Are the shaded amounts equal? Why?',answer:same?'Yes. The wholes are the same size, with the same fraction shaded.':'No. One '+unit[n]+' of the longer whole is a larger amount. The fraction has the same name, but the wholes are different sizes.'};}
 const count=1+Math.floor(r()*(n-1));return {kind:'name',widths,shaded:Array.from({length:count},(_,i)=>(i+index)%n),n,count,prompt:'What fraction of the whole is shaded? What does each number tell us?',answer:count+' out of '+n+' equal parts are shaded.',tex:'\\frac{'+count+'}{'+n+'}',equal:true};
}
function practice(kind,seed){const r=rng(seed),set=[0,1,2].map(i=>question(kind,r,i));for(let i=set.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[set[i],set[j]]=[set[j],set[i]];}return set;}
root.KaizenFractionWhole={words,unit,rng,equal,bar,practice};
})(window);
