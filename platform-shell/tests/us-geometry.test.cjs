const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const {JSDOM}=require('/tmp/kaizen-ap-fixes/node_modules/jsdom'),root=path.resolve(__dirname,'..'),lib=JSON.parse(fs.readFileSync(root+'/data/us-geometry/library.json')),catalog=JSON.parse(fs.readFileSync(root+'/data/us-geometry/catalog.json'));
assert.equal(lib.packs.length,40);assert.equal(catalog.packs.length,40);assert.equal(catalog.sections.length,7);assert.equal(lib.packs.filter(p=>p.extension).length,6);assert.equal(lib.packs.reduce((n,p)=>n+p.questions.length,0),264);
const registry=fs.readFileSync(root+'/app.js','utf8'),start=registry.indexOf('const tools = ['),tools=vm.runInNewContext(registry.slice(start,registry.indexOf('\n];',start)+3)+';tools');
for(const p of lib.packs){for(const slug of p.tools)assert(tools.some(t=>t.slug===slug),slug);assert([4,8].includes(p.questions.length));for(const q of p.questions){assert(q.answer&&q.steps.length);assert(!/undefined|NaN/.test(JSON.stringify(q)));}}
for(const p of catalog.packs){assert.equal(p.studentPages,1);assert([4,8].includes(p.questions));for(const role of ['student','teacher'])assert(fs.readFileSync(root+'/'+p[role]).subarray(0,5).equals(Buffer.from('%PDF-')));}
const dom=new JSDOM('<div id="host"></div>',{url:'http://localhost/#/us-geometry',runScripts:'outside-only'}),w=dom.window;
for(const f of ['us-geometry-data.js','us-geometry.js'])w.eval(fs.readFileSync(root+'/assets/site/'+f,'utf8'));
w.KaizenUSGeometry.mount(w.document.getElementById('host'),{tools});let d=w.document;assert.equal(d.querySelector('h1').textContent,'U.S. Geometry');assert.equal(d.querySelectorAll('.ap-topic-row').length,6);assert(d.querySelector('a[href="/assets/ready-made-complete/us-geometry-complete.pdf"]'));
const search=d.getElementById('geometry-search');search.value='circle';search.dispatchEvent(new w.Event('input'));assert(d.querySelectorAll('.ap-topic-row').length>0);assert(d.querySelectorAll('.ap-topic-row').length<=8);
const extension=[...d.querySelectorAll('[data-geometry-section]')].find(b=>b.dataset.geometrySection==='Optional Extensions');extension.click();assert.equal(d.querySelectorAll('.ap-topic-row').length,6);assert(d.querySelector('.ap-topic-name small').textContent.includes('Extension'));
assert(registry.includes('parts[0] === "us-geometry"'));assert(registry.includes("Browse U.S. Geometry"));
console.log('PASS: 40 topic sheets, 264 questions, tools and PDF paths, single-page metadata, seven course sections, search, extensions, complete download and application registration.');
