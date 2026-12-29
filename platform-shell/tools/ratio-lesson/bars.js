(function(root){
'use strict';
const M=root.KaizenRatioModel,colours=['#174ddb','#bd4200','#00734e'],X=65,W=540,H=42;
const text=(x,y,t,size=20,anchor='middle',fill='#172b49')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="font-size:'+size+'px;fill:'+fill+'">'+t+'</text>';
const box=(x,y,w,fill,cls='')=>'<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+H+'" fill="'+fill+'"/>';
function val(x,y,v,unit='',white=false){const color=white?'white':'#172b49',prefix=unit==='$'?'$':'',suffix=unit&&unit!=='$'?' '+unit:'';if(v.d===1)return text(x,y,prefix+v.n+suffix,20,'middle',color);return text(x,y-12,prefix+v.n,17,'middle',color)+'<line x1="'+(x-12)+'" x2="'+(x+12)+'" y1="'+(y-5)+'" y2="'+(y-5)+'" stroke="'+color+'"/>'+text(x,y+15,v.d,17,'middle',color)+(suffix?text(x+24,y,suffix,17,'start',color):'');}
const brace=(x,y,w,label)=>'<path d="M'+x+' '+(y+7)+'V'+y+'H'+(x+w)+'V'+(y+7)+'" class="measure-brace"/>'+label;
function row(x,y,n,unitWidth,colour,phase,knownUnit,values=false){let s=box(x,y,n*unitWidth,phase>=3?colour:'white');if(phase>=2)for(let i=1;i<n;i++)s+='<line class="partition'+(phase===2?' animated-ratio-cut':'')+'" x1="'+(x+i*unitWidth)+'" x2="'+(x+i*unitWidth)+'" y1="'+y+'" y2="'+(y+H)+'" style="transform-origin:0 '+y+'px"/>';if(phase===4)for(let i=0;i<n;i++)s+=box(x+i*unitWidth,y,unitWidth,'none','fit-unit');if(phase===5)for(let i=0;i<n;i++)s+=text(x+(i+.5)*unitWidth,y+28,'?',23,'middle','white');if(phase>=6)for(let i=0;i<(values?n:1);i++)s+=val(x+(i+.5)*unitWidth,y+25,knownUnit,'',true);return s+box(x,y,n*unitWidth,'none',phase===1?'bar-outline ratio-first':'bar-outline');}
function draw(q,step){const phase=q.steps[Math.max(0,step-1)]?.phase||'whole',p=step<=6?step:6;let out='';
 if(q.type==='direct'||q.type==='inverse'){
 const inverse=q.type==='inverse',parts=Math.max(q.oldCount,q.newCount),u=W/(inverse?q.oldCount:parts),firstY=100,secondY=300,hasSecond=step>=7;
 out+=text(65,24,inverse?'1. Fixed job: first team':'1. Known amount',21,'start');
 const firstKnown=inverse?q.work:q.given;
 out+=brace(X,72,q.oldCount*u,inverse&&step<6?text(X+q.oldCount*u/2,54,step===5?'?':'Fixed work: unknown'):val(X+q.oldCount*u/2,53,firstKnown,inverse?'pump-hours':q.unit));
 out+=row(X,firstY,q.oldCount,u,colours[0],inverse&&step>=3?6:Math.min(p,6),inverse?q.given:q.unitValue,inverse?step>=3:step>=6);
 out+=text(X+q.oldCount*u/2,173,q.oldCount+(inverse?' pumps':' '+q.itemName));
 if(hasSecond){const width=inverse?W:q.newCount*u,uw=width/q.newCount,np=step===7?1:step===8?2:step===9?3:step===10?5:6;
 out+=text(65,220,inverse?'2. Same job: new team':'2. Target: same unit rate',21,'start');out+=brace(X,270,width,inverse?val(X+width/2,251,q.work,'pump-hours'):step>=11?val(X+width/2,251,q.answer,q.unit):text(X+width/2,251,'Unknown target amount'));
 out+=row(X,secondY,q.newCount,uw,colours[1],np,inverse?q.answer:q.unitValue,step>=11);out+=text(X+width/2,373,q.newCount+(inverse?' pumps':' '+q.itemName));
 if(inverse&&step>=11)out+=text(335,420,'Same work; more pumps means less time.',20);}
 }else if(q.type==='known'||q.type==='difference'||q.type==='change'){
 const change=q.type==='change',extra=change?M.div(q.added,q.unitValue).n/M.div(q.added,q.unitValue).d:0,uw=W/(Math.max(...q.weights)+(change?extra:0)),ys=change?[85,155]:[100,225];
 q.weights.forEach((n,i)=>{out+=text(X,ys[i]-15,q.labels[i],19,'start')+row(X,ys[i],n,uw,colours[i],p,q.unitValue,step>=q.steps.findIndex(s=>s.phase==='amount-'+i)+1);});
 if(q.type==='known'&&step>=3)out+=brace(X,70,q.weights[0]*uw,val(X+q.weights[0]*uw/2,49,q.given,q.unit));
 if(q.type==='difference'&&step>=3){const start=X+q.weights[0]*uw,len=(q.weights[1]-q.weights[0])*uw;out+='<line class="ratio-guide" x1="'+start+'" x2="'+start+'" y1="142" y2="306"/>'+brace(start,300,len,val(start+len/2,332,q.given,q.unit));}
 if(change){out+=text(335,27,'Original total: '+M.plain(q.given)+' '+(q.unit==='$'?'dollars':q.unit),20);const changedIndex=q.steps.findIndex(s=>s.phase==='changed')+1;if(step>=changedIndex){const add=step>=changedIndex+1;out+=text(X,250,'New model: first share changes; second stays fixed',19,'start');out+=row(X,280,q.weights[0],uw,colours[0],6,q.unitValue,true)+row(X,355,q.weights[1],uw,colours[1],6,q.unitValue,true);if(add){out+=box(X+q.weights[0]*uw,280,extra*uw,'#6b2acb','ratio-added')+box(X+q.weights[0]*uw,280,extra*uw,'none','bar-outline')+val(X+(q.weights[0]+extra/2)*uw,305,q.added,'',true);}if(step>=changedIndex+2)out+=text(335,435,'New ratio '+q.newRatio.join(' : '),23);}}
 }else{
 const uw=W/q.totalParts,y=145;out+=brace(X,85,W,q.type==='equivalent'?text(335,64,'Same unit size in every group'):val(335,64,q.given,q.unit));
 if(step<3)out+=row(X,y,q.totalParts,uw,colours[0],p,q.unitValue,false);
 else{let offset=0;q.weights.forEach((n,i)=>{const amountStage=q.steps.findIndex(s=>s.phase==='amount-'+i)+1;out+=row(X+offset*uw,y,n,uw,colours[i],p,q.unitValue,step>=amountStage)+text(X+(offset+n/2)*uw,225,q.labels[i]+' · '+n+' units',18);if(step>=amountStage)out+=val(X+(offset+n/2)*uw,280,q.amounts[i],q.type==='equivalent'?'':q.unit);offset+=n;});}
 if(q.type==='equivalent'&&step>=3)out+=brace(X,330,uw,val(X+uw/2,367,q.given,'per unit'));
 }
 return '<svg class="fraction-bar quantity-model ratio-model" viewBox="0 0 700 460" role="img" aria-label="Equal-unit bar model for '+q.type+'">'+out+'</svg>';
}
root.KaizenRatioBars={draw};
})(window);
