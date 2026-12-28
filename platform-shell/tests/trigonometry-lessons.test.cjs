const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};w.window=w;vm.createContext(w);for(const file of ['_shared/question-diagrams.js','three-dimensional-trigonometry/model.js','sohcahtoa-lesson/model.js'])vm.runInContext(fs.readFileSync('tools/'+file,'utf8'),w);const m=w.KaizenTrigLessons;
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))))*180/Math.PI;};
test('all right-triangle ratios use actual shown lengths and the chosen reference angle',()=>{
 for(const ratio of ['sin','cos','tan'])for(const mode of ['numerator','denominator','angle'])for(const reference of ['A','B'])for(let seed=1;seed<25;seed++){
  const p=m.right({ratio,mode,reference,theta:25+seed,length:8+seed/2,O:5,A:9,H:12,seed}),d=p.data;near(d.O*d.O+d.A*d.A,d.H*d.H);near(d.O/d.H,m.sin(d.theta));near(d.A/d.H,m.cos(d.theta));near(d.O/d.A,m.tan(d.theta));const pts=w.KaizenQuestionDiagrams.triangleGeometry(d.a,d.b,90,seed%6);near(angle(pts[reference==='A'?'B':'A'],pts[reference],pts.C),d.theta,1e-6);assert.ok(p.diagram.includes('data-right-angle="C"'));assert.ok(p.steps.length>=6);
 }
 const p=m.right({ratio:'sin',mode:'angle',O:7,H:12});near(p.data.target,m.asin(7/12));
});
test('sine-rule sides and triangle areas are consistent with their geometry',()=>{
 for(let seed=1;seed<100;seed++)for(const p of m.practice(2,seed)){
  const d=p.data,pts=w.KaizenQuestionDiagrams.triangleGeometry(d.a,d.b,d.C,seed%6);
  if(p.kind==='sine-side'){near(d.a/m.sin(d.A),d.b/m.sin(d.B));near(angle(pts.B,pts.A,pts.C),d.A,1e-6);}
  else near(d.target,.5*d.a*d.b*m.sin(d.C));
 }
});
test('SSA checks no, one, right-boundary, two and degenerate cases without losing a valid triangle',()=>{
 for(const [args,count] of [[{A:30,a:4,b:10},0],[{A:30,a:5,b:10},1],[{A:30,a:7,b:10},2],[{A:40,a:12,b:9},1],[{A:120,a:5,b:10},0],[{A:30,a:10,b:10},1]]){
  const p=m.ambiguous(args);assert.equal(p.data.solutions.length,count,JSON.stringify(args));for(const d of p.data.solutions){assert.ok(d.A+d.B<180);near(d.a/m.sin(d.A),d.b/m.sin(d.B));near(d.A+d.B+d.C,180);}
 }
 for(let seed=1;seed<80;seed++)for(const p of m.practice(2,seed,'ambiguous')){const {solutions,s}=p.data;if(s>1+1e-12)assert.equal(solutions.length,0);solutions.forEach(d=>assert.ok(d.C>0));}
});
test('cosine-rule side, angle, perimeter and dependent area calculations retain precision',()=>{
 for(let seed=1;seed<100;seed++)for(const p of m.practice(3,seed,'exam')){const d=p.data;near(d.c*d.c,d.a*d.a+d.b*d.b-2*d.a*d.b*m.cos(d.C),1e-6);if(p.kind==='cosine-area')near(d.area,.5*d.a*d.b*m.sin(d.C));else near(d.perimeter,d.a+d.b+d.c);}
 const p=m.cosineAngle({a:7,b:10,c:13});near(p.data.C,m.acos(-1/7));
});
test('spatial generator accepts reproducible RNG without changing its default API',()=>{
 const types=['elevation_height','elevation_distance','depression_angle','depression_distance','eye_height','two_observers','space_diagonal','angle_plane','angle_vertical','height_3d'];
 for(const type of types)for(let seed=1;seed<35;seed++){
  const p=m.spatial(type,seed),d=p.data;assert.ok(p.diagram.includes('<svg'));assert.ok(p.prompt.length>30);assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(p)));assert.equal(JSON.stringify(p),JSON.stringify(m.spatial(type,seed)));
  if(d.l){near(d.base,Math.hypot(d.l,d.w));near(d.space,Math.hypot(d.base,d.h));near(d.alpha,m.atan(d.h/d.base));if(type==='height_3d')near(d.h,d.base*m.tan(d.theta));}
  if(type==='eye_height')assert.ok(p.steps.some(s=>s.reason.includes('eye height')));
 }
 assert.ok(w.KaizenSpatialTrig.generate('angle_plane').question.includes('<svg'));
});
test('two-station model satisfies both observation angles and the separation',()=>{
 for(let i=0;i<60;i++){const p=m.twoStations({nearAngle:48+i%18,farAngle:23+i%15,gap:12+i%20}),d=p.data;near(m.atan(d.height/d.distance),d.nearAngle);near(m.atan(d.height/(d.distance+d.gap)),d.farAngle);assert.ok(d.height>0&&d.distance>0);}
});
test('fresh practice, exact ratios and illustrative marking have valid complete answers',()=>{
 for(let level=1;level<=5;level++)for(const mode of ['practice','angles','ambiguous','challenge','exam','mixed-exam'])for(let seed=1;seed<18;seed++){
  const ps=m.practice(level,seed,mode);assert.equal(ps.length,2);assert.equal(JSON.stringify(ps),JSON.stringify(m.practice(level,seed,mode)));for(const p of ps){assert.ok(p.answer&&p.steps.length&&p.diagram.includes('<svg'));if(p.marks)assert.equal(p.steps.reduce((s,t)=>s+(t.mark?Number(t.mark.slice(1)):0),0),p.marks);}
 }
 const p=m.exact();near(p.data.O/p.data.H,m.sin(p.data.theta));for(let level=1;level<=5;level++)assert.equal(m.starter(level,1).length,4);
});
test('all generated worked formulae render with the bundled mathematical typesetter',()=>{
 const katex=require('../assets/vendor/katex/katex.min.js');
 const selected=[m.exact(),m.ambiguous(),m.ambiguous({A:40,a:5,b:10}),m.cosineSide(),m.cosineAngle({withArea:true}),m.twoStations()];
 for(let level=1;level<=5;level++)for(let seed=1;seed<12;seed++)selected.push(...m.starter(level,seed),...m.practice(level,seed,'exam'),...m.practice(level,seed,'ambiguous'),...m.practice(level,seed,'mixed-exam'));
 for(const p of selected)for(const tex of [p.answer,...p.steps.map(s=>s.tex)].filter(Boolean))assert.doesNotThrow(()=>katex.renderToString(tex,{throwOnError:true,strict:'error'}),tex);
 assert.equal(m.mark(m.right()).marks,3);assert.equal(m.mark(m.cosineAngle({withArea:true})).marks,5);
});

