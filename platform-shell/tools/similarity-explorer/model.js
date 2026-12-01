(function(root){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function valid(k){if(!Number.isFinite(k)||k<.5||k>4)throw new RangeError('Choose a scale factor from 0.5 to 4.');return k;}
const shapes={right:[[0,0],[4,0],[0,3]],scalene:[[0,0],[4,0],[1,2.5]],rectangle:[[0,0],[4,0],[4,3],[0,3]],pentagon:Array.from({length:5},(_,i)=>[2+2*Math.cos(Math.PI/2+i*2*Math.PI/5),2+2*Math.sin(Math.PI/2+i*2*Math.PI/5)])};
function area(p){return Math.abs(p.reduce((s,q,i)=>{const r=p[(i+1)%p.length];return s+q[0]*r[1]-q[1]*r[0];},0))/2;}
function lengths(p){return p.map((q,i)=>Math.hypot(q[0]-p[(i+1)%p.length][0],q[1]-p[(i+1)%p.length][1]));}
function angles(p){return p.map((q,i)=>{const a=p[(i+p.length-1)%p.length].map((x,j)=>x-q[j]),b=p[(i+1)%p.length].map((x,j)=>x-q[j]);return Math.acos(clamp((a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b)),-1,1))*180/Math.PI;});}
function scale(p,k,stretch=false){valid(k);return p.map(([x,y])=>[x*k,y*k*(stretch?1.4:1)]);}
function clipDiagonal(p,k){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=k-a[0]-a[1],db=k-b[0]-b[1];if(da>=-1e-10)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}return out;}
function tiles(shape,k){valid(k);const n=Math.ceil(k),out=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 if(shape==='rectangle'){const w=Math.min(1,k-i),h=Math.min(1,k-j);out.push({points:[[i,j],[i+w,j],[i+w,j+h],[i,j+h]],weight:w*h});}
 else for(const p of [[[i,j],[i+1,j],[i,j+1]],[[i+1,j],[i+1,j+1],[i,j+1]]]){const points=clipDiagonal(p,k),weight=area(points)*2;if(weight>1e-9)out.push({points,weight});}
 }return out;}
function blocks(k,height=k){valid(k);height=clamp(height,0,k);const out=[];for(let y=0;y<Math.ceil(height);y++)for(let z=0;z<Math.ceil(k);z++)for(let x=0;x<Math.ceil(k);x++){const size=[Math.min(1,k-x),Math.min(1,height-y),Math.min(1,k-z)];if(size.every(v=>v>1e-10))out.push({origin:[x,y,z],size,weight:size.reduce((a,b)=>a*b,1)});}return out;}
function project([x,y,z],yaw,pitch){const X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=-x*Math.sin(yaw)+z*Math.cos(yaw);return [X,y*Math.cos(pitch)-Z*Math.sin(pitch),y*Math.sin(pitch)+Z*Math.cos(pitch)];}
const api={clamp,valid,shapes,area,lengths,angles,scale,tiles,blocks,project};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenSimilarity=api;
})(typeof window==='object'?window:globalThis);
