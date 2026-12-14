const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),M=require('../tools/advanced-angle-challenges/model'),D=require('../tools/advanced-angle-challenges/diagrams'),C=require('../tools/circle-theorems/variations'),P=require('../tools/tree-diagrams-conditional-probability/variations'),T=require('../tools/tree-diagrams-conditional-probability/diagrams');
let seed=93014;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const circleTypes=['centre_circumference','semicircle_angle','same_segment','cyclic_quadrilateral','tangent_radius','alternate_segment','centre_isosceles','tangent_chord_triangle','tangent_radius_triangle','mixed_connected','algebra_cyclic','algebra_same_segment','theorem_chain','proof_reasoning','mixed_challenge'];
let circleCount=0,treeCount=0,clearanceProblems=0;const forms=new Set(),contexts=new Set();
for(const type of circleTypes){const variants=new Set();for(let i=0;i<100;i++){
 const q=C.generate(type,rng),d=D.render(q);variants.add(JSON.stringify(q.points)+JSON.stringify(q.orientation));
 for(const a of q.angles)assert(Math.abs(M.angle(q.points[a.a],q.points[a.o],q.points[a.b])-a.value)<1e-7,JSON.stringify({type,a}));
 for(const t of q.targets)assert(t.value>0&&t.value<180);
 for(const a of d.annotations)for(const e of q.edges)if(D.hitsBox(d.points[e[0]],d.points[e[1]],a.box))clearanceProblems++;
 for(const c of q.checks)assert(Math.abs(M.angle(q.points[c.o],q.points[c.a],q.points[c.t])-90)<1e-7);
 assert(!/NaN|undefined|Infinity/.test(d.svg));circleCount++;
 }assert(variants.size>75,'circle geometry/orientation must vary: '+type);}
for(const type of Object.keys(P.types))for(let i=0;i<100;i++){
 const q=P.generate(type,rng),d=T.render(q),ids=new Set();
 function walk(n,path=[],prob=P.F(1)){
  assert(!ids.has(n.id));ids.add(n.id);
  if(!n.children.length){const leaf=q.leaves.find(l=>l.node.id===n.id);assert.deepEqual(leaf.path,path);assert(P.equal(leaf.prob,prob));return;}
  const total=n.children.reduce((s,c)=>P.add(s,c.prob),P.F(0));assert(P.equal(total,P.F(1)));
  for(const c of n.children){assert(c.prob.n>0&&c.prob.n<=c.prob.d);walk(c,path.concat(c.code),P.mul(prob,c.prob));}
 }
 walk(q.root);assert(P.equal(q.leaves.reduce((s,l)=>P.add(s,l.prob),P.F(0)),P.F(1)));
 const numerator=q.leaves.filter(l=>q.selected.includes(l.node.id)).reduce((s,l)=>P.add(s,l.prob),P.F(0));
 const denominator=q.condition.length?q.leaves.filter(l=>q.condition.includes(l.node.id)).reduce((s,l)=>P.add(s,l.prob),P.F(0)):P.F(1);
 assert(P.equal(q.answer,P.divide(numerator,denominator)));assert(q.answer.n>=0&&q.answer.n<=q.answer.d);
 if(q.parameters.kind==='draws')for(const l of q.leaves){let counts=q.parameters.counts.slice();for(let j=0;j<l.path.length;j++){const idx=l.path[j].charCodeAt(0)-65,expected=P.F(counts[idx],counts.reduce((a,b)=>a+b,0));assert(P.equal(P.find(q.root,l.edges[j]).prob,expected));if(!q.parameters.replace)counts[idx]--;}}
 if(q.type==='stopping_tree'){assert.equal(q.leaves.length,4);for(const l of q.leaves){if(l.path.includes('S'))assert.equal(l.path.at(-1),'S');assert(l.path.slice(0,-1).every(c=>c==='F'));}}
 if(type==='total_probability')assert.equal(q.audit.conditional,false);
 if(q.missing){assert.equal((d.svg.match(/unknown/g)||[]).length,2);assert(!T.render(q,{reveal:true}).svg.includes('unknown'));}
 const highlighted=T.render(q,{highlight:true});assert(highlighted.svg.includes('stroke-width="3.7"'));
 assert(!/NaN|undefined|Infinity/.test(d.svg));for(const p of Object.values(d.positions))assert(p[0]>=0&&p[0]<=d.width&&p[1]>=0&&p[1]<=d.height);
 forms.add(q.leaves.length+':'+q.stages.length+':'+q.orientation);contexts.add(q.prompt.split('.')[0]);treeCount++;
}
assert(forms.size>=10);assert(contexts.size>50);
const server={require:()=>({}),module:{exports:{}},console,Buffer,URL,URLSearchParams};vm.createContext(server);vm.runInContext(fs.readFileSync(path.join(root,'api/class-tasks.js'),'utf8')+';this.cleanForTest=cleanQuestion;',server);
const R=require('../scripts/pack-library/runtime.cjs');let exported=0;
for(const slug of ['circle-theorems','tree-diagrams-conditional-probability']){
 const g=R.openGenerator(root,R.inventory(root).find(t=>t.slug===slug),42);
 try{for(const level of g.api.getState().levels)for(const type of level.types){const result=g.api.generate({level:level.id,type:type.id,count:3});assert.equal(result.problems.length,3);for(const q of result.problems){assert(q.question.includes('<svg'));assert(q.answer&&q.steps.length>=3);const stored=server.cleanForTest(q,0);assert.equal(stored.question,q.question);assert(stored.question.includes('<svg'));assert(!/NaN|undefined/.test(q.question));exported++;}}
 g.window.switchLevel(2);g.window.document.querySelector('#type-dropdown').value=slug==='circle-theorems'?'centre_isosceles':'without_replacement_three';g.window.typeChanged();assert.equal(g.window.document.querySelectorAll('.problem-item').length,2);
 if(slug.includes('tree-')){const pair=vm.runInContext('problems',g.context);assert.notEqual(pair[0].model.contextKey,pair[1].model.contextKey);assert.notEqual(pair[0].model.orientation,pair[1].model.orientation);}
 vm.runInContext("problems=[{equation:'legacy static board',answer:'old',steps:[]},{equation:'legacy',answer:'old',steps:[]},{equation:'extra',answer:'old',steps:[]}];renderProblems();",g.context);assert.equal(g.window.document.querySelectorAll('.problem-item').length,2);assert(!g.window.document.querySelector('#problem-list').textContent.includes('legacy static board'));
 if(slug.includes('tree-')){const b=g.window.document.querySelector('[data-tree-paths="0"]');b.click();assert.equal(b.getAttribute('aria-pressed'),'true');assert(g.window.document.querySelector('[data-tree-current="0"]').innerHTML.includes('stroke-width="3.7"'));g.window.document.querySelector('#type-dropdown').value='missing_branches';g.window.typeChanged();const complete=g.window.document.querySelector('[data-tree-complete="0"]');assert(complete);complete.click();assert(!g.window.document.querySelector('[data-tree-current="0"]').innerHTML.includes('unknown'));}
 }finally{g.dom.window.close();}
}
assert.equal(clearanceProblems,0,'circle labels must stay clear of straight edges');
console.log(`PASS: ${circleCount} geometrically correct circle configurations; ${treeCount} exact probability trees; ${forms.size} structure/orientation combinations; ${contexts.size} context variants; ${exported} portable worksheet exports; two-question display and learning controls.`);
