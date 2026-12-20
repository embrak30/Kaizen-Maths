const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require(path.join(process.env.KAIZEN_MARKETING_NODE_MODULES||'/tmp/kaizen-ap-runtime/node_modules','jsdom'));
const root=path.resolve(__dirname,'..'),dom=new JSDOM(fs.readFileSync(root+'/index.html','utf8'),{url:'http://localhost/#/tools',runScripts:'outside-only',virtualConsole:new VirtualConsole()}),w=dom.window,doc=w.document;w.setTimeout=w.setInterval=w.requestAnimationFrame=()=>0;
for(const f of ['assets/site/further-maths-data.js','assets/site/further-maths.js','assets/site/us-geometry-data.js','assets/site/us-geometry.js','assets/site/precalculus-data.js','assets/site/precalculus.js','assets/site/ap-calculus-data.js','assets/site/ap-calculus.js','assets/site/alevel-maths-data.js','assets/site/alevel-maths.js','assets/site/gcse-maths-data.js','assets/site/gcse-maths.js','assets/site/ib-maths-data.js','assets/site/ib-maths.js','assets/site/primary-packs-data.js','assets/site/primary-packs.js','assets/site/csec-maths-data.js','assets/site/csec-maths.js','app.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),dom.getInternalVMContext());
const sidebar=doc.querySelector('.sidebar');function go(hash){w.location.hash=hash;w.renderRoute();assert.equal(doc.querySelector('.sidebar'),sidebar);}
for(const nav of doc.querySelectorAll('.sidebar .nav-list,.mobile-nav .nav-list'))assert.deepEqual([...nav.querySelectorAll('.resource-nav a')].map(a=>a.textContent),['Free Tools','Teaching Tools','Visual Manipulatives and Proofs','Build a Worksheet','Ready-Made Resources']);
assert.equal(doc.querySelectorAll('.resource-choice').length,3);assert(!doc.querySelector('.tool-index-groups'));assert(doc.querySelector('.resource-overview a[href="#/gcse-exam-style"]'));
go('#/teaching-tools');assert.equal(doc.querySelector('h1').textContent,'Teaching Tools');assert.equal(doc.querySelectorAll('.tool-index-group').length,7);assert(!doc.querySelector('.resource-choice-grid'));assert(doc.querySelector('.sidebar [href="#/teaching-tools"]').classList.contains('active'));
// Visual proofs have a cross-topic home without moving their original topic entries.
assert(doc.querySelector('#app a[href="#/collections/visual-proofs"]'));
go('#/collections/visual-proofs');assert.equal(doc.querySelector('h1').textContent,'Visual Manipulatives and Proofs');assert.equal(doc.querySelectorAll('#app .visual-directory li a').length,26);assert(doc.querySelector('#app a[href="#/tools/measurement-explorer"]'));assert(doc.querySelector('#app a[href="#/tools/construction-studio"]'));assert(doc.querySelector('#app a[href="#/tools/nets-explorer"]'));assert(doc.querySelector('#app a[href="#/tools/formal-geometric-proof"]'));assert(doc.querySelector('#app a[href="#/tools/pythagoras-proof"]'));assert(doc.querySelector('#app a[href="#/tools/radians-explainer"]'));assert(doc.querySelector('#app a[href="#/tools/bar-models"]'));assert(doc.querySelector('.sidebar [href="#/collections/visual-proofs"]').classList.contains('active'));assert(!doc.querySelector('.sidebar [href="#/teaching-tools"]').classList.contains('active'));assert.equal(doc.title,'Visual Manipulatives and Proofs | Kaizen Maths');
const directoryLinks=[...doc.querySelectorAll('#app .visual-directory li a')].map(a=>a.getAttribute('href'));assert.equal(new Set(directoryLinks).size,26);for(const href of directoryLinks){go(href);assert(doc.querySelector('.tool-info-actions a[href="#/collections/visual-proofs"]'));}go('#/collections/visual-proofs');assert(!doc.querySelector('#app .tool-index-row'));
go('#/collections/geometry');assert(doc.querySelector('#app a[href="#/tools/measurement-explorer"]'));assert(doc.querySelector('#app a[href="#/tools/construction-studio"]'));assert(doc.querySelector('#app a[href="#/tools/nets-explorer"]'));assert(doc.querySelector('#app a[href="#/tools/formal-geometric-proof"]'));assert(doc.querySelector('#app a[href="#/tools/pythagoras-proof"]'));
go('#/teacher-reference');assert(doc.querySelector('#app a[href="#/collections/visual-proofs"]'));
// Search from the overview opens the tool browser and continues to work within it.
go('#/tools');const search=doc.querySelector('#globalSearch');search.value='quadratic';search.dispatchEvent(new w.Event('input'));assert.equal(w.location.hash,'#/teaching-tools');w.renderRoute();assert(doc.querySelector('.tool-index-group'));assert(!doc.querySelector('#app').textContent.includes('No tools match'));
search.value='';search.dispatchEvent(new w.Event('input'));
go('#/ready-made-resources');assert.equal(doc.querySelectorAll('.resource-choice').length,12);for(const route of ['workbooks','reusable-practice-cards','further-maths','primary-topic-packs','practice-packs','ap-calculus','alevel-maths','gcse-maths','ib-maths','csec-maths','precalculus','us-geometry'])assert(doc.querySelector(`.resource-choice a[href="#/${route}"]`));
for(const route of ['further-maths','primary-topic-packs','ap-calculus','alevel-maths','gcse-maths','ib-maths','csec-maths','precalculus','us-geometry']){go('#/'+route);assert(doc.querySelector('.sidebar [href="#/ready-made-resources"]').classList.contains('active'));assert(!doc.querySelector('.sidebar [href="#/teaching-tools"]').classList.contains('active'));}
go('#/reusable-practice-cards');assert.equal(doc.querySelector('h1').textContent,'Reusable Practice Cards');assert(doc.querySelector('.sidebar [href="#/ready-made-resources"]').classList.contains('active'));assert.equal(doc.title,'Reusable Practice Cards | Kaizen Maths');
for(const link of doc.querySelectorAll('.reusable-card-downloads a')){const asset=path.join(root,link.getAttribute('href'));assert(fs.statSync(asset).size>1000);assert(link.hasAttribute('download'));}
assert.equal(doc.querySelectorAll('.reusable-card-downloads a').length,3);assert(fs.existsSync(path.join(root,doc.querySelector('.reusable-card-preview img').getAttribute('src'))));
assert(doc.querySelector('#app a[href="#/reusable-practice-cards/angles-challenge"]'));
go('#/reusable-practice-cards/angles-challenge');assert.equal(doc.querySelector('h1').textContent,'Angle Challenge Cards');assert.equal(doc.title,'Angle Challenge Cards | Kaizen Maths');assert(doc.querySelector('.sidebar [href="#/ready-made-resources"]').classList.contains('active'));
assert.equal(doc.querySelectorAll('.reusable-card-downloads a').length,3);
for(const link of doc.querySelectorAll('.reusable-card-downloads a')){assert(fs.statSync(path.join(root,link.getAttribute('href'))).size>1000);assert(link.hasAttribute('download'));}
assert(fs.existsSync(path.join(root,doc.querySelector('.reusable-card-preview img').getAttribute('src'))));assert(doc.querySelector('#app a[href="#/reusable-practice-cards"]'));

go('#/collections/geometry');assert(doc.querySelector('.sidebar [href="#/teaching-tools"]').classList.contains('active'));assert(!doc.querySelector('.resource-choice-grid'));
go('#/worksheet-generator');assert(doc.querySelector('.sidebar .resource-nav [href="#/worksheet-generator"]').classList.contains('active'));
for(const file of ['pricing/index.html','our-story/index.html','guides/make-a-worksheet/index.html']){const staticDoc=new JSDOM(fs.readFileSync(root+'/'+file,'utf8')).window.document;assert.equal(staticDoc.querySelectorAll('.resource-nav').length,2);assert.equal(staticDoc.querySelectorAll('.resource-nav a[href="#/collections/visual-proofs"]').length,2);}

go('#/workbooks');
assert.equal(doc.querySelector('h1').textContent,'Workbooks');
assert(doc.querySelector('.sidebar [href="#/ready-made-resources"]').classList.contains('active'));
assert.equal(doc.querySelectorAll('.workbook-card').length,11);
assert.equal(doc.querySelectorAll('.workbook-cover img').length,11);
assert.equal(doc.querySelectorAll('.workbook-details[open]').length,0);
assert.equal(doc.querySelectorAll('.workbook-downloads a').length,33);
for(const link of doc.querySelectorAll('.workbook-downloads a')) {
  assert(link.hasAttribute('download'));
  assert(fs.statSync(path.join(root,link.getAttribute('href').split('?')[0])).size>1000);
}
for(const img of doc.querySelectorAll('.workbook-cover img')) {
  assert(fs.statSync(path.join(root,img.getAttribute('src').split('?')[0])).size>1000);
}
for(const id of ['angles','trigonometry','transformations','equations-inequalities','algebra','fractions-proportion','area-perimeter-volume','graphs-coordinate-geometry','statistics-probability','sequences-indices-standard-form','grade-4-number']) {
  assert.equal(doc.querySelectorAll(`#${id} .workbook-downloads a`).length,3);
  assert(doc.querySelector(`#${id} .workbook-details summary`));
}
assert(doc.querySelector('#trigonometry a[href="#/tools/three-dimensional-trigonometry"]'));
assert(doc.querySelector('#transformations a[href="#/tools/transformations"]'));
assert(doc.querySelector('#algebra a[href="#/tools/algebraic-fractions"]'));
assert(doc.querySelector('#graphs-coordinate-geometry a[href="#/tools/straight-lines"]'));
assert(doc.querySelector('#statistics-probability a[href="#/tools/tree-diagrams-conditional-probability"]'));
assert(doc.querySelector('.workbook-grid-dense'));
assert(doc.querySelector('#sequences-indices-standard-form a[href="#/tools/powers-of-10"]'));
assert(doc.querySelector('#grade-4-number').textContent.includes('Pilot'));
assert(doc.querySelector('#grade-4-number').textContent.includes('19 pages'));
dom.window.close();console.log('PASS: resource navigation, shared sidebar, eleven-workbook gallery, downloadable assets, collapsed topic details and reciprocal tool links.');
