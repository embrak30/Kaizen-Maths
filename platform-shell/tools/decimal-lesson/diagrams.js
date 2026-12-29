(function(root){
'use strict';
const M=root.KaizenDecimalModel,blue='#174ddb',orange='#bd4200',purple='#6b2acb',green='#00734e';
const text=(x,y,t,size=24,anchor='middle',fill='#172b49',cls='')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" style="font-size:'+size+'px;fill:'+fill+'">'+t+'</text>';
const rect=(x,y,w,h,fill,cls='')=>'<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
function powers(q,st){if(q.powers)return q.powers;const a=M.parse(st.shiftA?q.scaledA:q.a),b=M.parse(st.shiftB?q.scaledB:q.b),left=Math.max(a.str.split('.')[0].length,b.str.split('.')[0].length,q.a.split('.')[0].length,q.b.split('.')[0].length,q.scaledA?q.scaledA.split('.')[0].length:1,q.scaledB?q.scaledB.length:1),right=Math.max(q.A.dp,q.B.dp);return Array.from({length:left+right},(_,i)=>left-1-i);}
function digitAt(str,power,pad){const [w,f='']=str.split('.');if(power>=0){const index=w.length-1-power;return index<0?'':w[index];}return f[-power-1]??(pad?'0':'');}
function chart(q,st){const ps=powers(q,st),gap=22,cell=Math.min(125,625/ps.length),start=(800-(cell*ps.length+gap))/2,xx=i=>start+i*cell+(ps[i]<0?gap:0),ones=ps.indexOf(0),dot=xx(ones)+cell+gap/2;let out='';
 for(let i=0;i<ps.length;i++){out+=rect(xx(i)+2,65,cell-4,267,st.active===i?'#fff1a8':ps[i]>=0?'#edf3ff':'#fff1e9','place-column');const label=M.names[ps[i]]||'place';out+=text(xx(i)+cell/2,44,label,Math.min(18,cell/(label.length*.55+1)));}
 out+='<line x1="'+dot+'" x2="'+dot+'" y1="64" y2="330" stroke="'+purple+'" stroke-width="2" stroke-dasharray="5 5"/>';
 const arithmetic=q.type==='add'||q.type==='subtract';
 if(st.showA)for(let i=0;i<ps.length;i++){const value=digitAt(st.shiftA?q.scaledA:q.a,ps[i],st.pad);if(value!==''){const changed=arithmetic&&st.working[i]!==q.ad[i];const shift=q.B.dp*cell+(ps[i]>=0&&ps[i]-q.B.dp<0?gap:0);out+='<g style="--decimal-shift:'+shift+'px">'+text(xx(i)+cell/2,150,value,30,'middle',changed?'#728099':blue,changed?'exchanged-original':st.phase==='scale-a'?'decimal-shift':'')+'</g>';if(changed)out+=text(xx(i)+cell/2,107,st.working[i],24,'middle',purple,'exchange-value');}}
 if(st.showB)for(let i=0;i<ps.length;i++){const value=digitAt(st.shiftB?q.scaledB:q.b,ps[i],st.pad);if(value!==''){const shift=q.B.dp*cell+(ps[i]>=0&&ps[i]-q.B.dp<0?gap:0);out+='<g style="--decimal-shift:'+shift+'px">'+text(xx(i)+cell/2,215,value,30,'middle',orange,st.phase==='scale-b'?'decimal-shift':'')+'</g>';}}
 if(ps.some(p=>p<0)){if(st.showA)out+='<circle cx="'+dot+'" cy="145" r="7" fill="white"/><circle cx="'+dot+'" cy="145" r="3.8" fill="'+purple+'"/>';if(st.showB)out+='<circle cx="'+dot+'" cy="210" r="7" fill="white"/><circle cx="'+dot+'" cy="210" r="3.8" fill="'+purple+'"/>';if(arithmetic&&st.unknown)out+='<circle cx="'+dot+'" cy="287" r="7" fill="white"/><circle cx="'+dot+'" cy="287" r="3.8" fill="'+purple+'"/>';}
 if(arithmetic){if(st.showB)out+=text(start-22,215,q.type==='add'?'+':'−',30);if(st.unknown){out+='<line x1="'+start+'" x2="'+(xx(ps.length-1)+cell)+'" y1="239" y2="239" stroke="#172b49" stroke-width="2"/>';for(let i=0;i<ps.length;i++)out+=text(xx(i)+cell/2,292,st.result[i]===null?'?':st.result[i],30,'middle',st.result[i]===null?'#52627c':green,st.result[i]!==null&&st.active===i?'new-digit':'');}
 if(q.type==='add')for(let i=0;i<ps.length;i++)if(st.carry[i])out+=text(xx(i)+cell/2,107,st.carry[i],23,'middle',purple,'exchange-value');
 if(st.exchange){const a=xx(st.exchange.from)+cell/2,b=xx(st.exchange.to)+cell/2;out+='<path d="M'+a+' 87 Q'+((a+b)/2)+' 53 '+b+' 87" class="exchange-arrow"/><circle cx="'+b+'" cy="105" r="17" fill="none" stroke="'+purple+'" stroke-width="2"/>';}
 if(st.exchange){const target=xx(st.exchange.to)+cell/2,count=q.type==='add'?1:10;for(let i=0;i<count;i++)out+='<circle class="exchanged-counter" cx="'+(target+(count===1?0:(i%5-2)*12))+'" cy="'+(347+Math.floor(i/5)*13)+'" r="4.5" fill="'+purple+'" style="animation-delay:'+i*.04+'s"/>';}
 out+=text(400,378,st.active>=0?'Current column: '+M.names[ps[st.active]]:'Line up equal place values',20);
 }else{out+=text(start-18,150,q.type==='divide'?'Dividend':'Factor 1',18,'end')+text(start-18,215,q.type==='divide'?'Divisor':'Factor 2',18,'end');out+=text(400,370,q.type==='multiply'?'Split factors by the value of their digits.':'Scale both numbers equally; keep the quotient unchanged.',21);}
 return out;
}
function products(q,st){const cw=Math.min(155,525/q.at.length),rh=Math.min(76,220/q.bt.length),x=180,y=110;let out=text(400,29,'Place-value products',23);q.at.forEach((a,i)=>out+=text(x+(i+.5)*cw,81,a.value,27,'middle',blue));q.bt.forEach((b,i)=>out+=text(x-42,y+(i+.5)*rh+8,b.value,27,'middle',orange));
 q.cells.forEach((c,i)=>{const xx=x+c.col*cw,yy=y+c.row*rh,revealed=st.revealed.includes(i);out+=rect(xx,yy,cw,rh,st.active===i?'#fff1a8':'#edf3ff','product-cell');out+=text(xx+cw/2,yy+rh/2+9,revealed?c.value:st.unknown?'?':'',28,'middle',revealed?green:'#52627c',revealed&&st.active===i?'new-digit':'');});
 if(st.pending)out+=text(400,375,st.pending.count+' '+st.pending.units,27,'middle',purple);
 if(st.sum!==null)out+=text(400,385,'Combined so far: '+st.sum,27,'middle',green);return out;
}
function division(q,st){const cw=Math.min(52,430/(q.divisionDigits.length+1)),x=210,slot=i=>x+i*cw+(i>=q.wholeDigits?20:0),point=x+q.wholeDigits*cw-10,total=slot(q.divisionDigits.length-1)+cw;let out='';
 out+=text(72,31,'Equivalent division',21,'start');out+=text(112,132,q.scaledB,31);out+='<path d="M158 154 V91 H'+total+'" fill="none" stroke="#172b49" stroke-width="3"/>';
 const visible=Math.max(q.originalDigits,(st.appended??-1)+1);
 for(let i=0;i<q.divisionDigits.length;i++){
 if(i<visible)out+=text(slot(i),132,q.divisionDigits[i],31,'middle',i===st.read?purple:blue,i===st.read?'new-digit':'');
 let d=st.quotient[i];if(d!==undefined){const leading=i<q.wholeDigits-1&&st.quotient.slice(0,i+1).every(n=>n===0);if(!leading)out+=text(slot(i),72,d,31,'middle',green,'quotient-digit');}
 }
 if(q.originalDigits>q.wholeDigits||visible>q.wholeDigits)out+=text(point,132,'.',31,'middle',purple);
 if(st.dot)out+=text(point,72,'.',31,'middle',purple,'new-digit');
 if(st.read>=0){const end=slot(st.read),power=q.wholeDigits-1-st.read;out+=rect(end-cw/2,108,cw,33,'none','active-division-place');out+=text(65,205,'Read',20,'start')+text(end+9,205,st.partial,30,'end',blue);if(st.product!==null)out+=text(65,252,'Subtract',20,'start')+text(end+9,252,'− '+st.product,30,'end',orange);out+='<line x1="'+Math.max(180,end-100)+'" x2="'+(end+12)+'" y1="269" y2="269" stroke="#172b49" stroke-width="2"/>';if(st.remainder!==null)out+=text(65,310,'Remainder',20,'start')+text(end+9,310,st.remainder,30,'end',purple);out+=text(400,375,'Current place: '+(M.names[power]||'units'),20);}
 return out;
}
function draw(q,step){const st=q.steps[Math.max(0,step-1)].state;let body=q.type==='multiply'&&['grid','products','complete'].includes(st.phase)?products(q,st):q.type==='divide'&&['long','complete'].includes(st.phase)?division(q,st):chart(q,st);return '<svg class="fraction-bar quantity-model decimal-model" viewBox="0 0 800 410" role="img" aria-label="Place-value model for decimal '+q.type+'">'+body+'</svg>';}
root.KaizenDecimalDiagrams={draw};
})(window);
