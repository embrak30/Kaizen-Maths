const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync('tools/fraction-whole-lesson/model.js','utf8'),w);const m=w.KaizenFractionWhole;
test('all generated fraction bars conserve the whole and only name equal parts',()=>{
 let equal=0,unequal=0;for(let seed=0;seed<150;seed++)for(const kind of ['starter','equal','name','whole']){
  const set=m.practice(kind,seed);assert.equal(JSON.stringify(set),JSON.stringify(m.practice(kind,seed)));assert.equal(set.length,3);if(['starter','equal'].includes(kind)){assert.ok(set.some(p=>p.equal));assert.ok(set.some(p=>!p.equal));}
  for(const p of set){if(kind==='whole'){assert.equal(p.large===p.small,p.same);assert.ok(p.large>=p.small);assert.match(p.answer,p.same?/Yes/:/different|larger/);continue;}
   assert.ok(Math.abs(p.widths.reduce((a,b)=>a+b,0)-1)<1e-10);assert.ok(p.widths.every(x=>x>0));assert.equal(m.equal(p.widths),p.equal);
   if(p.equal)equal++;else{unequal++;assert.ok(!p.tex);assert.match(p.answer,/unequal/);}
   assert.ok(p.shaded.every(i=>i>=0&&i<p.widths.length));
   if(kind==='name'){assert.equal(p.shaded.length,p.count);assert.equal(new Set(p.shaded).size,p.count);assert.equal(p.n,p.widths.length);assert.equal(p.tex,'\\frac{'+p.count+'}{'+p.n+'}');}
  }
 }assert.ok(equal&&unequal);
});
test('bar drawings have exact abutting straight-edged pieces within a fixed whole',()=>{
 for(const n of [2,3,4,6,8]){const svg=m.bar({widths:Array(n).fill(1/n),shaded:[0]});const parts=[...svg.matchAll(/class="bar-piece[^\"]*" x="([\d.]+)" y="65" width="([\d.]+)"/g)];assert.equal(parts.length,n);let end=60;for(const p of parts){assert.ok(Math.abs(Number(p[1])-end)<1e-8);end+=Number(p[2]);}assert.ok(Math.abs(end-540)<1e-8);assert.ok(!svg.includes('rx='));assert.equal((svg.match(/class="partition/g)||[]).length,n-1);}
 assert.throws(()=>m.bar({widths:[.4,.4]}));assert.throws(()=>m.bar({widths:[1],shaded:[1]}));assert.ok(m.bar({interactive:true}).includes('role="button"'));
});
test('different whole sizes retain the same coordinate scale',()=>{
 for(const width of [240,300,360,480]){const svg=m.bar({widths:[.5,.5],shaded:[0],width});assert.ok(svg.includes('viewBox="0 0 600 200"'));assert.ok(svg.includes('width="'+width/2+'"'));}
});
