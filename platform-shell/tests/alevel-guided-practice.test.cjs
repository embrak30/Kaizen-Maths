const assert=require('node:assert/strict');
const guided=require('../tools/_shared/alevel-guided-practice');
const algebra=require('../tools/_shared/alevel-differentiation-model');require('../tools/_shared/binomial-model');const binomial=globalThis.KaizenBinomialModel;
function check(getProblems,maxSeed=2147483647){let seed=null;const controller=guided.create({getProblems:()=>getProblems(seed),getSeed:()=>seed,setSeed:value=>seed=value,maxSeed});
 const first=controller.problem();assert(!Array.isArray(first));assert.equal(controller.revealed,0);controller.nextStep();assert.equal(controller.revealed,1);controller.showAll();assert.equal(controller.revealed,first.steps.length);controller.hide();assert.equal(controller.revealed,0);
 let previous=first;for(let n=0;n<12;n++){const next=controller.fresh();assert(!Array.isArray(next));assert.notDeepEqual([next.prompt,next.tex||next.expression,next.answer],[previous.prompt,previous.tex||previous.expression,previous.answer]);assert.equal(controller.revealed,0);const reference=controller.reference();controller.nextStep();controller.fresh();assert.deepEqual(controller.load(reference),next);assert.equal(controller.revealed,0);previous=next;}
 controller.original();assert.deepEqual(controller.problem(),first);assert.equal(controller.reference(),'selected/1');const before=controller.reference();assert.throws(()=>controller.load('invalid'));assert.throws(()=>controller.load('123/99'));assert.equal(controller.reference(),before);assert.deepEqual(controller.problem(),first);
}
for(let n=1;n<=30;n++)check(seed=>algebra.practice(n,seed));
for(let n=1;n<=3;n++)check(seed=>binomial.practice(n,seed===null?123:seed),4294967295);
// Reopening validates against the requested bank, not the currently displayed bank.
let seed=null;const variable=guided.create({getProblems:()=>Array.from({length:seed===null?3:1},(_,i)=>({prompt:'p'+i,tex:'x'+i,answer:String(i),steps:[{}]})),getSeed:()=>seed,setSeed:v=>seed=v});
variable.load('4/1');variable.load('selected/3');assert.equal(variable.index,2);assert.throws(()=>variable.load('5/3'));assert.equal(variable.reference(),'selected/3');
console.log('PASS: all 33 A-level lessons return one practice problem; fresh questions differ, reveal state resets, originals restore, and references reopen the exact problem.');
