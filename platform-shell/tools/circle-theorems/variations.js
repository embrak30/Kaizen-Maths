(function(root){
'use strict';
const M=typeof module==='object'&&module.exports?require('../advanced-angle-challenges/model'):root.AdvancedAngles;
const fmt=n=>Number(n.toFixed(5)).toString(),expr=(a,k)=>`${a===1?'x':a+'x'}${k<0?' − '+(-k):k>0?' + '+k:''}`;
function generate(type,rng=Math.random){
 const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
 const mixed={mixed_connected:['centre_isosceles','tangent_chord_triangle','tangent_radius_triangle'],mixed_challenge:['algebra_cyclic','algebra_same_segment','theorem_chain','proof_reasoning']};
 if(mixed[type])return generate(pick(mixed[type]),rng);
 const r=ri(135,165),polar=t=>M.polar(t,r),q={type,kind:type,title:'Circle theorem',circle:{o:[0,0],r},points:{O:[0,0]},edges:[],angles:[],equal:[],parallel:[],right:[],checks:[],steps:[],targets:[],orientation:{rotation:ri(0,23)*15,mirror:pick([-1,1])}};
 const mark=(a,o,b,label,value)=>q.angles.push({a,o,b,label,value});
 const target=(a,o,b,value,label='x')=>{mark(a,o,b,label,value);q.targets.push({a,o,b,label,value});};
 const lines=s=>q.edges=s.split(' '),step=s=>q.steps.push(s);
 const chord=(theta)=>{q.points.A=polar(-theta/2);q.points.B=polar(theta/2);};
 if(type==='centre_circumference'){
  const a=ri(26,73),centre=2*a;chord(centre);q.points.C=polar(ri(145,215));lines('OA OB AC BC');
  if(rng()<.5){mark('A','C','B',a+'°',a);target('A','O','B',centre);q.prompt=`O is the centre. ∠ACB = ${a}°. Find x = ∠AOB.`;q.answer=centre+'°';step('The two angles stand on the same arc AB.');step('The angle at the centre is twice the angle at the circumference.');step(`x = 2 × ${a}° = ${centre}°.`);}
  else{mark('A','O','B',centre+'°',centre);target('A','C','B',a);q.prompt=`O is the centre. ∠AOB = ${centre}°. Find x = ∠ACB.`;q.answer=a+'°';step('The two angles stand on the same arc AB.');step('The angle at the circumference is half the central angle.');step(`x = ${centre}° ÷ 2 = ${a}°.`);}
 }else if(type==='semicircle_angle'){
  q.points.A=polar(180);q.points.B=polar(0);q.points.C=polar(ri(35,145));lines('AB AC BC');target('A','C','B',90);q.prompt='AB is a diameter and C lies on the circle. Find x = ∠ACB and state the theorem.';q.answer='90°';step('A diameter subtends a semicircle.');step('The angle in a semicircle is a right angle.');step('x = 90°.');
 }else if(['same_segment','proof_reasoning','algebra_same_segment'].includes(type)){
  const a=ri(36,73);chord(2*a);q.points.C=polar(ri(112,151));q.points.D=polar(ri(210,250));lines('AB AC BC AD BD');delete q.points.O;
  if(type==='same_segment'){mark('A','C','B',a+'°',a);target('A','D','B',a);q.prompt=`C and D lie in the same segment on chord AB. ∠ACB = ${a}°. Find x = ∠ADB.`;q.answer=a+'°';step('Both angles stand on the same chord AB in the same segment.');step('Angles in the same segment are equal.');step(`x = ${a}°.`);}
  else if(type==='proof_reasoning'){mark('A','C','B','x',a);mark('A','D','B','y',a);q.prompt='A, B, C and D lie on the circle, with C and D in the same segment on chord AB. Explain why x = ∠ACB equals y = ∠ADB.';q.answer='x = y: angles in the same segment.';step('ACB and ADB have the same chord AB as their common base.');step('C and D lie on the same side of chord AB.');step('Angles standing on the same chord in the same segment are equal.');step('Therefore x = y.');}
  else{const x=ri(18,32),k=a-2*x,h=a-3*x;mark('A','C','B','a',a);mark('A','D','B','b',a);q.algebra={x,a,k,h};q.prompt=`Angles a = ∠ACB = (${expr(2,k)})° and b = ∠ADB = (${expr(3,h)})° stand on chord AB in the same segment. Find x.`;q.answer=String(x);step('Angles in the same segment are equal, so a = b.');step(`${expr(2,k)} = ${expr(3,h)}.`);step(`Subtract 2x from both sides: ${k} = ${expr(1,h)}.`);step(`${h<0?'Add '+(-h):'Subtract '+h} on both sides: x = ${k-h}.`);step(`Check: a = b = ${a}°.`);}
 }else if(['cyclic_quadrilateral','algebra_cyclic'].includes(type)){
  const u=2*ri(25,55),v=2*ri(25,60),w=2*ri(25,50),a=(v+w)/2,b=180-a;q.points={A:polar(0),B:polar(u),C:polar(u+v),D:polar(u+v+w)};lines('AB BC CD DA');
  if(type==='cyclic_quadrilateral'){const reverse=rng()<.5;if(reverse){mark('D','A','B',a+'°',a);target('B','C','D',b);}else{mark('B','C','D',b+'°',b);target('D','A','B',a);}const given=reverse?a:b,ans=180-given;q.prompt=`ABCD is cyclic. ${reverse?'∠DAB':'∠BCD'} = ${given}°. Find x = ${reverse?'∠BCD':'∠DAB'}.`;q.answer=ans+'°';step('Opposite angles in a cyclic quadrilateral sum to 180°.');step(`x + ${given}° = 180°.`);step(`x = 180° − ${given}° = ${ans}°.`);}
  else{const x=ri(17,28),k=a-3*x,h=b-2*x;mark('D','A','B','a',a);mark('B','C','D','b',b);q.algebra={x,a,b,k,h};q.prompt=`ABCD is cyclic. Angles a = ∠DAB = (${expr(3,k)})° and b = ∠BCD = (${expr(2,h)})°. Find x.`;q.answer=String(x);step('Opposite cyclic angles are supplementary.');step(`(${expr(3,k)}) + (${expr(2,h)}) = 180.`);step(`${expr(5,k+h)} = 180.`);step(`5x = ${180-k-h}.`);step(`x = ${180-k-h} ÷ 5 = ${x}.`);step(`Check: a = ${a}°, b = ${b}°, total 180°.`);}
 }else if(type==='centre_isosceles'){
  const c=2*ri(31,68),base=(180-c)/2;chord(c);lines('OA OB AB');q.equal=[['OA','OB']];mark('A','O','B',c+'°',c);const side=pick(['A','B']);target('O',side,side==='A'?'B':'A',base);q.prompt=`O is the centre; OA and OB are radii. ∠AOB = ${c}°. Find x = ∠O${side}${side==='A'?'B':'A'}.`;q.answer=base+'°';step('OA = OB, so triangle OAB is isosceles.');step('The two base angles are equal.');step(`The base angles total 180° − ${c}° = ${180-c}°.`);step(`x = ${180-c}° ÷ 2 = ${base}°.`);
 }else if(['tangent_radius','alternate_segment','tangent_chord_triangle','tangent_radius_triangle','theorem_chain'].includes(type)){
  const a=ri(39,['tangent_radius_triangle','theorem_chain'].includes(type)?64:72),base=90-a;q.points.A=polar(-90);q.points.T=[r+ri(50,100),-r];q.points.U=[-r-ri(50,100),-r];q.checks.push({kind:'tangent',a:'A',t:'T',o:'O'});
  if(type==='tangent_radius'){lines('OA TU');target('O','A','T',90);q.prompt='O is the centre and UT is tangent at A. Find x = ∠OAT.';q.answer='90°';step('OA is a radius to the point of contact A.');step('A tangent is perpendicular to the radius at its point of contact.');step('x = 90°.');}
  else{q.points.B=polar(2*a-90);
   if(['alternate_segment','tangent_chord_triangle'].includes(type)){
    const b=ri(39,65);q.points.C=polar(270-2*b);lines('AB AC BC TU');
    if(type==='alternate_segment'){mark('A','C','B',a+'°',a);target('T','A','B',a);q.prompt=`UT is tangent at A. ∠ACB = ${a}°. Find x = ∠TAB.`;q.answer=a+'°';step('The angle between tangent AT and chord AB equals the angle in the alternate segment.');step('The matching angle is ACB.');step(`x = ${a}°.`);}
    else{mark('T','A','B',a+'°',a);mark('A','B','C',b+'°',b);target('B','A','C',180-a-b);q.prompt=`UT is tangent at A. ∠TAB = ${a}° and ∠ABC = ${b}°. Find x = ∠BAC.`;q.answer=(180-a-b)+'°';step(`By the alternate segment theorem, ∠ACB = ${a}°.`);step('The angles in triangle ABC sum to 180°.');step(`x + ${a}° + ${b}° = 180°.`);step(`x = 180° − ${a+b}° = ${180-a-b}°.`);}
   }else{lines('OA OB AB TU');q.equal=[['OA','OB']];target('T','A','B',a);
    if(type==='tangent_radius_triangle'){mark('A','B','O',base+'°',base);q.prompt=`UT is tangent at A, and O is the centre. ∠ABO = ${base}°. Find x = ∠TAB.`;step('OA = OB, so the base angles in triangle OAB are equal.');step(`∠OAB = ${base}°.`);}
    else{mark('A','O','B',2*a+'°',2*a);q.prompt=`O is the centre and UT is tangent at A. ∠AOB = ${2*a}°. Find x = ∠TAB.`;step('OA = OB, so triangle OAB is isosceles.');step(`Its base angles share 180° − ${2*a}° = ${180-2*a}°.`);step(`∠OAB = ${180-2*a}° ÷ 2 = ${base}°.`);}
    step('The tangent and radius OA are perpendicular.');step(`x + ${base}° = 90°.`);step(`x = 90° − ${base}° = ${a}°.`);q.answer=a+'°';
   }
  }
 }else throw new RangeError('Unknown circle theorem type: '+type);
 q.prompt+=' Do not measure the diagram.';return q;
}
const api={generate};if(typeof module==='object'&&module.exports)module.exports=api;else root.CircleTheoremVariations=api;
})(typeof window==='object'?window:globalThis);
