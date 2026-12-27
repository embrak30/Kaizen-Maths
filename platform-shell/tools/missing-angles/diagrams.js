/* Geometry follows the stated angles; text remains upright after rotation/reflection. */
(function(root){
'use strict';
const rad=Math.PI/180;
let orientation=0;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const triangleSets=[[45,90,45],[30,90,60],[60,60,60],[50,50,80],[70,70,40],[40,60,80],[55,65,60]];
const quadSets=[[90,90,90,90],[90,90,65,115],[90,90,120,60],[70,110,70,110],[60,120,60,120],[80,100,80,100]];
function rotate(points){
 const i=orientation++,angle=[0,30,-30,90,150,180,210,270][i%8]*rad,mirror=i%2?-1:1;
 let p=points.map(([x,y])=>[mirror*x*Math.cos(angle)-y*Math.sin(angle),mirror*x*Math.sin(angle)+y*Math.cos(angle)]);
 const xs=p.map(p=>p[0]),ys=p.map(p=>p[1]),minX=Math.min(...xs),minY=Math.min(...ys),w=Math.max(...xs)-minX,h=Math.max(...ys)-minY,scale=Math.min(252/w,156/h);
 return p.map(([x,y])=>[160+(x-minX-w/2)*scale,110+(y-minY-h/2)*scale]);
}
function triangle(angles){
 const [a,b]=angles.map(x=>x*rad),height=160/(1/Math.tan(a)+1/Math.tan(b));
 return [[0,0],[160,0],[height/Math.tan(a),height]];
}
function quadrilateral(angles){
 // Close a convex polygon using the prescribed exterior turns.
 const dirs=[0];for(let i=1;i<4;i++)dirs.push(dirs[i-1]+(180-angles[i])*rad);
 const vectors=dirs.map(d=>[Math.cos(d),Math.sin(d)]);
 for(const second of [100,60,140,35,180]){
  const end=[160+second*vectors[1][0],second*vectors[1][1]],a=vectors[2],b=vectors[3],det=a[0]*b[1]-a[1]*b[0];
  const t=(-end[0]*b[1]+end[1]*b[0])/det,u=(-a[0]*end[1]+a[1]*end[0])/det;
  if(t>10&&u>10)return [[0,0],[160,0],end,[end[0]+t*a[0],end[1]+t*a[1]]];
 }
 throw new Error('Cannot close quadrilateral');
}
const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n);};
function text(label,x,y){const expression=label.includes('x')&&label.length>1;return `<text class="angle-label${label.includes('x')?' angle-x':''}${expression?' angle-expression':''}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="middle" dominant-baseline="middle">${label}</text>`;}
function arc(v,a,b,r=14){const u=unit([a[0]-v[0],a[1]-v[1]]),z=unit([b[0]-v[0],b[1]-v[1]]),sweep=u[0]*z[1]-u[1]*z[0]>=0?1:0;return `<path class="angle-mark" d="M${v[0]+r*u[0]} ${v[1]+r*u[1]} A${r} ${r} 0 0 ${sweep} ${v[0]+r*z[0]} ${v[1]+r*z[1]}"/>`;}
function inside(point,polygon){let yes=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
 const a=polygon[i],b=polygon[j];if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;
}return yes;}
function vertexAnnotation(p,i,label,angle){
 const v=p[i],a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],u=unit([a[0]-v[0],a[1]-v[1]]),z=unit([b[0]-v[0],b[1]-v[1]]);
 if(angle===90&&label==='90°'){
  const r=12;return `<path class="right-angle" d="M${v[0]+u[0]*r} ${v[1]+u[1]*r} l${z[0]*r} ${z[1]*r} l${-u[0]*r} ${-u[1]*r}"/>`;
 }
 const bis=unit([u[0]+z[0],u[1]+z[1]]),width=label.length*(label.length>2?6.3:7)/2+3;
 let distance=27,at;
 for(let n=0;n<50;n++){
  at=[v[0]+bis[0]*distance,v[1]+bis[1]*distance];
  if([-1,1].every(dx=>[-1,1].every(dy=>inside([at[0]+dx*width,at[1]+dy*8],p))))break;
  distance+=1.5;
 }
 return arc(v,a,b)+text(label,...at);
}
function svg(inner,kind,angles){return `<svg viewBox="0 0 320 220" role="img" aria-label="${kind}" data-angles="${angles.join(',')}">${inner}</svg>`;}
function polygon(angles,labels){
 const p=rotate(angles.length===3?triangle(angles):quadrilateral(angles));
 let out=`<polygon class="shape-fill" points="${p.map(p=>p.join(',')).join(' ')}"/>`;
 p.forEach((_,i)=>out+=vertexAnnotation(p,i,labels[i],angles[i]));
 return svg(out,angles.length===3?'Triangle angles':'Quadrilateral angles',angles);
}
function sectors(angles,labels,point=false){
 const i=orientation++,rotation=[0,35,90,145,180,235,270,315][i%8]*rad,sign=i%2?-1:1,v=[160,110],r=point?89:104;
 let sum=0,out='',rays=[];
 for(const a of [0,...angles]){if(a)sum+=a;const t=rotation+sign*sum*rad;rays.push([160+r*Math.cos(t),110+r*Math.sin(t)]);}
 const count=point?rays.length-1:rays.length;
 for(let j=0;j<count;j++)out+=`<line class="shape-line" x1="160" y1="110" x2="${rays[j][0]}" y2="${rays[j][1]}"/>`;
 sum=0;
 angles.forEach((a,j)=>{
  const theta=rotation+sign*(sum+a/2)*rad,d=labels[j].length>2?57:45;
  out+=arc(v,rays[j],rays[j+1],17)+text(labels[j],160+d*Math.cos(theta),110+d*Math.sin(theta));sum+=a;
 });
 out+='<circle cx="160" cy="110" r="2.5" fill="#244763"/>';
 return svg(out,point?'Angles at a point':'Angles on a straight line',angles);
}
function withOrientation(index,draw){const previous=orientation;orientation=index;try{return draw();}finally{orientation=previous;}}
root.MissingAngleDiagrams={withOrientation,triangleSets,quadSets,polygon,sectors,triangle,quadrilateral,pick};
})(window);
