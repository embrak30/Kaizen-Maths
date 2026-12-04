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
let lesson=lessons[0],step=0,timer=null;
$('proof-choice').innerHTML=lessons.map(l=>'<option value="'+l.id+'">'+esc(l.title)+'</option>').join('');
function pause(){clearInterval(timer);timer=null;$('play').textContent='▶ Play';$('play').setAttribute('aria-pressed','false');}
function render(){
 const q=lesson.q,row=q.rows[step-1];$('lesson-title').textContent=lesson.title;$('kind').textContent=lesson.kind;$('dependencies').textContent='Starting facts: '+lesson.depends;
 $('givens').innerHTML=q.givens.map(g=>'<li>'+esc(g)+'</li>').join('');$('goal').textContent=q.prove;
 $('diagram').innerHTML=['triangle-sum','isosceles-theorem'].includes(lesson.id)?construction(lesson.id,step):window.KaizenProofDiagrams.render(q);
 if(row){const names=(row.statement.match(/[A-Z]/g)||[]);$('diagram').querySelectorAll('text').forEach(t=>{if(names.includes(t.textContent.trim()))t.classList.add('focused');});}
 $('stage').textContent=step?'Step '+step+' of '+q.rows.length:'Start with the givens';
 $('current').innerHTML=row?'<strong>'+esc(row.statement)+'</strong><p>'+esc(row.reason)+'</p>':'<strong>What do we know?</strong><p>Read the givens. Locate each fact on the diagram, then identify what we need to prove.</p>';
 $('chain').innerHTML=q.rows.slice(0,step).map((r,i)=>'<li><span>'+(i+1)+'</span><div>'+esc(r.statement)+'<small>'+esc(r.reason)+'</small></div></li>').join('');
 $('chain').scrollTop=$('chain').scrollHeight;$('conclusion').textContent=step===q.rows.length?'✓ The claim follows from the givens and the reasons above.':'';
 $('back').disabled=step===0;$('restart').disabled=step===0;$('next').disabled=step===q.rows.length;$('count').textContent=step+' / '+q.rows.length;$('progress').max=q.rows.length;$('progress').value=step;
}
function move(delta){pause();step=Math.max(0,Math.min(lesson.q.rows.length,step+delta));render();}
function play(){if(timer){pause();return;}if(step===lesson.q.rows.length)step=0;render();$('play').textContent='Ⅱ Pause';$('play').setAttribute('aria-pressed','true');timer=setInterval(()=>{step++;render();if(step===lesson.q.rows.length)pause();},5500);}
$('proof-choice').addEventListener('change',e=>{pause();lesson=lessons.find(l=>l.id===e.target.value);step=0;render();});$('next').onclick=()=>move(1);$('back').onclick=()=>move(-1);$('restart').onclick=()=>{pause();step=0;render();};$('play').onclick=play;
document.addEventListener('keydown',e=>{if(/^(SELECT|BUTTON|INPUT|TEXTAREA|SUMMARY)$/.test(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();move(1);}if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.code==='Space'){e.preventDefault();play();}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});render();
})();
