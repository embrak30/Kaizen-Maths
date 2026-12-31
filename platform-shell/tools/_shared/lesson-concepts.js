/* Shared question-first concept stages. Existing lesson models and explanations stay authored. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route=()=>root.location.pathname.split('/').filter(Boolean).at(-2);
function content(slug){const authored=root.KaizenLessonConceptContent.data[slug];if(authored)return authored;const similarity=['scale-drawings-lesson','similar-lengths-lesson','similar-area-lesson','similar-volume-lesson','similarity-problems-lesson'],transformations=['translation-lesson','reflection-lesson','rotation-lesson','enlargement-lesson','combined-transformations-lesson'];const index=similarity.includes(slug)?similarity.indexOf(slug):transformations.indexOf(slug);return index<0?null:root.KaizenGeometryConcepts?.config(similarity.includes(slug)?'similarity':'transformations',index+1); }
const rect=(x,y,w,h,fill='#eee3f8')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#693395" stroke-width="2"/>';
const line=(x,y,a,b,dash=false)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none" stroke="#253d52" stroke-width="2"'+(dash?' stroke-dasharray="5 4"':'')+'/>';
const poly=ps=>'<polygon points="'+ps.map(p=>p.join(',')).join(' ')+'" fill="#eee3f8" stroke="#693395" stroke-width="2"/>';
const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+esc(t)+'</text>';
const dot=(x,y,c='#923bb0')=>'<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'"/>';
function dots(n,x=45,y=65,columns=6){return Array.from({length:n},(_,i)=>dot(x+(i%columns)*28,y+Math.floor(i/columns)*28)).join('');}
function bar(n,selected,y=60,w=240,x=40){return Array.from({length:n},(_,i)=>rect(x+i*w/n,y,w/n,32,i<selected?'#e98e28':'#fff')).join('');}
const arrow=(x,y,t)=>text(x,y,t);
const box=(w=90,h=65,d=30,rise=25)=>{const x=105,y=60;return rect(x,y,w,h)+poly([[x,y],[x+d,y-rise],[x+w+d,y-rise],[x+w,y]])+poly([[x+w,y],[x+w+d,y-rise],[x+w+d,y+h-rise],[x+w,y+h]])+line(x+d,y-rise,x+d,y+h-rise,true)+line(x+d,y+h-rise,x+w+d,y+h-rise,true)+line(x+d,y+h-rise,x,y+h,true);};
const triangle=()=>poly([[80,145],[240,145],[80,25]]);
function grid(w,h){let b=rect(70,30,180,120,'#fff');for(let i=1;i<w;i++)b+=line(70+180*i/w,30,70+180*i/w,150);for(let i=1;i<h;i++)b+=line(70,30+120*i/h,250,30+120*i/h);return b;}
const fractionKinds=new Set(['half','unequal-half','three-fifths','equivalent','compare-fifths','three-quarters','three-eighths','half-quarters','reverse-quarter','quarter-change','half-groups','fraction-stages','percent','ratio']);
const graphicNames=['shape-sort','five-spread','matching','ten-frame','tens','join','take','part-whole','exchange','two-stage','groups','unequal-groups','array','broken-array','remainder','clock','scale','triangle','curved-triangle','square','rectangle','rhombus','cube','cuboid','cylinder','twenty',...fractionKinds,'decimal','decimal-product','area-grid','rectangle-grid','triangle-height','compound','floor','prism','net','cone','right-triangle','ladder','point-angles','triangle-angles','parallel','hexagon','irregular-hexagon','circle','labelled-triangle','elevation','space-diagonal'];
function graphic(kind){if(!kind)return '';let b='';
 if(kind==='shape-sort')b=rect(24,60,65,65)+poly([[125,125],[195,125],[160,55]])+'<circle cx="260" cy="93" r="33" fill="#eee3f8" stroke="#693395" stroke-width="2"/>';
 else if(kind==='five-spread')b=[35,90,150,215,285].map(x=>dot(x,90)).join('');
 else if(kind==='matching')b=dots(5,45,50,5)+[35,90,150,215,285].map(x=>dot(x,125,'#d96621')).join('')+text(160,170,'5 in each row');
 else if(kind==='ten-frame')b=Array.from({length:10},(_,i)=>rect(60+(i%5)*40,40+Math.floor(i/5)*40,40,40,'#fff')).join('')+Array.from({length:7},(_,i)=>dot(80+(i%5)*40,60+Math.floor(i/5)*40)).join('');
 else if(kind==='tens'||kind==='exchange')b=rect(65,40,25,100)+rect(115,40,25,100)+Array.from({length:9},(_,i)=>line(65,50+10*i,90,50+10*i)+line(115,50+10*i,140,50+10*i)).join('')+dots(kind==='tens'?3:12,185,55,3)+text(100,165,'2 tens')+text(220,165,kind==='tens'?'3 ones':'12 ones');
 else if(kind==='join'||kind==='take')b=dots(5,40,65,5)+dots(3,205,65,3)+text(160,65,kind==='join'?'+':'')+(kind==='take'?line(192,45,280,85):'')+text(160,145,kind==='join'?'two parts':'eight before; three leave');
 else if(kind==='part-whole'||kind==='twenty')b=bar(1,0,45)+rect(40,100,kind==='twenty'?96:150,32,'#e98e28')+rect(kind==='twenty'?136:190,100,kind==='twenty'?144:90,32,'#fff')+text(160,37,kind==='twenty'?'20':'8')+text(kind==='twenty'?85:110,125,kind==='twenty'?'8':'5')+text(235,125,'?');
 else if(kind==='two-stage')b=bar(12,12,35)+text(160,25,'12 at the start')+bar(7,7,100,140)+text(235,122,'then + 4');
 else if(kind==='groups'||kind==='unequal-groups')b=Array.from({length:3},(_,j)=>rect(20+j*100,35,80,85,'#fff')+dots(kind==='unequal-groups'&&j===2?3:4,45+j*100,60,2)).join('');
 else if(kind==='array'||kind==='broken-array')b=dots(kind==='array'?12:11,100,50,4);
 else if(kind==='remainder')b=Array.from({length:3},(_,j)=>rect(10+j*90,35,80,92,'#fff')+dots(5,30+j*90,55,2)).join('')+dot(292,60,'#d96621')+dot(292,100,'#d96621');
 else if(fractionKinds.has(kind)){
  const settings={'half':[2,1],'three-fifths':[5,3],'three-quarters':[4,3],'three-eighths':[8,3],'reverse-quarter':[4,3],'quarter-change':[4,4],'percent':[4,1]};
  if(kind==='unequal-half')b=rect(40,65,160,40,'#e98e28')+rect(200,65,80,40,'#fff');
  else if(kind==='equivalent'||kind==='half-quarters')b=bar(2,1,40)+bar(4,2,110);
  else if(kind==='compare-fifths')b=bar(5,3,40)+bar(5,2,110);
  else if(kind==='half-groups')b=bar(6,6,65)+text(160,145,'six half-metre pieces');
  else if(kind==='fraction-stages')b=bar(2,1,35)+bar(2,1,110,120)+text(225,135,'new whole');
  else if(kind==='ratio')b=Array.from({length:5},(_,i)=>rect(40+48*i,65,48,32,i<2?'#dc4735':'#f2c51c')).join('')+text(88,135,'2 red')+text(205,135,'3 yellow');
  else {const [n,a]=settings[kind];b=bar(n,a,65)+(kind==='reverse-quarter'?text(130,145,'three parts = 12'):kind==='percent'?text(160,145,'one of four equal parts'):text(160,145,'same-sized whole'));}
 }
 else if(kind==='clock'){b='<circle cx="160" cy="90" r="65" fill="#fff" stroke="#693395" stroke-width="3"/>';for(let i=1;i<=12;i++){const a=i*Math.PI/6;b+=text(160+54*Math.sin(a),96-54*Math.cos(a),i);}b+=line(160,90,210,90)+line(160,90,160+30*Math.sin(67.5*Math.PI/180),90-30*Math.cos(67.5*Math.PI/180))+dot(160,90);}
 else if(kind==='scale'){b=line(40,100,280,100);for(let i=0;i<6;i++)b+=line(40+48*i,85,40+48*i,115);b+=text(40,140,'0')+text(280,140,'10')+text(160,55,'five equal intervals');}
 else if(kind==='triangle')b=poly([[65,130],[255,120],[165,35]]);
 else if(kind==='curved-triangle')b='<path d="M65 130L165 35Q285 50 255 130Z" fill="#eee3f8" stroke="#693395" stroke-width="3"/>';
 else if(kind==='square')b=poly([[160,10],[240,90],[160,170],[80,90]]);
 else if(kind==='rectangle')b=rect(55,50,210,80);
 else if(kind==='rhombus')b=poly([[45,90],[160,40],[275,90],[160,140]]);
 else if(kind==='cube'||kind==='cuboid')b=kind==='cube'?box(80,80,25,25):box(90,45,35,25);
 else if(kind==='cylinder')b='<path d="M95 50V130C95 155 225 155 225 130V50" fill="#eee3f8" stroke="#693395" stroke-width="2"/><ellipse cx="160" cy="50" rx="65" ry="20" fill="#fff" stroke="#693395" stroke-width="2"/>'+line(160,50,225,50)+text(195,40,'r')+line(240,50,240,130)+text(257,95,'h');
 else if(kind==='decimal'||kind==='decimal-product')b=text(160,35,'ones     tenths     hundredths')+line(115,45,115,155)+line(210,45,210,155)+text(65,85,kind==='decimal'?'1':'0')+text(160,85,kind==='decimal'?'2':'4')+text(260,85,'0')+text(160,145,kind==='decimal'?'2 tenths = 20 hundredths':'four tenths');
 else if(kind==='area-grid'||kind==='rectangle-grid')b=grid(kind==='area-grid'?4:6,kind==='area-grid'?3:4);
 else if(kind==='floor')b=grid(5,4);
 else if(kind==='triangle-height')b=poly([[60,140],[260,140],[160,65]])+line(160,65,160,140,true)+line(160,128,172,128)+line(172,128,172,140)+text(160,165,'base 8')+text(144,108,'3')+text(222,92,'5');
 else if(kind==='compound')b=rect(40,45,120,80)+rect(160,45,120,80)+line(160,45,160,125,true)+text(160,155,'shared edge is inside');
 else if(kind==='prism')b=poly([[55,130],[135,130],[55,60]])+poly([[55,60],[160,25],[240,95],[135,130]])+poly([[135,130],[240,95],[160,25]])+line(55,130,160,95,true)+line(160,95,160,25,true)+text(105,157,'cross-section');
 else if(kind==='net'){for(const [x,y] of [[120,10],[80,50],[120,50],[160,50],[120,90],[120,130]])b+=rect(x,y,40,40);}
 else if(kind==='cone')b='<path d="M75 140L160 25L245 140Q160 180 75 140Z" fill="#eee3f8" stroke="#693395" stroke-width="2"/><ellipse cx="160" cy="140" rx="85" ry="20" fill="#fff" stroke="#693395" stroke-width="2"/>'+line(160,25,160,140,true)+line(160,140,245,140)+text(144,93,'4')+text(211,82,'5')+text(200,134,'3');
 else if(kind==='right-triangle'||kind==='ladder')b=(kind==='ladder'?poly([[80,145],[170,145],[80,25]]):triangle())+line(80,131,94,131)+line(94,131,94,145)+text(kind==='ladder'?125:160,169,kind==='ladder'?'3 m':'4')+text(60,90,kind==='ladder'?'h':'3')+text(kind==='ladder'?141:170,kind==='ladder'?75:72,kind==='ladder'?'5 m':'5')+(kind==='right-triangle'?text(210,132,'θ'):'');
 else if(kind==='point-angles')b=line(160,90,260,90)+line(160,90,160,20)+line(160,90,75,140)+text(188,63,'90°')+text(115,80,'120°')+text(177,130,'150°');
 else if(kind==='triangle-angles'){const a=50*Math.PI/180,beta=70*Math.PI/180,len=180*Math.sin(beta)/Math.sin(Math.PI/3),apex=[60+len*Math.cos(a),165-len*Math.sin(a)];b=poly([[60,165],[240,165],apex])+text(91,150,'50°')+text(220,147,'70°')+text(apex[0],apex[1]+32,'60°')+line(240,165,305,165)+text(276,145,'110°');}
 else if(kind==='parallel')b=line(40,55,280,55)+line(40,135,280,135)+line(160-115/Math.tan(70*Math.PI/180),170,160+45/Math.tan(70*Math.PI/180),10)+text(175,85,'110°')+text(160,124,'70°')+text(230,40,'parallel')+text(230,159,'parallel');
 else if(kind==='hexagon'||kind==='irregular-hexagon'){const ps=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return [160+(kind==='irregular-hexagon'&&i===2?45:75)*Math.cos(a),90+75*Math.sin(a)];});b=poly(ps);}
 else if(kind==='circle'){const a=40*Math.PI/180,O=[160,90],A=[160-70*Math.sin(a),90+70*Math.cos(a)],B=[160+70*Math.sin(a),90+70*Math.cos(a)],P=[160,20];b='<circle cx="160" cy="90" r="70" fill="#fff" stroke="#693395" stroke-width="2"/>'+line(...A,...B)+line(...O,...A)+line(...O,...B)+line(...P,...A)+line(...P,...B)+text(144,87,'O')+text(A[0]-10,A[1]+18,'A')+text(B[0]+10,B[1]+18,'B')+text(160,55,'40°')+text(160,119,'θ');}
 else if(kind==='labelled-triangle')b=poly([[60,140],[260,140],[180,35]])+text(88,126,'A')+text(232,126,'B')+text(177,65,'C')+text(230,83,'a')+text(100,83,'b')+text(160,162,'c');
 else if(kind==='elevation')b=line(50,130,275,130)+line(70,130,245,29)+line(70,130,70,30,true)+text(130,116,'30°')+text(110,62,'60°')+text(250,156,'horizontal');
 else if(kind==='space-diagonal')b=box()+line(105,125,225,35)+line(105,125,225,100,true)+text(163,137,'d')+text(238,76,'h')+text(145,75,'s')+text(130,115,'θ');
 else throw Error('Missing concept graphic: '+kind);
 return '<svg class="lc-graphic" viewBox="0 0 320 180" role="img" aria-label="'+esc(kind.replace(/-/g,' '))+'"><title>'+esc(kind.replace(/-/g,' '))+'</title>'+b+'</svg>';
}
function math(tex){return tex?'<div class="lc-math">'+root.katex.renderToString(tex,{displayMode:true,throwOnError:true,strict:'error'})+'</div>':'';}
function slot(step,html,cls){return '<div class="lc-reveal '+cls+'" data-concept-step="'+step+'" aria-hidden="true" inert>'+html+'</div>';}
function render(c,meaning,k){
 const task=math(k.tex),picture=graphic(k.graphic);
 if(!meaning)return '<section class="lc-lesson lc-launch"><span class="lc-launch-label">OUR STARTING PROBLEM</span><div class="lc-launch-task"><p class="lc-launch-question">'+esc(k.question)+'</p>'+task+'</div>'+slot(1,'<div class="lc-launch-representation">'+picture+'<p>'+esc(k.connection)+'</p></div>','lc-launch-connection')+'</section>';
 return '<section class="lc-lesson lc-meaning"><div class="lc-meaning-grid"><aside class="lc-problem-anchor"><span class="lc-launch-label">CONNECT TO OUR PROBLEM</span><p>'+esc(k.question)+'</p>'+task+picture+'</aside><div class="lc-language">'+slot(1,'<h2>What this means</h2><p>'+esc(c.definition)+'</p>','lc-definition')+slot(2,'<h2>Keywords</h2><dl>'+c.terms.map(([t,d])=>'<div><dt>'+esc(t)+'</dt><dd>'+esc(d)+'</dd></div>').join('')+'</dl>','lc-vocabulary')+'</div></div></section>';
}
function build(slug){const c=content(slug),k=root.KaizenLessonKickoffs?.data[slug];if(!c||!k)return [];return [false,true].map(meaning=>({name:meaning?'Meaning and keywords':'Lesson kickoff',title:meaning?'The mathematics':'Let’s explore',lead:'',phase:0,steps:meaning?2:1,questionFirst:'manual',lessonConcept:true,openingStage:meaning?'meaning':'kickoff',conceptRoute:slug,note:meaning?'Return to the opening problem as each definition is introduced. Connect vocabulary to the representation, and allow students time to record precise meanings. The Keywords reference remains available throughout the lesson.':'Allow an independent attempt at this problem before revealing its representation or starting point. Invite different approaches and build on prior knowledge. This is the central launch for the lesson; it is not a second test or a comparison of pre-labelled cases.',content:()=>render(c,meaning,k)}));}
let installed=false,pause=null;
function install(slug){if(installed||!content(slug))return;if(root.document.getElementById('lesson-keywords')){installed=true;return;}const c=content(slug),button=root.document.createElement('button'),dialog=root.document.createElement('dialog');button.type='button';button.id='lesson-keywords';button.textContent='Keywords';button.setAttribute('aria-controls','lesson-keywords-dialog');dialog.id='lesson-keywords-dialog';dialog.setAttribute('aria-labelledby','lc-keywords-title');dialog.innerHTML='<button class="close" type="button" aria-label="Close keywords">×</button><h2 id="lc-keywords-title">Keywords</h2><p>'+esc(c.title)+'</p><dl>'+c.terms.map(([t,d])=>'<dt>'+esc(t)+'</dt><dd>'+esc(d)+'</dd>').join('')+'</dl>';root.document.body.appendChild(dialog);const name=root.document.querySelector('.lesson-name');if(name)name.replaceWith(button);else root.document.getElementById('notes-button').before(button);button.onclick=()=>{pause?.();dialog.showModal();};dialog.querySelector('button').onclick=()=>dialog.close();installed=true;}
function present(stage,{slide,reveal=0,pause:pauseFn}={}){pause=pauseFn;install(route());stage.classList.toggle('lesson-concepts',!!slide?.lessonConcept);if(!slide?.lessonConcept)return;stage.querySelectorAll('[data-concept-step]').forEach(n=>{const shown=Number(n.dataset.conceptStep)<=reveal;n.classList.toggle('lc-shown',shown);n.inert=!shown;n.setAttribute('aria-hidden',String(!shown));});}
root.KaizenLessonConcepts=Object.freeze({build,present,render,content,graphic,graphicNames});
})(window);
