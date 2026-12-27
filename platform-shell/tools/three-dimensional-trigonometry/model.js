(function(root){
  'use strict';
  const rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI,int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[int(0,a.length-1)],f=n=>Number(n).toFixed(2),m=n=>Number.isInteger(n)?String(n):String(Number(n.toFixed(3)));
  const point=(x,y)=>({x,y}),line=(a,b,color='#55718b',dash='')=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="2.5"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
  const text=(p,s,color='#233f55',anchor='middle')=>`<text x="${p.x}" y="${p.y}" fill="${color}" font-size="14" font-family="Arial,sans-serif" font-weight="600" text-anchor="${anchor}" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">${s}</text>`;
  function angle(o,a,b,label){let u=Math.atan2(a.y-o.y,a.x-o.x),v=Math.atan2(b.y-o.y,b.x-o.x),d=v-u;while(d>Math.PI)d-=2*Math.PI;while(d< -Math.PI)d+=2*Math.PI;const r=29,p=point(o.x+r*Math.cos(u),o.y+r*Math.sin(u)),q=point(o.x+r*Math.cos(u+d),o.y+r*Math.sin(u+d)),mid=u+d/2;return `<path d="M ${p.x} ${p.y} A ${r} ${r} 0 0 ${d>0?1:0} ${q.x} ${q.y}" fill="none" stroke="#8b3db3" stroke-width="2"/>`+text(point(o.x+53*Math.cos(mid),o.y+53*Math.sin(mid)+4),label,'#8b3db3');}
  const svg=(content,label)=>`<div class="spatial-diagram"><svg viewBox="0 0 460 330" role="img" aria-label="${label}">${content}</svg></div>`;
  function elevationDiagram({distance,height,theta,depression=false,eye=0}){
    const O=point(75,265-eye*12),B=point(365,265),T=point(365,65),J=point(365,O.y),left=point(65,65);
    let s=line(point(45,265),point(405,265),'#8c9eaf')+line(B,T,'#df8425')+line(O,T,'#8b3db3')+line(O,J,'#078a98','6 4')+`<path d="M 351 ${O.y} L 351 ${O.y-14} L 365 ${O.y-14}" fill="none" stroke="#078a98" stroke-width="2"/>`;
    s+=text(point(220,293),`${distance} m`,'#078a98')+text(point(385,170),`${height} m`,'#ad5a10','start')+text(point(60,O.y+20),'O')+text(point(365,45),'T')+text(point(365,314),'B');
    if(eye){s+=line(point(75,265),O,'#df8425')+text(point(59,250),`${eye} m`,'#ad5a10','end')+text(point(350,O.y+19),'E');}
    if(depression){s+=line(T,left,'#078a98','6 4')+text(point(155,52),'horizontal','#078a98')+angle(T,left,O,theta);}
    else s+=angle(O,J,T,theta);
    return svg(s,'Right triangle showing '+(depression?'angle of depression from T to O':'angle of elevation from O to T')+(eye?' with observer eye height':''));
  }
  function cuboidDiagram({l,w,h,theta='θ',vertical=false,heightLabel}){
    const scale=Math.min(285/(l+.55*w),210/(h+.35*w)),project=(x,y,z)=>point(57+scale*(x+.55*y),270-scale*(z+.35*y)),P={A:project(0,0,0),B:project(l,0,0),C:project(l,w,0),D:project(0,w,0),E:project(0,0,h),F:project(l,0,h),G:project(l,w,h),H:project(0,w,h)};
    let s=`<polygon points="${['A','C','G'].map(k=>P[k].x+','+P[k].y).join(' ')}" fill="#eee4fa" fill-opacity=".55"/>`;
    for(const [a,b] of ['AB','BC','CD','DA','AE','BF','CG','DH','EF','FG','GH','HE'])s+=line(P[a],P[b],'#7f94a8',['CD','DA','DH'].includes(a+b)?'5 4':'');
    s+=line(P.A,P.C,'#078a98','7 4')+line(P.A,P.G,'#8b3db3')+line(P.C,P.G,'#df8425');
    const ca={x:P.A.x-P.C.x,y:P.A.y-P.C.y},len=Math.hypot(ca.x,ca.y),ux=ca.x/len,uy=ca.y/len;
    s+=`<path d="M ${P.C.x+ux*12} ${P.C.y+uy*12} l 0 -12 l ${-ux*12} ${-uy*12}" fill="none" stroke="#ad5a10" stroke-width="2"/>`;
    for(const [k,p] of Object.entries(P))s+=text(point(p.x+(k==='A'?-14:12),p.y+(k==='A'||k==='B'||k==='C'?17:-10)),k);
    s+=text(point((P.A.x+P.B.x)/2,297),`${l} m`,'#233f55')+text(point((P.B.x+P.C.x)/2+18,(P.B.y+P.C.y)/2+23),`${w} m`,'#233f55')+text(point(P.C.x+22,(P.C.y+P.G.y)/2),`${heightLabel||m(h)} m`,'#ad5a10','start');
    if(theta!==false)s+=vertical?angle(P.G,P.C,P.A,theta):angle(P.A,P.C,P.G,theta);
    else s+=text(point((P.A.x+P.G.x)/2-10,(P.A.y+P.G.y)/2-10),'AG = ?','#8b3db3');
    return svg(s,'Cuboid ABCDEFGH with highlighted right triangle ACG, base diagonal AC and space diagonal AG');
  }
  const frac=(a,b)=>`<span class="fraction"><span class="numerator">${a}</span><span class="denominator">${b}</span></span>`;
  function problem(prompt,diagram,answer,steps,data){return {question:`<div class="spatial-question">${diagram}<div class="spatial-prompt">${prompt}</div></div>`,answer,steps,data};}
  function generate(type,rng=Math.random){
    const int=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
    if(['elevation_height','elevation_distance','depression_angle','depression_distance','eye_height'].includes(type)){
      const d=int(12,85),theta=int(22,58),givenHeight=int(12,70),eye=type==='eye_height'?pick([1.5,1.6,1.7]):0;
      let h=d*Math.tan(rad(theta)),q,answer,steps,diagram;
      if(type==='elevation_height'||type==='eye_height'){
        q=eye?`An observer's eyes are ${eye} m above level ground. The observer stands ${d} m horizontally from a vertical tower and measures an angle of elevation of ${theta}° to its top T. Find the tower's full height.`:`From O on level ground, the angle of elevation to the top T of a vertical tower is ${theta}°. The horizontal distance OB is ${d} m. Find the tower's height BT.`;
        answer=f(h+eye)+' m';steps=[eye?'OE is horizontal; ET is the height above eye level.':'Triangle OBT is right-angled at B.','Relative to the angle at O: opposite = vertical height; adjacent = horizontal distance.',`tan ${theta}° = ${frac(eye?'ET':'BT',String(d))}`,`${eye?'ET':'BT'} = ${d} × tan ${theta}°`,`Use degree mode: tan ${theta}° ≈ ${Math.tan(rad(theta)).toFixed(6)}.`,`${eye?'ET':'BT'} ≈ ${h.toFixed(6)} m`,...(eye?[`BT = ET + ${eye}`,`BT ≈ ${h.toFixed(6)} + ${eye} = ${(h+eye).toFixed(6)} m`]:[]),`Round only the final result: ${answer}.`];
        diagram=elevationDiagram({distance:d,height:'?',theta:theta+'°',eye});
      }else if(type==='depression_angle'){
        h=givenHeight;const a=deg(Math.atan(h/d));answer=f(a)+'°';q=`A lookout T is ${h} m vertically above level ground. A marker O is ${d} m horizontally from the foot B. Find the angle of depression from T to O.`;
        steps=['The horizontal through T is parallel to OB.','The angle of depression equals the angle of elevation at O (alternate angles).',`tan θ = ${frac(String(h),String(d))}`,`θ = tan⁻¹(${frac(String(h),String(d))})`,`Use inverse tangent in degree mode: θ ≈ ${a.toFixed(6)}°`,`Round to 2 decimal places: ${answer}.`];diagram=elevationDiagram({distance:d,height:h,theta:'θ',depression:true});
      }else{
        h=givenHeight;const dist=h/Math.tan(rad(theta));answer=f(dist)+' m';const dep=type==='depression_distance';q=dep?`From the top T of a vertical ${h} m cliff, the angle of depression to a boat O is ${theta}°. The water surface is horizontal. Find the horizontal distance from the boat to the foot B of the cliff.`:`A vertical mast BT is ${h} m high. From O on level ground, the angle of elevation to T is ${theta}°. Find the horizontal distance OB.`;
        steps=[...(dep?['The horizontal through T is parallel to OB.','The angle of elevation at O is also '+theta+'° (alternate angles).']:['Triangle OBT is right-angled at B.']),`tan ${theta}° = ${frac(String(h),'OB')}`,`OB × tan ${theta}° = ${h}`,`OB = ${frac(String(h),'tan '+theta+'°')}`,`OB ≈ ${dist.toFixed(6)} m`,`Round the horizontal distance to 2 decimal places: ${answer}.`];diagram=elevationDiagram({distance:'?',height:h,theta:theta+'°',depression:dep});
      }
      return problem(q+' Give your answer to 2 decimal places.',diagram,answer,steps,{type,d,h,theta,eye});
    }
    if(type==='two_observers'){
      const h=int(20,65),near=int(15,40),gap=int(12,35),far=near+gap,a=deg(Math.atan(h/near)),b=deg(Math.atan(h/far));
      const O=point(80,270),N=point(210,270),B=point(370,270),T=point(370,65);
      const diagram=svg(line(O,B,'#078a98')+line(B,T,'#df8425')+line(O,T,'#8b3db3')+line(N,T,'#2563eb')+angle(N,B,T,'α')+angle(O,B,T,'β')+text(point(145,299),gap+' m')+text(point(290,299),near+' m')+text(point(399,165),h+' m')+text(point(70,285),'P')+text(point(204,285),'Q')+text(point(370,316),'B')+text(point(370,45),'T')+'<path d="M 356 270 L 356 256 L 370 256" fill="none" stroke="#078a98" stroke-width="2"/>','Two observers P and Q on a straight horizontal line from a tower, with Q nearer the tower');
      return problem(`A vertical tower BT is ${h} m high. Observers P and Q stand on a straight, level path on the same side of B. Q is ${near} m from B and P is ${gap} m farther away. Find the angles of elevation α at Q and β at P. Give both to 2 decimal places.`,diagram,`α = ${f(a)}°; β = ${f(b)}°`,[`PB = PQ + QB = ${gap} + ${near} = ${far} m.`,`In right triangle QBT, tan α = ${frac(String(h),String(near))}`,`α = tan⁻¹(${frac(String(h),String(near))}) ≈ ${a.toFixed(6)}°`,`In right triangle PBT, tan β = ${frac(String(h),String(far))}`,`β = tan⁻¹(${frac(String(h),String(far))}) ≈ ${b.toFixed(6)}°`,`α = ${f(a)}° and β = ${f(b)}°.`,`Check: the nearer observer has the larger angle.`],{type,h,near,gap});
    }
    const l=int(5,16),w=int(4,12),height=int(5,18),base=Math.hypot(l,w),theta=int(24,56),h=type==='height_3d'?base*Math.tan(rad(theta)):height,space=Math.hypot(base,h),alpha=deg(Math.atan(h/base)),vertical=type==='angle_vertical';let answer,extra,q;
    const steps=['ABCD is the rectangular base; CG is vertical.','First use right triangle ABC to find the base diagonal AC.',`AC² = AB² + BC² = ${l}² + ${w}² = ${l*l+w*w}`,`AC = √${l*l+w*w} ≈ ${base.toFixed(6)} m. Keep the square root unrounded in the next calculation.`,'Now use right triangle ACG, right-angled at C.'];
    if(type==='space_diagonal'){answer=f(space)+' m';q='Find the length of the space diagonal AG.';extra=[`AG² = AC² + CG² = ${l*l+w*w} + ${h}² = ${l*l+w*w+h*h}`,`AG = √${l*l+w*w+h*h} ≈ ${space.toFixed(6)} m`,`AG ≈ ${answer}.`];}
    else if(type==='height_3d'){answer=f(h)+' m';q=`The angle between AG and the base plane ABCD is ${theta}°. Find the vertical height CG.`;extra=[`The projection of AG onto the base is AC, so ∠GAC = ${theta}°.`,`tan ${theta}° = ${frac('CG','AC')}`,`CG = AC × tan ${theta}°`,`CG = √${l*l+w*w} × tan ${theta}° ≈ ${h.toFixed(6)} m`,`CG ≈ ${answer}.`];}
    else if(vertical){const value=90-alpha;answer=f(value)+'°';q='Find the angle between the space diagonal AG and the vertical edge CG (∠AGC).';extra=['At G, opposite = AC and adjacent = CG.',`tan θ = ${frac('AC','CG')} = ${frac('√'+(l*l+w*w),String(h))}`,`θ = tan⁻¹(${frac('√'+(l*l+w*w),String(h))}) ≈ ${value.toFixed(6)}°`,`θ ≈ ${answer}.`];}
    else{answer=f(alpha)+'°';q='Find the angle between the space diagonal AG and the base plane ABCD.';extra=['The projection of AG onto the base is AC. The required angle is ∠GAC.',`tan θ = ${frac('CG','AC')} = ${frac(String(h),'√'+(l*l+w*w))}`,`θ = tan⁻¹(${frac(String(h),'√'+(l*l+w*w))}) ≈ ${alpha.toFixed(6)}°`,`θ ≈ ${answer}.`];}
    return problem(`ABCDEFGH is a cuboid. AB = ${l} m and BC = ${w} m.${type==='height_3d'?'':` CG = ${height} m.`} ${q} Give your answer to 2 decimal places.`,cuboidDiagram({l,w,h,theta:type==='space_diagonal'?false:type==='height_3d'?theta+'°':'θ',vertical,heightLabel:type==='height_3d'?'?':null}),answer,[...steps,...extra],{type,l,w,h,base,space,alpha,theta});
  }
  root.KaizenSpatialTrig={generate,cuboidDiagram};
})(typeof window==='undefined'?globalThis:window);
