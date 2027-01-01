const assert=require('node:assert/strict'),fs=require('node:fs'),model=require('../tools/_shared/alevel-sequences-model'),katex=require('../assets/vendor/katex/katex.min');
const close=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`),AP=(a,d,n)=>Array.from({length:n},(_,i)=>a+i*d).reduce((a,b)=>a+b,0),GP=(a,r,n)=>Array.from({length:n},(_,i)=>a*r**i).reduce((a,b)=>a+b,0),render=tex=>{assert(!/[\x00-\x1f]/.test(tex));katex.renderToString(tex,{strict:'error',throwOnError:true});};let count=0;
for(let n=13;n<=15;n++)for(let seed=0;seed<300;seed++){
 const qs=model.practice(n,seed);assert.equal(qs.length,4);assert.deepEqual(qs,model.practice(n,seed));
 for(const q of qs){count++;assert(q.steps.length>=6);assert.equal(q.marks,q.steps.filter(s=>s.mark).length);[q.tex,q.displayTex,q.answer,...q.steps.map(s=>s.tex)].forEach(render);const v=q.values;
 if(q.id==='arithmetic-terms'){close(v.a+(v.i-1)*v.d,v.u);close(v.a+(v.j-1)*v.d,v.v);close(AP(v.a,v.d,v.N),v.total);}
 if(q.id==='arithmetic-inverse'){close(AP(v.a,v.d,v.N),v.total);assert(v.N>0);assert(v.N+2*v.k-1>0);}
 if(q.id==='arithmetic-block'){const terms=Array.from({length:v.n-v.m+1},(_,i)=>v.a+(v.m+i-1)*v.d);close(terms.reduce((a,b)=>a+b,0),v.total);assert.equal(terms.length,v.count);}
 if(q.id==='seating-model'){close(AP(v.a,v.d,v.n),v.total);assert(v.row<=v.n);assert(v.a+(v.row-1)*v.d>=v.target);assert(v.a+(v.row-2)*v.d<v.target);}
 if(q.id==='geometric-terms'){close(v.a*v.r**(v.i-1),v.u);close(v.a*v.r**(v.j-1),v.v);assert.equal(v.j-v.i,3);close(Math.cbrt(v.v/v.u),v.r);}
 if(q.id==='geometric-finite')close(GP(v.a,v.r,v.n),v.total);
 if(q.id==='geometric-tail'){const r=v.p/v.d;assert(Math.abs(r)<1);close(GP(v.a,r,150),v.totalN/v.totalD);close(GP(v.a,r,v.n),v.sumN/v.sumD);close(GP(v.a*r**v.n,r,150),v.tailN/v.tailD);close(v.totalN/v.totalD-v.sumN/v.sumD,v.tailN/v.tailD);}
 if(q.id==='bounce-model'){const r=v.p/v.d;assert(r>0&&r<1);close(v.H+2*GP(v.H*r,r,200),v.totalN/v.totalD);}
 if(q.id==='sigma-linear'){let t=0;for(let k=v.m;k<=v.n;k++)t+=v.A*k+v.B;close(t,v.total);assert.equal(v.count,v.n-v.m+1);}
 if(q.id==='sigma-geometric'){let t=0;for(let k=v.m;k<=v.n;k++)t+=v.a*v.r**(k-1);close(t,v.total);close(v.first,v.a*v.r**(v.m-1));}
 if(q.id==='linear-recurrence'){const r=v.p/v.d;let u=v.u1;for(let k=1;k<=30;k++){close(u,v.L+v.E*r**(k-1));u=r*u+v.c;}assert(Math.abs(r)<1);close(v.L,r*v.L+v.c);}
 if(q.id==='geometric-threshold'){assert(GP(v.a,2,v.N)>v.target);assert(GP(v.a,2,v.N-1)<=v.target);assert.equal(Math.floor(v.bound)+1,v.N);}
 }
}
for(let n=13;n<=15;n++){const L=model.lessons[n-1];[L.kickoffTex,L.reasoning.tex,...L.recall.map(r=>r[1]),...model.starters[n].flat()].forEach(render);assert(fs.existsSync(`assets/alevel-maths/edexcel-9ma0/${L.pack}-student.pdf`));assert(fs.existsSync(`tools/${L.tool}/index.html`));for(const e of L.examples)[e.problem.tex,e.problem.answer,...e.problem.steps.map(s=>s.tex)].forEach(render);}
assert.equal(model.lessons.length,15);
console.log(`PASS: ${count} seeded sequence problems, exact finite sums, independent term enumeration, infinite tails, recurrence identities, integer thresholds, strict KaTeX and resource links.`);
