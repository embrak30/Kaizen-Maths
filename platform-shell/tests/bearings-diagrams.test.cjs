const fs=require('fs'),path=require('path'),assert=require('assert');
const {JSDOM}=require(path.join(process.env.KAIZEN_PACK_NODE_MODULES||'/tmp/kaizen-ap-fixes/node_modules','jsdom'));
const root=path.join(__dirname,'..'),dom=new JSDOM(fs.readFileSync(root+'/tools/bearings/index.html','utf8'),{runScripts:'outside-only'}),w=dom.window;
w.eval(fs.readFileSync(root+'/tools/bearings/diagrams.js','utf8'));for(const s of w.document.querySelectorAll('script:not([src])'))w.eval(s.textContent+";window.__hiddenCases=hiddenCases;");
let count=0;
function check(svg){const d=new JSDOM(svg).window.document;assert(!/NaN|undefined|north at B/.test(svg));const text=[...d.querySelectorAll('text')];
 const boxes=text.map(t=>{const n=+t.getAttribute('font-size'),width=t.textContent.length*n*.57;assert(t.getAttribute('fill'));assert.equal(t.getAttribute('stroke'),'none');return {x:+t.getAttribute('x')-width/2,y:+t.getAttribute('y')-n/2,w:width,h:n,text:t.textContent};});
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y),a.text+' overlaps '+b.text);}
 for(const line of d.querySelectorAll('line')){assert(line.getAttribute('stroke'));assert(+line.getAttribute('stroke-width')>=1.5);}
 for(const line of d.querySelectorAll('line'))for(const box of boxes){
  const a={x:+line.getAttribute('x1'),y:+line.getAttribute('y1')},b={x:+line.getAttribute('x2'),y:+line.getAttribute('y2')};let lo=0,hi=1,hit=true;
  for(const [p,q] of [[a.x-b.x,a.x-box.x],[b.x-a.x,box.x+box.w-a.x],[a.y-b.y,a.y-box.y],[b.y-a.y,box.y+box.h-a.y]]){
   if(Math.abs(p)<1e-9){if(q<0){hit=false;break;}continue;}const r=q/p;if(p<0)lo=Math.max(lo,r);else hi=Math.min(hi,r);if(lo>hi){hit=false;break;}
  }assert(!hit,box.text+' crosses a line');
 }

 const view=d.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);for(const b of boxes)assert(b.x>=view[0]&&b.y>=view[1]&&b.x+b.w<=view[0]+view[2]&&b.y+b.h<=view[1]+view[3]);count++;
}
for(let b=20;b<350;b+=7)for(const reverse of [false,true])check(w.bearingDiagram({bearing:b,arcLabel:String(b).padStart(3,'0')+'°',showReverseNorth:reverse,distanceLabel:'18 km'}));
for(const c of w.__hiddenCases)for(const showReverseNorth of [false,true])check(w.hiddenBearingDiagram(c,{showReverseNorth}));
for(const e of [-12,-5,5,12])for(const n of [-12,-5,5,12]){try{check(w.componentDiagram(e,n,'km'));}catch(error){console.error('Failed component',e,n);throw error;}}
for(const level of [1,2,3]){w.switchLevel(level);const dd=w.document.getElementById('type-dropdown');dd.selectedIndex=1;w.typeChanged();assert.equal(w.document.querySelectorAll('.problem-item').length,4);}
console.log(`PASS: ${count} portable bearing SVGs, explicit print styles, label separation, cropped bounds and all practice levels.`);
