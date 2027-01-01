const assert=require('node:assert/strict'),fs=require('node:fs'),model=require('../tools/_shared/alevel-exponentials-model'),katex=require('../assets/vendor/katex/katex.min');
const close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`),log=(b,x)=>Math.log(x)/Math.log(b),render=t=>{assert(!/[\x00-\x1f]/.test(t));katex.renderToString(t,{strict:'error',throwOnError:true});};let count=0;
for(let n=21;n<=25;n++)for(let seed=0;seed<300;seed++){const bank=model.practice(n,seed);assert.equal(bank.length,4);assert.deepEqual(bank,model.practice(n,seed));for(const q of bank){count++;assert(q.steps.length>=6);assert.equal(q.marks,q.steps.filter(s=>s.mark).length);[q.tex,q.displayTex,q.answer,...q.steps.map(s=>s.tex)].forEach(render);const v=q.values;
 if(q.id==='exponential-inverse')for(const x of [-3,0,1,3]){const y=v.b**(x-v.h)+v.c;assert(y>v.c);close(v.h+log(v.b,y-v.c),x);}
 if(q.id==='exact-log')close(log(v.b**v.u,v.b**v.v),v.v/v.u);
 if(q.id==='change-base-equation'){assert(v.x>0);close(log(v.b,v.x)+log(v.b*v.b,v.x),v.c);}
 if(q.id==='log-domain')for(const x of [v.p-3,v.p-.1,(v.p+v.t)/2,v.t+.1,v.t+3])assert.equal((x-v.p)/(x-v.t)>0,x<v.p||x>v.t);
 if(q.id==='expand-log')for(const [x,y] of [[.2,.4],[2,3],[5,10]])close(log(v.b,v.K*x**v.p/Math.sqrt(y)),v.c+v.p*log(v.b,x)-.5*log(v.b,y));
 if(q.id==='log-product-equation'){assert(v.n>v.p);close(log(v.b,v.n-v.p)+log(v.b,v.n+v.p),v.c);close(v.n*v.n-v.p*v.p,v.K);assert(-v.n-v.p<0);}
 if(q.id==='log-quotient-equation'){assert(v.x>v.t);close(log(v.b,v.x+v.p)-log(v.b,v.x-v.t),v.c);}
 if(q.id==='unknown-log-base'){assert(v.b>0&&v.b!==1);close(log(v.b,v.b)+log(v.b,v.b**3),4);assert(-v.b<0);}
 if(q.id==='common-base-equation')close(2*v.x+v.p,3*(v.x+v.t));
 if(q.id==='two-base-equation'){assert(Math.abs(v.denominator)>1e-8);close((v.x+v.p)*Math.log(v.a),(2*v.x+v.t)*Math.log(v.b));}
 if(q.id==='exponential-quadratic'){assert.deepEqual(v.roots,[v.a,v.b].filter(x=>x>0));for(const u of v.roots){const x=Math.log(u);close(Math.exp(2*x)-v.sum*Math.exp(x)+v.product,0);}for(const u of [v.a,v.b])close(u*u-v.sum*u+v.product,0);}
 if(q.id==='reciprocal-exponential')for(const u of [v.a,v.b]){assert(u>0);const x=Math.log(u);close(Math.exp(x)+v.C*Math.exp(-x),v.D);}
 if(q.id==='natural-log-line'){close((Math.log(v.y2)-Math.log(v.A))/2,Math.log(v.b));close(v.A*v.b**3,v.prediction);for(const x of [-1,0,2,3])close(Math.log(v.A*v.b**x),x*Math.log(v.b)+Math.log(v.A));}
 if(q.id==='log-log-power'){for(const x of [.2,2,5])close(log(10,v.A*x**v.n),v.n*log(10,x)+v.c);close(v.A*2**v.n,v.N/v.D);}
 if(q.id==='decimal-semilog'){for(const x of [-1,0,2])close(log(10,v.A*(v.bN/v.bD)**x),v.m*x+v.c);close(v.A*(v.bN/v.bD)**2,v.N/v.D);}
 if(q.id==='powered-log-line')for(const x of [-1,0,2]){const y=v.t*v.r**x;assert(y>0);close(y**v.p,v.A*v.b**x);close(Math.log(y),x*Math.log(v.r)+Math.log(v.t));}
 if(q.id==='growth-calibration'){const k=Math.log(v.R)/v.T;close(v.N*Math.exp(k*v.T),v.N*v.R);close(v.N*Math.exp(k*v.T/2),v.N*Math.sqrt(v.R));}
 if(q.id==='decay-threshold'){const amount=t=>v.N*2**(-t/v.H);close(amount(v.bound),v.target);assert(amount(v.first)<v.target);assert(amount(v.first-1)>=v.target-1e-9);assert.equal(v.first,Math.floor(v.bound+1e-10)+1);}
 if(q.id==='percentage-continuous'){close(Math.exp(v.k),v.factor);assert(Math.abs(v.k-v.p/100)>1e-6);close(Math.exp(v.k*v.time),2);}
 if(q.id==='proportional-rate'){const k=v.rate/v.N;close(k*v.target,v.outRate);close(v.N*Math.exp(k*v.time),v.target);assert(v.time>0);assert.equal(k<0,v.decaying);}
 }}
for(let n=21;n<=25;n++){const L=model.lessons[n-1];[L.kickoffTex,L.reasoning.tex,...L.recall.map(r=>r[1]),...model.starters[n].flat()].forEach(render);for(const e of L.examples)[e.problem.tex,e.problem.answer,...e.problem.steps.map(s=>s.tex)].forEach(render);assert(fs.existsSync(`tools/${L.tool}/index.html`));assert(fs.existsSync(`assets/alevel-maths/edexcel-9ma0/${L.pack}-student.pdf`));}
assert.equal(model.lessons.length,25);console.log(`PASS: ${count} seeded exponential/log problems; domains, rejected roots, inverse compositions, exact equations, recovered models, rate identities, strict thresholds and KaTeX.`);
