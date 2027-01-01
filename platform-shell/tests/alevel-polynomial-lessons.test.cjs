const assert=require('node:assert/strict'),model=require('../tools/_shared/alevel-polynomials-model'),katex=require('../assets/vendor/katex/katex.min');
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`),ev=(cs,x)=>cs.reduce((s,c)=>s*x+c,0);let count=0;
for(let lesson=10;lesson<=12;lesson++)for(let seed=0;seed<250;seed++){
 const bank=model.practice(lesson,seed);assert.equal(bank.length,5);assert.deepEqual(bank,model.practice(lesson,seed));
 for(const q of bank){count++;assert.equal(q.steps.filter(s=>s.mark).length,q.marks);for(const tex of [q.tex,q.displayTex,q.answer,...q.steps.map(s=>s.tex)]){katex.renderToString(tex,{strict:'error',throwOnError:true});assert(!/[\x00-\x1f]/.test(tex));assert(!tex.includes('--'),tex);}
 const v=q.values;
 if(q.id==='factor-parameters'){close(ev([1,v.u,v.v,v.c],v.r),0);close(ev([1,v.u,v.v,v.c],v.t),v.T);}
 if(q.id==='nonmonic-remainder')close(ev(v.cs,v.b/v.a),v.num/v.a**3);
 if(q.id==='rational-equation')for(const x of [v.u,v.v]){assert.notEqual(x,v.t);close((x+v.p)/(x-v.t),x-v.r);}
 if(q.id==='cancelled-equation'){if(v.offset===0)assert.equal(v.candidate,v.p);else{assert.notEqual(v.candidate,v.p);close((v.candidate**2-v.p**2)/(v.candidate-v.p),v.target);}}
 for(const x of [-7,-4,.25,4,7]){
 if(q.id==='polynomial-division')close(ev(v.cs,x),(x-v.r)*(v.a*x*x+v.b*x+v.c)+v.R);
 if(q.id==='factor-cubic')close(ev(v.cs,x),(x-v.r)*(2*x-v.p)*(x-v.t));
 if(q.id==='reverse-polynomial')close(ev(v.cs,x),v.a*(x-v.p)*(x-v.r)*(x-v.t));
 if(q.id==='cancel-factors'&&x!==v.p&&x!==-v.t)close((x*x-v.p*v.p)/ev(v.cs,x),(x+v.p)/(x+v.t));
 if(q.id==='rational-sum'&&x!==v.p&&x!==v.t)close(v.A/(x-v.p)+v.Bc/(x-v.t),(v.n*x+v.c)/((x-v.p)*(x-v.t)));
 if(q.id==='rational-division'&&![v.p,v.t,-v.t].includes(x))close(((x*x-v.p*v.p)/(x*x-v.t*v.t))/((x-v.p)/(x-v.t)),(x+v.p)/(x+v.t));
 if(![v.p,v.t,v.r].includes(x)){
 if(q.id==='distinct-fractions')close(ev(v.cs,x)/((x-v.p)*(x-v.t)),v.A/(x-v.p)+v.C/(x-v.t));
 if(q.id==='repeated-fractions')close(ev(v.cs,x)/((x-v.p)**2*(x-v.t)),v.A/(x-v.p)+v.Bc/(x-v.p)**2+v.C/(x-v.t));
 if(q.id==='improper-fractions')close(ev(v.cs,x)/((x-v.p)*(x-v.t)),v.K+v.A/(x-v.p)+v.C/(x-v.t));
 if(q.id==='three-fractions')close(ev(v.cs,x)/((x-v.p)*(x-v.t)*(x-v.r)),v.A/(x-v.p)+v.C/(x-v.t)+v.E/(x-v.r));
 if(q.id==='reverse-fractions')close((v.k*x+v.n)/((x-v.p)*(x-v.t)),v.A/(x-v.p)+v.C/(x-v.t));
 }
 }
 }
}
for(let n=10;n<=12;n++){const L=model.lessons[n-1];for(const t of [L.kickoffTex,L.reasoning.tex,...L.recall.map(x=>x[1]),...model.starters[n].flat()])katex.renderToString(t,{strict:'error',throwOnError:true});for(const e of L.examples)for(const t of [e.problem.displayTex,e.problem.answer,...e.problem.steps.map(s=>s.tex)])katex.renderToString(t,{strict:'error',throwOnError:true});}
console.log(`PASS: ${count} reproducible problems; exact polynomial identities, rational domains, equations, partial-fraction recombination, marks and strict maths rendering.`);
// Synthetic division: every tableau column and the resulting identity must agree.
for(let i=0;i<250;i++){
 const cs=[i%3+1,i%7-3,i%11-5,i%13-6],r=i%7-3,q=model.polynomialTopics.synthetic(cs,r),v=q.synthetic;
 assert.equal(q.steps.length,12);assert.equal(v.bottom[0],cs[0]);
 for(let j=1;j<4;j++){assert.equal(v.products[j],r*v.bottom[j-1]);assert.equal(v.bottom[j],cs[j]+v.products[j]);}
 close(ev(cs,r),v.R);for(const x of [-4,-1,0,2,7])close(ev(cs,x),(x-r)*ev(v.quotient,x)+v.R);
 for(const tex of [q.tex,q.answer,...q.steps.map(s=>s.tex)])katex.renderToString(tex,{strict:'error',throwOnError:true});
}
const missing=model.polynomialTopics.synthetic([1,0,-7,6],-3);assert.equal(missing.synthetic.cs[1],0);assert.deepEqual(missing.synthetic.bottom,[1,-3,2,0]);
console.log('PASS: 250 synthetic tableaux, individual multiply/add steps, quotient identities, negative roots and missing coefficients.');
