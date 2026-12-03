/* Portable SVGs: explicit vector styles survive worksheet/PDF extraction. */
(function(root){
'use strict';
const pt=(p,b,r)=>({x:p.x+Math.sin(b*Math.PI/180)*r,y:p.y-Math.cos(b*Math.PI/180)*r});
const clean=b=>(b%360+360)%360;
let serial=0;
function board(name){
 const segments=[],boxes=[],geometry=[],labels=[],id='bearing-'+serial++;
 const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 function crosses(a,b,box){
  // Liang–Barsky segment/rectangle intersection.
  let lo=0,hi=1;const dx=b.x-a.x,dy=b.y-a.y;
  for(const [p,q] of [[-dx,a.x-box.x],[dx,box.x+box.w-a.x],[-dy,a.y-box.y],[dy,box.y+box.h-a.y]]){
   if(Math.abs(p)<1e-9){if(q<0)return false;continue;}const r=q/p;if(p<0)lo=Math.max(lo,r);else hi=Math.min(hi,r);if(lo>hi)return false;
  }return true;
 }
 function line(a,b,kind='route',arrow=false){
  const colour=kind==='north'?'#243b53':kind==='guide'?'#72869a':'#245d8c',width=kind==='route'?2.5:1.6;
  geometry.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${colour}" stroke-width="${width}"${kind==='guide'?' stroke-dasharray="5 4"':''}/>`);segments.push([a,b]);
  if(arrow){const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy),u={x:dx/n,y:dy/n};geometry.push(`<path d="M${b.x} ${b.y} L${b.x-u.x*8-u.y*3.5} ${b.y-u.y*8+u.x*3.5} L${b.x-u.x*8+u.y*3.5} ${b.y-u.y*8-u.x*3.5}Z" fill="${colour}" stroke="none"/>`);}
 }
 function arc(o,r,start,end,sweep='cw'){
  const delta=clean(sweep==='cw'?end-start:start-end),a=pt(o,start,r),b=pt(o,end,r);
  geometry.push(`<path d="M${a.x} ${a.y} A${r} ${r} 0 ${delta>180?1:0} ${sweep==='cw'?1:0} ${b.x} ${b.y}" fill="none" stroke="#7044a2" stroke-width="1.6"/>`);
  let prev=a;for(let i=1;i<=24;i++){const next=pt(o,start+(sweep==='cw'?1:-1)*delta*i/24,r);segments.push([prev,next]);prev=next;}
 }
 function label(text,candidates,kind='normal'){
  const size=kind==='angle'?13:12,width=Math.max(10,text.length*size*.57),height=size+4;
  let selected,best=Infinity;
  for(const p of candidates){const box={x:p.x-width/2-3,y:p.y-height/2-2,w:width+6,h:height+4};
   const score=boxes.filter(b=>overlap(box,b)).length*100+segments.filter(([a,b])=>crosses(a,b,box)).length*10+(box.x<8||box.y<8||box.x+box.w>332||box.y+box.h>312?1000:0);
   if(score<best){best=score;selected={p,box};}if(!score)break;
  }
  boxes.push(selected.box);const p=selected.p;
  labels.push(`<text x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="${size}" font-weight="600" fill="${kind==='angle'?'#7044a2':'#243b53'}" stroke="none">${text}</text>`);
 }
 const near=(p,d=18)=>[[-1,1],[1,1],[-1,-1],[1,-1],[0,1],[0,-1],[1,0],[-1,0]].map(([x,y])=>({x:p.x+x*d,y:p.y+y*d}));
 function dot(p){geometry.push(`<circle cx="${p.x}" cy="${p.y}" r="3" fill="#245d8c" stroke="#fff" stroke-width="1"/>`);}
 function finish(){
  const points=segments.flatMap(pair=>pair),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  for(const b of boxes){xs.push(b.x,b.x+b.w);ys.push(b.y,b.y+b.h);}
  const x=Math.min(...xs)-12,y=Math.min(...ys)-12,w=Math.max(...xs)-x+12,h=Math.max(...ys)-y+12;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${name}" data-diagram-kind="bearing"><g fill="none">${geometry.join('')}</g>${labels.join('')}</svg>`;}
 return {line,arc,label,near,dot,finish,boxes,segments};
}
function bearing(opts,hidden){
 const B=board(hidden?'Compass-angle bearing diagram':'Bearing diagram'),o={x:170,y:166},b=clean(opts.bearing??hidden?.b),end=pt(o,b,86),north=pt(o,0,108);
 B.line(o,north,'north',true);
 if(hidden){for(const dir of [90,180,270])B.line(o,pt(o,dir,88),'guide');}
 B.line(o,end,'route',true);
 let north2;if(opts.showReverseNorth){north2=pt(end,0,62);B.line(end,north2,'north',true);}
 const start=hidden?hidden.start:0,sweep=hidden?hidden.sweep:'cw',delta=clean(sweep==='cw'?b-start:start-b),mid=start+(sweep==='cw'?1:-1)*delta/2;
 B.arc(o,31,start,b,sweep);B.dot(o);B.dot(end);
 B.label('N',[{x:north.x,y:north.y-13},...B.near(north)],'normal');
 if(north2)B.label('N',[{x:north2.x,y:north2.y-13},...B.near(north2)]);
 if(hidden)for(const [name,dir] of [['E',90],['S',180],['W',270]])B.label(name,[pt(o,dir,105)]);
 const angle=hidden?hidden.angle+'°':opts.arcLabel;
 if(angle){const candidates=[];for(const r of [54,68,82,96,112,128])for(const shift of [0,-7,7,-14,14])candidates.push(pt(o,mid+shift,r));for(const r of [68,82,96,112,128])for(const shift of [24,-24,32,-32])candidates.push(pt(o,mid+shift,r));B.label(angle,candidates,'angle');}
 B.label(opts.from||'A',B.near(o,18));B.label(opts.to||'B',B.near(end,19));
 if(opts.distanceLabel){const midPt={x:(o.x+end.x)/2,y:(o.y+end.y)/2},candidates=[];for(const r of [18,27,36])for(const side of [90,-90])candidates.push(pt(midPt,b+side,r));B.label(opts.distanceLabel,candidates);}
 return B.finish();
}
function components(east,north,u){
 const B=board('Distance and bearing from perpendicular components'),o={x:164,y:162},scale=92/Math.max(Math.abs(east),Math.abs(north)),end={x:o.x+east*scale,y:o.y-north*scale},corner={x:end.x,y:o.y},n={x:o.x,y:38};
 B.line(o,n,'north',true);B.line(o,corner,'guide');B.line(corner,end,'guide');B.line(o,end,'route',true);
 const sx=Math.sign(east),sy=-Math.sign(north),r=10;
 B.line({x:corner.x-sx*r,y:corner.y},{x:corner.x-sx*r,y:corner.y+sy*r},'guide');B.line({x:corner.x-sx*r,y:corner.y+sy*r},{x:corner.x,y:corner.y+sy*r},'guide');
 B.dot(o);B.dot(end);B.label('N',[{x:n.x,y:23}]);
 B.label('A',B.near(o));B.label('B',B.near(end));
 const h={x:(o.x+corner.x)/2,y:o.y},v={x:corner.x,y:(corner.y+end.y)/2};
 B.label(Math.abs(east)+' '+u+' '+(east>=0?'E':'W'),[{x:h.x,y:h.y-sy*23},{x:h.x,y:h.y-sy*38},{x:h.x,y:h.y-sy*52},...B.near(h,30)]);
 B.label(Math.abs(north)+' '+u+' '+(north>=0?'N':'S'),[{x:v.x+sx*36,y:v.y},{x:v.x+sx*48,y:v.y},...B.near(v,32)]);
 return B.finish();
}
root.BearingDiagrams={bearing,components};
})(window);
