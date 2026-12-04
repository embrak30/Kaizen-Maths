(function(root){
'use strict';
let serial=0;
const pick=a=>a[Math.floor(Math.random()*a.length)],rad=Math.PI/180;
const groups=[['ABC','DEF'],['PQR','STU'],['JKL','MNO'],['UVW','XYZ']];
const permutations=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]];
const angle=(a,b,c)=>`∠${a}${b}${c}`,triangle=a=>`△${a.join('')}`,side=(a,b)=>a+b;
const at=(x,y)=>({x,y});
function create(type){
 const id=serial++,family=groups[id%groups.length],L=family[0].split(''),perm=permutations[Math.floor(id/4)%6],R=perm.map(i=>family[1][i]);
 const q={id,type,rotation:[-15,15,0,180][id%4],mirror:id%2===1,givens:[],rows:[],studentRows:null,model:{},facts:[]};
 const add=(s,r,rule)=>q.rows.push({statement:s,reason:r,rule});
 const congruence=['congruence_sas','congruence_asa','cpctc_conclusion','paragraph_congruence'].includes(type);
 if(congruence||type==='similarity_aa'){
  const similar=type==='similarity_aa',asa=type==='congruence_asa';
  const b=pick([44,52,60]),c=pick([54,64,72]),a=180-b-c,height=100/(1/Math.tan(a*rad)+1/Math.tan(c*rad));
  const points=[at(0,0),at(height/Math.tan(a*rad),-height),at(100,0)];
  const mapping=L.map((name,i)=>({from:name,to:R[i]}));
  const edgePairs=similar?[]:(asa?[[0,2]]:[[0,1],[1,2]]);
  const anglePairs=similar||asa?[0,2]:[1];
  q.model={kind:'paired-triangles',left:L,right:R,points,scale:similar?pick([.65,.8,1.15]):1,mapping,edgePairs,anglePairs};
  for(const [i,j] of edgePairs){const s=`${side(L[i],L[j])} = ${side(R[i],R[j])}`;q.givens.push(s);q.facts.push({kind:'side-equality',left:[L[i],L[j]],right:[R[i],R[j]]});add(s,'Given by the matching side marks.','given');}
  for(const i of anglePairs){const j=(i+1)%3,k=(i+2)%3,s=`${angle(L[j],L[i],L[k])} = ${angle(R[j],R[i],R[k])}`;q.givens.push(s);q.facts.push({kind:'angle-equality',left:[L[j],L[i],L[k]],right:[R[j],R[i],R[k]]});add(s,'Given by the matching angle marks.','given');}
  const criterion=similar?'AA':asa?'ASA':'SAS',statement=`${triangle(L)} ${similar?'∼':'≅'} ${triangle(R)}`;
  add(statement,criterion+(similar?' similarity: two corresponding angles are equal.':asa?' congruence: two angles and their included side match.':' congruence: two sides and their included angle match.'),criterion);
  q.prove=type==='cpctc_conclusion'?`${side(L[0],L[2])} = ${side(R[0],R[2])}`:statement;
  if(type==='cpctc_conclusion')add(q.prove,'Corresponding parts of congruent triangles are equal (CPCTC).','CPCTC');
  q.answer=type==='cpctc_conclusion'?q.prove:statement+' by '+criterion+'.';
  q.task=type==='paragraph_congruence'?'Write a connected paragraph proof.':type==='cpctc_conclusion'?'Establish congruence, then prove the side equality.':'Write a proof, naming the criterion and matching the vertices in order.';
  q.criterion=criterion;
 }else if(type==='reason_parallel'){
  const names=pick(['ABCDEF','JKLMNO','PQRSTU','UVWXYZ']).split(''),[A,B,C,D,E,F]=names,theta=pick([44,58,72,112]),v=at(170+85/Math.tan(theta*rad),190);
  q.model={kind:'parallel-pair',names,theta,upper:at(170,105),lower:v};
  q.givens=[`${A}, ${B}, ${C} lie on one line in that order; ${D}, ${E}, ${F} lie on another in that order.`,`${A}${C} ∥ ${D}${F}; ${B}${E} is a transversal.`];
  q.prove=`${angle(C,B,E)} = ${angle(D,E,B)}`;q.answer='Alternate interior angles are equal.';q.task='State the angle fact that proves the conclusion.';
  add(`${A}${C} ∥ ${D}${F}`,'Given.','given');add(q.prove,'Alternate interior angles formed by a transversal across parallel lines are equal.','alternate');
 }else if(['parallel_triangle_chain','two_column_parallel'].includes(type)){
  const [A,B,C]=L,[D,E]=R,b=pick([48,58,68]),c=pick([42,52,62]),a=180-b-c,h=140/(1/Math.tan(b*rad)+1/Math.tan(c*rad));
  q.model={kind:'parallel-triangle',labels:{A,B,C,D,E},points:[at(130+h/Math.tan(b*rad),220-h),at(130,220),at(270,220)],angles:[a,b,c]};
  q.givens=[`${D}, ${A}, ${E} are collinear in that order and ${D}${E} ∥ ${B}${C}.`,`${angle(D,A,B)} = ${b}°; ${angle(A,C,B)} = ${c}°.`];
  q.prove=`${angle(B,A,C)} = ${a}°`;q.answer=q.prove;q.task=type==='two_column_parallel'?'Complete the missing statements and reasons.':'Prove the value of the angle marked x.';
  add(`${D}${E} ∥ ${B}${C}`,'Given.','given');add(`${angle(A,B,C)} = ${angle(D,A,B)}`,'Alternate interior angles on the parallel lines.','alternate');add(`${angle(A,B,C)} = ${b}°`,'Substitute the given angle.','substitute');
  add(`${angle(A,B,C)} + ${angle(B,A,C)} + ${angle(A,C,B)} = 180°`,'Interior angles of a triangle sum to 180°.','triangle-sum');add(`${b}° + x + ${c}° = 180°`,'Substitute the two established angle values.','substitute');add(`x = 180° − ${b}° − ${c}° = ${a}°`,'Subtract and simplify.','arithmetic');
  if(type==='two_column_parallel')q.studentRows=q.rows.map((r,i)=>({statement:[1,4,5].includes(i)?'________________':r.statement,reason:[0,3].includes(i)?'________________':r.reason}));
 }else if(['reason_isosceles','isosceles_chain'].includes(type)){
  const [A,B,C]=L,vertex=pick([44,52,68,80]),base=(180-vertex)/2,height=90/Math.tan(vertex*rad/2);
  q.model={kind:'isosceles',names:L,points:[at(200,65),at(110,65+height*.65),at(290,65+height*.65)],vertex,base,numeric:type==='isosceles_chain'};
  // Use equal scaling on both coordinates so the visible angle equals the given angle.
  const trueH=70/Math.tan(vertex*rad/2);q.model.points=[at(200,215-trueH),at(130,215),at(270,215)];
  q.givens=[`${A}${B} = ${A}${C}.`];if(type==='isosceles_chain')q.givens.push(`${angle(B,A,C)} = ${vertex}°.`);
  q.prove=type==='reason_isosceles'?`${angle(A,B,C)} = ${angle(B,C,A)}`:`${angle(A,B,C)} = ${angle(B,C,A)} = ${base}°`;
  q.task=type==='reason_isosceles'?'State the theorem that justifies the conclusion.':'Prove the value of each base angle.';q.answer=type==='reason_isosceles'?'Angles opposite equal sides in a triangle are equal.':q.prove;
  add(`${A}${B} = ${A}${C}`,'Given.','given');add(`${angle(A,B,C)} = ${angle(B,C,A)}`,'Angles opposite equal sides are equal (isosceles triangle theorem).','isosceles');
  if(type==='isosceles_chain'){add(`${vertex}° + x + x = 180°`,'Use the triangle angle sum and the equality of the base angles.','triangle-sum');add(`2x = ${180-vertex}°`,'Subtract the vertex angle.','arithmetic');add(`x = ${base}°`,'Divide by 2.','arithmetic');}
 }else if(['reason_cyclic','two_column_circle'].includes(type)){
  const N=[...L,R[0]],[A,B,C,D]=N,a=pick([98,106,114,122]),x=180-a;
  const degrees=[180,360-a,540-2*a,540-a];
  q.model={kind:'cyclic',names:N,degrees,known:a,unknown:x,numeric:type==='two_column_circle'};
  q.givens=[`${A}, ${B}, ${C}, ${D} lie on the same circle, in that order.`];if(type==='two_column_circle')q.givens.push(`${angle(A,B,C)} = ${a}°.`);
  q.prove=type==='reason_cyclic'?`${angle(A,B,C)} + ${angle(A,D,C)} = 180°`:`${angle(A,D,C)} = ${x}°`;
  q.task=type==='reason_cyclic'?'Explain why the opposite angles are supplementary.':'Complete the missing statements and reasons.';q.answer=type==='reason_cyclic'?'Opposite angles in a cyclic quadrilateral sum to 180°.':q.prove;
  if(type==='reason_cyclic'){
   add(`${angle(A,B,C)} is half the arc ${A}${D}${C}.`,'Inscribed angle theorem.','inscribed-angle');add(`${angle(A,D,C)} is half the arc ${A}${B}${C}.`,'Inscribed angle theorem.','inscribed-angle');add(`Arc ${A}${D}${C} + arc ${A}${B}${C} = 360°`,'Together the two arcs form a whole circle.','full-turn');add(q.prove,'Add the two half-arc measures: half of 360° is 180°.','arithmetic');
  }else{
   add(`${A}${B}${C}${D} is cyclic.`,'Given: all four vertices lie on one circle.','given');add(`${angle(A,B,C)} + ${angle(A,D,C)} = 180°`,'Opposite angles in a cyclic quadrilateral are supplementary.','cyclic');add(`${a}° + x = 180°`,'Substitute the given angle.','substitute');add(`x = 180° − ${a}° = ${x}°`,'Subtract and simplify.','arithmetic');q.studentRows=q.rows.map((r,i)=>({statement:i===3?'________________':r.statement,reason:[0,1].includes(i)?'________________':r.reason}));
  }
 }else if(type==='reason_tangent'){
  const A=L[0],O=R[0],theta=pick([25,40,145,155]);q.model={kind:'tangent',A,O,theta};
  q.givens=[`${O} is the circle's center; ${A} lies on the circle.`,`Line ℓ is tangent to the circle at ${A}.`];q.prove=`The angle between ${O}${A} and ℓ is 90°.`;q.task='State the theorem that proves the conclusion.';q.answer='A tangent is perpendicular to the radius at the point of contact.';
  add(`${O}${A} is a radius to the point of contact.`,'Given center, circle point and tangent location.','given');add(`${O}${A} is perpendicular to ℓ`,'The tangent–radius theorem.','tangent-radius');add(q.prove,'Perpendicular lines form right angles.','perpendicular');
 }else if(type==='circle_chain'){
  const [A,B,C]=L,O=R[0],circ=pick([32,38,44,56]),center=2*circ;q.model={kind:'central-circle',A,B,C,O,circ,center};
  q.givens=[`${O} is the center; ${A}, ${B}, ${C} lie on the circle.`,`${C} lies on the major arc ${A}${B}, and ${angle(A,C,B)} = ${circ}°.`];q.prove=`The minor angle ${angle(A,O,B)} = ${center}°.`;q.task='Prove the value of the angle marked x.';q.answer=q.prove;
  add(`${angle(A,C,B)} and the minor angle ${angle(A,O,B)} intercept the same minor arc ${A}${B}.`,'Their endpoints are A and B; the given circumference point lies on the other arc.'.replace(/A and B/,`${A} and ${B}`),'same-arc');add(`${angle(A,O,B)} = 2 × ${angle(A,C,B)}`,'The central angle is twice the inscribed angle on the same arc.','central-angle');add(`${angle(A,O,B)} = 2 × ${circ}° = ${center}°`,'Substitute the given angle and simplify.','arithmetic');
 }else throw new RangeError('Unknown proof type: '+type);
 if(!q.task||!q.prove||!q.rows.length)throw new Error('Incomplete proof model');return q;
}
const api={create,angle,triangle};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenProofModel=api;
})(typeof window==='object'?window:globalThis);
