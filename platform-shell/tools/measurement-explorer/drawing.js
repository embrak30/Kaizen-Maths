/* Shared instrument drawings; the original explorer retains its own controls and explanations. */
(function(root){'use strict';
function render(state,position,{interactive=true,compact=false,numericScale=1}={}){
const M=root.KaizenMeasurementModel,F=M.fmt,P=(x,y)=>({x,y}),polar=(c,r,a)=>P(c.x+r*Math.cos(a*Math.PI/180),c.y-r*Math.sin(a*Math.PI/180)),mix=(a,b,t)=>a+(b-a)*t,phase=M.phase;
const line=(a,b,c='#365f75',w=2,extra='')=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const text=(s,x,y,size=20,c='#31576c',extra='')=>`<text x="${x}" y="${y}" font-size="${/^[\d.,]+$/.test(String(s))?size*numericScale:size}" fill="${c}" text-anchor="middle" font-family="Arial,sans-serif" ${extra}>${s}</text>`;
function arc(c,r,a,b,col,w=3){const p=[];for(let i=0;i<=Math.max(2,Math.ceil(Math.abs(b-a)/3));i++){const n=Math.max(2,Math.ceil(Math.abs(b-a)/3)),v=polar(c,r,mix(a,b,i/n));p.push((i?'L':'M')+v.x+' '+v.y);}return `<path d="${p.join(' ')}" fill="none" stroke="${col}" stroke-width="${w}"/>`;}
function ruler(){const m=M.metrics(state),pose=M.rulerPose(state,position),right=200+m.value*4;let out=`<rect x="200" y="210" width="${m.value*4}" height="46" fill="#e9ae55" stroke="#ac772e" stroke-width="2"/>${text('Object',200+m.value*2,194,22)}<circle cx="${right}" cy="233" r="10" fill="#fff" stroke="#b77925" stroke-width="3" data-drag="length"/>`;
 out+=`<g data-drag="ruler"><rect x="${pose.x-28}" y="${pose.y}" width="656" height="92" rx="5" fill="#e5f1f5" fill-opacity=".9" stroke="#7a9eaf" stroke-width="2"/>`;
 for(let i=0;i<=150;i++){const x=pose.x+i*4,major=i%10===0,half=i%5===0;out+=line(P(x,pose.y),P(x,pose.y+(major?34:half?25:17)),major?'#365d71':'#7596a7',major?2:1);if(major)out+=text(i/10,x,pose.y+61,20);}
 out+=text('cm',pose.x+610,pose.y+80,16)+(interactive?text('drag ruler',pose.x+300,pose.y+81,13,'#6c8e9e'):'')+'</g>';
 if(position>=1){const x=pose.x+(position>1?state.startCm*40:0);out+=`<circle cx="${x}" cy="${pose.y+3}" r="9" fill="none" stroke="#e4902f" stroke-width="3"/>`;}
 if(position>=4){for(const x of [200,right])out+=line(P(x,256),P(x,pose.y+6),'#2e98ab',2,'stroke-dasharray="5 4"');}
 if(position>=3){const whole=Math.floor(m.end/10),fraction=m.end-whole*10,x=230,y=480,w=440;out+=`<rect x="170" y="425" width="580" height="160" rx="9" fill="#fff" stroke="#c8dce6"/>${text(position<4?'One centimetre: count the 10 gaps':'Enlarged end reading',460,452,20)}${line(P(x,y),P(x+w,y),'#446b7b',2)}`;
 for(let i=0;i<=10;i++){const X=x+i*w/10;out+=line(P(X,y),P(X,y+25),'#41677b',2)+text(i,X,y+47,16);if(i<10&&position<4)out+=line(P(X+3,y-8),P(X+w/10-3,y-8),'#e3a148',5);}
 out+=text((position<4?0:whole)+' cm',x,y-12,18)+text((position<4?1:whole+1)+' cm',x+w,y-12,18)+text('millimetres beyond the centimetre mark',450,y+80,17,'#6d8796');
 if(position>=4){const X=x+fraction*w/10;out+=line(P(X,y-5),P(X,y+28),'#248e98',4);}}
 return out;
}
function protractor(){const m=M.metrics(state),pose=M.protractorPose(state,position),O=P(480,440),start=state.direction==='right'?0:180,angle=state.direction==='right'?m.value:180-m.value,B=polar(O,310,start),end=polar(O,310,angle),c=P(pose.x,pose.y),R=250;let out='';
 const l=polar(c,R,180+pose.turn),r=polar(c,R,pose.turn);out+=`<g data-drag="protractor"><path d="M${l.x} ${l.y} A${R} ${R} 0 0 1 ${r.x} ${r.y} Z" fill="#e5f1f5" fill-opacity=".72" stroke="#80a6b8" stroke-width="2"/>`+line(O,B,'#d58c33',4)+line(O,end,'#388e94',4);
 for(let a=0;a<=180;a++){const p=polar(c,R,a+pose.turn),q=polar(c,R-(a%10===0?24:a%5===0?16:8),a+pose.turn);out+=line(p,q,'#65899c',a%10===0?1.8:1);if(a%10===0){const outer=polar(c,276,a+pose.turn),inner=polar(c,207,a+pose.turn),selected=position>=4;out+=text(180-a,outer.x,outer.y+6,18,selected&&state.direction==='left'?'#217f6e':'#59788c')+text(a,inner.x,inner.y+6,18,selected&&state.direction==='right'?'#217f6e':'#59788c');}}
 out+=line(polar(c,R,pose.turn+180),polar(c,R,pose.turn),'#6c93a6',2)+`<circle cx="${c.x}" cy="${c.y}" r="14" fill="#fff" fill-opacity=".8" stroke="#df963c" stroke-width="2"/>`+line(P(c.x-9,c.y),P(c.x+9,c.y),'#b77d31',2)+line(P(c.x,c.y-9),P(c.x,c.y+9),'#b77d31',2)+'</g>';
 out+=`<circle cx="480" cy="440" r="4" fill="#244d62"/>${text('vertex',480,478,17)}<circle cx="${end.x}" cy="${end.y}" r="10" fill="#fff" stroke="#318c92" stroke-width="3" data-drag="angle"/>`;
 if(position>=4){const z=polar(c,state.direction==='right'?207:276,start+pose.turn);out+=`<circle cx="${z.x}" cy="${z.y}" r="19" fill="none" stroke="#dd9b3b" stroke-width="3"/>`;}
 if(position>=5&&M.aligned(state,position)){out+=arc(O,100,start,angle,'#2d8f85',4)+text('Read from this zero',state.direction==='right'?745:195,515,18,'#2e8079');const t=polar(c,state.direction==='right'?207:276,angle);out+=`<circle cx="${t.x}" cy="${t.y}" r="21" fill="none" stroke="#2f9a8a" stroke-width="3"/>`;}
 return out;
}
function mass(){const m=M.metrics(state),c=P(480,425),load=phase(position,2),value=m.value*load,angle=M.dialAngle(value,m.maximum),end=polar(c,95,angle),label=v=>F(state.massUnit==='kg'?v/1000:v);let out='<rect x="248" y="200" width="464" height="444" rx="35" fill="#dbe8ef" stroke="#96b1c1" stroke-width="3"/><rect x="320" y="160" width="320" height="24" rx="4" fill="#96b2c1" stroke="#64899e" stroke-width="2"/>';
 const bagY=mix(40,76,load);if(m.value>0)out+=`<g transform="translate(0 ${bagY})"><path d="M420 12 Q480 -2 540 12 L560 82 L400 82 Z" fill="#94ba9b" stroke="#527f65" stroke-width="2"/>${text('LOAD',480,52,21,'#355d46')}</g>`;out+=`<circle cx="480" cy="425" r="181" fill="#fff" stroke="#8ba7b9" stroke-width="3"/>`;
 for(let i=0;i<=20;i++){const a=M.dialAngle(i*m.minor,m.maximum),p=polar(c,168,a),q=polar(c,i%4===0?146:155,a);out+=line(p,q,'#5c7e91',i%4===0?3:2);if(i%4===0){const t=polar(c,126,a);out+=text(label(i*m.minor),t.x,t.y+6,24);}}
 out+=text(state.massUnit,480,485,24,'#71909f')+line(c,end,'#cf7940',5)+`<circle cx="480" cy="425" r="11" fill="#58788b"/><circle cx="${end.x}" cy="${end.y}" r="11" fill="#fff" stroke="#bf6b32" stroke-width="3" data-drag="mass"/>`;
 if(position>=3&&position<4){out+=arc(c,189,225,171,'#e7b053',7);const a=polar(c,218,198);out+=text('4 equal gaps',a.x-5,a.y+8,17,'#bc8b39');}
 if(position>=4){const start=M.dialAngle(m.lower,m.maximum),end=M.dialAngle(m.value,m.maximum);out+=arc(c,174,start,end,'#29968f',5);}
 return out;
}
function jug(){const m=M.metrics(state),fill=phase(position,3),value=m.value*fill,y=M.liquidY(value,m.maximum);let out='<path d="M399 263 C285 240 285 450 399 438" fill="none" stroke="#9ab8c8" stroke-width="18"/><path d="M400 180 L650 180 L676 161 L676 190 L650 207 L650 570 L400 570 Z" fill="#f9fcfe" stroke="#83a9bb" stroke-width="3"/>';
 if(value>0)out+=`<path d="M402 ${y-12} Q525 ${y+12} 648 ${y-12} L648 566 L402 566 Z" fill="#77c8df" fill-opacity=".63" stroke="none"/><path d="M402 ${y-12} Q525 ${y+12} 648 ${y-12}" stroke="#319bb9" stroke-width="3" fill="none"/>`;
 for(let i=0;i<=20;i++){const Y=M.liquidY(i*m.minor,m.maximum);out+=line(P(i%4===0?610:628,Y),P(650,Y),'#5e879b',i%4===0?2.5:1.5);if(i%4===0)out+=text(i*m.minor,687,Y+6,23);}
 out+=text('ml',687,182,21);
 if(position>=2&&position<3)out+=line(P(719,M.liquidY(0,m.maximum)),P(719,M.liquidY(m.major,m.maximum)),'#dfaa48',5)+text('4 gaps',760,540,18,'#bd903e');
 if(position>2&&position<3){out+='<g transform="translate(745 58) rotate(-24)"><rect x="-43" y="-18" width="86" height="85" rx="7" fill="#badce7" stroke="#6b9daf" stroke-width="2"/></g><path d="M700 122 Q550 96 523 207" fill="none" stroke="#61b8d0" stroke-width="8" stroke-dasharray="12 8"/>';}
 if(position>=3){out+=line(P(650,y),P(727,y),'#258fab',1.5,'stroke-dasharray="4 4"')+`<circle cx="737" cy="${y}" r="10" fill="#fff" stroke="#258fab" stroke-width="3" data-drag="capacity"/>`;}
 if(position>3){const eyeY=mix(110,y,phase(position,4));out+=line(P(525,y),P(811,eyeY),'#df9750',2,'stroke-dasharray="7 5"')+`<path d="M812 ${eyeY} Q837 ${eyeY-22} 862 ${eyeY} Q837 ${eyeY+22} 812 ${eyeY}" fill="#fff" stroke="#4c778c" stroke-width="2"/><circle cx="837" cy="${eyeY}" r="8" fill="#3e8795"/>`+text('eye level',837,eyeY+42,17);}
 if(position>=5)out+=`<circle cx="525" cy="${y}" r="9" fill="none" stroke="#267f78" stroke-width="3"/><rect x="95" y="67" width="260" height="160" rx="8" fill="#fff" stroke="#ccdde6"/>${text('Meniscus close-up',225,95,20)}<path d="M125 128 Q225 190 325 128 L325 211 L125 211 Z" fill="#b1deeb"/><path d="M125 128 Q225 190 325 128" fill="none" stroke="#319bb9" stroke-width="3"/>${line(P(125,159),P(325,159),'#c68c44',2,'stroke-dasharray="5 4"')}<circle cx="225" cy="159" r="6" fill="#267f78"/>${text('Read the bottom',225,201,17,'#2b756e')}`;

 return out;
}
const titles={length:'Ruler and object',angle:'Protractor and angle',mass:'Weighing scales',capacity:'Measuring jug'};
const box=!compact?'0 0 1000 700':state.mode==='length'?(position<2?'120 155 880 460':'35 155 820 460'):state.mode==='mass'?(position<3?'200 25 550 630':'270 225 420 410'):state.mode==='capacity'?'80 60 820 550':position<3?'0 0 1000 700':'130 100 740 470';
let svg='<svg viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+titles[state.mode]+'">'+({length:ruler,angle:protractor,mass,capacity:jug})[state.mode]()+'</svg>';
return interactive?svg:svg.replace(/ data-drag="[^"]*"/g,'');
}
root.KaizenMeasurementDrawing={render};
})(window);
