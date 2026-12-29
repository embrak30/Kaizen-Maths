(function(root){
'use strict';
const M=root.KaizenFractionQuantity,X=50,W=560,Y=100,H=64;
const text=(x,y,s,size=21,anchor='middle',color='#172b49')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="font-size:'+size+'px;fill:'+color+'">'+s+'</text>';
const rect=(x,y,w,fill,cls='',style='')=>'<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="64" fill="'+fill+'"'+(style?' style="'+style+'"':'')+'/>';
function value(x,y,v,unit){const prefix=unit==='$'?'$':'',suffix=unit==='$'?'':unit;if(v.d===1)return text(x,y+7,prefix+v.n+(suffix?' '+suffix:''),22);const whole=Math.floor(v.n/v.d),rem=v.n%v.d,cx=whole?x+12:x;return (whole?text(x-17,y+7,prefix+whole,22):'')+text(cx,y-9,(whole?'':prefix)+(whole?rem:v.n),20)+'<line x1="'+(cx-13)+'" x2="'+(cx+13)+'" y1="'+y+'" y2="'+y+'" stroke="#172b49"/>'+text(cx,y+23,v.d,20)+(suffix?text(cx+30,y+7,suffix,20,'start'):'');}
function insideValue(x,y,v,filled){const content=value(x,y,v,'');return filled?'<g class="value-on-colour">'+content+'</g>':content;}
function brace(x,len,y,label,lower=false){return '<path d="M'+x+' '+(y+(lower?-8:8))+'V'+y+'H'+(x+len)+'V'+(y+(lower?-8:8))+'" class="measure-brace"/>'+label;}
function draw(q,step){const visual=q.frames&&q.frames[step-1];if(visual){q={...q,_visual:visual};step=visual.frame;}let body='',count=q.partsCount||q.n,extent=count;
 const change=['increase','decrease','reverse-increase','reverse-decrease'].includes(q.type),multi=['remainder','reverse-remainder','of-share'].includes(q.type);
 if(q.type==='groups')return groups(q,step);
 if(multi)return multiBars(q,step);
 if(change){extent=q.up?q.n+q.a:q.n;count=extent;}
 const marked=q.type==='known'&&q._visual&&q._visual.frame<5?q.knownCount:q.target;
 const s=W/extent,baseCount=change?(q.reverse&&q.up?q.n+q.a:q.n):count,wholeLabel=(q.type==='reverse'||q.type==='known'||q.type==='reverse-remainder'||change&&q.reverse)&&!(step>=5&&q.type!=='known')?'?':q.whole;
 body+=rect(X,Y,baseCount*s,'white');
 body+=brace(X,baseCount*s,73,typeof wholeLabel==='string'?text(X+baseCount*s/2,51,'Unknown original whole',22):value(X+baseCount*s/2,44,wholeLabel,q.unit));
 if(change&&q.reverse&&q.up)body=rect(X,Y,(q.n+q.a)*s,'white')+brace(X,(q.n+q.a)*s,73,value(X+(q.n+q.a)*s/2,44,q.given,q.unit));
 if(step>=3){
  if(change){for(let i=0;i<baseCount;i++)body+=rect(X+i*s,Y,s,(q.up?(q.reverse?i>=q.n:i<q.a):i>=q.n-q.a)?'#bd4200':'#174ddb');}

  else for(let i=0;i<count;i++)body+=rect(X+i*s,Y,s,i<marked?'#174ddb':'white');
 }
 if(change&&step>=5){
  if(q.up){body+=rect(X,Y,q.n*s,'#174ddb');for(let i=0;i<q.a;i++)body+=rect(X+(q.n+i)*s,Y,s,'#bd4200',!q.reverse&&step===5?'copied-part':'',!q.reverse?'--dx:'+(-q.n*s)+'px;--dy:0px':'');}
  else if(q.reverse){body+=rect(X,Y,(q.n-q.a)*s,'#174ddb')+rect(X+(q.n-q.a)*s,Y,q.a*s,'#bd4200','restored-part');}else{body+=rect(X,Y,(q.n-q.a)*s,'#174ddb');body+=rect(X+(q.n-q.a)*s,Y,q.a*s,'white');for(let i=q.n-q.a;i<q.n;i++)body+=rect(X+i*s,270,s,'#bd4200',step===5?'removed-part':'','--dx:0px;--dy:-170px');body+=text(X+(q.n-q.a/2)*s,355,'Removed parts',18);}
 }
 if(step>=2){const nCuts=baseCount;for(let i=1;i<nCuts;i++){const x=X+i*s;body+='<line class="partition bar-cut'+(step===2?' animated-cut':'')+'" x1="'+x+'" x2="'+x+'" y1="100" y2="164"/>';}
  if(change&&q.up&&step>=5)for(let i=q.n;i<count;i++)body+='<line class="partition" x1="'+(X+i*s)+'" x2="'+(X+i*s)+'" y1="100" y2="164"/>';
 }
 body+='<rect class="bar-outline" x="50" y="100" width="'+(baseCount*s)+'" height="64" fill="none"/>';
 if(change&&q.up&&step>=5)body+='<rect class="bar-outline" x="'+(X+q.n*s)+'" y="100" width="'+(q.a*s)+'" height="64" fill="none"/>';
 if(step===3&&!multi&&(!q._visual||q._visual.phase==='questions')){const labels=change?baseCount:count;for(let i=0;i<labels;i++)body+=text(X+(i+.5)*s,141,'?',24,'middle',change||i<marked?'white':'#172b49');}
 if(step>=4&&!multi&&!(baseCount>8&&q.unitValue.d>1)){for(let i=0;i<(q._visual&&q._visual.phase==='unit'?1:baseCount);i++)body+=insideValue(X+(i+.5)*s,change&&!q.up&&!q.reverse&&step>=5&&i>=q.n-q.a?296:126,q.unitValue,change||i<marked);if(change&&q.up&&!q.reverse&&step>=5)for(let i=q.n;i<count;i++)body+=insideValue(X+(i+.5)*s,126,q.unitValue,true);}
 if(step>=4&&!multi&&baseCount>8&&q.unitValue.d>1)body+=text(50,366,'Each small part:',18,'start')+value(260,357,q.unitValue,q.unit);
 if(!change&&!multi){const known=q.type==='reverse'||q.type==='known';if(known&&step>=3)body+=brace(X,(q.type==='known'?q.knownCount:q.a)*s,205,value(X+(q.type==='known'?q.knownCount:q.a)*s/2,236,q.given,q.unit),true);if(step>=5){const len=(q.type==='reverse'?count:q.target)*s;body+=brace(X,len,280,value(X+len/2,310,q.answer,q.unit),true);}}
 if(change){if(q.reverse&&!q.up&&step>=3)body+=brace(X,(q.n-q.a)*s,205,value(X+(q.n-q.a)*s/2,236,q.given,q.unit),true);if(step>=5){const n=q.reverse?q.n:q.factor;body+=brace(X,n*s,q.reverse&&!q.up?280:205,value(X+n*s/2,q.reverse&&!q.up?311:236,q.answer,q.unit),true);}}

 if(q._visual&&q._visual.phase==='fit')for(let i=0;i<baseCount;i++)body+=rect(X+i*s,Y,s,'none','fit-unit','animation-delay:'+i*.12+'s');
 if(q._visual&&['reference','fit'].includes(q._visual.phase)){const ref=q.type==='known'?q.knownCount:q.type==='reverse'?q.a:q.target;body+=brace(X,ref*s,280,text(X+ref*s/2,310,q._visual.phase==='fit'?ref+' of '+baseCount+' equal parts':q.percent!=null?'Reference percentage':'Reference fraction',19),true);}
 if(step===1)body+='<path class="draw-whole" d="M50 100H'+(X+baseCount*s)+'V164H50Z"/>';
 return '<svg class="fraction-bar quantity-model'+(step===1?' initial-draw':'')+'" viewBox="0 0 700 390" role="img" aria-label="Bar model with equal units and labelled known and unknown quantities">'+body+'</svg>';
}
function multiBars(q,step){
 const firstY=84,secondY=308,h=44,remW=W*(q.n-q.a)/q.n,selW=W*q.a/q.n,reverse=q.type==='reverse-remainder',sharing=q.type==='of-share',transition=sharing||reverse?5:4;
 const firstWidth=reverse?remW:W,secondWidth=sharing?selW:reverse?W:remW,firstCount=reverse?q.d:q.n;
 const box=(x,y,w,fill,attrs='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+attrs+'/>';
 const cut=(x,y,cls='')=>'<line class="partition '+cls+'" x1="'+x+'" x2="'+x+'" y1="'+y+'" y2="'+(y+h)+'" style="transform-origin:0 '+y+'px"/>';
 let top=text(X,26,reverse?'1. Whole before the second use':'1. Original whole',21,'start');
 top+=brace(X,firstWidth,66,reverse&&!(q._visual?q._visual.firstReady:step>=4)?text(X+firstWidth/2,44,'Unknown amount',22):value(X+firstWidth/2,35,reverse?q.afterFirst:q.whole,q.unit));
 top+=box(X,firstY,firstWidth,'white');
 if(step>=3){const used=reverse?q.b/q.d:q.a/q.n,usedW=firstWidth*used;
  if(sharing)top+=box(X,firstY,selW,'#174ddb')+box(X+selW,firstY,W-selW,'#e9edf4');
  else top+=box(X,firstY,usedW,reverse?'#6b2acb':'#bd4200')+box(X+usedW,firstY,firstWidth-usedW,'#174ddb');
 }
 if(step>=2)for(let i=1;i<firstCount;i++)top+=cut(X+i*firstWidth/firstCount,firstY,step===2?'multi-cut':'');
 top+=box(X,firstY,firstWidth,'none','class="bar-outline" data-stage-bar="first"');
 const knownStep=sharing?4:reverse?3:3;
 if(step>=knownStep&&(!q._visual||reverse||q._visual.firstReady)){const span=sharing?selW:reverse?firstWidth*(q.d-q.b)/q.d:remW,start=sharing?X:reverse?X+firstWidth*q.b/q.d:X+W*q.a/q.n;
  top+=brace(start,span,147,value(start+span/2,177,sharing?q.selected:reverse?q.given:q.afterFirst,q.unit),true);
 }
 if(q._visual&&step<transition){
  const part=firstWidth/firstCount,phase=q._visual.phase;
  if(phase==='questions')for(let i=0;i<firstCount;i++)top+=text(X+(i+.5)*part,firstY+29,'?',24,'middle',i<(reverse?q.b:q.a)?'white':step>=3?'white':'#172b49');
  if(phase==='unit')top+=insideValue(X+((reverse?q.b:0)+.5)*part,firstY+15,reverse?M.div(q.given,M.R(q.d-q.b)):M.div(q.whole,M.R(q.n)),true);
  if(phase==='fit')for(let i=0;i<firstCount;i++)top+=box(X+i*part,firstY,part,'none','class="fit-unit" style="animation-delay:'+i*.12+'s"');
  if(phase==='reference'||phase==='fit'){const start=reverse?X+firstWidth*q.b/q.d:X,len=reverse?firstWidth*(q.d-q.b)/q.d:selW;top+=box(start,firstY,len,'none','class="reference-outline"');top+=text(330,216,phase==='fit'?(reverse?q.d-q.b:q.a)+' of '+firstCount+' equal parts':q.percent!=null?'Reference percentage':'Reference fraction',20);}
 }
 let body='<g class="'+(step>=transition?'bar-reference':'')+'" data-reference-for="second">'+top+'</g>';
 if(step>=transition){
  body+=text(X,228,sharing?'2. New whole: amount to share':reverse?'2. New bar: original whole':'2. New whole: the remainder',21,'start');
  const known=reverse?(q._visual?q._visual.secondReady:step>=7):null;
  body+=brace(X,secondWidth,292,reverse&&!known?text(X+secondWidth/2,270,'Unknown original amount',22):value(X+secondWidth/2,258,reverse?q.whole:sharing?q.selected:q.afterFirst,q.unit));
  body+=box(X,secondY,secondWidth,'white');
  const sourceX=sharing?X:reverse?X:X+W*q.a/q.n,targetX=reverse?X+W*q.a/q.n:X,copyW=reverse?remW:secondWidth;
  const copyClass=step===transition?'new-whole-copy':'';
  body+=box(targetX,secondY,copyW,'#174ddb','class="'+copyClass+'" data-copied-quantity="true" style="--dx:'+(sourceX-targetX)+'px;--dy:'+(firstY-secondY)+'px"');
  if(reverse)body+=box(X,secondY,W*q.a/q.n,'#e9edf4');
  const divideStep=sharing||reverse?6:5,calcStep=sharing||reverse?7:6;
  if(step>=divideStep){const n=reverse?q.n:q.d,part=secondWidth/n;
   if(!reverse&&!sharing&&(!q._visual||q._visual.phase!=='divide'))body+=box(X,secondY,q.b*part,'#6b2acb')+box(X+q.b*part,secondY,(n-q.b)*part,'#174ddb');
   if(reverse&&(!q._visual||q._visual.phase!=='divide'))body+=box(X,secondY,q.a*part,'#bd4200')+box(X+q.a*part,secondY,(q.n-q.a)*part,'#174ddb');
   for(let i=1;i<n;i++)body+=cut(X+i*part,secondY,step===divideStep?'multi-cut':'');
   if(step<calcStep&&(!q._visual||q._visual.phase==='questions'))for(let i=0;i<n;i++)body+=text(X+(i+.5)*part,secondY+29,'?',24,'middle','white');
   if(step>=calcStep){const one=reverse?M.div(q.afterFirst,M.R(q.n-q.a)):sharing?q.answer:M.div(q.afterFirst,M.R(q.d));for(let i=0;i<(q._visual&&q._visual.phase==='unit'?1:n);i++)body+=insideValue(X+(i+.5)*part,secondY+15,one,true);}
  }
  if(q._visual&&q._visual.phase==='fit'){const n=reverse?q.n:q.d;for(let i=0;i<n;i++)body+=box(X+i*secondWidth/n,secondY,secondWidth/n,'none','class="fit-unit" style="animation-delay:'+i*.12+'s"');}
  if(q._visual&&['reference','fit'].includes(q._visual.phase)){const part=secondWidth/(reverse?q.n:q.d),start=reverse?X+q.a*part:X,len=(reverse?q.n-q.a:sharing?1:q.b)*part;body+=box(start,secondY,len,'none','class="reference-outline"');body+=text(330,448,q._visual.phase==='fit'?(reverse?q.n-q.a:sharing?1:q.b)+' of '+(reverse?q.n:q.d)+' equal parts':q.percent!=null?'Reference percentage':'Reference fraction',19);}
  body+=box(X,secondY,secondWidth,'none','class="bar-outline" data-stage-bar="second"');
  if(reverse&&step>=5){const len=W*(q.n-q.a)/q.n;body+=brace(X+W*q.a/q.n,len,375,value(X+W*q.a/q.n+len/2,403,q.afterFirst,q.unit),true);}
  if(sharing&&step>=7)body+=text(X,405,'Each share:',19,'start')+value(260,404,q.answer,q.unit);
  if(!sharing&&!reverse&&step>=7){const used=secondWidth*q.b/q.d,len=secondWidth-used;body+=brace(X+used,len,375,value(X+used+len/2,403,q.final,q.unit),true);}
 }
 return '<svg class="fraction-bar quantity-model multi-model" viewBox="0 0 700 460" role="img" aria-label="First calculation on a reference bar, then a separate bar representing the next whole">'+body+'</svg>';
}
function groups(q,step){const unit=W/q.available,gw=q.groupSize*unit;let out=rect(X,Y,W,'#eaf0fb')+brace(X,W,73,value(330,44,q.whole,q.unit));
 if(step>=2)for(let i=1;i<q.available;i++)out+='<line class="partition fine-cut" x1="'+(X+i*unit)+'" x2="'+(X+i*unit)+'" y1="100" y2="164"/>';
 if(step>=3){const count=step>=4?q.full:1;for(let i=0;i<count;i++)out+='<g class="'+(step===3||step===4?'count-group':'')+'" style="animation-delay:'+(i*.07)+'s">'+rect(X+i*gw,Y,gw,i%2?'#1969b2':'#00734e')+'<rect x="'+(X+i*gw)+'" y="100" width="'+gw+'" height="64" fill="none" class="partition group-boundary"/>'+text(X+(i+.5)*gw,194,i+1,17)+'</g>';out+=text(50,247,q.measure?'One group:':'One piece:',20,'start')+rect(X,270,gw,'#bd4200')+value(X+gw+70,294,q.piece,q.unit);}
 out+='<rect class="bar-outline" x="50" y="100" width="560" height="64" fill="none"/>';
 if(step>=5&&q.left.n)out+=brace(X+q.full*gw,W-q.full*gw,211,value(X+q.full*gw+(W-q.full*gw)/2,240,q.left,q.unit),true);
 if(step>=4)out+=text(330,360,q.full+' complete '+(q.measure?'groups':'pieces')+(q.left.n?' and a remainder':''),23);
 if(step===1)out+='<path class="draw-whole" d="M50 100H610V164H50Z"/>';
 return '<svg class="fraction-bar quantity-model'+(step===1?' initial-draw':'')+'" viewBox="0 0 700 390" role="img" aria-label="Available amount partitioned into common measurement units and complete piece groups">'+out+'</svg>';
}
root.KaizenQuantityBars={draw};
})(window);
