/* Local SVG diagrams, linked to the cumulative reveal count; no pupil data or requests. */
(function(root){'use strict';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function draw(g){
 const W=480,H=260,left=34,right=462,top=12,bottom=232;
 let xmin=-6,xmax=8,ymin=-8,ymax=10;
 if(g.mode==='restricted'){const ys=[g.k,g.a*(g.L-g.h)**2+g.k,g.a*((g.U===null?g.L+1.5:g.U)-g.h)**2+g.k];xmin=Math.min(-1,g.h-3,g.L-1);xmax=Math.max(1,g.h+3,g.U===null?g.L+3:g.U+1);ymin=Math.floor(Math.min(0,...ys)/2)*2-2;ymax=Math.ceil(Math.max(0,...ys)/2)*2+2;}
 if(g.P&&g.Q){xmin=Math.min(xmin,g.P[0]-1,g.Q[0]-1);xmax=Math.max(xmax,g.P[0]+1,g.Q[0]+1);ymin=Math.min(ymin,g.P[1]-2,g.Q[1]-2);ymax=Math.max(ymax,g.P[1]+2,g.Q[1]+2);}
 const px=x=>left+(x-xmin)/(xmax-xmin)*(right-left),py=y=>bottom-(y-ymin)/(ymax-ymin)*(bottom-top);
 const tick=span=>{const rough=span/6,p=10**Math.floor(Math.log10(rough));return [1,2,5,10].map(n=>n*p).find(n=>n>=rough);},xtick=tick(xmax-xmin),ytick=tick(ymax-ymin);
 const base=x=>g.family==='quadratic'?x*x:g.family==='reciprocal'?Math.abs(x)<.035?NaN:1/x:g.family==='sqrtReciprocal'?x<=0?NaN:1/Math.sqrt(x):g.family==='sqrt'?x<0?NaN:Math.sqrt(x):Math.abs(x);
 function value(x,target){if(g.mode==='restricted'){if(target&&(x<g.L||(g.U!==null&&x>g.U)))return NaN;return g.a*(x-g.h)**2+g.k;}
 if(g.mode==='inverse'){if(!target)return(g.branch>0?x<g.h:x>g.h)?NaN:g.a*(x-g.h)**2+g.k;return x<g.k?NaN:g.h+g.branch*Math.sqrt((x-g.k)/g.a);}
 return target?g.a*base(g.b*(x-g.h))+g.k:base(x);}
 function path(target){let d='',previous=null;for(let i=0;i<=420;i++){const x=xmin+(xmax-xmin)*i/420,y=value(x,target);if(!Number.isFinite(y)||Math.abs(y)>100){previous=null;continue;}const discontinuity=previous&&(Math.abs(y-previous.y)>9||((g.family==='reciprocal')&&!g.mode&&((previous.x-(target?g.h:0))*(x-(target?g.h:0))<0)));d+=(previous&&!discontinuity?' L':' M')+px(x).toFixed(2)+' '+py(y).toFixed(2);previous={x,y};}return d;}
 let grid='';for(let x=Math.ceil(xmin/xtick)*xtick;x<=xmax;x+=xtick)grid+=`<path d="M${px(x)} ${top}V${bottom}" class="fg-grid"/>${x?`<text x="${px(x)}" y="${py(0)+15}" text-anchor="middle">${Number(x.toPrecision(5))}</text>`:''}`;
 for(let y=Math.ceil(ymin/ytick)*ytick;y<=ymax;y+=ytick)grid+=`<path d="M${left} ${py(y)}H${right}" class="fg-grid"/>${y?`<text x="${px(0)-7}" y="${py(y)+4}" text-anchor="end">${Number(y.toPrecision(5))}</text>`:''}`;
 const inside=p=>p&&p[0]>xmin&&p[0]<xmax&&p[1]>ymin&&p[1]<ymax;
 const point=(p,label,css)=>`<circle cx="${px(p[0])}" cy="${py(p[1])}" r="4.5" class="${css}"/><text x="${px(p[0])+8}" y="${py(p[1])-9}" class="${css}-label">${label}</text>`;
 let boundary='';if(g.mode==='restricted'){for(const x of [g.L,...(g.U===null?[]:[g.U])]){const y=g.a*(x-g.h)**2+g.k;if(inside([x,y]))boundary+=`<circle class="fg-boundary" cx="${px(x)}" cy="${py(y)}" r="4"/>`;}}else if(g.family==='sqrt'&&inside([g.h,g.k]))boundary=`<circle class="fg-boundary" cx="${px(g.h)}" cy="${py(g.k)}" r="4"/>`;
 let points=inside(g.P)?point(g.P,'P','fg-point'):'';
 if(inside(g.P)&&inside(g.Q))points+=`<circle class="fg-moving" cx="${px(g.P[0])}" cy="${py(g.P[1])}" r="5.5" style="--move-x:${px(g.Q[0])-px(g.P[0])}px;--move-y:${py(g.Q[1])-py(g.P[1])}px"/><text class="fg-target-label" x="${px(g.Q[0])+8}" y="${py(g.Q[1])-9}">Q</text>`;
 const baseLabel=g.baseLabel||(g.mode==='inverse'?'Original function':g.mode==='restricted'?'Unrestricted quadratic':'Reference curve'),targetLabel=g.targetLabel||(g.mode==='inverse'?'Inverse':g.mode==='restricted'?'Stated domain':'Transformed curve');
 return `<div class="function-graph" data-function-graph data-reveal-at="${g.revealAt||5}" data-active="false"><div class="fg-legend"><span>${esc(baseLabel)}</span><span class="fg-target-label">${esc(targetLabel)}</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(baseLabel+' and '+targetLabel+'. Axes use the same scale throughout the reveals.')} "><defs><clipPath id="function-plot-clip"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs><g class="fg-labels">${grid}</g><path d="M${left} ${py(0)}H${right} M${px(0)} ${top}V${bottom}" class="fg-axis"/><text x="${right-5}" y="${py(0)-7}" class="fg-axis-label">x</text><text x="${px(0)+8}" y="${top+10}" class="fg-axis-label">y</text><g clip-path="url(#function-plot-clip)">${g.mode==='inverse'?`<path d="M${px(xmin)} ${py(xmin)} L${px(xmax)} ${py(xmax)}" class="fg-mirror"/>`:''}<path d="${path(false)}" class="fg-base"/><path d="${path(true)}" class="fg-target" pathLength="1"/>${points}${boundary}</g></svg></div>`;
}
function update(stage,reveal){stage.querySelectorAll('[data-function-graph]').forEach(n=>n.dataset.active=String(reveal>=Number(n.dataset.revealAt)));}
root.KaizenFunctionGraphs={draw,update};
})(window);
