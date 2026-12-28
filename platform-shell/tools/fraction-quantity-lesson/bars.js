(function(root){
'use strict';
const M=root.KaizenFractionQuantity,X=50,W=560,Y=100,H=64;
const text=(x,y,s,size=21,anchor='middle',color='#172b49')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="font-size:'+size+'px;fill:'+color+'">'+s+'</text>';
const rect=(x,y,w,fill,cls='',style='')=>'<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="64" fill="'+fill+'"'+(style?' style="'+style+'"':'')+'/>';
function value(x,y,v,unit){const prefix=unit==='$'?'$':'',suffix=unit==='$'?'':unit;if(v.d===1)return text(x,y+7,prefix+v.n+(suffix?' '+suffix:''),22);const whole=Math.floor(v.n/v.d),rem=v.n%v.d,cx=whole?x+12:x;return (whole?text(x-17,y+7,prefix+whole,22):'')+text(cx,y-9,(whole?'':prefix)+(whole?rem:v.n),20)+'<line x1="'+(cx-13)+'" x2="'+(cx+13)+'" y1="'+y+'" y2="'+y+'" stroke="#172b49"/>'+text(cx,y+23,v.d,20)+(suffix?text(cx+30,y+7,suffix,20,'start'):'');}
function insideValue(x,y,v,filled){const content=value(x,y,v,'');return filled?'<g class="value-on-colour">'+content+'</g>':content;}
function brace(x,len,y,label,lower=false){return '<path d="M'+x+' '+(y+(lower?-8:8))+'V'+y+'H'+(x+len)+'V'+(y+(lower?-8:8))+'" class="measure-brace"/>'+label;}
function draw(q,step){let body='',count=q.partsCount||q.n,extent=count;
 const change=['increase','decrease','reverse-increase','reverse-decrease'].includes(q.type),multi=['remainder','reverse-remainder','of-share'].includes(q.type);
 if(q.type==='groups')return groups(q,step);
 if(change){extent=q.up?q.n+q.a:q.n;count=extent;}
 const s=W/extent,baseCount=change?(q.reverse&&q.up?q.n+q.a:q.n):count,wholeLabel=(q.type==='reverse'||q.type==='known'||q.type==='reverse-remainder'||change&&q.reverse)&&!(step>=5&&q.type!=='known')?'?':q.whole;
 body+=rect(X,Y,baseCount*s,'white');
 body+=brace(X,baseCount*s,73,typeof wholeLabel==='string'?text(X+baseCount*s/2,51,'Unknown original whole',22):value(X+baseCount*s/2,44,wholeLabel,q.unit));
 if(change&&q.reverse&&q.up)body=rect(X,Y,(q.n+q.a)*s,'white')+brace(X,(q.n+q.a)*s,73,value(X+(q.n+q.a)*s/2,44,q.given,q.unit));
 if(step>=3){
  if(change){for(let i=0;i<baseCount;i++)body+=rect(X+i*s,Y,s,(q.up?(q.reverse?i>=q.n:i<q.a):i>=q.n-q.a)?'#bd4200':'#174ddb');}
  else if(multi){for(let i=0;i<count;i++){let color='#174ddb';if(q.type==='of-share')color=i<q.target?'#174ddb':'#e9edf4';else if(i<q.firstCells)color='#bd4200';else if(step>=(q.reverse?3:4)&&i<q.firstCells+q.secondCells)color='#6b2acb';body+=rect(X+i*s,Y,s,color);}}
  else for(let i=0;i<count;i++)body+=rect(X+i*s,Y,s,i<q.target?'#174ddb':'white');
 }
 if(change&&step>=5){
  if(q.up){body+=rect(X,Y,q.n*s,'#174ddb');for(let i=0;i<q.a;i++)body+=rect(X+(q.n+i)*s,Y,s,'#bd4200',!q.reverse&&step===5?'copied-part':'',!q.reverse?'--dx:'+(-q.n*s)+'px;--dy:0px':'');}
  else if(q.reverse){body+=rect(X,Y,(q.n-q.a)*s,'#174ddb')+rect(X+(q.n-q.a)*s,Y,q.a*s,'#bd4200','restored-part');}else{body+=rect(X,Y,(q.n-q.a)*s,'#174ddb');body+=rect(X+(q.n-q.a)*s,Y,q.a*s,'white');for(let i=q.n-q.a;i<q.n;i++)body+=rect(X+i*s,270,s,'#bd4200',step===5?'removed-part':'','--dx:0px;--dy:-170px');body+=text(X+(q.n-q.a/2)*s,355,'Removed parts',18);}
 }
 if(step>=2){const nCuts=multi&&step<(q.reverse?3:4)?q.n:baseCount;for(let i=1;i<nCuts;i++){const x=X+i*(multi&&step<(q.reverse?3:4)?W/q.n:s);body+='<line class="partition bar-cut'+(step===2||multi&&step===(q.reverse?3:4)?' animated-cut':'')+'" x1="'+x+'" x2="'+x+'" y1="100" y2="164"/>';}
  if(change&&q.up&&step>=5)for(let i=q.n;i<count;i++)body+='<line class="partition" x1="'+(X+i*s)+'" x2="'+(X+i*s)+'" y1="100" y2="164"/>';
 }
 if(multi&&step>=(q.reverse?3:4))for(let j=1;j<q.n;j++)body+='<line class="partition original-boundary" x1="'+(X+j*W/q.n)+'" x2="'+(X+j*W/q.n)+'" y1="100" y2="164"/>';
 body+='<rect class="bar-outline" x="50" y="100" width="'+(baseCount*s)+'" height="64" fill="none"/>';
 if(change&&q.up&&step>=5)body+='<rect class="bar-outline" x="'+(X+q.n*s)+'" y="100" width="'+(q.a*s)+'" height="64" fill="none"/>';
 if(step===3&&!multi){const labels=change?baseCount:count;for(let i=0;i<labels;i++)body+=text(X+(i+.5)*s,141,'?',24,'middle',change||i<q.target?'white':'#172b49');}
 if(step>=4&&!multi&&!(baseCount>8&&q.unitValue.d>1)){for(let i=0;i<baseCount;i++)body+=insideValue(X+(i+.5)*s,change&&!q.up&&!q.reverse&&step>=5&&i>=q.n-q.a?296:126,q.unitValue,change||i<q.target);if(change&&q.up&&!q.reverse&&step>=5)for(let i=q.n;i<count;i++)body+=insideValue(X+(i+.5)*s,126,q.unitValue,true);}
 if(step>=4&&!multi&&baseCount>8&&q.unitValue.d>1)body+=text(50,366,'Each small part:',18,'start')+value(260,357,q.unitValue,q.unit);
 if(!change&&!multi){const known=q.type==='reverse'||q.type==='known';if(known&&step>=3)body+=brace(X,(q.type==='known'?q.knownCount:q.a)*s,205,value(X+(q.type==='known'?q.knownCount:q.a)*s/2,236,q.given,q.unit),true);if(step>=5){const len=(q.type==='reverse'?count:q.target)*s;body+=brace(X,len,280,value(X+len/2,310,q.answer,q.unit),true);}}
 if(change){if(q.reverse&&!q.up&&step>=3)body+=brace(X,(q.n-q.a)*s,205,value(X+(q.n-q.a)*s/2,236,q.given,q.unit),true);if(step>=5){const n=q.reverse?q.n:q.factor;body+=brace(X,n*s,q.reverse&&!q.up?280:205,value(X+n*s/2,q.reverse&&!q.up?311:236,q.answer,q.unit),true);}}
 if(multi){
  if(q.type==='of-share'){if(step>=3)body+=brace(X,q.target*s,205,step>=4?value(X+q.target*s/2,236,q.selected,q.unit):text(X+q.target*s/2,236,'Selected for sharing',19),true);if(step>=5){for(let j=1;j<q.d;j++)body+='<line class="partition share-boundary" x1="'+(X+j*q.shareCells*s)+'" x2="'+(X+j*q.shareCells*s)+'" y1="94" y2="172"/>';body+=text(330,306,'Each person receives',20)+value(330,340,q.answer,q.unit);}}
  else{
   const start=X+q.firstCells*s,remLen=(count-q.firstCells)*s;
   if(step>=3)body+=brace(start,remLen,205,q.reverse?(step>=4?value(start+remLen/2,236,q.afterFirst,q.unit):text(start+remLen/2,236,'Remainder becomes the new whole',17)):value(start+remLen/2,236,q.afterFirst,q.unit),true);
   if(step>=(q.reverse?3:4))for(let j=1;j<q.d;j++)body+='<line class="partition share-boundary" x1="'+(start+j*(q.n-q.a)*s)+'" x2="'+(start+j*(q.n-q.a)*s)+'" y1="94" y2="172"/>';
   if(q.reverse&&step>=3)body+=brace(X+(q.firstCells+q.secondCells)*s,q.leftCells*s,280,value(X+(q.firstCells+q.secondCells+q.leftCells/2)*s,310,q.given,q.unit),true);
   if(!q.reverse&&step>=5)body+=brace(X+(q.firstCells+q.secondCells)*s,q.leftCells*s,280,value(X+(q.firstCells+q.secondCells+q.leftCells/2)*s,310,q.final,q.unit),true);
   
  }
 }
 if(step===1)body+='<path class="draw-whole" d="M50 100H'+(X+baseCount*s)+'V164H50Z"/>';
 return '<svg class="fraction-bar quantity-model'+(step===1?' initial-draw':'')+'" viewBox="0 0 700 390" role="img" aria-label="Bar model with equal units and labelled known and unknown quantities">'+body+'</svg>';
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
