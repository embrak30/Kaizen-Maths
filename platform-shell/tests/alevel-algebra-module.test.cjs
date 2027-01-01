/* Teacher-led lesson mathematics and rendering checks; no pupil services. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const model=require('../tools/_shared/alevel-algebra-model');
const katex=require('../assets/vendor/katex/katex.min.js');
// Both selected teaching examples and fresh sets must retain the intervening operations.
for(const problem of [model.teaching.rational(),model.teaching.rational(2,4,3,true),model.teaching.laws(),model.teaching.equation(),model.teaching.parameter()]){
 assert(problem.steps.length>=6,'Teaching examples need separate intermediate lines.');
 for(const line of problem.steps)katex.renderToString(line.tex,{throwOnError:true,strict:'error'});
}
let checkedQuestions=0;
for(let lesson=1;lesson<=3;lesson++)for(let seed=0;seed<200;seed++){
 const qs=model.practice(lesson,seed);assert.equal(qs.length,5);assert.deepEqual(qs,model.practice(lesson,seed));
 for(const q of qs){for(const t of [q.tex,q.answer,...q.steps.map(s=>s.tex)]){assert(!/[\x00-\x1f]/.test(t));katex.renderToString(t,{throwOnError:true,strict:'error'});}assert.equal(q.steps.filter(s=>s.mark).length,q.marks);checkedQuestions++;}
 if(lesson===1){const q=qs[0],m=q.tex.match(/^(\d+)\^\{(-?)\\frac\{(\d+)\}\{(\d+)\}\}$/);assert(m);const actual=Number(m[1])**((m[2]? -1:1)*Number(m[3])/Number(m[4]));const f=q.answer.match(/^\\frac\{1\}\{(\d+)\}$/);assert(Math.abs(actual-(f?1/Number(f[1]):Number(q.answer)))<1e-7);}
 if(lesson===2){const m=qs[0].tex.match(/sqrt\{(\d+)\}\+(\d+)\\sqrt\{(\d+)\}/);const a=qs[0].answer.match(/^(\d+)\\sqrt\{(\d+)\}$/);assert(m&&a);assert(Math.abs(Math.sqrt(+m[1])+(+m[2])*Math.sqrt(+m[3])-(+a[1])*Math.sqrt(+a[2]))<1e-9);}
 if(lesson===3){const q=qs[1],m=q.tex.match(/^x-(\d+)\\sqrt\{x\}\+(\d+)=0$/),roots=[...q.answer.matchAll(/x=(\d+)/g)].map(v=>+v[1]);assert.equal(roots.length,2);for(const x of roots)assert.equal(x-(+m[1])*Math.sqrt(x)+(+m[2]),0);}
}

// Independent exact/numeric checks for the connected A-level question families.
const numeric=tex=>{const m=tex.match(/^\\frac\{(-?\d+)\}\{(\d+)\}$/);return m?+m[1]/+m[2]:Number(tex);};
for(let a=3;a<=6;a++)for(const d of [2,3,5,7]){
 const q=model.teaching.conjugateSum(a,d);
 assert(Math.abs(numeric(q.answer)-(1/(a+Math.sqrt(d))+1/(a-Math.sqrt(d))))<1e-10);
}
for(let c=2;c<=4;c++)for(let t=3;t<=5;t++){
 const q=model.teaching.surdEquation(c,t),k=t*t-c-t,root=+q.answer.split('=')[1],rejected=c+1-t;
 assert.equal(Math.sqrt(root+k),root-c);
 assert.notEqual(Math.sqrt(rejected+k),rejected-c);
 assert(q.steps.some(s=>s.tex.includes('x\\ge')));
}
for(let a=2;a<=4;a++)for(let b=a+1;b<=6;b++){
 const q=model.teaching.fractionalQuadratic(a,b),roots=[...q.answer.matchAll(/x=(\d+)/g)].map(m=>+m[1]);
 assert.equal(roots.length,2);
 for(const x of roots)assert(Math.abs(x**(2/3)-(a+b)*Math.cbrt(x)+a*b)<1e-9);
}
for(let a=2;a<=5;a++)for(let b=2;b<=4;b++){
 const q=model.teaching.multiLaws(a,b),index=v=>{const m=q.answer.match(new RegExp(v+'\\^\\{(?:\\\\frac\\{(\\d+)\\}\\{(\\d+)\\}|(\\d+))\\}'));assert(m);return m[3]?+m[3]:+m[1]/+m[2];};
 const x=4,y=8,original=(x**(a/2)*y**(-b/3))**2/(x**.5*y**(1/3));
 assert(Math.abs(original-x**index('x')/y**index('y'))<1e-9);
}
console.log('PASS:',checkedQuestions,'reproducible questions, strict KaTeX, index/surd checks and connected A-level equations, conjugate sums and multivariable powers.');
