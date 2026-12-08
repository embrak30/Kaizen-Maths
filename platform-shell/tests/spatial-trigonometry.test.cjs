const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),runtime=require('../scripts/pack-library/runtime.cjs'),root=path.resolve(__dirname,'..');
const scope={Math:Object.create(Math)};let seed=305;scope.Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};vm.createContext(scope);vm.runInContext(fs.readFileSync(root+'/tools/three-dimensional-trigonometry/model.js','utf8'),scope);const api=scope.KaizenSpatialTrig;
const types=['elevation_height','elevation_distance','depression_angle','depression_distance','eye_height','two_observers','space_diagonal','angle_plane','angle_vertical','height_3d'],rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI;let checked=0;
for(const type of types)for(let i=0;i<100;i++){const p=api.generate(type),d=p.data;assert(p.question.includes('<svg'));assert(p.steps.length>=6);assert(!/NaN|Infinity|undefined/.test(JSON.stringify(p)));assert(p.question.includes('2 decimal places'));let n,unit=' m';
 if(type==='two_observers'){const a=deg(Math.atan(d.h/d.near)),b=deg(Math.atan(d.h/(d.near+d.gap)));assert.equal(p.answer,`α = ${a.toFixed(2)}°; β = ${b.toFixed(2)}°`);assert(a>b);checked++;continue;}
 if(type==='elevation_height'||type==='eye_height')n=d.d*Math.tan(rad(d.theta))+d.eye;
 if(type==='elevation_distance'||type==='depression_distance')n=d.h/Math.tan(rad(d.theta));
 if(type==='depression_angle'){n=deg(Math.atan(d.h/d.d));unit='°';}
 if(type==='space_diagonal')n=Math.sqrt(d.l*d.l+d.w*d.w+d.h*d.h);
 if(type==='angle_plane'){n=deg(Math.asin(d.h/Math.sqrt(d.l*d.l+d.w*d.w+d.h*d.h)));unit='°';}
 if(type==='angle_vertical'){n=deg(Math.acos(d.h/Math.sqrt(d.l*d.l+d.w*d.w+d.h*d.h)));unit='°';}
 if(type==='height_3d')n=Math.sqrt(d.l*d.l+d.w*d.w)*Math.tan(rad(d.theta));
 assert.equal(p.answer,n.toFixed(2)+unit,type);if(['angle_plane','angle_vertical','height_3d','space_diagonal'].includes(type)){assert(p.steps.some(s=>s.includes('AC²')));assert(p.question.includes('ACG'));}if(type.startsWith('depression'))assert(p.steps.some(s=>s.includes('alternate angles')));checked++;
}
const tool=runtime.inventory(root).find(t=>t.slug==='three-dimensional-trigonometry');assert(tool);const g=runtime.openGenerator(root,tool,41);let exported=0;
try{for(const l of g.api.getState().levels)for(const t of l.types){const ps=g.api.generate({level:l.id,type:t.id,count:2}).problems;assert.equal(ps.length,2);for(const p of ps){assert(p.question.includes('data-kaizen-portable'));assert(p.question.length<200000);assert(p.steps.some(s=>s.includes('fraction'))||t.id==='space_diagonal');const el=g.window.document.createElement('div');el.innerHTML=p.question;assert(el.querySelector('svg').getAttribute('viewBox')==='0 0 460 330');assert(el.querySelector('.spatial-prompt').textContent.length>50);exported++;}}
 g.window.switchLevel(2);g.window.document.getElementById('type-dropdown').value='angle_plane';g.window.typeChanged();assert.equal(g.window.document.querySelectorAll('.problem-item').length,2);g.window.showSteps();assert.equal(g.window.document.querySelectorAll('.steps-section.visible').length,2);assert.equal(g.window.document.querySelectorAll('.tab').length,3);
}finally{g.dom.window.close();}
console.log(`PASS: ${checked} independently checked trig answers; depression/elevation relationships, eye height, unrounded 3D diagonals, ${exported} rich diagram exports, two-question layout and worked-solution controls.`);
