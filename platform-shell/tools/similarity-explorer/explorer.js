(function(){
'use strict';
const M=window.KaizenSimilarity,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',colours=['#58baff','#56e0bb','#c29bff','#ffc366','#ff8cac'];
const choices={triangles:[['right','Right triangle'],['scalene','Scalene triangle']],shapes:[['rectangle','Rectangle'],['pentagon','Regular pentagon']],area:[['rectangle','Rectangle'],['right','Right triangle']],volume:[['cuboid','Cuboid'],['cube','Cube']]};
let mode='triangles',shape='right',k=2,stage=0,p=1,turn=0,stretch=false,anglesShown=false,yaw=-.65,pitch=.42,running=false,auto=false,frame=0,last=null,drag=null;
const smooth=t=>{t=M.clamp(t);return t*t*(3-2*t);},fmt=n=>Number(n.toFixed(6)).toLocaleString('en-GB',{maximumFractionDigits:6}),measure=n=>(Math.abs(n-Number(n.toFixed(3)))>1e-8?'≈ ':'')+Number(n.toFixed(3)).toLocaleString('en-GB',{maximumFractionDigits:3}),animated=()=>stage===2||stage===3;
function node(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const [key,value]of Object.entries(attrs))n.setAttribute(key,value);if(text!==undefined)n.textContent=text;return n;}
function label(svg,x,y,text,colour='#eaf4ff',size=23){svg.append(node('text',{x,y,fill:colour,'font-size':size,'font-weight':700,style:'paint-order:stroke;stroke:#112235;stroke-width:5px;stroke-linejoin:round'},text));}
const view=()=>window.innerWidth<=760?{width:500,height:800,x:[250,250],y:[180,570],titles:[30,370]}:{width:1000,height:440,x:[235,710],y:[230,230],titles:[30,30]};
const centre=points=>{const xs=points.map(q=>q[0]),ys=points.map(q=>q[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];};
function draw2D(svg){
 const layout=view(),original=M.shapes[shape],current=stage<2?1:stage===2?1+(k-1)*smooth(p):k,image=M.scale(original,current,stretch),baseCentre=centre(original),imageCentre=centre(image),angle=turn*Math.PI/180;
 const xs=original.map(q=>q[0]),ys=original.map(q=>q[1]),diag=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),unit=Math.min(65,360/(diag*Math.max(1,k)*(stretch?1.4:1)));
 const point=(q,isImage=false)=>{const c=isImage?imageCentre:baseCentre,x=q[0]-c[0],y=q[1]-c[1],X=isImage?x*Math.cos(angle)-y*Math.sin(angle):x,Y=isImage?x*Math.sin(angle)+y*Math.cos(angle):y;return [layout.x[isImage?1:0]+X*unit,layout.y[isImage?1:0]-Y*unit];};
 const polygon=(points,isImage,attrs)=>svg.append(node('polygon',{points:points.map(q=>point(q,isImage).join(',')).join(' '),...attrs}));
 label(svg,layout.x[0],layout.titles[0],'ORIGINAL','#9bd8ff',20);label(svg,layout.x[1],layout.titles[1],stretch?'STRETCHED COPY':'COPY',stretch?'#ffa5b5':'#89f0d7',20);
 polygon(original,false,{fill:'#58baff','fill-opacity':.2,stroke:'#58baff','stroke-width':3});polygon(image,true,{fill:stretch?'#e27c97':'#56e0bb','fill-opacity':.12,stroke:stretch?'#ffa5b5':'#56e0bb','stroke-width':3});
 if(mode==='area'&&stage>=3){
  const tiles=M.tiles(shape,k),count=stage===4?tiles.length:Math.floor(p*tiles.length+1e-9);
  for(let i=0;i<tiles.length;i++){
   const points=tiles[i].points.map(([u,v])=>shape==='rectangle'?[4*u,3*v]:[4*u,3*v]);
   polygon(points,true,{fill:colours[i%colours.length],'fill-opacity':i<count?.85:.025,stroke:i<count?'#183047':'#567384','stroke-width':1.5});
  }
  const filled=tiles.slice(0,count).reduce((a,t)=>a+t.weight,0),whole=Number.isInteger(k);
  $('working').innerHTML=stage===4?`<p class="big">A′ = k²A</p><p>${fmt(k)} × ${fmt(k)} = ${fmt(k*k)}</p><p class="note">Area is ${fmt(k*k)} times the original.</p>`:`<p class="big">${whole?`${count} of ${k*k} copies`:`${fmt(filled)} × A filled`}</p><p>${fmt(k)} × ${fmt(k)} = ${fmt(k*k)}</p><p class="note">${whole?'Every tile is a copy of the original shape.':'Edge tiles are partial copies, with their true areas.'}</p>`;
 }else{
  const originalLengths=M.lengths(original),imageLengths=M.lengths(image),anglesA=M.angles(original),anglesB=M.angles(image),sameAngles=anglesA.every((v,i)=>Math.abs(v-anglesB[i])<1e-7);
  [original,image].forEach((points,side)=>{
   points.forEach((q,i)=>{
    const a=point(q,!!side),b=point(points[(i+1)%points.length],!!side),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=point(points.reduce((a,q)=>[a[0]+q[0]/points.length,a[1]+q[1]/points.length],[0,0]),!!side),dx=mid[0]-c[0],dy=mid[1]-c[1],norm=Math.hypot(dx,dy)||1;
    svg.append(node('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:stage>=1?colours[i]:(side?'#56e0bb':'#58baff'),'stroke-width':4}));
    if(stage>=1)label(svg,mid[0]+dx/norm*24,mid[1]+dy/norm*24,measure((side?imageLengths:originalLengths)[i]),colours[i],21);
    if(stage===1||(stage>=3&&mode==='triangles')){const vx=a[0]-c[0],vy=a[1]-c[1],n=Math.hypot(vx,vy)||1;label(svg,a[0]+vx/n*28,a[1]+vy/n*28,String.fromCharCode(65+i)+(side?'′':''),'#fff',20);}
   });
  });
  if(anglesShown&&stage>=1){
   [original,image].forEach((points,side)=>{const i=mode==='triangles'?1:0,vertex=point(points[i],!!side),previous=point(points[(i+points.length-1)%points.length],!!side),next=point(points[(i+1)%points.length],!!side),u=previous.map((v,j)=>v-vertex[j]),v=next.map((n,j)=>n-vertex[j]),lu=Math.hypot(...u),lv=Math.hypot(...v),a=u.map(x=>x/lu),b=v.map(x=>x/lv),angle=M.angles(points)[i],r=19;
    if(Math.abs(angle-90)<1e-7){const q=[a.map((v,j)=>vertex[j]+v*r),a.map((v,j)=>vertex[j]+(v+b[j])*r),b.map((v,j)=>vertex[j]+v*r)];svg.append(node('polyline',{points:q.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#fff','stroke-width':2}));}
    else svg.append(node('path',{d:`M ${vertex[0]+a[0]*r} ${vertex[1]+a[1]*r} A ${r} ${r} 0 0 ${a[0]*b[1]-a[1]*b[0]>0?1:0} ${vertex[0]+b[0]*r} ${vertex[1]+b[1]*r}`,fill:'none',stroke:'#fff','stroke-width':2}));
    const sum=a.map((x,j)=>x+b[j]),length=Math.hypot(...sum),distance=Math.min(57,.52*Math.min(lu,lv));label(svg,vertex[0]+sum[0]/length*distance,vertex[1]+sum[1]/length*distance,`${Math.abs(angle-Math.round(angle))<1e-7?'':'≈ '}${Number(angle.toFixed(1))}°`,'#fff',Math.min(17,Math.max(12,.26*Math.min(lu,lv))));
   });
  }
  if(stage>=3){
   const rows=originalLengths.map((v,i)=>`<tr><td style="color:${['#1475a5','#087a65','#7955a7','#996409','#a14367'][i]}">Side ${String.fromCharCode(65+i)}${String.fromCharCode(65+(i+1)%original.length)}</td><td>${measure(imageLengths[i]/v)}</td></tr>`).join('');
   $('working').innerHTML=`<table class="ratios" aria-label="Copy divided by original side lengths"><tbody>${rows}</tbody></table><p class="note">Each ratio is copy ÷ original.<br>Corresponding angles ${sameAngles?'stay equal.':'have changed.'}</p><p class="${stretch?'warning':'big'}">${stretch?'Not similar: the side ratios differ.':`All lengths × ${fmt(k)}`}</p>`;
  }else $('working').innerHTML=stage===0?'<p class="big">Same shape</p><p class="note">Match the vertices before enlarging the copy.</p>':stage===1?'<p>AB ↔ A′B′</p><p>BC ↔ B′C′</p><p class="note">The colours pair corresponding sides.</p>':`<p class="big">Lengths × ${measure(current)}</p><p class="note">${stretch?'One direction is stretched more than the other.':p<1?'Watch every corresponding side change together.':'Every corresponding length has the same multiplier.'}</p>`;
 }
 if(mode==='area'){
  if(stage<3)$('working').innerHTML=stage===0?`<p>A = ${fmt(M.area(original))}</p><p class="note">Area in square units.</p>`:stage===1?'<p>Two directions</p><p class="note">Compare the width and height.</p>':`<p>Width × ${measure(current)}</p><p>Height × ${measure(current)}</p><p class="note">The copy is changing in two directions.</p>`;
  $('metrics').textContent=`Original area: ${measure(M.area(original))}  |  Whole copy area: ${measure(M.area(image))}`;
 }else $('metrics').textContent=`Original perimeter: ${measure(M.lengths(original).reduce((a,b)=>a+b,0))}  |  Copy perimeter: ${measure(M.lengths(image).reduce((a,b)=>a+b,0))}`;
 if(mode==='area'){
  // Dimension labels sit outside the bounding shapes, leaving every tile visible.
  for(const [points,isImage]of [[original,false],[image,true]]){const c=point(points.reduce((a,q)=>[a[0]+q[0]/points.length,a[1]+q[1]/points.length],[0,0]),isImage);for(const [i,j,value]of [[0,1,4],[0,points.length-1,3]]){const a=point(points[i],isImage),b=point(points[j],isImage),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,dx=x-c[0],dy=y-c[1],n=Math.hypot(dx,dy)||1;label(svg,x+dx/n*37,y+dy/n*30,`${measure(value*(isImage?current:1))} units`,isImage?'#89f0d7':'#9bd8ff',21);}}
 }
 return current;
}
function draw3D(svg){
 const layout=view(),dims=shape==='cube'?[2,2,2]:[3,1,2],eff=stage<2?1:stage===2?1+(k-1)*smooth(p):k,unit=Math.min(62,330/(Math.hypot(...dims)*Math.max(1,k))),baseVolume=dims.reduce((a,b)=>a*b,1),height=stage<3?eff:stage===3?Math.min(1,k)+(k-Math.min(1,k))*smooth(p):k;
 const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]],normals=[[0,0,-1],[0,0,1],[0,-1,0],[0,1,0],[-1,0,0],[1,0,0]],visible=normals.map(n=>M.project(n,yaw,pitch)[2]>1e-9),faceColours=['#54badf','#76a8fa','#3f8fc8','#75e8c1','#9478da','#46b69b'];
 function object(factor,cx,cy,isCopy){
  const projected=([x,y,z])=>{const point=M.project([x-dims[0]*factor/2,y-dims[1]*factor/2,z-dims[2]*factor/2],yaw,pitch);return [cx+point[0]*unit,cy-point[1]*unit,point[2]];};
  const corners=(origin,size)=>[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(q=>projected(q.map((v,i)=>origin[i]+v*size[i])));
  const queue=[];let cubes;
  if(isCopy&&stage>=3)cubes=M.blocks(k,height).map(block=>({origin:block.origin.map((v,i)=>v*dims[i]),size:block.size.map((v,i)=>v*dims[i]),layer:block.origin[1]}));
  else cubes=[{origin:[0,0,0],size:dims.map(v=>v*factor),layer:0}];
  for(const block of cubes){const vertices=corners(block.origin,block.size);faces.forEach((indices,i)=>{if(!visible[i])return;const points=indices.map(j=>vertices[j]);queue.push({points,depth:points.reduce((s,q)=>s+q[2],0)/4,fill:isCopy?faceColours[(i+block.layer)%faceColours.length]:['#489dd2','#65b4fa','#3886b8','#8bcfff','#367ead','#58abe1'][i]});});}
  queue.sort((a,b)=>a.depth-b.depth).forEach(face=>svg.append(node('polygon',{points:face.points.map(q=>`${q[0]},${q[1]}`).join(' '),fill:face.fill,stroke:'#16374d','stroke-width':1.4,'stroke-linejoin':'round'})));
  const full=corners([0,0,0],dims.map(v=>v*factor));const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  edges.filter(([a,b])=>isCopy&&stage===3&&height<k||faces.some((face,i)=>visible[i]&&face.includes(a)&&face.includes(b))).forEach(([a,b])=>svg.append(node('line',{x1:full[a][0],y1:full[a][1],x2:full[b][0],y2:full[b][1],stroke:isCopy?'#ffe08c':'#b7e6ff','stroke-width':1.8,'stroke-dasharray':isCopy&&stage===3&&height<k?'6 5':'none'})));
  const bottom=[0,1,4,5],front=bottom.reduce((a,b)=>full[a][2]>full[b][2]?a:b),right=bottom.reduce((a,b)=>full[a][0]>full[b][0]?a:b),xNeighbour={0:1,1:0,4:5,5:4},zNeighbour={0:4,4:0,1:5,5:1},upper={0:3,1:2,4:7,5:6};const labels=[[front,xNeighbour[front],dims[0]*factor],[front,zNeighbour[front],dims[2]*factor],[right,upper[right],dims[1]*factor]];
  if(stage>=1)labels.forEach(([a,b,value])=>{const x=(full[a][0]+full[b][0])/2,y=(full[a][1]+full[b][1])/2,dx=x-cx,dy=y-cy,length=Math.hypot(dx,dy)||1;label(svg,x+dx/length*25,y+dy/length*25,`${measure(value)}`,isCopy?'#ffe08c':'#b7e6ff',22);});
 }
 label(svg,layout.x[0],layout.titles[0],'ORIGINAL BLOCK','#9bd8ff',20);label(svg,layout.x[1],layout.titles[1],'SCALED SOLID','#89f0d7',20);object(1,layout.x[0],layout.y[0],false);object(eff,layout.x[1],layout.y[1],true);
 if(stage<3)$('working').innerHTML=stage===0?`<p>V = ${baseVolume}</p><p class="note">Volume in cubic units.</p>`:stage===1?'<p>Three directions</p><p class="note">Width, height and depth all scale.</p>':`<p class="big">All lengths × ${measure(eff)}</p><p class="note">The solid grows in three directions.</p>`;
 else if(stage===3){const volumeFactor=k*k*height;$('working').innerHTML=`<p>Layer area: ${fmt(k*k)} ×</p><p>Height: ${measure(height)} ×</p><p class="big">${measure(volumeFactor)} × V</p><p class="note">${Number.isInteger(k)?`${k*k} original blocks in a complete layer.`:'Edge blocks can be fractional.'}</p>`;}
 else $('working').innerHTML=`<p class="big">V′ = k³V</p><p>${fmt(k)} × ${fmt(k)} × ${fmt(k)}</p><p class="big">= ${fmt(k*k*k)}</p><p class="note">${Number.isInteger(k)?`${k*k*k} copies of the original block.`:'The same rule works for reductions and fractional scales.'}</p>`;
 $('metrics').textContent=`Original volume: ${baseVolume}  |  Whole copy volume: ${measure(baseVolume*eff**3)}`;
 return eff;
}
function profile(){
 if(mode==='volume')return [['Original','One solid','Start with one block. Its three dimensions determine its volume.'],['Match dimensions','Three matching lengths','Identify width, height and depth in both solids.'],['Enlarge','Scale every dimension','Multiply all three corresponding lengths by the same factor.'],['Stack layers','Build the volume','Fill one base layer, then stack the remaining layers.'],['Connect','Length × k, volume × k³','Three independent length multipliers combine to give the volume multiplier.']];
 if(mode==='area')return [['Original','One shape, one area','Start with the original shape. We will compare areas, not just lengths.'],['Two directions','Width and height','Area depends on lengths in two independent directions.'],['Enlarge','Scale both directions','Multiply both width and height by the same factor.'],['Build the area','Fill with original shapes','Use the original shape as the unit of comparison.'],['Connect','Length × k, area × k²','Two length multipliers combine to give the area multiplier.']];
 return [['Original','Keep the shape','A similar copy keeps the same shape, even when its size or orientation changes.'],['Match','Corresponding sides','Match each vertex and side to the same part of the copy.'],['Enlarge','One common multiplier','Watch the corresponding sides grow or shrink together.'],['Compare','Check the ratios','Divide each copy length by its corresponding original length.'],['Connect','What makes shapes similar?','Every corresponding side needs the same ratio, and corresponding angles must agree.']];
}
function draw(){
 const svg=$('diagram'),layout=view();svg.setAttribute('viewBox',`0 0 ${layout.width} ${layout.height}`);svg.replaceChildren();const defs=node('defs'),grid=node('pattern',{id:'grid',width:40,height:40,patternUnits:'userSpaceOnUse'});grid.append(node('path',{d:'M 40 0 L 0 0 0 40',fill:'none',stroke:'#28485f','stroke-width':.5}));defs.append(grid);svg.append(defs,node('rect',{width:layout.width,height:layout.height,fill:'url(#grid)'}));
 const effective=mode==='volume'?draw3D(svg):draw2D(svg),steps=profile();$('stage-label').textContent=`Step ${stage+1} of 5`;$('title').textContent=steps[stage][1];$('prompt').textContent=steps[stage][2];$('diagram-heading').textContent=mode==='volume'?'Drag the solid to rotate':mode==='area'?'Compare the areas':'Compare corresponding sides';$('visual-hint').textContent=mode==='volume'?'Drag to rotate · Arrow keys rotate · Gold outline shows the whole copy':mode==='area'?(Number.isInteger(k)?'Whole tiles are congruent copies of the original.':'Fractional edge tiles keep their true areas.'):'Matching colours show corresponding sides. Measurements are in units.';
 svg.dataset.volume=String(mode==='volume');svg.setAttribute('aria-label',`${mode==='volume'?'Solids':'Shapes'} comparing an original with scale factor ${fmt(effective)}. ${steps[stage][1]}.`);
 $('rotate').hidden=mode==='volume';$('angles').hidden=!['triangles','shapes'].includes(mode);$('angles').setAttribute('aria-pressed',String(anglesShown));$('stretch').hidden=!['triangles','shapes'].includes(mode);$('view-reset').hidden=$('auto-rotate').hidden=mode!=='volume';$('stretch').setAttribute('aria-pressed',String(stretch));$('auto-rotate').setAttribute('aria-pressed',String(auto));$('previous').disabled=stage===0;$('next').disabled=stage===4;$('position').disabled=$('play').disabled=!animated();$('position').value=p;$('play').textContent=running?'Pause':p>=1?'Replay stage':'Play stage';$('play').setAttribute('aria-pressed',String(running));document.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===stage)));
}
function stop(){cancelAnimationFrame(frame);frame=0;running=auto=false;last=null;}
function tick(time){if(last===null)last=time;const dt=Math.min(100,time-last);last=time;if(running){p=M.clamp(p+dt/(stage===2?4200:7000));if(p>=1)running=false;}if(auto)yaw+=dt*.00022;draw();if(running||auto)frame=requestAnimationFrame(tick);else{frame=0;last=null;}}
function start(){cancelAnimationFrame(frame);last=null;running=true;if(p>=1)p=0;draw();frame=requestAnimationFrame(tick);}
function buttons(){const steps=profile();$('stages').innerHTML=steps.map(([label],i)=>`<button data-stage="${i}" aria-pressed="${stage===i}">${label}</button>`).join('');document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>go(Number(b.dataset.stage)));}
function go(n){stop();stage=M.clamp(n,0,4);p=1;if(animated()&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){p=0;start();}else draw();}
function selectMode(next){stop();mode=next;shape=choices[mode][0][0];stretch=false;anglesShown=false;turn=0;stage=0;p=1;$('shape').innerHTML=choices[mode].map(([value,label])=>`<option value="${value}">${label}</option>`).join('');document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));buttons();$('status').textContent='';draw();}
function setScale(value){stop();try{k=Number(M.valid(Number(value)).toFixed(2));if(stage<2)stage=2;$('scale').value=k;$('scale-slider').value=k;$('status').textContent='';p=1;draw();}catch(error){$('status').textContent=error.message;draw();}}
$('scale').onchange=()=>setScale($('scale').valueAsNumber);$('scale-slider').oninput=()=>setScale($('scale-slider').value);document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>setScale(b.dataset.k));document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>selectMode(b.dataset.mode));$('shape').onchange=()=>{stop();shape=$('shape').value;stage=0;p=1;buttons();draw();};$('position').oninput=()=>{stop();p=Number($('position').value);draw();};$('play').onclick=()=>{if(running){stop();draw();}else start();};$('previous').onclick=()=>go(stage-1);$('next').onclick=()=>go(stage+1);$('reset').onclick=()=>{stop();stage=0;p=1;turn=0;stretch=false;anglesShown=false;yaw=-.65;pitch=.42;draw();};$('rotate').onclick=()=>{turn=(turn+90)%360;draw();};$('angles').onclick=()=>{anglesShown=!anglesShown;if(stage===0)stage=1;draw();};$('stretch').onclick=()=>{stop();stretch=!stretch;p=1;draw();};$('view-reset').onclick=()=>{auto=false;yaw=-.65;pitch=.42;draw();};$('auto-rotate').onclick=()=>{auto=!auto;if(auto&&!frame){last=null;frame=requestAnimationFrame(tick);}draw();};
const svg=$('diagram');svg.addEventListener('pointerdown',e=>{if(mode!=='volume')return;auto=false;drag={x:e.clientX,y:e.clientY,yaw,pitch};svg.setPointerCapture(e.pointerId);draw();});svg.addEventListener('pointermove',e=>{if(!drag)return;yaw=drag.yaw+(e.clientX-drag.x)*.009;pitch=M.clamp(drag.pitch+(e.clientY-drag.y)*.008,-1.1,1.1);draw();});for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,()=>{drag=null;});svg.addEventListener('keydown',e=>{if(mode!=='volume'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();auto=false;if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=M.clamp(pitch+.12,-1.1,1.1);if(e.key==='ArrowDown')pitch=M.clamp(pitch-.12,-1.1,1.1);draw();});
$('guide-open').onclick=()=>{stop();draw();$('guide').showModal();};$('guide-close').onclick=()=>$('guide').close();document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();draw();}});window.addEventListener('pagehide',stop);window.addEventListener('resize',draw);selectMode('triangles');
})();
