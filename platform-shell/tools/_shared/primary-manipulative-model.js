/* Shared counters, ten frames and base-ten blocks: used by the primary tray and lessons. */
(function(root){
'use strict';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Math.trunc(Number(v)||0)));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const colours=['red','blue','green','purple','orange'];
const colour=v=>colours.includes(v)?v:'red';
const counter=c=>'<div class="counter '+colour(c)+'"></div>';
const unit=()=>'<div class="unit"></div>';
const rod=()=>'<div class="rod">'+repeat(10,()=>'<span></span>')+'</div>';
const flat=()=>'<div class="flat">'+repeat(100,()=>'<span></span>')+'</div>';
function countersHTML(n,c='blue'){return '<div class="loose-counter-board">'+repeat(clamp(n,0,100),()=>counter(c))+'</div>';}
function tenFramesHTML(n,c='red',frames=2){n=clamp(n,0,20);return '<div class="ten-frame-wrap">'+repeat(clamp(frames,1,2),f=>'<div class="ten-frame">'+repeat(10,i=>'<div class="ten-cell">'+(f*10+i<n?counter(c):'')+'</div>')+'</div>')+'</div>';}
function decompose(n){n=clamp(n,0,999);return {hundreds:Math.floor(n/100),tens:Math.floor(n%100/10),ones:n%10};}
function baseTenHTML(n,{labels=true,hundreds=true}={}){const d=decompose(n);return '<div class="base-layout'+(hundreds?'':' two-places')+'">'+(hundreds?'<section class="base-column"><h3>'+(labels?'Hundreds':'&nbsp;')+'</h3><div class="hundreds-grid">'+repeat(d.hundreds,flat)+'</div></section>':'')+'<section class="base-column"><h3>'+(labels?'Tens':'&nbsp;')+'</h3><div class="tens-grid">'+repeat(d.tens,rod)+'</div></section><section class="base-column"><h3>'+(labels?'Ones':'&nbsp;')+'</h3><div class="ones-grid">'+repeat(d.ones,unit)+'</div></section></div>';}
function positions(n,scatter=false){return Array.from({length:n},(_,i)=>({x:8+(i%5)*20+(scatter?(i%2?3:-3):0),y:24+Math.floor(i/5)*56+(scatter?(i%3-1)*11:0)}));}
function collectionHTML(n,{counted=0,scatter=false,fromScatter=scatter,interactive=false,c='purple'}={}){n=clamp(n,0,20);counted=clamp(counted,0,n);const pos=positions(n,scatter),from=positions(n,fromScatter);return '<div class="count-collection" role="group" aria-label="Collection of counters">'+repeat(n,i=>'<'+(interactive?'button type="button"':'div')+' class="count-object '+colour(c)+(i<counted?' counted':'')+'"'+(interactive?' data-count-index="'+i+'" aria-label="Count counter '+(i+1)+'"':'')+' style="--x:'+pos[i].x+'%;--y:'+pos[i].y+'px;--from-x:'+from[i].x+'%;--from-y:'+from[i].y+'px">'+counter(c)+'<span class="count-label"'+(i<counted?'':' hidden')+'>'+(i+1)+'</span></'+(interactive?'button':'div')+'>')+'</div>';}
function groupingHTML(n,phase){n=clamp(n,10,19);return '<div class="grouping-stage" role="img" aria-label="'+n+' ones, with ten grouped into one ten">'+repeat(n,i=>{const grouped=i<10&&phase>=2,lined=i<10&&phase>=3,rest=i>=10&&phase>=3,x=lined?20:rest?190+(i-10)%3*33:20+(i%5)*33,y=lined?i*24:rest?Math.floor((i-10)/3)*33:Math.floor(i/5)*33;return '<div class="grouping-one'+(grouped?' selected-ten':'')+(phase>=4&&i<10?' joined-ten':'')+'" style="--sx:'+(20+(i%5)*33)+'px;--sy:'+Math.floor(i/5)*33+'px;--tx:'+x+'px;--ty:'+y+'px">'+unit()+'</div>';})+'</div>';}
function generator(seed){let s=seed>>>0;return ()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function practice(mode,seed){const random=generator(seed),r=(a,b)=>a+Math.floor(random()*(b-a+1));return Array.from({length:4},(_,i)=>{
 if(mode==='count'){const n=i===3?0:r(3,15);return {kind:'count',n,scatter:i%2===0,prompt:i===3?'There are no counters in the tray. What number describes it?':'How many counters are in the collection?',answer:String(n),working:n===0?'There are no objects. The number is 0.':'Count each counter once. The last number, '+n+', tells how many there are.'};}
 if(mode==='compare'){const a=r(2,10),b=i===2?a:clamp(a+(i%2?1:-1)*r(1,3),0,12);return {kind:'compare',a,b,prompt:i===1?'Which collection has fewer counters? How do you know?':'Compare the collections. Which has more, or are they equal?',answer:a===b?'The collections are equal.':(i===1?(a<b?'A':'B'):(a>b?'A':'B'))+' has '+(i===1?'fewer':'more')+' counters.',working:'Match one counter in A with one in B. A has '+a+'; B has '+b+'. '+(a===b?'Every counter has a partner.':'The difference is '+Math.abs(a-b)+'.')};}
 if(mode==='ten'){const n=i===3?10:r(1,9);return {kind:'ten',n,prompt:i===2?'A frame holds ten. '+n+' places are full. How many are empty?':n+' + □ = 10. What is missing?',answer:String(10-n),working:'There are '+n+' filled places and '+(10-n)+' empty places. '+n+' + '+(10-n)+' = 10.'};}
 const n=i===2?r(1,9)*10:r(11,99),d=decompose(n);return {kind:'place',n,prompt:i===1?'Build a number with '+d.tens+' tens and '+d.ones+' ones. What is the number?':i===3?'What is the value of the digit '+d.tens+' in '+n+'?':'How many tens and ones make '+n+'?',answer:i===1?String(n):i===3?String(d.tens*10):d.tens+' tens and '+d.ones+' ones',working:d.tens+' tens = '+d.tens*10+'. '+d.ones+' ones = '+d.ones+'. '+n+' = '+d.tens*10+' + '+d.ones+'.'};
 });}
root.KaizenPrimaryManipulatives={counter,rod,unit,flat,groupingHTML,countersHTML,tenFramesHTML,baseTenHTML,collectionHTML,decompose,practice,clamp};
})(window);
