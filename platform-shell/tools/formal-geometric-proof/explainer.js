(function(){
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const definitions=[
 ['triangle-sum','Triangle angles sum to 180°','Theorem proof','Parallel-line angle facts; angles on a straight line.'],
 ['isosceles-theorem','Why isosceles base angles are equal','Theorem proof','A segment has a midpoint; SSS congruence; corresponding angles of congruent triangles.'],
 ['reason_cyclic','Why opposite cyclic angles sum to 180°','Theorem proof','The inscribed-angle theorem: an angle at the circumference is half its intercepted arc.'],
 ['reason_parallel','Alternate interior angles','Using an established theorem','Alternate interior angles are equal when a transversal crosses parallel lines.'],
 ['reason_tangent','A tangent and its radius','Using an established theorem','The tangent–radius theorem. This demonstration applies that theorem; it does not derive it.'],
 ['congruence_sas','Congruence: side–angle–side','Congruence demonstration','SAS is an accepted congruence criterion. Check that the angle lies between the two given sides.'],
 ['congruence_asa','Congruence: angle–side–angle','Congruence demonstration','ASA is an accepted congruence criterion. Check the side between the two given angles.'],
 ['similarity_aa','Similarity: angle–angle','Similarity demonstration','AA is an accepted similarity criterion. Equal angles establish shape, not equal size.'],
 ['cpctc_conclusion','Proving corresponding sides equal','Deductive proof','SAS congruence; corresponding parts of congruent triangles are equal.'],
 ['parallel_triangle_chain','Parallel lines and a triangle','Worked proof','Alternate interior angles; triangle angle sum.'],
 ['isosceles_chain','Finding isosceles base angles','Worked proof','Isosceles base-angle theorem; triangle angle sum.'],
 ['circle_chain','An angle at the centre','Worked proof','The central angle is twice the inscribed angle intercepting the same arc.'],
 ['two_column_circle','Finding an opposite cyclic angle','Worked proof','Opposite angles of a cyclic quadrilateral are supplementary.']
];
function custom(type){
 if(type==='triangle-sum')return{givens:['ABC is a triangle in the Euclidean plane.'],prove:'∠ABC + ∠BCA + ∠BAC = 180°',rows:[
 {statement:'Draw DE through A, parallel to BC.',reason:'A parallel to BC can be constructed through A.'},
 {statement:'∠DAB = ∠ABC = α',reason:'Alternate interior angles on DE ∥ BC.'},
 {statement:'∠CAE = ∠BCA = β',reason:'Alternate interior angles on DE ∥ BC.'},
 {statement:'∠DAB + ∠BAC + ∠CAE = 180°',reason:'The three adjacent angles form the straight angle DAE.'},
 {statement:'∠ABC + ∠BAC + ∠BCA = 180°',reason:'Replace the two outer angles by their equal alternate angles.'}]};
 return{givens:['AB = AC in triangle ABC.'],prove:'∠ABC = ∠BCA',rows:[
 {statement:'Let D be the midpoint of BC. Join A to D.',reason:'A segment has a midpoint; joining two points gives a segment.'},
 {statement:'AB = AC',reason:'Given.'},
 {statement:'BD = DC',reason:'D is the midpoint of BC.'},
 {statement:'AD = AD',reason:'The two triangles share the same side.'},
 {statement:'△ABD ≅ △ACD',reason:'SSS: all three corresponding side pairs are equal.'},
 {statement:'∠ABD = ∠ACD',reason:'Corresponding angles in congruent triangles are equal.'},
 {statement:'∠ABC = ∠BCA',reason:'D lies between B and C, so BD and BC are the same ray, and CD and CB are the same ray.'}]};
}
function construction(type,n){
 const iso=type==='isosceles-theorem';
 const base=iso?'100,250 200,50 300,250':'100,230 200,70 350,230';
 const texts=iso?'<text x="200" y="32">A</text><text x="83" y="270">B</text><text x="317" y="270">C</text>':'<text x="200" y="51">A</text><text x="83" y="249">B</text><text x="367" y="249">C</text><text x="126" y="220">α</text><text x="319" y="220">β</text><text x="206" y="112">γ</text>';
 let extra='';if(n>0)extra=iso?'<line x1="200" y1="50" x2="200" y2="250" stroke-dasharray="7 5"/><text x="200" y="274">D</text>':'<line x1="30" y1="70" x2="405" y2="70"/><text x="30" y="51">D</text><text x="405" y="51">E</text>';
 if(!iso&&n>=2)extra+='<text x="160" y="90" fill="#c86b25">α</text>';
 if(!iso&&n>=3)extra+='<text x="247" y="90" fill="#c86b25">β</text>';
 if(iso){extra+='<path d="M144 147 l12 6 M244 153 l12 -6"/>';if(n>=3)extra+='<path d="M146 244 v12 M154 244 v12 M246 244 v12 M254 244 v12"/>';}
 return '<svg viewBox="0 0 440 300" role="img" aria-label="'+(iso?'Isosceles triangle with midpoint construction revealed during the proof':'Triangle with a parallel line constructed through its top vertex')+'"><g stroke="#285d7b" stroke-width="2.2" fill="none"><polygon points="'+base+'" fill="#edf6fa"/>'+extra.replace(/<text[\s\S]*?<\/text>/g,'')+'</g><g fill="#285d7b" font-family="Arial,sans-serif" font-size="17" text-anchor="middle">'+texts+(extra.match(/<text[\s\S]*?<\/text>/g)||[]).join('')+'</g></svg>';
}
const lessons=definitions.map(d=>({id:d[0],title:d[1],kind:d[2],depends:d[3],q:['triangle-sum','isosceles-theorem'].includes(d[0])?custom(d[0]):window.KaizenProofModel.create(d[0])}));
const requestedProof=new URLSearchParams(location.search).get('proof');
let lesson=lessons.find(l=>l.id===requestedProof)||lessons[0],step=0,timer=null,frame=null,shown=0;
const shape={x:280,y:130};
$('proof-choice').innerHTML=lessons.map(l=>'<option value="'+l.id+'">'+esc(l.title)+'</option>').join('');$('proof-choice').value=lesson.id;
const visualWords={
 'triangle-sum':['Draw a line parallel to the base.','Move the orange angle to the top.','Move the blue angle into the other gap.','The three colours fill a straight angle.','Change the triangle. The angles still fit.'],
 'isosceles-theorem':['Split the triangle down the middle.','The two outer sides are equal.','The base is split into equal lengths.','Fold one half towards the other.','The two halves fit exactly.','Their base angles match too.','Equal sides give equal base angles.'],
 'reason_cyclic':['Trace the arc opposite the first angle.','Trace the arc opposite the other angle.','Together, the arcs make a full circle.','Half a full turn is a straight angle.'],
 'reason_parallel':['Keep the two lines parallel.','Turn and slide the coloured angle into its matching space.'],
 'reason_tangent':['The radius reaches the touching point.','The radius meets the tangent squarely.','The angle at contact is a right angle.'],
 'congruence_sas':['Match the first coloured sides.','Match the second coloured sides.','Check the angle between those sides.','Turn or flip the triangle: the whole shape fits.'],
 'congruence_asa':['Match the side between the angles.','Match the first angle.','Match the other angle.','The triangles fit exactly.'],
 'similarity_aa':['Match the first angle.','Match the second angle.','The shape matches, even when the size changes.'],
 'cpctc_conclusion':['Match the first sides.','Match the second sides.','Match the angle between them.','The triangles fit exactly.','The remaining sides must match too.'],
 'parallel_triangle_chain':['Notice the parallel lines.','Move the matching angle into the triangle.','The orange angle keeps its size.','The three triangle angles make a straight angle.','Two angles are known. Find the gap.','The remaining angle completes 180°.'],
 'isosceles_chain':['Two sides have equal lengths.','Fold the halves to match the base angles.','The three angles make 180°.','Share the remaining angle equally.','Both base angles have the same size.'],
 'circle_chain':['Both angles look at the same arc.','The angle at the centre is twice as large.','Double the angle at the edge.'],
 'two_column_circle':['All four corners lie on the circle.','Opposite angles share a total of 180°.','One angle is known. Find the remaining part.','The two opposite angles complete 180°.']
};
function pause(){if(frame&&window.cancelAnimationFrame)cancelAnimationFrame(frame);frame=null;clearInterval(timer);timer=null;$('play').textContent='▶ Play';$('play').setAttribute('aria-pressed','false');}
function render(){
 const q=lesson.q,row=q.rows[step-1];$('lesson-title').textContent=lesson.title;$('kind').textContent=lesson.kind;$('dependencies').textContent='Starting facts: '+lesson.depends;
 $('givens').innerHTML=q.givens.map(g=>'<li>'+esc(g)+'</li>').join('');$('goal').textContent=q.prove;
 drawVisual(step); $('shape-controls').hidden=lesson.id!=='triangle-sum';$('motion-position').max=q.rows.length*100;$('motion-position').value=step*100;
 if(row){const names=(row.statement.match(/[A-Z]/g)||[]);$('diagram').querySelectorAll('text').forEach(t=>{if(names.includes(t.textContent.trim()))t.classList.add('focused');});}
 $('stage').textContent=step?'Step '+step+' of '+q.rows.length:'Look at the shape';
 $('current').innerHTML=row?'<strong>'+esc((visualWords[lesson.id]||[])[step-1]||row.statement)+'</strong><p>'+esc(lesson.id==='triangle-sum'?(step===1?'A parallel line gives us a place to compare the angles.':step<=3?'Alternate angles between parallel lines are equal.':'Angles on a straight line add up to 180°.'):row.reason)+'</p>':'<strong>What can you notice?</strong><p>Look for matching colours. Move through the animation to see how the parts fit.</p>';
 $('chain').innerHTML=q.rows.slice(0,step).map((r,i)=>'<li><span>'+(i+1)+'</span><div>'+esc(r.statement)+'<small>'+esc(r.reason)+'</small></div></li>').join('');
 $('chain').scrollTop=$('chain').scrollHeight;$('conclusion').textContent=step===q.rows.length?'✓ The claim follows from the givens and the reasons above.':'';
 $('back').disabled=step===0;$('restart').disabled=step===0;$('next').disabled=step===q.rows.length;$('count').textContent=step+' / '+q.rows.length;$('progress').max=q.rows.length;$('progress').value=step;
}
function drawVisual(n){
 shown=n;
 if(lesson.id==='triangle-sum'){const v=window.KaizenProofMotion.triangle(n,shape);$('diagram').innerHTML=v.svg;$('live-sum').textContent=n>=3?v.sum:'Three angles. One straight line.';}
 else if(lesson.id==='isosceles-theorem'){
 const svg=construction(lesson.id,Math.floor(n)),t=Math.max(0,Math.min(1,(n-3)/2)),fold=Math.cos(Math.PI*t);
 const overlay='<g aria-hidden="true"><polygon points="200,50 100,250 200,250" fill="#e88424" fill-opacity=".22"/><polygon points="200,50 300,250 200,250" fill="#198fb2" fill-opacity=".22"/>'+(n>=3?'<g transform="translate(200 0) scale('+fold+' 1) translate(-200 0)"><polygon points="200,50 100,250 200,250" fill="#e88424" fill-opacity=".65" stroke="#d57219" stroke-width="3"/></g>':'')+'</g>';
 $('diagram').innerHTML=svg.replace('</svg>',overlay+'</svg>');$('live-sum').textContent=n>=5?'The halves match. So do their base angles.':'Two equal sides. Two matching halves.';
 }else{$('diagram').innerHTML=window.KaizenProofMotion.enhance(window.KaizenProofDiagrams.render(lesson.q),lesson.q,n);$('live-sum').textContent='Follow the matching colours.';}
}
function animateTo(from,to){
 if(frame&&window.cancelAnimationFrame)cancelAnimationFrame(frame);
 if(!window.requestAnimationFrame||window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){drawVisual(to);return;}
 drawVisual(from);let start;function tick(now){if(start===undefined)start=now;const p=Math.min(1,(now-start)/1600),ease=p*p*(3-2*p);drawVisual(from+(to-from)*ease);$('motion-position').value=shown*100;if(p<1)frame=requestAnimationFrame(tick);else frame=null;}frame=requestAnimationFrame(tick);
}
function move(delta){pause();const from=shown;step=Math.max(0,Math.min(lesson.q.rows.length,step+delta));render();animateTo(from,step);}
function play(){if(timer){pause();return;}if(step===lesson.q.rows.length)step=0;render();$('play').textContent='Ⅱ Pause';$('play').setAttribute('aria-pressed','true');timer=setInterval(()=>{const from=shown;step++;render();animateTo(from,step);if(step===lesson.q.rows.length){clearInterval(timer);timer=null;$("play").textContent="▶ Play";$("play").setAttribute("aria-pressed","false");}},5500);}
$('proof-choice').addEventListener('change',e=>{pause();lesson=lessons.find(l=>l.id===e.target.value);step=0;render();});$('next').onclick=()=>move(1);$('back').onclick=()=>move(-1);$('restart').onclick=()=>{pause();step=0;render();};$('play').onclick=play;
$('motion-position').addEventListener('input',e=>{pause();const n=Number(e.target.value)/100;step=Math.floor(n);render();drawVisual(n);e.target.value=n*100;});
function reshape(){pause();shape.x=Number($('shape-x').value);shape.y=340-Number($('shape-height').value);drawVisual(step);}
$('shape-x').oninput=reshape;$('shape-height').oninput=reshape;
let dragging=false,dragBox=null;
$('diagram').addEventListener('pointerdown',e=>{if(e.target.id!=='apex-handle')return;e.preventDefault();pause();dragging=true;dragBox=$('diagram').querySelector('svg').getBoundingClientRect();});
window.addEventListener('pointermove',e=>{if(!dragging)return;const scale=Math.min(dragBox.width/600,dragBox.height/440),ox=dragBox.left+(dragBox.width-600*scale)/2,oy=dragBox.top+(dragBox.height-440*scale)/2;shape.x=Math.max(170,Math.min(420,(e.clientX-ox)/scale));shape.y=Math.max(95,Math.min(220,(e.clientY-oy)/scale));$('shape-x').value=shape.x;$('shape-height').value=340-shape.y;drawVisual(step);});window.addEventListener('pointerup',()=>dragging=false);window.addEventListener('pointercancel',()=>dragging=false);
$('diagram').addEventListener('keydown',e=>{if(e.target.id!=='apex-handle'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();pause();shape.x=Math.max(170,Math.min(420,shape.x+(e.key==='ArrowLeft'?-5:e.key==='ArrowRight'?5:0)));shape.y=Math.max(95,Math.min(220,shape.y+(e.key==='ArrowUp'?-5:e.key==='ArrowDown'?5:0)));drawVisual(step);$('apex-handle').focus();});
window.KaizenLessonExplorerBridge=Object.freeze({pause:()=>{pause();dragging=false;dragBox=null;}});
document.addEventListener('keydown',e=>{if(/^(SELECT|BUTTON|INPUT|TEXTAREA|SUMMARY)$/.test(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.code==='Space'){e.preventDefault();play();}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});render();
})();
