(function(root){
'use strict';
const M=typeof module==='object'&&module.exports?require('./model'):root.AdvancedAngles,esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const overlaps=(a,b,pad=2)=>a[0]<b[2]+pad&&a[2]>b[0]-pad&&a[1]<b[3]+pad&&a[3]>b[1]-pad;
function hitsBox(a,b,r){
 let low=0,high=1;
 for(let axis=0;axis<2;axis++){const d=b[axis]-a[axis];if(Math.abs(d)<1e-9){if(a[axis]<r[axis]||a[axis]>r[axis+2])return false;}else{const u=(r[axis]-a[axis])/d,v=(r[axis+2]-a[axis])/d;low=Math.max(low,Math.min(u,v));high=Math.min(high,Math.max(u,v));if(low>high)return false;}}
 return true;
}
function render(q){
 const rad=q.orientation.rotation*Math.PI/180,m=q.orientation.mirror;
 const turn=([x,y])=>[m*x*Math.cos(rad)-y*Math.sin(rad),-(m*x*Math.sin(rad)+y*Math.cos(rad))];
 const raw=Object.fromEntries(Object.entries(q.points).map(([k,v])=>[k,turn(v)])),all=Object.values(raw).slice();
 if(q.circle){const c=turn(q.circle.o);all.push([c[0]-q.circle.r,c[1]-q.circle.r],[c[0]+q.circle.r,c[1]+q.circle.r]);}
 const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),scale=Math.min(370/(xmax-xmin),260/(ymax-ymin));
 const fit=p=>[260+(p[0]-(xmin+xmax)/2)*scale,195+(p[1]-(ymin+ymax)/2)*scale];
 const pts=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,fit(v)]));
 const line=(a,b,colour='#2b4559',width=2)=>`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;
 let out='',boxes=[],annotations=[];
 if(q.circle){const c=fit(turn(q.circle.o));out+=`<circle cx="${c[0]}" cy="${c[1]}" r="${q.circle.r*scale}" fill="#f5fbfa" stroke="#426a7a" stroke-width="1.8"/>`;}
 for(const edge of q.edges)out+=line(pts[edge[0]],pts[edge[1]],edge.includes('O')?'#3d8881':'#2b4559',edge.includes('O')?1.6:2);
 function tick(edge,count=1){const a=pts[edge[0]],b=pts[edge[1]],d=M.unit?M.unit(M.sub(b,a)):M.mul(M.sub(b,a),1/M.len(M.sub(b,a))),normal=[-d[1],d[0]],mid=M.mul(M.add(a,b),.5);let result='';for(let i=0;i<count;i++){const p=M.add(mid,M.mul(d,(i-(count-1)/2)*5));result+=line(M.add(p,M.mul(normal,-4)),M.add(p,M.mul(normal,4)),'#3d8881',1.6);}return result;}
 q.equal.forEach((set,i)=>set.forEach(e=>{out+=tick(e,i+1);}));
 q.parallel.forEach(set=>set.forEach(e=>{const a=pts[e[0]],b=pts[e[1]],d=M.mul(M.sub(b,a),1/M.len(M.sub(b,a))),n=[-d[1],d[0]],p=M.add(a,M.mul(M.sub(b,a),.72));out+=line(M.add(p,M.add(M.mul(d,-6),M.mul(n,4))),p,'#267a71',2)+line(p,M.add(p,M.add(M.mul(d,-6),M.mul(n,-4))),'#267a71',2);}));
 function wedge(a,o,b){
  const u=M.mul(M.sub(a,o),1/M.len(M.sub(a,o))),v=M.mul(M.sub(b,o),1/M.len(M.sub(b,o)));let start=Math.atan2(u[1],u[0]),delta=Math.atan2(v[1],v[0])-start;
  while(delta>Math.PI)delta-=2*Math.PI;while(delta< -Math.PI)delta+=2*Math.PI;
  return {u,v,start,delta,mid:start+delta/2};
 }
 for(const [a,o,b] of q.right){const d=wedge(pts[a],pts[o],pts[b]),p=pts[o],u=M.mul(d.u,13),v=M.mul(d.v,13);out+=`<path d="M${M.add(p,u).join(' ')}L${M.add(p,M.add(u,v)).join(' ')}L${M.add(p,v).join(' ')}" fill="none" stroke="#31897b" stroke-width="1.5"/>`;}
 for(const a of q.angles){
  const p=pts[a.o],d=wedge(pts[a.a],p,pts[a.b]),unknown=/^[xyab]$/.test(a.label),colour=unknown?'#8d3b73':'#155b70',r=22;
  const start=M.add(p,[r*Math.cos(d.start),r*Math.sin(d.start)]),end=M.add(p,[r*Math.cos(d.start+d.delta),r*Math.sin(d.start+d.delta)]);
  out+=`<path d="M${start.join(' ')}A${r} ${r} 0 0 ${d.delta>0?1:0} ${end.join(' ')}" fill="none" stroke="${colour}" stroke-width="1.4"/>`;
  const hw=Math.max(6,a.label.length*4),hh=8;let box,point,dist=35,mid=d.mid;
  for(let j=0;j<320;j++){
   dist=35+Math.floor(j/5)*1.4;mid=d.mid+[0,-.16,.16,-.28,.28][j%5]*d.delta;
   point=M.add(p,[dist*Math.cos(mid),dist*Math.sin(mid)]);box=[point[0]-hw,point[1]-hh,point[0]+hw,point[1]+hh];
   const inside=[-1,1].every(dx=>[-1,1].every(dy=>{const c=M.sub([point[0]+dx*hw,point[1]+dy*hh],p),cross=(u,v)=>u[0]*v[1]-u[1]*v[0];return Math.sign(d.delta)*cross(d.u,c)>2&&Math.sign(d.delta)*cross(c,d.v)>2;}));
   if(inside&&!boxes.some(b=>overlaps(box,b))&&!q.edges.some(e=>hitsBox(pts[e[0]],pts[e[1]],box)))break;
  }
  // Short labels stay attached to their own angle arc. Named-angle keys accompany every question.
  boxes.push(box);annotations.push({label:a.label,point,box,vertex:p,distance:dist});
  if(dist>65||Math.abs(mid-d.mid)>.01)out+=line(M.add(p,[27*Math.cos(mid),27*Math.sin(mid)]),M.add(point,[-10*Math.cos(mid),-10*Math.sin(mid)]),colour,1);
  out+=`<text class="angle-label" x="${point[0]}" y="${point[1]}" text-anchor="middle" dominant-baseline="central" fill="${colour}" font-family="Arial,sans-serif" font-size="15" font-weight="700" stroke="white" stroke-width="4" paint-order="stroke">${esc(a.label)}</text>`;
 }
 const centre=M.mul(Object.values(pts).reduce((a,b)=>M.add(a,b),[0,0]),1/Object.keys(pts).length);
 for(const [name,p] of Object.entries(pts)){
  let direction=Math.atan2(p[1]-centre[1],p[0]-centre[0]),point,box;
  for(let j=0;j<24;j++){
   const a=direction+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/12;point=M.add(p,[17*Math.cos(a),17*Math.sin(a)]);box=[point[0]-6,point[1]-8,point[0]+6,point[1]+8];
   if(!boxes.some(b=>overlaps(box,b))&&!q.edges.some(e=>hitsBox(pts[e[0]],pts[e[1]],box)))break;
  }
  boxes.push(box);out+=`<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#2b4559"/><text x="${point[0]}" y="${point[1]}" text-anchor="middle" dominant-baseline="central" fill="#254359" font-family="Arial,sans-serif" font-size="13" font-weight="700" stroke="white" stroke-width="4" paint-order="stroke">${name}</text>`;
 }
 const bounds=boxes.reduce((b,r)=>[Math.min(b[0],r[0]-12),Math.min(b[1],r[1]-12),Math.max(b[2],r[2]+12),Math.max(b[3],r[3]+12)],[0,0,520,390]);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" data-diagram-kind="advanced-angle-challenge" viewBox="${bounds[0]} ${bounds[1]} ${bounds[2]-bounds[0]} ${bounds[3]-bounds[1]}" role="img" aria-label="${esc(q.prompt)}"><title>${esc(q.title)}</title>${out}</svg>`;
 return {svg,annotations,points:pts};
}
const api={render,hitsBox};if(typeof module==='object'&&module.exports)module.exports=api;else root.AdvancedAngleDiagrams=api;
})(typeof window==='object'?window:globalThis);
