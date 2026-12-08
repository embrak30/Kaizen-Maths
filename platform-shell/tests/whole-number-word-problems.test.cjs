const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),runtime=require('../scripts/pack-library/runtime.cjs'),root=path.resolve(__dirname,'..');
let seed=731;const context={Math:Object.create(Math)};context.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};vm.createContext(context);vm.runInContext(fs.readFileSync(root+'/tools/four-operations/model.js','utf8'),context);const model=context.KaizenWholeNumberProblems,seen=new Set();let checked=0;
for(const type of ['word_addition','word_subtraction','word_multiplication','word_division','word_mixed','two_step','three_step','reverse_problems','remainder_problems','multi_step_mixed','shopping_problems','measurement_problems','real_world_scenarios'])for(let i=0;i<120;i++){
 const p=model.generate(type);seen.add(p.context);assert(p.question&&p.answer&&p.steps.length);assert(!/undefined|NaN|Infinity/.test(JSON.stringify(p)));assert(!/£|J\$/.test(p.question));
 for(const [index,c] of p.calculations.entries()){assert(Number.isInteger(c.a)&&Number.isInteger(c.b)&&c.a>=0&&c.b>=0);const n=c.op==='+'?c.a+c.b:c.op==='−'?c.a-c.b:c.op==='×'?c.a*c.b:Math.floor(c.a/c.b);assert.equal(c.result,n);assert(c.result>=0);assert.equal(c.remainder,c.op==='÷'?c.a%c.b:0);assert(p.steps.includes(`Step ${index+1}: ${c.label}`));}
 if(type==='two_step'||type==='reverse_problems')assert.equal(p.calculations.length,2);if(type==='three_step')assert.equal(p.calculations.length,3);
 if(p.context==='buses'){const c=p.calculations[0],n=Number(p.answer.split(' ')[0]);assert.equal(n,Math.ceil(c.a/c.b));assert((n-1)*c.b<c.a&&n*c.b>=c.a);}
 if(p.context==='prize_bags'){const c=p.calculations[0];assert.equal(p.answer,`${Math.floor(c.a/c.b)} bags; ${c.a%c.b} beads remain`);}
 if(p.context==='missing_packs'){const numbers=p.question.match(/\d+/g).map(Number);assert.equal(numbers[0]*Number(p.answer.split(' ')[0])-numbers[1],numbers[2]);}
 if(p.context==='starting_amount'){const n=p.question.match(/\d+/g).map(Number);assert.equal(Number(p.answer.split(' ')[0])-n[0],n[1]*n[2]);}
 checked++;
}
assert.equal(seen.size,model.contexts.length);
// A fresh mixed cycle includes all four operations, rather than leaving this to chance.
vm.runInContext(fs.readFileSync(root+'/tools/four-operations/model.js','utf8'),context);const fresh=context.KaizenWholeNumberProblems;assert.equal(new Set(Array.from({length:4},()=>fresh.generate('word_mixed').calculations[0].op)).size,4);
const tool=runtime.inventory(root).find(t=>t.slug==='four-operations'),g=runtime.openGenerator(root,tool,41);let exported=0;
try{assert.equal(g.api.getState().levels.length,5);for(const l of g.api.getState().levels)for(const type of l.types){const result=g.api.generate({level:l.id,type:type.id,count:5});assert.equal(result.problems.length,5);for(const p of result.problems){assert(p.question&&p.answer&&p.steps.length);assert(!/undefined|NaN|Infinity/.test(JSON.stringify(p)));exported++;}}
 g.window.switchLevel(5);g.window.document.getElementById('type-dropdown').value='multi_step_mixed';g.window.typeChanged();assert.equal(g.window.document.querySelectorAll('.problem-item').length,5);g.window.showSteps();assert.equal(g.window.document.querySelectorAll('.steps-section.visible').length,5);assert(g.window.document.querySelector('.problem-set-header').textContent.includes('Multi-Step'));
}finally{g.dom.window.close();}
console.log(`PASS: ${checked} whole-number scenarios across ${seen.size} contexts; all intermediate calculations, reverse problems, remainder decisions, balanced mixed operations, ${exported} worksheet exports and classroom controls.`);
