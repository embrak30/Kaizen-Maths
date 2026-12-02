const fs=require('fs'),path=require('path'),assert=require('assert');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const html=fs.readFileSync(path.join(__dirname,'../tools/polygons-angles/index.html'),'utf8'),dom=new JSDOM(html,{runScripts:'outside-only'}),w=dom.window;
for(const s of w.document.querySelectorAll('script:not([src])'))w.eval(s.textContent);
for(const n of [5,6,8,9,10,12])for(const mode of ['interior','exterior','sides'])for(let i=0;i<4;i++){
 const markup=w.regularPolygonSvg(n,'3x + 100&deg;',mode),d=new JSDOM(markup).window.document;
 assert(!/NaN|undefined/.test(markup));
 const text=d.querySelector('text'),x=+text.getAttribute('x'),y=+text.getAttribute('y');assert(x>35&&x<235&&y>8&&y<215,`${n} ${mode}: ${x},${y}`);
 const p=d.querySelector('polygon').getAttribute('points').split(' ').map(p=>p.split(',').map(Number));
 const v=p[0],prev=p.at(-1),next=p[1],u=[prev[0]-v[0],prev[1]-v[1]],z=[next[0]-v[0],next[1]-v[1]];
 const interior=Math.acos((u[0]*z[0]+u[1]*z[1])/(Math.hypot(...u)*Math.hypot(...z)))*180/Math.PI;
 assert(Math.abs(interior-(180-360/n))<.2);
}
for(const n of [5,6]){
 const d=new JSDOM(w.irregularSvg(Array(n).fill('3x + 100&deg;'))).window.document;
 assert.equal(d.querySelectorAll('.angle-arc').length,n);assert.equal(d.querySelectorAll('text').length,n);
}
const linked=w.genInteriorExteriorLink(),d=new JSDOM(linked.equation).window.document;
assert.equal(d.querySelectorAll('.angle-arc').length,1);assert.equal(d.querySelectorAll('.turn-arc').length,1);
w.switchLevel(2);const select=w.document.getElementById('type-dropdown');select.selectedIndex=1;w.typeChanged();assert.equal(w.document.querySelectorAll('.problem-item').length,4);
w.showAnswers();w.showSteps();assert.equal(w.document.querySelectorAll('.problem-answer.visible').length,4);assert.equal(w.document.querySelectorAll('.steps-section.visible').length,4);
console.log('PASS: regular angle geometry, label margins across rotations and expressions, irregular angle arcs, paired interior/exterior labels, four-question answers and steps.');
