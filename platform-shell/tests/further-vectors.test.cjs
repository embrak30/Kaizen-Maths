const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('tools/further-vectors/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('    populateDropdown();\n    showBlankPage();','');
let seed=4129;const seededMath=Object.create(Math);seededMath.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const c=vm.createContext({window:{},Math:seededMath});vm.runInContext(script,c);
const call=expr=>vm.runInContext(expr,c),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,sub=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z}),cross=(a,b)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
let count=0;const lineKinds=new Set(),planeKinds=new Set(),angleKinds=new Set(),orientations=new Set();
for(const match of script.matchAll(/function (gen[A-Z]\w*)\(/g))for(let i=0;i<120;i++){
 const p=call(match[1]+'()');assert(p.diagram&&p.geometry,match[1]);assert(p.prompt.includes('<svg'));assert(p.question&&!p.question.includes('<svg'));assert(p.steps.length>=3);
 assert(!/NaN|Infinity|undefined/.test(JSON.stringify(p)),match[1]);
 const g=p.geometry;
 // All projected lines and faces must fit the reserved drawing area.
 for(const m of p.diagram.split('</g>')[0].matchAll(/(?:x1|x2|cx)="([\d.-]+)"/g))assert(+m[1]>=60&&+m[1]<=440);
 for(const m of p.diagram.split('</g>')[0].matchAll(/(?:y1|y2|cy)="([\d.-]+)"/g))assert(+m[1]>=40&&+m[1]<=251);
 if(match[1]==='genLineIntersection'){
  lineKinds.add(g.kind);const normal=cross(g.d,g.e),offset=sub(g.Q,g.P);
  if(g.kind==='parallel'||g.kind==='coincident'){
   near(dot(normal,normal),0);const cop=cross(offset,g.d);if(g.kind==='coincident')near(dot(cop,cop),0);else assert(dot(cop,cop)>0);
  }else{
   assert(dot(normal,normal)>0);
   if(g.kind==='skew')assert(Math.abs(dot(offset,normal))>1e-7);
   else {near(dot(offset,normal),0);near(dot(cross(sub(g.intersection,g.P),g.d),cross(sub(g.intersection,g.P),g.d)),0);near(dot(cross(sub(g.intersection,g.Q),g.e),cross(sub(g.intersection,g.Q),g.e)),0);}
  }
 }
 if(match[1]==='genLinePlaneIntersection'){
  planeKinds.add(g.kind);const coeff=dot(g.n,g.d),base=dot(g.n,g.point);
  if(g.kind==='unique'){assert(coeff!==0);near(dot(g.n,g.intersection),g.c)}
  else{near(coeff,0);if(g.kind==='contained')near(base,g.c);else assert(base!==g.c)}
  for(const face of g.faces)for(const point of face)near(dot(g.n,point),g.c);
 }
 if(match[1]==='genPointToLineDistance'){
  const PH=sub(g.P,g.H),AH=sub(g.H,g.A);near(dot(PH,g.d),0);near(dot(cross(AH,g.d),cross(AH,g.d)),0);
 }
 if(match[1]==='genCrossProduct'){near(dot(g.c,g.a),0);near(dot(g.c,g.b),0);assert(dot(g.c,g.c)>0)}
 if(match[1]==='genDotAngle')angleKinds.add(p.answer.match(/\(([^)]+)\)/)[1]);
 if(match[1]==='genUnitVector')orientations.add(p.question);
 count++;
}
assert.equal(lineKinds.size,4);assert.equal(planeKinds.size,3);assert.equal(angleKinds.size,3);assert(orientations.size>30);
for(const type of call('Object.keys(typeDisplayNames)')){call(`currentType='${type}'`);assert(call('generateProblem()').diagram,type)}
console.log(`PASS: ${count} illustrated questions; all line and plane classifications; perpendicular feet, cross products, plane patches and projected bounds; acute/right/obtuse angles and varied unit directions.`);
