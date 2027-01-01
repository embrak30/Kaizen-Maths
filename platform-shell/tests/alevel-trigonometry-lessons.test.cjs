const assert=require('node:assert/strict'),fs=require('node:fs'),model=require('../tools/_shared/alevel-trigonometry-model'),katex=require('../assets/vendor/katex/katex.min');
const rad=x=>x*Math.PI/180,close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`),render=t=>{assert(!/[\x00-\x1f]/.test(t));katex.renderToString(t,{strict:'error',throwOnError:true});};let count=0;
for(let n=16;n<=20;n++)for(let seed=0;seed<250;seed++){const bank=model.practice(n,seed);assert.equal(bank.length,4);assert.deepEqual(bank,model.practice(n,seed));for(const q of bank){count++;assert.equal(q.marks,q.steps.filter(s=>s.mark).length);assert(q.steps.length>=5);[q.tex,q.displayTex,q.answer,...q.steps.map(s=>s.tex)].forEach(render);const v=q.values;
 if(q.id==='radian-sector'){close(v.theta,v.t*Math.PI/v.d);assert(v.theta>0&&v.theta<2*Math.PI);close(v.r*v.theta,v.r*v.t*Math.PI/v.d);}
 if(q.id==='quadrant-values'){close(v.C*v.C+v.S*v.S,v.h*v.h);assert.equal(Math.sign(v.C),v.quadrant===2||v.quadrant===3?-1:1);assert.equal(Math.sign(v.S),v.quadrant===2?1:-1);close((v.S/v.h)/(v.C/v.h),v.S/v.C);}
 if(q.id==='ambiguous-sine'){for(const [B,C] of [[v.B1,v.C1],[v.B2,v.C2]]){assert(B>0&&C>0);close(v.A+B+C,180);close(Math.sin(rad(B))/v.b,Math.sin(rad(v.A))/v.a);}assert(v.B2>90);close(v.z,v.b*Math.sin(rad(v.A))/v.a);}
 if(q.id==='circular-segment'){assert(v.theta>0&&v.theta<=Math.PI);close(v.sinValue,Math.sin(v.theta));const area=v.r*v.r*(v.theta-v.sinValue)/2;assert(area>0&&area<v.r*v.r*v.theta/2);}
 if(q.id==='identity-proof')for(const x of [.3,.7,1.3,2.5])close(v.k===1?(1-Math.cos(x)**2)/(Math.sin(x)*Math.cos(x)):(1/Math.cos(x)**2-1)/Math.tan(x),Math.tan(x));
 if(q.id==='reciprocal-equation'){assert.equal(v.roots.length,2);for(const x of v.roots){assert(x>=0&&x<360);close(v.kind==='csc'?1/Math.sin(rad(x)):v.kind==='cot'?1/Math.tan(rad(x)):1/Math.cos(rad(x)),v.v);}}
 if(q.id==='quadratic-sine'){assert.deepEqual(v.roots,[30,90,150]);for(const x of v.roots){const u=Math.sin(rad(x));close(v.a*u*u-1.5*v.a*u+v.a/2,0);}}
 if(q.id==='shifted-radian-equation'){assert.equal(v.roots.length,2*v.k);assert.equal(new Set(v.roots.map(x=>x.toFixed(10))).size,v.roots.length);for(const x of v.roots){assert(x>=-1e-9&&x<2-1e-9);close(Math.sin(v.k*x*Math.PI+v.shift*Math.PI/6),.5);}assert.equal(v.roots.some(x=>Math.abs(x)<1e-10),v.shift===1);}
 if(q.id==='compound-exact')close(v.value,(Math.sqrt(6)+(v.sum?1:-1)*Math.sqrt(2))/4);
 if(q.id==='double-exact'){const t=Math.atan2(v.a,-v.b);close(Math.sin(2*t),-2*v.a*v.b/v.h**2);close(Math.cos(2*t),(v.b*v.b-v.a*v.a)/v.h**2);close(Math.tan(2*t),-2*v.a*v.b/(v.b*v.b-v.a*v.a));}
 if(q.id==='double-equation'){assert.deepEqual(v.roots,[30,90,150,270]);for(const x of v.roots)close(v.scale*Math.sin(2*rad(x)),v.scale*Math.cos(rad(x)));}
 if(q.id==='tangent-double-proof')for(const x of [.12,.3,1.1,2.8])close(Math.tan(2*x),2*Math.tan(x)/(1-Math.tan(x)**2));
 if(['r-form','r-equation','r-range'].includes(q.id)){close(v.R,Math.sqrt(v.a*v.a+v.b*v.b));for(const x of [-210,0,32,177,300])close(v.a*Math.cos(rad(x))+v.b*Math.sin(rad(x)),v.R*Math.cos(rad(x-v.alpha)));if(v.roots)for(const x of v.roots){assert(x>=0&&x<360);close(v.a*Math.cos(rad(x))+v.b*Math.sin(rad(x)),v.c);}if(q.id==='r-range'){close(v.c+v.a*Math.cos(rad(v.alpha))+v.b*Math.sin(rad(v.alpha)),v.c+v.R);close(v.c+v.a*Math.cos(rad(v.alpha+180))+v.b*Math.sin(rad(v.alpha+180)),v.c-v.R);}}
 if(q.id==='periodic-model'){for(const t of v.roots){assert(t>=0&&t<v.T);close(v.H+v.A*Math.cos(2*Math.PI*t/v.T),v.value);}close(v.H+v.A*Math.cos(2*Math.PI*1.3/v.T),v.H+v.A*Math.cos(2*Math.PI*(1.3+v.T)/v.T));}
 if(q.id==='small-angle-ratio')for(const x of [.001,.0003])close((1-Math.cos(v.k*x))/(x*Math.sin(v.k*x)),v.k/2,1e-5);
 if(q.id==='small-angle-equation'){const exact=Math.acos(1-v.c/10000)/v.k;close(v.root,exact,1e-5);assert(v.k*v.root<.05);}
 if(q.id==='inverse-branch'){close(Math.asin(Math.sin(5*Math.PI/6)),Math.PI/6);}
 }}
for(let n=16;n<=20;n++){const L=model.lessons[n-1];[L.kickoffTex,L.reasoning.tex,...L.recall.map(x=>x[1]),...model.starters[n].flat()].forEach(render);for(const e of L.examples)[e.problem.tex,e.problem.answer,...e.problem.steps.map(s=>s.tex)].forEach(render);assert(fs.existsSync(`tools/${L.tool}/index.html`));assert(fs.existsSync(`assets/alevel-maths/edexcel-9ma0/${L.pack}-student.pdf`));}
assert.equal(model.lessons.length,20);console.log(`PASS: ${count} deterministic trigonometry questions; exact values, signs, interval roots, identities, models, approximation errors, strict rendering and resource links.`);
