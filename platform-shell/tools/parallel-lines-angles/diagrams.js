(function(root){
'use strict';let serial=0;
function render(q){
 const rotation=[0,25,-25,90,155,180,235,270][serial%8]*Math.PI/180,mirror=serial++%2?-1:1;
 const transform=([x,y])=>[180+.88*(mirror*x*Math.cos(rotation)-y*Math.sin(rotation)),140+.88*(mirror*x*Math.sin(rotation)+y*Math.cos(rotation))];
 const line=(a,b,cls)=>{a=transform(a);b=transform(b);const colour=cls==='transversal'?'#334155':'#245d8c';return `<line stroke="${colour}" stroke-width="${cls==='parallel-mark'?2:2.4}" fill="none" class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;};
 const theta=q.theta*Math.PI/180,tan=Math.tan(theta),levels=q.lines===2?[-54,54]:[-72,0,72];
 let out='',bounds=[0,0,360,280];
 for(const y of levels){
  out+=line([-132,y],[132,y],'parallel-line');
  out+=line([-94,y-5],[-86,y],'parallel-mark')+line([-86,y],[-94,y+5],'parallel-mark');
 }
 out+=line([-108/tan,-108],[108/tan,108],'transversal');
 function annotation(level,sector,label,cls){
  const y=levels[level],v=[y/tan,y],angles=[0,theta,Math.PI,Math.PI+theta,2*Math.PI],a=angles[sector],b=angles[sector+1],r=16;
  const start=transform([v[0]+r*Math.cos(a),v[1]+r*Math.sin(a)]),end=transform([v[0]+r*Math.cos(b),v[1]+r*Math.sin(b)]),sweep=mirror>0?1:0;
  const mid=(a+b)/2,origin=transform(v),rayA=transform([v[0]+Math.cos(a),v[1]+Math.sin(a)]),rayB=transform([v[0]+Math.cos(b),v[1]+Math.sin(b)]),u=[rayA[0]-origin[0],rayA[1]-origin[1]],z=[rayB[0]-origin[0],rayB[1]-origin[1]],cross=(u,v)=>u[0]*v[1]-u[1]*v[0],direction=Math.sign(cross(u,z));
  const halfWidth=label.length*(label.length>4?12:13)*.28+2,halfHeight=8;
  let distance=label.length>4?46:34,p;
  for(let attempt=0;attempt<50;attempt++){
   p=transform([v[0]+distance*Math.cos(mid),v[1]+distance*Math.sin(mid)]);
   if([-1,1].every(dx=>[-1,1].every(dy=>{const corner=[p[0]+dx*halfWidth-origin[0],p[1]+dy*halfHeight-origin[1]];return direction*cross(u,corner)>1&&direction*cross(corner,z)>1;})))break;
   distance+=1.5;
  }
  bounds=[Math.min(bounds[0],p[0]-halfWidth-12),Math.min(bounds[1],p[1]-halfHeight-12),Math.max(bounds[2],p[0]+halfWidth+12),Math.max(bounds[3],p[1]+halfHeight+12)];
  const colour=cls==='unknown-angle'?'#7044a2':'#244763';
  return `<path fill="none" stroke="${colour}" stroke-width="1.5" class="angle-arc ${cls}" d="M${start[0]} ${start[1]} A${r*.88} ${r*.88} 0 0 ${sweep} ${end[0]} ${end[1]}"/><text fill="${colour}" stroke="none" font-family="Arial, sans-serif" font-size="${label.length>4?12:13}" font-weight="600" class="angle-label ${cls}${label.length>4?' expression-label':''}" x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="middle">${label}</text>`;
 }
 out+=annotation(0,q.sectors[0],q.given+'°','given-angle');
 out+=annotation(q.lines-1,q.sectors[1],q.algebra?root.ParallelAngleModel.expression(q):'x','unknown-angle');
 return `<svg xmlns="http://www.w3.org/2000/svg" data-diagram-kind="parallel-angles" viewBox="${bounds[0]} ${bounds[1]} ${bounds[2]-bounds[0]} ${bounds[3]-bounds[1]}" role="img" aria-label="${q.lines} marked parallel lines crossed by a transversal; ${q.given} degrees and ${q.algebra?'an algebraic angle':'x'}" data-kind="${q.kind}" data-theta="${q.theta}">${out}</svg>`;
}
function withOrientation(index,draw){const previous=serial;serial=index;try{return draw();}finally{serial=previous;}}
root.ParallelAngleDiagram={withOrientation,render};
})(window);
