(function(root){
'use strict';
const names={crossing:'Crossing triangles',nested:'Nested isosceles triangles',bisectors:'Two internal bisectors',rhombus:'Rhombus diagonals',parallel:'Parallel lines and a bisector',cyclic:'Cyclic quadrilateral and diagonals',semicircle:'Semicircle and radii',tangents:'Two tangents and a circumference angle',tangent_chord:'Tangent, chord and triangle',chords:'Intersecting chords',algebra:'Algebraic cyclic angle chase',error:'Spot the incorrect theorem'};
const groups={1:['crossing','nested','bisectors','rhombus','parallel'],2:['cyclic','semicircle','tangents','tangent_chord','chords'],3:['algebra','error'],4:Object.keys(names)};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a));
const polar=(t,r=150,o=[0,0])=>add(o,[r*Math.cos(t*Math.PI/180),r*Math.sin(t*Math.PI/180)]);
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function intersect(a,b,c,d){const u=sub(b,a),v=sub(d,c);return add(a,mul(u,cross(sub(c,a),v)/cross(u,v)));}
function angle(a,o,b){const u=sub(a,o),v=sub(b,o);return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(len(u)*len(v)))))*180/Math.PI;}
function triangle(A,B){return {A:[0,0],B:[230,0],C:intersect([0,0],polar(A,200),[230,0],polar(180-B,200,[230,0]))};}
const fmt=n=>Number(n.toFixed(4)).toString();
function expression(a,x,k){return `${a}x${k>0?' + '+k:k<0?' − '+(-k):''}`;}
function generate(kind='crossing',rng=Math.random){
 if(!names[kind])throw new RangeError('Unknown angle family');
 const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
 const q={kind,title:names[kind],points:{},edges:[],angles:[],equal:[],parallel:[],right:[],steps:[],targets:[],checks:[],orientation:{rotation:pick([-22,0,18,35,155,180]),mirror:pick([-1,1])}};
 const arc=(a,o,b,label,value)=>q.angles.push({a,o,b,label,value});
 const target=(a,o,b,label,value)=>{arc(a,o,b,label,value);q.targets.push({label,value,angle:a+o+b});};
 const step=(reason,calculation)=>q.steps.push({reason,calculation});
 const edges=s=>q.edges=s.split(' ');
 if(kind==='crossing'){
  const t=ri(42,70),a=ri(38,65),b=180-t-a,c=ri(44,68),d=180-t-c;
  q.points={O:[0,0],A:polar(155,160),B:polar(155+t,160*Math.sin(a*Math.PI/180)/Math.sin(b*Math.PI/180)),C:polar(t-25,155),D:polar(-25,155*Math.sin(c*Math.PI/180)/Math.sin(d*Math.PI/180))};edges('AD BC AB CD');
  arc('O','A','B',a+'°',a);arc('A','B','O',b+'°',b);arc('O','C','D',c+'°',c);target('C','D','O','x',d);
  q.prompt=`A, O, D lie on one straight line, as do B, O, C. ∠OAB = ${a}°, ∠ABO = ${b}° and ∠OCD = ${c}°. Find x = ∠CDO. Give a reason for each step.`;
  step('Find the angle at O in triangle AOB.',`∠AOB = 180° − ${a}° − ${b}° = ${t}°`);step('Vertically opposite angles are equal.',`∠COD = ${t}°`);step('Use the angle sum of triangle COD.',`x = 180° − ${t}° − ${c}° = ${d}°`);
 }else if(kind==='nested'){
  const base=ri(52,68),apex=180-2*base,part=ri(22,apex-22),remain=apex-part,x=180-base-remain;
  q.points=triangle(apex,base);const {A,B,C}=q.points;q.points.D=intersect(A,polar(part,200,A),B,C);edges('AB BC CA AD');q.equal=[['AB','AC']];
  arc('A','B','C',base+'°',base);arc('B','A','D',part+'°',part);target('A','D','C','x',x);
  q.prompt=`AB = AC, and D lies on BC. ∠ABC = ${base}° and ∠BAD = ${part}°. Find x = ∠ADC.`;
  step('AB = AC, so triangle ABC has equal base angles.',`∠ACB = ${base}°`);step('Use the whole triangle to find its apex.',`∠BAC = 180° − 2 × ${base}° = ${apex}°`);step('Subtract the part at A.',`∠CAD = ${apex}° − ${part}° = ${remain}°`);step('Use triangle ACD.',`x = 180° − ${base}° − ${remain}° = ${x}°`);
 }else if(kind==='bisectors'){
  const a=2*ri(22,38),b=2*ri(22,36),c=180-a-b,x=90+a/2;q.points=triangle(a,b);const {A,B,C}=q.points,ab=len(sub(A,B)),bc=len(sub(B,C)),ca=len(sub(C,A));q.points.I=mul(add(add(mul(A,bc),mul(B,ca)),mul(C,ab)),1/(ab+bc+ca));edges('AB BC CA BI CI');
  arc('B','A','C',a+'°',a);target('B','I','C','x',x);q.checks.push({kind:'bisect',a:'A',o:'B',b:'C',p:'I'},{kind:'bisect',a:'A',o:'C',b:'B',p:'I'});
  q.prompt=`BI bisects ∠ABC and CI bisects ∠ACB. They meet at I. ∠BAC = ${a}°. Find x = ∠BIC without measuring.`;
  step('The other two angles of triangle ABC share the remaining total.',`∠ABC + ∠ACB = 180° − ${a}° = ${180-a}°`);step('BI and CI halve those two angles.',`∠IBC + ∠BCI = ${180-a}° ÷ 2 = ${(180-a)/2}°`);step('Use triangle BIC.',`x = 180° − ${(180-a)/2}° = ${x}°`);
 }else if(kind==='rhombus'){
  const a=2*ri(32,55),half=a/2,x=(180-a)/2;q.points={A:[0,0],B:[185,0],D:polar(a,185)};q.points.C=add(q.points.B,q.points.D);edges('AB BC CD DA AC BD');q.equal=[['AB','BC','CD','DA']];
  arc('B','A','C',half+'°',half);target('A','B','D','x',x);q.prompt=`ABCD is a rhombus. ∠BAC = ${half}°. Find x = ∠ABD, explaining how each diagonal is used.`;
  step('A rhombus diagonal bisects the angles at its ends.',`∠BAD = 2 × ${half}° = ${a}°`);step('Adjacent angles of a parallelogram sum to 180°.',`∠ABC = 180° − ${a}° = ${180-a}°`);step('BD bisects angle ABC.',`x = ${180-a}° ÷ 2 = ${x}°`);
 }else if(kind==='parallel'){
  const a=2*ri(21,33),b=2*ri(23,35),c=180-a-b,x=180-b-c/2;q.points=triangle(a,b);const {A,B,C}=q.points;q.points.D=add(C,[-130,0]);q.points.E=add(C,[130,0]);q.points.F=intersect(C,add(C,add(unit(sub(A,C)),unit(sub(B,C)))),A,B);edges('AB BC CA DE CF');q.parallel=[['AB','DE']];q.checks.push({kind:'bisect',a:'A',o:'C',b:'B',p:'F'});
  arc('D','C','A',a+'°',a);arc('A','B','C',b+'°',b);target('C','F','B','x',x);q.prompt=`DE passes through C and is parallel to AB. CF bisects ∠ACB and meets AB at F. ∠DCA = ${a}° and ∠ABC = ${b}°. Find x = ∠CFB.`;
  step('Alternate interior angles are equal because DE ∥ AB.',`∠CAB = ${a}°`);step('Use triangle ABC.',`∠ACB = 180° − ${a}° − ${b}° = ${c}°`);step('CF is the angle bisector.',`∠FCB = ${c}° ÷ 2 = ${c/2}°`);step('Use triangle CFB.',`x = 180° − ${b}° − ${c/2}° = ${x}°`);
 }else if(['cyclic','algebra','error','chords'].includes(kind)){
  const u=2*ri(33,47),v=2*ri(27,40),w=2*ri(30,44),z=360-u-v-w; q.circle={o:[0,0],r:150};q.points={A:polar(0),B:polar(u),C:polar(u+v),D:polar(u+v+w)};edges('AB BC CD DA AC BD');
  if(kind==='chords'){
   q.points.P=intersect(q.points.A,q.points.C,q.points.B,q.points.D);const a=v/2,b=z/2,x=180-a-b;
   arc('B','A','P',a+'°',a);arc('A','B','P',b+'°',b);target('C','P','D','x',x);target('P','C','D','y',b);
   q.prompt=`A, B, C, D lie on a circle. Chords AC and BD meet at P. ∠BAP = ${a}° and ∠ABP = ${b}°. Find x = ∠CPD and y = ∠PCD.`;
   step('Use triangle ABP.',`∠APB = 180° − ${a}° − ${b}° = ${x}°`);step('Vertically opposite angles at P are equal.',`x = ∠CPD = ${x}°`);step('Angles ABD and ACD stand on the same chord AD in the same segment.',`y = ∠PCD = ∠ABD = ${b}°`);
  }else{
   const a=(v+w)/2,b=180-a,d=u/2,x=z/2;
   if(kind==='algebra'){
    const val=ri(14,24),k=a-2*val,h=b-3*val;arc('B','A','D','a',a);arc('B','C','D','b',b);arc('B','D','A',d+'°',d);target('A','C','D','y',x);q.algebra={x:val,a,k,b,h};
    q.prompt=`ABCD is cyclic. Angles a = ∠BAD = (${expression(2,val,k)})° and b = ∠BCD = (${expression(3,val,h)})°. ∠BDA = ${d}°. Find x, then y = ∠ACD.`;
    step('Opposite angles in a cyclic quadrilateral sum to 180°.',`(${expression(2,val,k)}) + (${expression(3,val,h)}) = 180`);step('Collect x-terms and constants.',`5x ${k+h<0?'− '+(-(k+h)):'+ '+(k+h)} = 180`);step('Undo the constant, then divide by 5.',`5x = ${5*val}; x = ${val}`);step('Substitute x into angle b.',`∠BCD = 3 × ${val} ${h<0?'− '+(-h):'+ '+h} = ${b}°`);q.answerPrefix=`x = ${val}; `;
   }else{
    arc('B','A','D',a+'°',a);arc('B','D','A',d+'°',d);target('A','C','D','x',x);
    q.prompt=`ABCD is cyclic. ∠BAD = ${a}° and ∠BDA = ${d}°. ${kind==='error'?`A pupil writes: “Opposite angles are equal, so ∠BCD = ${a}°.” Identify the error, then find x = ∠ACD.`:'Find x = ∠ACD.'}`;
    if(kind==='error')step('Correct the theorem: opposite cyclic angles are supplementary, not generally equal.',`∠BAD + ∠BCD = 180°`);
    step('Use the opposite angles of the cyclic quadrilateral.',`∠BCD = 180° − ${a}° = ${b}°`);
   }
   step('Angles BDA and BCA stand on the same chord AB in the same segment.',`∠BCA = ${d}°`);step('Subtract the adjacent angle at C.',`${kind==='algebra'?'y':'x'} = ${b}° − ${d}° = ${x}°`);
  }
 }else if(kind==='semicircle'){
  const t=2*ri(23,64),given=t/2,x=90-given;q.circle={o:[0,0],r:150};q.points={A:[-150,0],B:[150,0],C:polar(t),O:[0,0]};edges('AB BC CA OC');q.equal=[['OA','OB','OC']];
  arc('A','C','O',given+'°',given);target('O','C','B','x',x);target('B','O','C','y',t);
  q.prompt=`AB is a diameter of the circle with centre O. ∠ACO = ${given}°. Find x = ∠OCB and y = ∠BOC.`;
  step('The angle in a semicircle is a right angle.',`∠ACB = 90°`);step('Subtract the known part at C.',`x = 90° − ${given}° = ${x}°`);step('OB = OC because they are radii. The base angles of triangle OBC are equal.',`∠OBC = ∠OCB = ${x}°`);step('Use triangle OBC.',`y = 180° − 2 × ${x}° = ${t}°`);
 }else if(kind==='tangents'){
  const phi=ri(34,64),t=180-2*phi;q.circle={o:[0,0],r:150};q.points={O:[0,0],A:polar(phi),B:polar(-phi),C:polar(ri(160,200)),T:[150/Math.cos(phi*Math.PI/180),0]};edges('OA OB TA TB CA CB');q.right=[['O','A','T'],['O','B','T']];q.checks.push({kind:'tangent',a:'A',t:'T',o:'O'},{kind:'tangent',a:'B',t:'T',o:'O'});
  arc('A','T','B',t+'°',t);target('A','O','B','x',2*phi);target('A','C','B','y',phi);
  q.prompt=`TA and TB are tangents to a circle with centre O. ∠ATB = ${t}°. Find x = ∠AOB and y = ∠ACB.`;
  step('A tangent is perpendicular to the radius at the point of contact.',`∠OAT = ∠OBT = 90°`);step('Use the angle sum of quadrilateral OATB.',`x = 360° − 90° − 90° − ${t}° = ${2*phi}°`);step('The angle at the centre is twice the angle at the circumference on the same arc AB.',`y = ${2*phi}° ÷ 2 = ${phi}°`);
 }else if(kind==='tangent_chord'){
  const b=2*ri(18,33),c=2*ri(72,91),a=(b+90)/2,g=(270-c)/2,x=(c-b)/2;q.circle={o:[0,0],r:150};q.points={A:polar(-90),B:polar(b),C:polar(c),O:[0,0],T:[260,-150]};edges('AB BC CA AT OB OC');q.checks.push({kind:'tangent',a:'A',t:'T',o:'O'});
  arc('T','A','B',a+'°',a);arc('A','B','C',g+'°',g);target('B','A','C','x',x);target('B','O','C','y',2*x);
  q.prompt=`AT is tangent at A to the circle with centre O. ∠TAB = ${a}° and ∠ABC = ${g}°. Find x = ∠BAC and y = ∠BOC.`;
  step('Apply the alternate segment theorem to tangent AT and chord AB.',`∠ACB = ∠TAB = ${a}°`);step('Use triangle ABC.',`x = 180° − ${a}° − ${g}° = ${x}°`);step('Use the centre/circumference theorem on arc BC.',`y = 2 × ${x}° = ${2*x}°`);
 }
 q.answer=(q.answerPrefix||'')+q.targets.map(t=>`${t.label} = ${fmt(t.value)}°`).join('; ');
 return q;
}
const api={names,groups,generate,angle,add,sub,mul,len,polar,intersect};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AdvancedAngles=api;
})(typeof window==='object'?window:globalThis);