test('lesson sequences open with a starter and problem, then fade support before independent practice',()=>{
 vm.runInContext(fs.readFileSync('tools/sohcahtoa-lesson/lesson-data.js','utf8'),w);
 const katex=require('../assets/vendor/katex/katex.min.js');
 const U={
  slide:(name,title,phase,lead,steps,content,note='')=>({name,title,phase,lead,steps,content,note}),
  panel:(title,html)=>'<section><h2>'+title+'</h2>'+html+'</section>',
  reveal:(n,html)=>'<div data-step="'+n+'">'+html+'</div>',
  math:tex=>{assert.equal(typeof tex,'string');assert.ok(tex.length);return katex.renderToString(tex,{throwOnError:true,strict:'error'});},
  prompt:html=>'<p>'+html+'</p>',
  worked:p=>[{name:'Worked example',problem:p,content:()=>p.prompt}],
  activity:(name,phase,lead,selected,mode)=>({name,phase,lead,mode,getProblems:()=>selected,content:()=>''}),
  decision:(name,title)=>({name,title,content:()=>''})
 };
 for(let level=1;level<=5;level++){
  const slides=w.KaizenTrigLessonData.build(level,U);
  assert.equal(slides[0].mode,'starter');assert.equal(slides[1].name,'Opening problem');
  assert.ok(slides[1].note.includes('Learning goals:'));assert.ok(!slides[1].content().includes('Learning goals:'));
  const guided=slides.findIndex(s=>s.name==='Your turn: complete the solution');
  const practice=slides.findIndex(s=>s.getProblems&&s.mode!=='starter');assert.ok(guided>1&&guided<practice);
  for(const s of slides){const visible=s.content();assert.doesNotMatch(visible,/THINK BEFORE REVEALING|before opening each reveal|classroom\/.*generator/);}
  if(level===2){assert.ok(slides.findIndex(s=>s.name==='Why the area formula works')<slides.findIndex(s=>s.name==='Practice: sine rule and area'));}
 }
});
