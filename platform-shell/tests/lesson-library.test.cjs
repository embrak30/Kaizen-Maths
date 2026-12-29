const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync('assets/site/lesson-library.js','utf8'),w);const library=w.KaizenLessonLibrary;
test('compact catalogue retains every ready-to-teach lesson under thirteen topics',()=>{
 assert.equal(library.topics.length,13);const lessons=library.topics.flatMap(t=>t.groups.flatMap(g=>g.lessons));assert.equal(lessons.length,55);assert.equal(new Set(lessons.map(l=>l.slug)).size,55);const app=fs.readFileSync('app.js','utf8');for(const l of lessons){assert.ok(fs.existsSync('tools/'+l.slug+'/index.html'));assert.ok(app.includes('slug: "'+l.slug+'"'));}
 const fractions=library.topics.find(t=>t.id==='fractions');assert.deepEqual(Array.from(fractions.groups,g=>g.lessons.length),[5,2,4]);
});
test('categories and search find actual lesson content',()=>{
 assert.equal(library.filtered('Number','').length,8);assert.equal(library.filtered('Algebra','').length,2);assert.equal(library.filtered('Geometry','').length,2);assert.equal(library.filtered('Trigonometry','').length,1);
 assert.equal(library.filtered('All topics','circle theorems')[0].id,'angles');assert.equal(library.filtered('All topics','decimal division')[0].id,'decimals');assert.equal(library.filtered('All topics','pascal')[0].id,'binomial');assert.equal(library.filtered('All topics','not a real topic xyz').length,0);
});
test('library loads before the shell and the ready-to-teach route mounts it',()=>{
 const html=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');assert.ok(html.indexOf('assets/site/lesson-library.js')<html.indexOf('<script src="app.js'));assert.ok(html.includes('assets/site/lesson-library.css'));assert.ok(app.includes('window.KaizenLessonLibrary.mount(app)'));
});
