/* Fraction application contexts reuse the exact generated problem's quantities. */
(function(root){
'use strict';
const M=root.KaizenFractionQuantity;
function prepare(p,i){const q=p.q,F=M.F,T=M.T,W=T(M.quantity(q.whole,q.unit)),G=T(M.quantity(q.given||q.answer,q.unit));
 if(q.type==='of'){
  if(i===0){q.contextPicture='tank';}
  else if(i===1){q.contextPicture='rice';q.parts=['A rice delivery contains ',W,'. ',F(q.a,q.n),' goes to the first customer. How much is that?'];}
  else{q.contextPicture='flour';q.parts=['A recipe starts with ',W,' of flour. It uses ',F(q.a,q.n),' of this amount. How much is used?'];}
 }else if(q.type.includes('increase')||q.type.includes('decrease')){
  if(q.unit==='cm')q.contextPicture='plant';else if(q.unit==='m')q.contextPicture='ribbon';else if(q.unit==='L')q.contextPicture='tank';
 }else{
  const noun=q.unit==='m'?'ribbon':q.unit==='L'?'juice':q.unit==='kg'?'rice':null;if(!noun)return p;
  q.contextPicture=q.unit==='L'?'juice':q.unit==='kg'?'rice':'ribbon';
  if(q.type==='reverse')q.parts=[F(q.a,q.n),' of a supply of '+noun+' is ',G,'. What is the whole amount?'];
  if(q.type==='known')q.parts=[F(q.a,q.n),' of a supply of '+noun+' is ',G,'. How much is ',F(q.b,q.d),' of the same supply?'];
  if(q.type==='share')q.parts=[W,' of '+noun+' is shared equally into ',T(String(q.n)),' portions. How much is in each portion?'];
  if(q.type==='remainder')q.parts=['There is ',W,' of '+noun+'. ',F(q.a,q.n),' is used first, then ',F(q.b,q.d),' of the remainder. How much is left?'];
  if(q.type==='reverse-remainder')q.parts=[F(q.a,q.n),' of a supply of '+noun+' is used first, then ',F(q.b,q.d),' of the remainder. There is ',G,' left. Find the original amount.'];
  if(q.type==='of-share')q.parts=['There is ',W,' of '+noun+'. ',F(q.a,q.n),' is shared equally among ',T(String(q.d)),' people. How much does each receive?'];
  if(q.type==='groups'){
   if(i===0)q.contextPicture='ribbon';
   else if(q.measure)q.parts=['There is ',W,' of '+noun+'. How many groups of ',T(M.quantity(q.piece,q.unit)),' does this represent? Include any fraction of a final group.'];
   else q.parts=['A stock of '+noun+' is ',W,'. Portions of ',T(M.quantity(q.piece,q.unit)),' are needed. How many full portions can be made, and how much is left?'];
  }
 }
 return p;
}
root.KaizenFractionContext={prepare};
})(window);
