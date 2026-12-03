// Local PDF QA fixture; does not add packs to the public catalogue.
const fs=require('fs'),path=require('path'),{inventory,openGenerator}=require('./runtime.cjs');
const root=path.resolve(__dirname,'../..'),tool=inventory(root).find(t=>t.slug==='parallel-lines-angles'),r=openGenerator(root,tool,20261203),packs=[];
for(const level of r.api.getState().levels){
 const types=level.types.filter(t=>['corresponding','co_interior','alternate_exterior'].includes(t.id)),questions=[];
 for(const type of types){const p=r.api.generate({level:level.id,type:type.id,count:1}).problems[0];questions.push({number:questions.length+1,type:type.id,typeLabel:type.label,question:p.question,questionText:p.questionText,answer:p.answer,answerText:p.answerText,steps:p.steps,stepText:p.stepText,raw:p.source});}
 packs.push({id:'QA-PARALLEL-L'+level.id,slug:'parallel-lines-pdf-check-level-'+level.id,title:level.title,topic:tool.title,category:tool.category,stage:tool.level,sourceTool:tool.slug,level:level.id,levelTitle:level.title,types:types.map(t=>t.id),typeLabels:types.map(t=>t.label),kind:'Mixed',description:level.description,version:'1.0',questions});
}
r.dom.window.close();fs.writeFileSync(root+'/tmp/pdfs/parallel-source.json',JSON.stringify({packs},null,2));console.log('Prepared '+packs.reduce((n,p)=>n+p.questions.length,0)+' representative PDF check questions.');
