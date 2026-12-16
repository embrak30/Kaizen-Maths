const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const helper=fs.readFileSync('tools/_shared/coordinate-diagrams.js','utf8');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
let total=0,tangents=0;const directions=new Set();
for(const slug of ['midpoint-length-lines','equation-of-a-circle']){
 let seed=1612;const math=Object.create(Math);math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const c={Math:math};c.window=c;vm.createContext(c);vm.runInContext(helper,c);
 const script=fs.readFileSync(`tools/${slug}/index.html`,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace('    switchLevel(1);','');vm.runInContext(script,c);
 const types=vm.runInContext('Object.values(levelConfigs).flatMap(c=>c.types)',c);
 for(const type of types)for(let i=0;i<100;i++){
  const p=vm.runInContext(`currentType='${type}';generateProblem()`,c),m=p.model;
  assert(p.diagram.includes('<svg'));assert(p.equation.includes('<svg'));assert(p.solutionDiagram.includes('<svg'));assert(p.steps.length>=4);
  assert(!/NaN|Infinity|undefined/.test(JSON.stringify(p)),slug+':'+type);
  for(const circle of m.circles||[])assert(circle.r>0);
  for(const svg of [p.diagram,p.solutionDiagram])for(const match of svg.matchAll(/<(?:line|circle)[^>]*(?:x1|x2|cx)="([\d.e+-]+)"/g))assert(+match[1]>=0&&+match[1]<=500);
  if(type==='midpoint_two_points'||type==='combined_midpoint_length'||type==='diameter_centre_radius'){
   const [a,b]=m.points,[mid]=m.solutionPoints;near(mid.x,(a.x+b.x)/2);near(mid.y,(a.y+b.y)/2);
  }
  if(type==='endpoint_from_midpoint'||type==='missing_endpoint'){
   const [a,mid]=m.points,[b]=m.solutionPoints;near(b.x,2*mid.x-a.x);near(b.y,2*mid.y-a.y);assert(!p.diagram.includes('>B</text>'));assert(p.solutionDiagram.includes('>B</text>'));
  }
  if(type==='diameter_centre_radius'||type==='write_from_diameter'){
   const [a,b]=m.points,circle=m.circles[0];for(const point of [a,b])near((point.x-circle.x)**2+(point.y-circle.y)**2,circle.r**2);
  }
  if(type==='line_circle_intersection'||type==='circle_circle_intersection'){
   for(const point of m.solutionPoints){for(const circle of m.circles)near((point.x-circle.x)**2+(point.y-circle.y)**2,circle.r**2);for(const l of m.lines||[])near(l.a*point.x+l.b*point.y+l.c,0)}
  }
  if(type==='tangent_at_point'){
   const [centre,P]=m.points,l=m.solutionLines[0];near(l.a*P.x+l.b*P.y+l.c,0);near((P.x-centre.x)*(-l.b)+(P.y-centre.y)*l.a,0);directions.add(Math.sign(P.x-centre.x)+':'+Math.sign(P.y-centre.y));
  }
  for(const corner of m.rightAngles||[])near(corner.u.x*corner.v.x+corner.u.y*corner.v.y,0);
  if(type==='tangent_length'){
   const [C,P,T]=m.points,circle=m.circles[0];near((T.x-C.x)**2+(T.y-C.y)**2,circle.r**2);near((T.x-C.x)*(P.x-T.x)+(T.y-C.y)*(P.y-T.y),0);
   near((P.x-T.x)**2+(P.y-T.y)**2,(P.x-C.x)**2+(P.y-C.y)**2-circle.r**2);tangents++;
  }
  total++;
 }
}
assert.equal(directions.size,4);
console.log(`PASS: ${total} illustrated coordinate questions; midpoint/endpoint identities; circle diameters/intersections; all four radius orientations; ${tangents} exact tangent constructions; portable diagrams.`);
