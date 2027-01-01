/* One visible problem per A-level guided practice activity. Pure state shared by both players. */
(function(root){'use strict';
function create({getProblems,getSeed,setSeed,maxSeed=2147483647,random=Math.random}){
 let index=0,revealed=0;
 const bank=()=>getProblems(),seed=()=>Number.isInteger(getSeed())?getSeed():null;
 const problem=()=>{const qs=bank();if(!qs.length)throw Error('No practice problems available.');return qs[index%qs.length];};
 const signature=q=>JSON.stringify([q.prompt,q.tex||q.expression,q.answer]);
 function fresh(){const previous=signature(problem());index=(index+1)%bank().length;for(let i=0;i<24;i++){setSeed(Math.floor(random()*(maxSeed+1)));index%=bank().length;if(signature(problem())!==previous)break;}if(signature(problem())===previous){const alternate=bank().findIndex(q=>signature(q)!==previous);if(alternate>=0)index=alternate;}revealed=0;return problem();}
 function original(){setSeed(null);index=0;revealed=0;return problem();}
 function load(reference){const match=String(reference).trim().toLowerCase().match(/^(selected|\d{1,10})(?:\/(\d{1,2}))?$/);if(!match)throw Error('Use a reference such as selected/1 or 12345/2.');const nextSeed=match[1]==='selected'?null:Number(match[1]),position=Number(match[2]||1)-1;if(nextSeed!==null&&(!Number.isInteger(nextSeed)||nextSeed<0||nextSeed>maxSeed))throw Error('That reference is outside the available range.');const previousSeed=seed();setSeed(nextSeed);try{if(position<0||position>=bank().length)throw Error('That problem number is unavailable.');index=position;revealed=0;return problem();}catch(e){setSeed(previousSeed);throw e;}}

 return {problem,fresh,original,load,reference:()=>`${seed()===null?'selected':seed()}/${index+1}`,nextStep:()=>revealed=Math.min(problem().steps.length,revealed+1),showAll:()=>revealed=problem().steps.length,hide:()=>revealed=0,get revealed(){return revealed;},get index(){return index;}};
}
const api={create};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenALevelGuidedPractice=api;
})(typeof window!=='undefined'?window:globalThis);
