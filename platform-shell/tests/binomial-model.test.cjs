const test=require('node:test');const assert=require('node:assert/strict');
require('../tools/_shared/binomial-model.js');const m=globalThis.KaizenBinomialModel;
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const evalPoly=(cs,x)=>cs.reduce((sum,c,i)=>sum+m.val(c)*x**i,0);
test('Pascal recurrence, symmetry and integer combinations agree',()=>{
 for(let n=0;n<=20;n++)for(let r=0;r<=n;r++){
  assert.equal(m.choose(n,r),m.choose(n,n-r));assert.equal(m.pascal(n)[r],m.choose(n,r));
  if(r>0&&r<n)assert.equal(m.choose(n,r),m.choose(n-1,r-1)+m.choose(n-1,r));
 }
 assert.equal(m.choose(7,3),35);assert.equal(m.choose(0,0),1);assert.equal(m.choose(4,5),0);
});
test('generated finite expansions evaluate to the original expression and preserve term powers',()=>{
 for(let seed=0;seed<100;seed++)for(const p of m.practice(1,seed)){
  const {a,b,n,p:first,q,coefficients:cs}=p.data;
  for(const x of [-2,-0.5,0.5,1,2]){
   const expanded=cs.reduce((sum,c,r)=>sum+m.val(c)*x**(first*n+(q-first)*r),0);
   close(expanded,(a*x**first+b*x**q)**n,1e-6);
  }
  assert.equal(p.steps.length,n+3);
 }
});
test('term, coefficient, two-variable and constant-term problems retain complete powers',()=>{
 const p=m.finite({a:2,b:-3,n:5,r:2,kind:'coefficient'});assert.equal(p.answer,'720');
 const two=m.finite({a:2,b:-3,n:5,p:1,q:0,r:2,kind:'coefficient',secondVariable:true});assert.equal(two.answer,'720');assert.equal(two.target,'x^{3}y^{2}');assert.ok(two.steps.some(s=>s.tex.includes('(-3y)')));
 for(let seed=0;seed<100;seed++){
  const p=m.practice(2,seed,'challenge')[0],g=p.data;
  assert.equal(g.p*g.n+(g.q-g.p)*g.r,0);
  assert.equal(p.answer,m.tex(g.coefficients[g.r]));
 }
 const term=m.finite({a:2,b:-1,n:6,p:1,q:-1,r:2,kind:'term'});assert.equal(term.answer,'240x^{2}');
});
test('generalised coefficients follow exact falling-factor recurrence and factor out constants correctly',()=>{
 for(let seed=0;seed<120;seed++)for(const p of m.practice(3,seed).filter(p=>p.kind==='series')){
  const {a,b,n,coefficients:cs}=p.data;
  close(m.val(cs[0]),a**m.val(n));
  for(let r=1;r<cs.length;r++)close(m.val(cs[r]),m.val(cs[r-1])*(m.val(n)-r+1)*b/(r*a));
  close(m.val(p.data.radius),Math.abs(a/b));
  const x=0.001;close(evalPoly(cs,x),(a+b*x)**m.val(n),1e-9);
 }
 assert.deepEqual(m.series({a:4,b:1,n:m.Q(-1,2)}).data.coefficients,[m.Q(1,2),m.Q(-1,16),m.Q(3,256),m.Q(-5,2048)]);
});
test('approximation uses four terms, validates its small parameter and retains exact subtotal',()=>{
 for(let seed=0;seed<120;seed++){
  const p=m.practice(3,seed)[1],g=p.data;
  assert.ok(Math.abs(g.b*m.val(g.x))<1);
  close(m.val(g.approximation),evalPoly(g.coefficients,m.val(g.x)));
  assert.equal(p.answer,'\\approx '+m.val(g.approximation).toFixed(6));
 }
});
test('exam product and parameter coefficients are correct and marking totals are consistent',()=>{
 for(let seed=0;seed<100;seed++)for(const p of [...m.practice(3,seed,'exam-a'),...m.practice(3,seed,'exam-b')]){
  assert.equal(p.steps.reduce((sum,s)=>sum+(s.mark?Number(s.mark.slice(1)):0),0),p.marks);
  if(p.kind==='product')close(m.val(p.data.result),m.choose(p.data.n,2)*p.data.b**2+p.data.h*p.data.n*p.data.b);
  if(p.kind==='parameter'){const {n,k,target,third}=p.data;assert.equal(m.choose(n,2)*k*k,target);assert.equal(m.choose(n,3)*k**3,third);assert.ok(k>0);}
  if(p.kind==='partial')for(let r=0;r<4;r++)assert.equal(m.val(p.data.coefficients[r]),p.data.c+p.data.d*(-2)**r);
 }
});
test('equal-coefficient parameter problems retain zero and the nonzero root',()=>{
 for(const a of [1,2,3])for(const n of [5,6,8]){
  const p=m.equalCoefficients(n,a);assert.equal(m.val(p.data.roots[0]),0);
  for(const root of p.data.roots){const x=m.val(root);close(m.choose(n,2)*a**(n-2)*x*x,m.choose(n,3)*a**(n-3)*x**3,1e-6);}
 }
});
test('fresh sets and prerequisite sets are reproducible and change with the seed',()=>{
 for(const level of [1,2,3]){
  assert.deepEqual(m.practice(level,12),m.practice(level,12));assert.notDeepEqual(m.practice(level,12),m.practice(level,13));
  assert.equal(m.starter(level,1).length,4);assert.deepEqual(m.starter(level,1),m.starter(level,1));
 }
});
test('existing binomial generator still generates every question type using the shared core',()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const context={};context.window=context;vm.createContext(context);
 vm.runInContext(fs.readFileSync('tools/_shared/binomial-model.js','utf8'),context);
 const source=fs.readFileSync('tools/binomial-expansion/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\bswitchLevel\(1\);/,'');
 vm.runInContext(source,context);
 const types=vm.runInContext('Object.values(levelConfigs).flatMap(level=>level.types)',context);
 for(const type of types)for(let i=0;i<30;i++){
  const p=vm.runInContext(`currentType=${JSON.stringify(type)};generateProblem()`,context);
  assert.ok(p.equation&&p.answer&&p.steps.length>=3,type);
  assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(p)),type);
  if(type==='equal_coefficients')assert.ok(p.equation.includes('p\\ne0'));
 }
});
