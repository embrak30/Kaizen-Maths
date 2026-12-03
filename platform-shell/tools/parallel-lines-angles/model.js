(function(root){
'use strict';
const pairs={corresponding:[[0,0],[1,1],[2,2],[3,3]],alternate_interior:[[0,2],[1,3]],alternate_exterior:[[2,0],[3,1]],co_interior:[[0,3],[1,2]],co_exterior:[[2,1],[3,0]]};
const names={corresponding:'Corresponding',alternate_interior:'Alternate interior',alternate_exterior:'Alternate exterior',co_interior:'Co-interior',co_exterior:'Co-exterior'};
const supplementary=kind=>kind==='co_interior'||kind==='co_exterior';
const value=(theta,sector)=>sector%2?180-theta:theta;
function question(kind,theta,pairIndex=0,lines=2,algebra=false,x=12,coefficient=2){
 if(!pairs[kind]||theta<35||theta>80||!Number.isInteger(theta)||![2,3].includes(lines))throw new RangeError('Invalid parallel-line question');
 const sectors=pairs[kind][pairIndex%pairs[kind].length],given=value(theta,sectors[0]),target=value(theta,sectors[1]);
 const constant=target-coefficient*x;
 return {kind,theta,sectors,lines,given,target,algebra,x,coefficient,constant,answer:algebra?x:target,supplementary:supplementary(kind)};
}
function expression(q){return (q.coefficient===1?'x':q.coefficient+'x')+(q.constant>0?' + '+q.constant:q.constant<0?' − '+Math.abs(q.constant):'')+'°';}
const api={pairs,names,supplementary,value,question,expression};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ParallelAngleModel=api;
})(typeof window==='object'?window:globalThis);
