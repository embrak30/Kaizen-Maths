(function(root){
'use strict';
const rad=Math.PI/180,colour='#285d7b',accent='#7044a2';
const vec=(a,b)=>({x:b.x-a.x,y:b.y-a.y}),unit=v=>{const l=Math.hypot(v.x,v.y);return{x:v.x/l,y:v.y/l};},plus=(a,b,k=1)=>({x:a.x+k*b.x,y:a.y+k*b.y});
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function render(q){
 const m=q.model,out=[],labels=[],points={};
 function line(a,b,extra=''){out.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${colour}" stroke-width="2" fill="none" ${extra}/>`);}
 function text(s,p,kind='point'){labels.push(`<text class="proof-diagram-label" x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="${kind==='point'?13:14}" font-weight="600" fill="${kind==='point'?colour:accent}" stroke="none">${esc(s)}</text>`);}
 function dot(name,p,labelAt){points[name]=p;out.push(`<circle data-proof-point="${name}" cx="${p.x}" cy="${p.y}" r="2.6" fill="${colour}"/>`);text(name,labelAt||plus(p,{x:0,y:-1},17));}
 function polygon(p){out.push(`<polygon points="${p.map(v=>v.x+','+v.y).join(' ')}" fill="#eef6fa" stroke="${colour}" stroke-width="2"/>`);}
 function circle(c,r){out.push(`<circle cx="${c.x}" cy="${c.y}" r="${r}" fill="none" stroke="${colour}" stroke-width="2"/>`);}
 function tick(a,b,count,names){const d=unit(vec(a,b)),normal={x:-d.y,y:d.x},mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};for(let i=0;i<count;i++){const c=plus(mid,d,(i-(count-1)/2)*5);line(plus(c,normal,-6),plus(c,normal,6),`data-proof-side="${names}" data-mark="${count}"`);}}
 function wedge(v,a,b,count=1,label='',name=''){
  const u=unit(vec(v,a)),z=unit(vec(v,b)),sweep=u.x*z.y-u.y*z.x>=0?1:0;
  for(let i=0;i<count;i++){const r=14+i*5,start=plus(v,u,r),end=plus(v,z,r);out.push(`<path d="M${start.x} ${start.y} A${r} ${r} 0 0 ${sweep} ${end.x} ${end.y}" fill="none" stroke="${accent}" stroke-width="1.5" data-proof-angle="${name}" data-mark="${count}"/>`);}
  if(label){const bis=unit({x:u.x+z.x,y:u.y+z.y});text(label,plus(v,bis,label.length>1?54:36),'angle');}
 }
 function pointLabels(names,p){const c={x:p.reduce((s,v)=>s+v.x,0)/p.length,y:p.reduce((s,v)=>s+v.y,0)/p.length};p.forEach((v,i)=>dot(names[i],v,plus(v,unit(vec(c,v)),18)));}
 const polar=(c,r,a)=>({x:c.x+r*Math.cos(a*rad),y:c.y+r*Math.sin(a*rad)});
 function parallels(a,b){line(a,b);const mid={x:a.x+(b.x-a.x)*.16,y:a.y+(b.y-a.y)*.16},d=unit(vec(a,b)),n={x:-d.y,y:d.x};line(plus(plus(mid,d,-5),n,-4),mid);line(mid,plus(plus(mid,d,-5),n,4));}
 if(m.kind==='paired-triangles'){
  const c={x:m.points.reduce((s,p)=>s+p.x,0)/3,y:m.points.reduce((s,p)=>s+p.y,0)/3};
  const transform=(p,cx,theta,k,mirror)=>{const x=(p.x-c.x)*k*(mirror?-1:1),y=(p.y-c.y)*k;return{x:cx+x*Math.cos(theta*rad)-y*Math.sin(theta*rad),y:140+x*Math.sin(theta*rad)+y*Math.cos(theta*rad)};};
  [m.left,m.right].forEach((names,j)=>{
   const p=m.points.map(v=>transform(v,j?330:110,j?q.rotation+35:q.rotation,(j?m.scale:1)*1.2,j&&q.mirror));polygon(p);
   m.edgePairs.forEach(([a,b],i)=>tick(p[a],p[b],i+1,names[a]+names[b]));
   m.anglePairs.forEach((v,i)=>wedge(p[v],p[(v+1)%3],p[(v+2)%3],i+1,'',names[(v+1)%3]+names[v]+names[(v+2)%3]));pointLabels(names,p);
  });
 }else if(m.kind==='parallel-pair'){
  const [A,B,C,D,E,F]=m.names,U=m.upper,V=m.lower,theta=m.theta*rad,d={x:Math.cos(theta),y:Math.sin(theta)};
  parallels({x:40,y:U.y},{x:360,y:U.y});parallels({x:40,y:V.y},{x:360,y:V.y});line(plus(U,d,-48),plus(V,d,40));
  wedge(U,{x:350,y:U.y},V,0,'x',C+B+E);wedge(V,{x:50,y:V.y},U,0,'y',D+E+B);
  dot(A,{x:45,y:U.y},{x:45,y:U.y-14});dot(C,{x:355,y:U.y},{x:355,y:U.y-14});dot(D,{x:45,y:V.y},{x:45,y:V.y+16});dot(F,{x:355,y:V.y},{x:355,y:V.y+16});dot(B,U,{x:U.x-18,y:U.y-17});dot(E,V,{x:V.x+18,y:V.y+17});
 }else if(m.kind==='parallel-triangle'){
  const [A,B,C]=m.points,N=m.labels,D={x:A.x-110,y:A.y},E={x:A.x+110,y:A.y};polygon([A,B,C]);parallels(D,E);parallels({x:55,y:B.y},{x:350,y:B.y});
  wedge(A,D,B,1,m.angles[1]+'°',N.D+N.A+N.B);wedge(C,A,B,1,m.angles[2]+'°',N.A+N.C+N.B);wedge(A,B,C,1,'x',N.B+N.A+N.C);
  dot(N.D,D,{x:D.x,y:D.y-15});dot(N.E,E,{x:E.x,y:E.y-15});dot(N.A,A,{x:A.x+12,y:A.y-17});dot(N.B,B,{x:B.x-15,y:B.y+16});dot(N.C,C,{x:C.x+15,y:C.y+16});
 }else if(m.kind==='isosceles'){
  const [A,B,C]=m.points;polygon(m.points);tick(A,B,1,m.names[0]+m.names[1]);tick(A,C,1,m.names[0]+m.names[2]);
  if(m.numeric){wedge(A,B,C,1,m.vertex+'°');wedge(B,A,C,1,'x');}pointLabels(m.names,m.points);
 }else if(m.kind==='cyclic'){
  const c={x:200,y:140},p=m.degrees.map(a=>polar(c,82,a));circle(c,82);polygon(p);wedge(p[1],p[0],p[2],1,m.numeric?m.known+'°':'');wedge(p[3],p[0],p[2],m.numeric?1:2,m.numeric?'x':'');pointLabels(m.names,p);
 }else if(m.kind==='tangent'){
  const c={x:200,y:140},A=polar(c,78,m.theta),d={x:-Math.sin(m.theta*rad),y:Math.cos(m.theta*rad)},T=plus(A,d,70);circle(c,78);line(c,A);line(plus(A,d,-70),T);wedge(A,c,T,1,'x');dot(m.O,c,{x:c.x-18,y:c.y-14});dot(m.A,A,plus(A,unit(vec(c,A)),20));text('ℓ',plus(T,d,13));
 }else if(m.kind==='central-circle'){
  const c={x:200,y:140},A=polar(c,84,90+m.center/2),B=polar(c,84,90-m.center/2),C=polar(c,84,270);circle(c,84);line(c,A);line(c,B);line(A,C);line(B,C);wedge(C,A,B,1,m.circ+'°');wedge(c,A,B,1,'x');
  dot(m.A,A,plus(A,unit(vec(c,A)),17));dot(m.B,B,plus(B,unit(vec(c,B)),17));dot(m.C,C,{x:C.x,y:C.y-17});dot(m.O,c,{x:c.x-18,y:c.y-12});
 }
 // Reserve explicit text margins; never clip a point label when figures rotate.
 const coords=[...out.join('').matchAll(/(?:x1|x2|cx)="(-?[\d.]+)"/g)].map(m=>+m[1]);
 const labelsXY=labels.map(t=>({x:+t.match(/ x="([^"]+)/)[1],y:+t.match(/ y="([^"]+)/)[1],text:t.replace(/<[^>]*>/g,'')}));
 const minX=Math.min(0,...labelsXY.map(p=>p.x-p.text.length*4-10)),minY=Math.min(0,...labelsXY.map(p=>p.y-18)),maxX=Math.max(440,...coords,...labelsXY.map(p=>p.x+p.text.length*4+10)),maxY=Math.max(280,...labelsXY.map(p=>p.y+18));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${maxX-minX} ${maxY-minY}" role="img" aria-label="Geometric proof diagram" data-diagram-kind="proof" data-proof-type="${q.type}">${out.join('')}${labels.join('')}</svg>`;
}
root.KaizenProofDiagrams={render};
})(window);
