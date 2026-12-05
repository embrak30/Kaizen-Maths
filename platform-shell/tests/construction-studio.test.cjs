const assert=require('node:assert/strict'),{lessons,dist,angle}=require('../tools/construction-studio/lessons.js'),{frame}=require('../tools/construction-studio/model.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`),angleBetween=(o,a,b)=>{let d=Math.abs(angle(o,a)-angle(o,b))%360;return d>180?360-d:d;};let count=0;
assert.equal(lessons.length,14);
for(const l of lessons){assert(l.why&&l.mistake&&l.goal);let centre=null,radius=null,marked=new Set();
 for(let i=0;i<l.steps.length;i++){const s=l.steps[i];assert(s.instruction&&s.why);if(s.kind==='point')marked.add(s.name);if(s.kind==='compass'){assert(marked.has(s.centre),l.id+' missing centre');centre=s.centre;}if(s.kind==='opening'){assert(centre);assert(s.r>0);radius=s.r;if(s.a){assert.equal(centre,s.a);assert(marked.has(s.a)&&marked.has(s.b));near(radius,dist(l.points[s.a],l.points[s.b]));}}if(s.kind==='keep')assert(radius);if(s.kind==='arc'){assert.equal(centre,s.centre);assert(radius);for(const fraction of [.3,.5,.8,1]){const state=frame(l,i+fraction);near(state.centre.x,l.points[centre].x);near(state.centre.y,l.points[centre].y);near(state.radius,radius);const a=state.arcs.at(-1);near(a.radius,radius);assert.equal(a.centre.x,l.points[centre].x);}}
 if(s.kind==='ruler')assert(marked.has(s.a)&&marked.has(s.b));if(s.kind==='line'){assert.equal(l.steps[i-1].kind,'ruler');assert.equal(l.steps[i-1].a,s.a);assert.equal(l.steps[i-1].b,s.b);}
 for(const t of [.25,.5,1]){const f=frame(l,i+t);assert(!/NaN|undefined/.test(JSON.stringify(f)));}count++;}
 const f=frame(l,l.steps.length);assert.equal(f.tool,null);assert.equal(f.arcs.length,l.steps.filter(s=>s.kind==='arc').length);assert.equal(f.lines.length,l.steps.filter(s=>s.kind==='line').length);
 if(l.facts.angle){const {o,a,b,degrees}=l.facts.angle;near(angleBetween(o,a,b),degrees);}
 if(l.facts.bisector){const {o,a,b,x}=l.facts.bisector;near(angleBetween(o,a,x),angleBetween(o,x,b));}
 if(l.facts.parallel){const {a,b,p,g}=l.facts.parallel;near((b.x-a.x)*(g.y-p.y)-(b.y-a.y)*(g.x-p.x),0);assert(Math.abs(p.y-a.y)>1);}
 if(l.facts.copy){const {o,a,b,p,q,g}=l.facts.copy;near(angleBetween(o,a,b),angleBetween(p,q,g));}
 if(l.facts.length){const {a,b,p,q}=l.facts.length;near(dist(a,b),dist(p,q));}
 if(l.facts.square){const p=l.facts.square;for(let i=0;i<4;i++){near(dist(p[i],p[(i+1)%4]),dist(p[0],p[1]));near(angleBetween(p[i],p[(i+3)%4],p[(i+1)%4]),90);}}
 if(l.facts.hexagon){const p=l.facts.hexagon;for(let i=0;i<6;i++){near(dist(p[i],p[(i+1)%6]),200);near(dist(l.points.O,p[i]),200);}}
 if(l.id==='equilateral'){near(dist(l.points.A,l.points.B),dist(l.points.A,l.points.C));near(dist(l.points.B,l.points.C),dist(l.points.A,l.points.B));}
 if(l.id==='perpendicular-bisector'){const {A,B,P,Q,M}=l.points;near(dist(A,P),dist(B,P));near(dist(A,Q),dist(B,Q));near(dist(A,M),dist(B,M));near(angleBetween(M,A,P),90);}
 if(l.id==='perpendicular-from-point'){const {P,Q,D,E,H,A,B}=l.points;near(dist(P,D),dist(P,E));near(dist(Q,D),dist(Q,E));near(angleBetween(H,A,P),90);}
}
console.log(`PASS: 14 exact constructions and ${count} atomic actions; 30/45/60/75/90 degrees, bisectors, parallel/copy, square, hexagon, explicit instrument placement, fixed arc centres and retained openings.`);
