const fs=require('fs'),path=require('path'),assert=require('assert'),{openGenerator,inventory}=require('../pack-library/runtime.cjs');
const root=path.resolve(__dirname,'../..'),file=root+'/data/us-geometry/library.json',source=JSON.parse(fs.readFileSync(file)),tools=inventory(root);
const requested=new Set(process.argv.slice(2));
for(const pack of source.packs.filter(p=>p.selection&&(!requested.size||requested.has(p.id)))){
 const tool=tools.find(t=>t.slug===pack.sourceTool);assert(tool,pack.sourceTool);const r=openGenerator(root,tool,20261204);try{
  const levels=r.api.getState().levels;pack.questions=[];
  for(const [level,type] of pack.selection){assert(levels.some(l=>String(l.id)===String(level)&&l.types.some(t=>t.id===type)),pack.id+' unknown selection '+level+'/'+type);
   const p=r.api.generate({level,type,count:1}).problems[0];assert(p&&p.answerText&&p.steps.length);const rich=[p.source.equation,p.source.diagram,p.source.question].find(s=>typeof s==='string'&&/<(?:svg|table)/.test(s));
   const question=/<(?:svg|table)/.test(p.question)?p.question:rich||p.question;
   pack.questions.push({number:pack.questions.length+1,question,questionText:p.questionText,answer:p.answer,steps:p.steps,marks:3,criteria:['M1: Correct geometric relationship or setup [1].','M1: Correct intermediate work [1].','A1: Correct result and units or justification [1].'],origin:'kaizen-generator',generator:{level,type}});
  }
 }finally{r.dom.window.close();}
}
const replacements={
 'GEO-08':{3:{question:'Give the order of rotational symmetry of a non-square rectangle. State its smallest positive rotation angle.',answer:'Order 2; smallest angle 180°.',steps:['A half-turn maps the rectangle onto itself.','A quarter-turn does not unless the rectangle is a square.']}},
 'GEO-20':{3:{question:'A triangle has side lengths 8, 15 and 17. Use the converse of the Pythagorean theorem to decide whether it is right-angled.',answer:'Yes, it is right-angled.',steps:['The longest side is 17.','8² + 15² = 64 + 225 = 289 = 17².','By the converse, the triangle has a right angle.']}},
 'GEO-27':{6:{question:'Point P divides the segment from A(1,2) to B(10,8) in the ratio AP:PB = 2:1. Find P.',answer:'P = (7,6).',steps:['P lies two thirds of the way from A to B.','The displacement from A to B is (9,6).','Add two thirds of that displacement to A: (1,2) + (6,4) = (7,6).']},7:{question:'A(−2,1) and B(6,5). Find the point one quarter of the way from A to B.',answer:'(0,2).',steps:['The displacement from A to B is (8,4).','One quarter of it is (2,1).','Add to A to obtain (0,2).']}}
};
for(const p of source.packs){for(const [index,replacement] of Object.entries(replacements[p.id]||{})){const old=p.questions[index];assert(old,p.id);p.questions[index]={...old,...replacement,questionText:replacement.question};}for(let i=0;i<p.questions.length;i++){p.questions[i].number=i+1;}
 assert([4,8].includes(p.questions.length),p.id+' count');
}
function localize(v){if(typeof v==='string')return v.replace(/anticlockwise/g,'counterclockwise').replace(/Centre/g,'Center').replace(/centre(?=[\s(.,])/g,'center').replace(/\bRHS\b/g,'HL').replace(/\bEnlarge\b/g,'Dilate').replace(/\benlargement\b/g,'dilation');if(Array.isArray(v))return v.map(localize);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,k==='generator'?x:localize(x)]));return v;}
for(const p of source.packs)p.questions=p.questions.map(localize);
fs.writeFileSync(file,JSON.stringify(source,null,2)+'\n');console.log(source.packs.length+' packs; '+source.packs.reduce((n,p)=>n+p.questions.length,0)+' questions.');
