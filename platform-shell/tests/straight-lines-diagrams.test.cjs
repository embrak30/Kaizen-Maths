const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('tools/straight-lines/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace('    switchLevel(1);','');
let seed=1716;const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const ctx=vm.createContext({Math:math}),run=s=>vm.runInContext(s,ctx);run(source);
let count=0,vertical=0,horizontal=0,positive=0,negative=0;
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
for(const type of run('Object.values(levelConfigs).flatMap(c=>c.types)'))for(let i=0;i<150;i++){
 const p=run(`currentType='${type}';generateProblem()`),m=p.model;
 const showPoints=['gradient_two_points','equation_two_points'].includes(type);
 assert.equal(p.diagram.includes('<svg'),showPoints);
 assert.equal(p.equation.includes('<svg'),showPoints);
 if(showPoints){
  assert.equal((p.diagram.match(/<circle /g)||[]).length,2);
  assert(!/stroke-width="3"|stroke-dasharray|Δx|Δy/.test(p.diagram));
 }assert(p.solutionDiagram.includes('<svg'));assert(p.steps.at(-1).includes('<svg'));
 assert(!/NaN|Infinity|undefined/.test(p.equation+p.solutionDiagram));assert(p.steps.length>=4);
 for(const l of m.lines)assert(l.a!==0||l.b!==0);
 if(type==='gradient_two_points'||type==='equation_two_points'||type==='equation_point_gradient'||type==='equation_point_intercept'){
  const l=m.lines[0];for(const p of m.points)near(l.a*p.x+l.b*p.y+l.c,0);
 }
 if(type==='gradient_two_points'){
  const l=m.lines[0];if(l.b===0)vertical++;else if(l.a===0)horizontal++;else if(-l.a/l.b>0)positive++;else negative++;
 }
 if(m.intersection)for(const l of m.lines)near(l.a*m.intersection.x+l.b*m.intersection.y+l.c,0);
 if(m.image){
  const l=m.lines[0],n=m.image,p0=m.points[0];near(n.a*p0.x+n.b*p0.y+n.c,0);
  const same=l.a*n.b-n.a*l.b,perp=l.a*n.a+l.b*n.b;assert(Math.abs(same)<1e-7||Math.abs(perp)<1e-7);
  assert(p.solutionDiagram.includes('stroke-dasharray="8 5"'));assert(!p.diagram.includes('stroke-dasharray="8 5"'));
 }
 count++;
}
assert(vertical>10&&horizontal>10&&positive>10&&negative>10);
console.log(`PASS: ${count} illustrated questions; positive/negative/zero/non-defined gradients; point-on-line checks; intersections; parallel/perpendicular relationships; portable solution diagrams.`);
