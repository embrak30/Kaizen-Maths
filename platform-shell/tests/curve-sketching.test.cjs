const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('tools/graph-transformations-curve-sketching/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('    switchLevel(1);','');
let seed=1512;const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const c=vm.createContext({Math:math}),run=s=>vm.runInContext(s,c);run(script);
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
let count=0;const variants=new Set(),families=new Set(),cubicForms=new Set();
for(const type of run('Object.keys(typeDisplayNames)'))for(let i=0;i<100;i++){
 const p=run(`currentType='${type}';generateProblem()`);
 assert(!/NaN|Infinity|undefined/.test(JSON.stringify(p)),type);assert(p.diagram.includes('<svg'));assert(p.solutionDiagram.includes('<svg'));assert(p.steps.length>=3);
 if(p.model){const m=p.model,w=p.graphWindow;families.add(m.family);
  for(const point of m.features){assert(point[0]>=w.minX&&point[0]<=w.maxX&&point[1]>=w.minY&&point[1]<=w.maxY,type+' feature outside graph');near(m.fn(point[0]),point[1])}
  if(m.family==='quadratic'){variants.add(m.variant);for(const root of m.roots)near(m.fn(root),0);near(m.fn(m.h),m.k);assert.equal(m.variant==='no_real',m.a*m.k>0)}
  if(m.family==='cubic'){cubicForms.add(new Set(m.roots).size);for(const r of m.roots)near(m.fn(r),0);const [r,s,t]=m.roots;for(const [x] of m.turns)near(m.a*(3*x*x-2*(r+s+t)*x+r*s+r*t+s*t),0)}
  if(m.family==='exponential'){assert.equal(m.features.length,4);near(m.fn(m.h),m.a+m.k);assert(m.features.slice(0,3).every(p=>(p[1]-m.k)*m.a>0))}
 }
 count++;
}
assert.equal(variants.size,3);assert.equal(cubicForms.size,2);assert.equal(families.size,5);
// Check every transformation's point mapping against its function, including exact thirds.
for(const id of run('parentModels.map(p=>p.id)'))for(const kind of ['vertical_translation','horizontal_translation','reflection','stretch'])for(let i=0;i<25;i++){
 const checked=run(`(()=>{const b=parentModels.find(p=>p.id==='${id}'),t=transformationFor('${kind}',b);return b.points.map(p=>{const q=t.map(p);return [t.fn(q[0]),q[1]]})})()`);for(const [a,b]of checked)near(a,b);
}
assert(!run("transformationFor('stretch',parentModels[0]).rule").includes('0.33'));
// Verify curve paths never cross a reciprocal pole and stay within the plot boundary.
run('setGraphWindow([[-4,-5],[4,5]])');
const path=run('(()=>{const f=x=>1/(x-1);f.breaks=[1];return pathFor(f)})()');
const pole=run('xCoord(1)'),pad=run('graphBox.pad'),size=run('graphBox.size');let previous=null;
for(const match of path.matchAll(/([ML]) ([\d.-]+) ([\d.-]+)/g)){
 const x=+match[2],y=+match[3];assert(x>=pad-.01&&x<=size-pad+.01&&y>=pad-.01&&y<=size-pad+.01);
 if(match[1]==='L'&&previous!==null)assert((previous-pole)*(x-pole)>=0,'Curve crosses its vertical asymptote');previous=x;
}
console.log(`PASS: ${count} generated graph questions; visible landmarks; quadratic/cubic roots and stationary points; 800 exact transformation mappings; pole separation and plot clipping.`);
