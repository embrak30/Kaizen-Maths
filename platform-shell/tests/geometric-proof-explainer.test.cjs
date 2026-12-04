const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const folder=path.resolve(__dirname,'../tools/formal-geometric-proof');
const dom=new JSDOM(fs.readFileSync(folder+'/explainer.html','utf8'),{runScripts:'outside-only'}),w=dom.window,d=w.document;
let callback=null;w.setInterval=fn=>(callback=fn,1);w.clearInterval=()=>callback=null;
for(const file of ['model.js','diagrams.js','explainer.js'])w.eval(fs.readFileSync(folder+'/'+file,'utf8'));
const choice=d.getElementById('proof-choice');assert.equal(choice.options.length,13);
for(const option of choice.options){choice.value=option.value;choice.dispatchEvent(new w.Event('change'));assert.equal(d.getElementById('chain').children.length,0);assert(d.getElementById('back').disabled);assert(d.querySelector('#diagram svg'));const goal=d.getElementById('goal').textContent;let count=0;
while(!d.getElementById('next').disabled){d.getElementById('next').click();count++;assert(count<15);assert.equal(d.getElementById('chain').children.length,count);assert.equal(d.getElementById('goal').textContent,goal);assert(!/undefined|NaN/.test(d.body.textContent));}
assert(count>=2);assert(d.getElementById('conclusion').textContent.includes('claim follows'));d.getElementById('back').click();assert(!d.getElementById('next').disabled);d.getElementById('restart').click();assert.equal(d.getElementById('progress').value,0);}
choice.value='triangle-sum';choice.dispatchEvent(new w.Event('change'));assert(!d.getElementById('diagram').textContent.includes('D'));d.getElementById('next').click();assert(d.getElementById('diagram').textContent.includes('D'));
d.getElementById('play').click();assert(callback);callback();assert.equal(d.getElementById('progress').value,2);d.getElementById('play').click();assert.equal(callback,null);
console.log('PASS: 13 complete demonstrations, sequential reveals, retained givens/goal, construction stages, back/restart/play and completion states.');
