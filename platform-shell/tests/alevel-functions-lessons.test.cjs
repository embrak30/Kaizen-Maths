const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const model=require('../tools/_shared/alevel-functions-model'),katex=require('../assets/vendor/katex/katex.min.js'),close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
let count=0;
for(let lesson=7;lesson<=9;lesson++)for(let seed=0;seed<200;seed++){
 const qs=model.practice(lesson,seed);assert.equal(qs.length,5);assert.deepEqual(qs,model.practice(lesson,seed));
 for(const q of qs){count++;assert.equal(q.steps.filter(s=>s.mark).length,q.marks);for(const tex of [q.tex,q.displayTex,q.answer,...q.steps.map(s=>s.tex)]){assert(!/[\x00-\x1f]/.test(tex));try{katex.renderToString(tex,{throwOnError:true,strict:'error'});}catch(e){throw Error(q.id+' / '+tex+' / '+e.message);}assert(!tex.includes('--'),tex);}
 const v=q.values;
 if(q.id==='quadratic-range'){
  const candidates=[v.L,...(v.U!==null?[v.U]:[]),...(v.h>=v.L&&(v.U===null||v.h<=v.U)?[v.h]:[])].map(x=>v.a*(x-v.h)**2+v.k);
  assert.equal(v.lo,v.U===null&&v.a<0?-Infinity:Math.min(...candidates));assert.equal(v.hi,v.U===null&&v.a>0?Infinity:Math.max(...candidates));
  for(let i=0;i<=20;i++){const x=v.L+(v.U===null?i:(v.U-v.L)*i/20),y=v.a*(x-v.h)**2+v.k;assert(y>=v.lo-1e-8&&y<=v.hi+1e-8);}
 }
 if(q.id==='reciprocal-root-domain')for(const t of [.25,1,4,10]){const x=v.h+t*t,y=v.p+v.r/Math.sqrt(x-v.h);assert(v.r>0?y>v.p:y<v.p);close(v.h+(v.r/(y-v.p))**2,x);}
 if(q.id==='rational-domain'||q.id==='inverse-rational')for(const x of [-7,-3,0,2,6]){if(x===v.h)continue;const y=(v.a*x+v.b)/(x-v.h);close(y,v.a+v.r/(x-v.h));assert(Math.abs(y-v.a)>1e-10);close((v.h*y+v.b)/(y-v.a),x);}
 if(q.id==='composite-domain'){for(let j=-8;j<=8;j+=.5){const x=v.h+j,inner=(x-v.h)**2+v.k;assert.equal(inner>=v.c,x<=v.h-v.d||x>=v.h+v.d);}close((v.h-v.d-v.h)**2+v.k-v.c,0);}
 if(q.id==='composite-order')for(const x of [-3,0,2,5]){close(v.a*((x-v.h)**2+v.k)+v.b,v.a*(x-v.h)**2+v.C);assert.notEqual(v.a,v.a*v.a);}
 if(q.id==='inverse-quadratic')for(const t of [0,.5,2,6]){const x=v.h+v.branch*t,y=v.a*(x-v.h)**2+v.k;close(v.h+v.branch*Math.sqrt((y-v.k)/v.a),x);assert(y>=v.k);}
 if(q.id==='composite-equation')for(const x of [v.h-Math.sqrt(v.d),v.h+Math.sqrt(v.d)])close(v.a*((x-v.h)**2+v.k)+v.b,v.target);
 if(q.id==='transform-point'){close(v.b*(v.Qx-v.h),v.u);close(v.a*v.v+v.k,v.Qy);assert.equal(q.graph.P[0],v.u);assert.equal(q.graph.Q[0],v.Qx);}
 if(q.id==='root-transform-domain')for(let x=v.h-5;x<=v.h+5;x+=.5){const allowed=v.b*(x-v.h)>=0;assert.equal(allowed,v.b>0?x>=v.h:x<=v.h);if(allowed){const y=v.a*Math.sqrt(v.b*(x-v.h))+v.k;assert(v.a>0?y>=v.k:y<=v.k);}}
 if(q.id==='transform-recover'){close(v.b*(v.X-v.h),v.u);close(v.a*v.v+v.k,v.Y);}
 if(q.id==='transform-order'){close(v.b*(v.correct-v.h),v.u);assert.notEqual(v.correct,v.wrong);}
 }
}
assert.throws(()=>model.functionTopics.inverseRational(2,1,0));
assert.throws(()=>model.functionTopics.inverseQuadratic(-2));
assert.throws(()=>model.functionTopics.transformMapping(2,0));
assert.equal(model.lessons.length,9);
for(let n=7;n<=9;n++){const L=model.lessons[n-1];assert.equal(model.starters[n].length,4);for(const pair of model.starters[n])for(const tex of pair)katex.renderToString(tex,{throwOnError:true,strict:'error'});for(const pair of L.recall)katex.renderToString(pair[1],{throwOnError:true,strict:'error'});katex.renderToString(L.kickoffTex,{throwOnError:true,strict:'error'});for(const e of L.examples)for(const t of [e.problem.tex,e.problem.answer,...e.problem.steps.map(s=>s.tex)])katex.renderToString(t,{throwOnError:true,strict:'error'});assert(fs.existsSync(path.join(__dirname,'../assets/alevel-maths/edexcel-9ma0/'+L.pack+'-student.pdf')));}
console.log('PASS:',count,'reproducible function questions; exact domains/ranges, composites, inverse identities and branches, transformation mappings, marks, KaTeX and linked resources.');
