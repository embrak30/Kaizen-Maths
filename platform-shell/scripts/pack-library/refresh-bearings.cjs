// Refresh only the frozen Bearings diagrams, retaining every prompt and answer.
const fs=require('fs'),path=require('path'),vm=require('vm'),{openGenerator,inventory,base}=require('./runtime.cjs'),{JSDOM}=require(path.join(base,'jsdom'));
const root=path.resolve(__dirname,'../..'),sourcePath=root+'/data/practice-packs/library.json',source=JSON.parse(fs.readFileSync(sourcePath)),runtime=openGenerator(root,inventory(root).find(t=>t.slug==='bearings')),w=runtime.window,cases=vm.runInContext('hiddenCases',runtime.context);
const packs=source.packs.filter(p=>p.sourceTool==='bearings');let count=0;
for(const p of packs)for(const q of p.questions){
 const text=q.raw.question,old=new JSDOM(q.question).window.document,reverse=q.type.includes('reverse');let svg;
 if(q.type.includes('hidden')){const c=cases.find(c=>text.includes(c.text));if(!c)throw Error(text);svg=w.hiddenBearingDiagram(c,{showReverseNorth:reverse});}
 else if(q.type==='distance_and_bearing'){
  const m=text.match(/B is ([\d.]+) (km|m) (east|west) and ([\d.]+) (?:km|m) (north|south)/);if(!m)throw Error(text);svg=w.componentDiagram(Number(m[1])*(m[3]==='east'?1:-1),Number(m[4])*(m[5]==='north'?1:-1),m[2]);
 }else{
  let b=Number(text.match(/(?:is|bearing of) (\d+)°/)?.[1]);if(!b)b=Number(old.querySelector('.angle-label')?.textContent.replace('°','')||q.answerText.replace('°',''));
  if(!Number.isFinite(b))throw Error(text);
  const distance=text.match(/travels ([\d.]+ (?:km|m))/)?.[1];svg=w.bearingDiagram({bearing:b,arcLabel:String(b).padStart(3,'0')+'°',showReverseNorth:reverse,distanceLabel:distance||''});
 }
 for(const key of ['question'])q[key]=q[key].replace(/<svg\b[\s\S]*?<\/svg>/,svg);
 if(q.raw.equation)q.raw.equation=q.raw.equation.replace(/<svg\b[\s\S]*?<\/svg>/,svg);
 count++;
}
fs.writeFileSync(sourcePath,JSON.stringify(source,null,2)+'\n');fs.writeFileSync(root+'/tmp/pdfs/bearings-source.json',JSON.stringify({...source,packs},null,2));runtime.dom.window.close();console.log('Refreshed '+count+' Bearings diagrams across '+packs.length+' packs.');
