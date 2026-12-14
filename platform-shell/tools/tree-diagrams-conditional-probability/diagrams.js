(function(root){
'use strict';
const M=typeof module==='object'&&module.exports?require('./variations'):root.ProbabilityTreeVariations;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(q,{reveal=false,highlight=false}={}){
 const nodes=[],positions={},edges=[];let leaf=0,maxDepth=0;
 function layout(n,depth){maxDepth=Math.max(maxDepth,depth);let y;if(!n.children.length)y=leaf++;else y=n.children.map(c=>layout(c,depth+1)).reduce((a,b)=>a+b,0)/n.children.length;nodes.push({n,depth,y});return y;}
 layout(q.root,0);const vertical=q.orientation==='down',width=vertical?Math.max(650,leaf*79):700,height=vertical?430:Math.max(330,leaf*58),start=vertical?65:65;
 for(const {n,depth,y} of nodes){positions[n.id]=vertical?[50+y*(width-100)/Math.max(1,leaf-1),55+depth*300/maxDepth]:[65+depth*520/maxDepth,40+y*(height-80)/Math.max(1,leaf-1)];}
 const selected=new Set();if(highlight)for(const id of q.selected){const l=q.leaves.find(l=>l.node.id===id);for(const e of l.edges)selected.add(e);}
 let out='';
 function label(value,x,y,size=17,colour='#244556'){return `<text x="${x}" y="${y}" fill="${colour}" font-size="${size}" font-family="Arial,sans-serif" font-weight="600" text-anchor="middle" dominant-baseline="central" stroke="white" stroke-width="5" paint-order="stroke">${esc(value)}</text>`;}
 function probability(child,x,y){
  const hidden=child.hidden&&!reveal;let markup='';
  if(hidden)markup=label(child.hidden+' = ?',x,y,17,'#8c3c73');
  else if(child.prob.d===1)markup=label(child.prob.n,x,y);
  else markup=`<rect x="${x-15}" y="${y-19}" width="30" height="38" rx="3" fill="white"/><text x="${x}" y="${y-8}" text-anchor="middle" dominant-baseline="central" fill="#244556" font-size="17" font-family="Arial,sans-serif">${child.prob.n}</text><path d="M${x-12} ${y}H${x+12}" stroke="#244556" stroke-width="1.2"/><text x="${x}" y="${y+10}" text-anchor="middle" dominant-baseline="central" fill="#244556" font-size="17" font-family="Arial,sans-serif">${child.prob.d}</text>`;
  return `<g data-branch-probability="${child.id}" aria-label="${esc(hidden?child.hidden+' unknown':M.text(child.prob))}">${markup}</g>`;
 }
 for(const {n,depth} of nodes){
  const a=positions[n.id];
  for(const child of n.children){
   const b=positions[child.id],on=selected.has(child.id),colour=on?'#b0562f':'#48677a';
   out+=`<path data-edge-id="${child.id}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" fill="none" stroke="${colour}" stroke-width="${on?3.7:1.9}"/>`;
   const x=a[0]+(b[0]-a[0])*.72,y=a[1]+(b[1]-a[1])*.72;
   out+=probability(child,x+(vertical?14*Math.sign(b[0]-a[0]):0),y+(vertical?0:14*Math.sign(b[1]-a[1])));
   const lx=a[0]+(b[0]-a[0])*.32,ly=a[1]+(b[1]-a[1])*.32;
   out+=label(child.code,lx+(vertical?14*Math.sign(b[0]-a[0]):0),ly+(vertical?0:14*Math.sign(b[1]-a[1])),17,on?'#a24b27':'#17766e');
   edges.push({id:child.id,a,b});
  }
  out+=`<circle cx="${a[0]}" cy="${a[1]}" r="3" fill="#264c5e"/>`;
  if(!n.children.length)out+=label(q.leaves.find(l=>l.node.id===n.id)?.path.join('')||'',a[0]+(vertical?0:34),a[1]+(vertical?24:0),14,'#586b77');
 }
 const r=positions[q.root.id];out+=label('Start',r[0]+(vertical?0:-28),r[1]+(vertical?-25:0),14);
 q.stages.forEach((stage,i)=>{const d=i+1;if(!vertical)out+=label(stage,65+d*520/maxDepth,14,12,'#617580');});
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" class="tree-svg" data-diagram-kind="probability-tree-variation" data-tree-depth="${maxDepth}" data-leaf-count="${leaf}" data-orientation="${q.orientation}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(q.title)}: ${maxDepth} stages, ${leaf} possible paths. Event codes are defined in the question."><title>${esc(q.title)}</title>${out}</svg>`;
 return {svg,positions,edges,width,height};
}
const api={render};if(typeof module==='object'&&module.exports)module.exports=api;else root.ProbabilityTreeDiagram=api;
})(typeof window==='object'?window:globalThis);
