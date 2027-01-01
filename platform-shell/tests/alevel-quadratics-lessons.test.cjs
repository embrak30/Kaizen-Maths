const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const model=require('../tools/_shared/alevel-quadratics-model'),katex=require('../assets/vendor/katex/katex.min.js');
function contains(answer,value,variable='x'){
 answer=answer.replace(/\\(le|ge)\s+/g,(_,op)=>'\\'+op);
 const compare=(a,op,b)=>op==='<'?a<b:op==='>'?a>b:op==='\\le'?a<=b:op==='\\ge'?a>=b:a===b;
 const chain=answer.match(new RegExp('^(-?\\d+)(\\\\le|<)'+variable+'(\\\\le|<)(-?\\d+)$'));
 if(chain)return compare(+chain[1],chain[2],value)&&compare(value,chain[3],+chain[4]);
 return answer.split('\\text{ or }').some(part=>{const m=part.match(new RegExp('^'+variable+'(\\\\le|\\\\ge|<|>|=)(-?\\d+)$'));assert(m,'Unrecognised solution '+part);return compare(value,m[1],+m[2]);});
}
let count=0;
for(let n=4;n<=6;n++)for(let seed=0;seed<250;seed++){
 const qs=model.practice(n,seed);assert.equal(qs.length,5);assert.deepEqual(qs,model.practice(n,seed));
 for(const q of qs){count++;assert.equal(q.steps.filter(s=>s.mark).length,q.marks);for(const tex of [q.tex,q.answer,...q.steps.map(s=>s.tex)]){assert(!/[\x00-\x1f]/.test(tex));katex.renderToString(tex,{throwOnError:true,strict:'error'});assert(!tex.includes('--'),'Unresolved double negative: '+tex);}
 const v=q.values;
 if(q.id==='completed-form')for(const x of [-5,-1,0,2,5])assert(Math.abs(v.a*x*x+v.b*x+v.c-(v.a*(x+v.h)**2+v.k))<1e-9);
 if(q.id==='square-solve')for(const x of [-v.h-Math.sqrt(v.d),-v.h+Math.sqrt(v.d)])assert(Math.abs(v.a*x*x+v.b*x+v.c)<1e-8);
 if(q.id==='vertex-reverse')assert.equal(v.a*(v.X-v.h)**2+v.k,v.Y);
 if(q.id==='root-count')assert.equal(v.D,v.b*v.b-4*v.a*v.c);
 if(q.id==='discriminant-parameter')for(let k=-7;k<=7;k+=.5){const D=4*k*k-4*k-4*v.u*(v.u+1),correct=v.kind==='equal'?D===0:v.kind==='distinct'?D>0:D<0;assert.equal(contains(q.answer,k,'k'),correct);}
 if(q.id==='line-tangent'){assert.equal((-v.h)**2+(v.m+2*v.h)*(-v.h)+v.c,v.y);assert.equal(v.m*(-v.h)+v.C,v.y);assert.equal(2*(-v.h)+(v.m+2*v.h),v.m);}
 if(q.id==='quadratic-inequality')for(let x=-8;x<=8;x+=.5){const y=v.a*(x-v.p)*(x-v.r),correct=v.symbol==='>'?y>0:v.symbol==='<'?y<0:v.symbol==='\\ge'?y>=0:y<=0;assert.equal(contains(q.answer,x),correct,JSON.stringify(q));}
 if(q.id==='rational-inequality')for(let x=-8;x<=8;x+=.5)assert.equal(contains(q.answer,x),x!==v.r&&(x-v.p)/(x-v.r)>=0);
 if(q.id==='curve-line-inequality')for(let x=-8;x<=8;x+=.5)assert.equal(contains(q.answer,x),x*x+v.b*x+v.c>v.m*x+v.d);
 }
}
assert.equal(model.lessons.length,6);
for(let n=4;n<=6;n++){const L=model.lessons[n-1];assert.equal(model.starters[n].length,4);for(const example of L.examples)for(const step of example.problem.steps)katex.renderToString(step.tex,{throwOnError:true,strict:'error'});assert(fs.existsSync(path.join(__dirname,'../assets/alevel-maths/edexcel-9ma0/'+L.pack+'-student.pdf')));}
console.log('PASS:',count,'reproducible quadratic questions; exact identities, roots, parameter intervals, tangency, strict/inclusive inequalities, excluded denominator values, marks and KaTeX.');
