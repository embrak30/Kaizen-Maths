(function(root){'use strict';
const lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)}),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
function initial(){return{points:{},lines:[],arcs:[],tool:null,centre:null,centreName:'',radius:75,opening:'Not set yet',bearing:0,ruler:null,mark:null};}
function frame(lesson,position){const n=Math.max(0,Math.min(lesson.steps.length,position)),current=n===0?-1:Math.ceil(n)-1,fraction=n===0?0:n-current;let state=initial();
 for(let i=0;i<=current;i++)state=apply(state,lesson.steps[i],lesson,i===current?fraction:1);
 return{...state,index:current,fraction};
}
function apply(old,op,lesson,t){const s={...old,points:{...old.points},lines:[...old.lines],arcs:[...old.arcs],mark:null},pts=lesson.points;
 if(op.kind==='point'){s.tool='pencil';s.mark={p:op.p,t};if(t>.55)s.points[op.name]=op.p;}
 if(op.kind==='compass'){s.tool='compass';const target=pts[op.centre];s.centre=mix(old.centre||{x:target.x-50,y:target.y+100},target,t);s.centreName=op.centre;}
 if(op.kind==='opening'){s.tool='compass';s.radius=lerp(old.radius,op.r,t);if(op.angle!==undefined)s.bearing=lerp(old.bearing,op.angle,t);s.opening=op.a?op.a+op.b:'Chosen opening';}
 if(op.kind==='keep'){s.tool='compass';}
 if(op.kind==='arc'){
  s.tool='compass';s.centre=pts[op.centre];s.centreName=op.centre;const swing=Math.min(1,t/.25),draw=Math.max(0,(t-.25)/.75);s.bearing=t<.25?lerp(old.bearing,op.start,swing):lerp(op.start,op.end,draw);
  if(draw>0)s.arcs.push({centre:s.centre,radius:s.radius,start:op.start,end:lerp(op.start,op.end,draw),fresh:t<1});
 }
 if(op.kind==='ruler'){s.tool='ruler';s.ruler={a:pts[op.a],b:pts[op.b],t};}
 if(op.kind==='line'){s.tool='ruler-pencil';s.ruler={a:pts[op.a],b:pts[op.b],t:1};s.lines.push({a:op.from,b:mix(op.from,op.to,t),result:op.result});s.mark={p:mix(op.from,op.to,t),t:1};}
 if(op.kind==='finish')s.tool=null;
 return s;
}
const api={frame,initial,mix};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenConstructionModel=api;
})(typeof window==='object'?window:globalThis);
