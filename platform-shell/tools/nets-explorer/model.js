(function(root){'use strict';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),unit=a=>a.map(x=>x/norm(a));
const identity=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function multiply(a,b){return Array.from({length:16},(_,i)=>{const r=Math.floor(i/4),c=i%4;return a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+a[r*4+3]*b[12+c];});}
function apply(m,p){return [0,1,2].map(i=>dot(m.slice(i*4,i*4+3),p)+m[i*4+3]);}
function hinge(a,b,t){const [x,y,z]=unit(sub(b,a)),c=Math.cos(t),s=Math.sin(t),d=1-c,R=[c+x*x*d,x*y*d-z*s,x*z*d+y*s,0,y*x*d+z*s,c+y*y*d,y*z*d-x*s,0,z*x*d-y*s,z*y*d+x*s,c+z*z*d,0,0,0,0,1];const Ra=apply(R,a);[0,1,2].forEach(i=>R[i*4+3]=a[i]-Ra[i]);return R;}
function transforms(s,t){const out=[];out[s.net.root]=identity();for(const h of s.net.tree)out[h.child]=multiply(out[h.parent],hinge(s.vertices[h.edge[0]],s.vertices[h.edge[1]],h.angle*t));return out;}
function polygons(s,t){const M=transforms(s,t);return s.faces.map((f,i)=>f.map(v=>apply(M[i],s.vertices[v])));}
function plane(s,p){const v=sub(p,s.net.origin),n=cross(s.net.basis[0],s.net.basis[1]);return [dot(v,s.net.basis[0]),dot(v,s.net.basis[1]),dot(v,n)];}
function originalFromFlat(s,face,p){const world=add(s.net.origin,add(s.net.basis[0].map(x=>x*p[0]),s.net.basis[1].map(x=>x*p[1]))),M=transforms(s,1)[face],q=sub(world,[M[3],M[7],M[11]]);return [0,1,2].map(i=>M[i]*q[0]+M[4+i]*q[1]+M[8+i]*q[2]);}
const api={dot,add,sub,cross,norm,apply,transforms,polygons,plane,originalFromFlat};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenNetsModel=api;
})(typeof window==='object'?window:globalThis);
