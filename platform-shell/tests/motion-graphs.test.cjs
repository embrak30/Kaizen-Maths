const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('tools/motion-graphs-constant-acceleration/index.html', 'utf8');
const script = [...source.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1].replace('    switchLevel(1);','');
const context = vm.createContext({console, Math, Set});
vm.runInContext(script, context);
let count=0;
for (const name of ['genDistanceTimeGradient','genVelocityTimeRectangle','genVelocityTimeTriangle','genVelocityTimePiecewise','genDistanceTimeSegments','genDecelerationFromGraph','genMissingTimeFromArea','genMissingVelocityFromArea','genCompareJourneys','genReturnJourney','genGraphError','genSignedVelocity','genDelayedStart']) {
  for(let i=0;i<100;i++) {
    const problem=vm.runInContext(`${name}()`,context);
    assert(!/NaN|Infinity|undefined/.test(JSON.stringify(problem)),name);
    assert(problem.equation.includes('viewBox="0 0 540 340"'),name);
    assert(problem.steps.length>=3,name);
    assert(problem.answer.length>0,name);
    // Exports must remain legible without the tool's stylesheets.
    assert(problem.equation.includes('stroke="#176e80"'),name);
    count++;
  }
}
// Independently integrate generated graph data to check signed area and return-distance solutions.
vm.runInContext('globalThis.originalGraphSvg=graphSvg; graphSvg = data => { globalThis.lastGraph=data; return originalGraphSvg(data); };',context);
for(let i=0;i<200;i++) {
  const p=vm.runInContext('genSignedVelocity()',context), g=context.lastGraph;
  let signed=0, distance=0;
  for(let j=1;j<g.points.length;j++) {
    const a=g.points[j-1],b=g.points[j], area=(b.x-a.x)*(a.y+b.y)/2;
    signed+=area;distance+=Math.abs(area);
  }
  assert(p.answer.includes(`displacement ${signed} m; distance ${distance} m`));
  const r=vm.runInContext('genReturnJourney()',context), pts=context.lastGraph.points;
  const total=pts.slice(1).reduce((n,p,j)=>n+Math.abs(p.y-pts[j].y),0);
  assert(r.answer.includes(`; ${total} m;`));
}
for(const [field,symbol] of [['unknownX','T'],['unknownY','V']]) {
 const svg=vm.runInContext(`originalGraphSvg({title:'unknown',xLabel:'Time',yLabel:'Velocity',points:[{x:0,y:0},{x:12,y:24}],xMax:12,yMax:24,${field}:'${symbol}'})`,context);
 const texts=[...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
 assert(texts.includes(symbol));
 assert(!texts.includes(field==='unknownX'?'12':'24'),'Unknown answer leaked through numeric ticks');
}
for(const type of ['distance_time_return','graph_error','signed_velocity','delayed_start','mixed_applications','mixed_basics']) {
 assert.equal(vm.runInContext(`currentType='${type}'; problemCountForType()`,context),2);
 if (!type.startsWith('mixed_')) assert(vm.runInContext('generateProblem()',context).equation.includes('<svg'));
}
assert.equal(vm.runInContext("currentType='average_speed'; problemCountForType()",context),5);
console.log(`PASS: ${count} generated graphs; 400 independent area/distance checks; unknown axes; all new options and display counts.`);
