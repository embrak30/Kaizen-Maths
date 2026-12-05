/* Geometry is recomputed from the handles; animation copies preserve angle size. */
(function(){
const NS='http://www.w3.org/2000/svg',P=['#e88424','#198fb2','#9b62cf'],rad=Math.PI/180;
const point=(c,r,a)=>({x:c.x+r*Math.cos(a*rad),y:c.y+r*Math.sin(a*rad)}),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)/rad;
function sector(c,r,a,b,color,opacity=0.65){while(b<a)b+=360;const p=point(c,r,a),q=point(c,r,b);return `<path d="M${c.x} ${c.y} L${p.x} ${p.y} A${r} ${r} 0 ${b-a>180?1:0} 1 ${q.x} ${q.y} Z" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2"/>`;}
const text=(s,x,y,color='#285269')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-family="Arial,sans-serif" font-size="18" font-weight="700">${s}</text>`;
const line=(a,b,color='#285269',dash='')=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="3" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const clamp=x=>Math.max(0,Math.min(1,x));
function triangle(n,shape){const A={x:shape.x,y:shape.y},B={x:100,y:340},C={x:490,y:340},b=-angle(B,A),c=angle(C,A)+180,a=180-b-c;
 let out=`<polygon points="${A.x},${A.y} 100,340 490,340" fill="#eff6fa" stroke="#285269" stroke-width="3"/>`;
 out+=sector(B,52,-b,0,P[0],.35)+sector(C,52,180,180+c,P[1],.35)+sector(A,52,c,180-b,P[2],.65);
 if(n>0)out+=`<g opacity="${clamp(n)}">${line({x:35,y:A.y},{x:560,y:A.y},'#577d8e','7 5')}${text('parallel to the base',300,A.y-30)}</g>`;
 for(const [origin,start,end,col,t] of [[B,-b,0,P[0],clamp(n-1)],[C,180,180+c,P[1],clamp(n-2)]])if(t>0){const centre={x:origin.x+(A.x-origin.x)*t,y:origin.y+(A.y-origin.y)*t};out+=sector(centre,52,start+180*t,end+180*t,col,.8);}
 out+=text(b.toFixed(1)+'°',B.x+45,B.y-12,P[0])+text(c.toFixed(1)+'°',C.x-43,C.y-12,P[1])+text(a.toFixed(1)+'°',A.x,A.y+86,P[2]);
 if(n>=3)out+=text('a straight angle = 180°',300,405);
 out+=`<circle id="apex-handle" cx="${A.x}" cy="${A.y}" r="12" fill="#fff" stroke="#287d75" stroke-width="4" tabindex="0" role="slider" aria-label="Move triangle vertex" aria-valuetext="${Math.round(a)} degrees at the top"/><text x="${A.x+22}" y="${A.y-9}" fill="#376c70" font-size="15">drag me</text>`;
 return{svg:`<svg viewBox="0 0 600 440" role="img" aria-label="Coloured triangle angles moving into a straight angle">${out}</svg>`,angles:[b,a,c],sum:`${b.toFixed(1)}° + ${a.toFixed(1)}° + ${c.toFixed(1)}° ≈ 180°`};}
function enhance(markup,q,n){const host=document.createElement('div');host.innerHTML=markup;const svg=host.querySelector('svg');if(!svg)return markup;const m=q.model;let out='';
 const pts=Object.fromEntries([...svg.querySelectorAll('[data-proof-point]')].map(p=>[p.dataset.proofPoint,{x:+p.getAttribute('cx'),y:+p.getAttribute('cy')}]));
 if(m.kind==='paired-triangles'){
 const L=m.left.map(x=>pts[x]),R=m.right.map(x=>pts[x]),t=clamp((n-1)/Math.max(1,q.rows.length-2));
 svg.querySelectorAll('polygon').forEach((p,i)=>{p.setAttribute('fill',P[i]);p.setAttribute('fill-opacity','.15');});
 // Correspondence is explicit: each moving vertex reaches its matched vertex.
 const centre=p=>({x:p.reduce((v,z)=>v+z.x,0)/3,y:p.reduce((v,z)=>v+z.y,0)/3}),cl=centre(L),cr=centre(R),al=angle(L[0],L[1])*rad,ar=angle(R[0],R[1])*rad;
 let turn=ar-al;while(turn>Math.PI)turn-=2*Math.PI;while(turn<-Math.PI)turn+=2*Math.PI;
 const cross=p=>(p[1].x-p[0].x)*(p[2].y-p[0].y)-(p[1].y-p[0].y)*(p[2].x-p[0].x),flip=cross(L)*cross(R)<0?Math.cos(Math.PI*t):1,k=1+(m.scale-1)*t,theta=al+turn*t;
 const moving=L.map(p=>{const dx=p.x-cl.x,dy=p.y-cl.y,u=dx*Math.cos(al)+dy*Math.sin(al),v=(-dx*Math.sin(al)+dy*Math.cos(al))*flip;return{x:cl.x+(cr.x-cl.x)*t+k*(u*Math.cos(theta)-v*Math.sin(theta)),y:cl.y+(cr.y-cl.y)*t+k*(u*Math.sin(theta)+v*Math.cos(theta))};});
 if(n>0)out+=`<polygon points="${moving.map(p=>p.x+','+p.y).join(' ')}" fill="${P[0]}" fill-opacity=".35" stroke="${P[0]}" stroke-width="3"/>`;
 m.edgePairs.forEach(([a,b],i)=>{if(n>i)out+=line(L[a],L[b],P[i])+line(R[a],R[b],P[i]);});
 }else if(m.kind==='isosceles'){
 const [A,B,C]=m.names.map(x=>pts[x]);const t=clamp(n/2),D={x:(B.x+C.x)/2,y:B.y};out+=line(A,D,'#9280b0','5 5');const left=[A,B,D],right=[A,C,D];out+=`<polygon points="${left.map((p,i)=>(p.x+(right[i].x-p.x)*t)+','+p.y).join(' ')}" fill="${P[0]}" fill-opacity=".4" stroke="${P[0]}" stroke-width="2"/>`;
 }else if(m.kind==='parallel-pair'){
 const [A,B,C,D,E]=m.names.map(x=>pts[x]),t=clamp(n/2),theta=m.theta;
 out+=sector(B,28,0,theta,P[0],.4)+sector(E,28,180,180+theta,P[1],.4);
 const c={x:B.x+(E.x-B.x)*t,y:B.y+(E.y-B.y)*t};out+=sector(c,28,180*t,theta+180*t,P[0],.7);
 }else if(m.kind==='cyclic'){
 const c={x:200,y:140},r=82,ds=m.degrees;
 for(const [a,b,col,k] of [[ds[0],ds[2],P[0],0],[ds[2],ds[0]+360,P[1],1]]){let end=b;while(end<a)end+=360;const t=clamp(n-k);if(t){const p=point(c,r+5,a),z=point(c,r+5,a+(end-a)*t);out+=`<path d="M${p.x} ${p.y} A87 87 0 ${(end-a)*t>180?1:0} 1 ${z.x} ${z.y}" fill="none" stroke="${col}" stroke-width="6"/>`;}}
 }else if(m.kind==='central-circle'){
 const A=pts[m.A],B=pts[m.B],O=pts[m.O],C=pts[m.C],start=angle(O,B),end=angle(O,A);out+=sector(O,34,start,start+(end-start)*clamp(n/2),P[0],.6);let s=angle(C,A),e=angle(C,B);while(e<s)e+=360;if(e-s>180)[s,e]=[e,s+360];out+=sector(C,25,s,e,P[1],.6);
 if(n>=1)out+=line(O,A,P[0])+line(O,B,P[0])+line(C,A,P[1])+line(C,B,P[1]);
 }else if(m.kind==='tangent'){
 const O=pts[m.O],A=pts[m.A],u={x:(O.x-A.x)/78,y:(O.y-A.y)/78},v={x:-u.y,y:u.x},r=clamp(n/2)*20;
 out+=line(O,A,P[0]);if(n>0)out+=`<path d="M${A.x+u.x*r} ${A.y+u.y*r} l${v.x*r} ${v.y*r} l${-u.x*r} ${-u.y*r}" fill="none" stroke="${P[1]}" stroke-width="4"/>`;
 }else if(m.kind==='parallel-triangle'){
 const {A,B,C,D}=m.labels,a=pts[A],b=pts[B],c=pts[C],d=pts[D],t=clamp(n/2),beta=m.angles[1];out+=sector(b,26,-beta,0,P[0],.35);out+=sector({x:b.x+(a.x-b.x)*t,y:b.y+(a.y-b.y)*t},26,-beta+180*t,180*t,P[0],.7);out+=sector(c,26,180,180+m.angles[2],P[1],.6);
 }
 svg.insertAdjacentHTML('beforeend','<g aria-hidden="true">'+out+'</g>');return host.innerHTML;
}
window.KaizenProofMotion={triangle,enhance};
})();
