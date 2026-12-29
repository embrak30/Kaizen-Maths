/* Lesson-specific additive structures; shared counters, blocks and bars remain the visual source. */
(function(root){
'use strict';
const P=root.KaizenPrimaryManipulatives,F=root.KaizenFractionWhole;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rng(seed){return F.rng(seed);}
function calc(a,op,b,label,compare=false){if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<0||!['+','−'].includes(op)||op==='−'&&a<b)throw Error('Invalid additive calculation');return {a,op,b,result:op==='+'?a+b:a-b,label,compare};}
function problem(id,prompt,stages,unit=''){if(!stages.length)throw Error('A problem needs a calculation');return {id,prompt,stages,unit,answer:stages.at(-1).result};}
const equation=(c,answer=true)=>c.a+(c.op==='−'?'-':'+')+c.b+'='+(answer?c.result:'\\square');
function bar(c,phase){
 if(phase===0)return '<div class="add-bar-placeholder" aria-hidden="true"></div>';
 const isSum=c.op==='+',whole=isSum?c.result:c.a,parts=isSum?[c.a,c.b]:[c.b,c.result],knownTotal=!isSum;
 if(whole===0)return '<p class="zero-model">There is no amount to draw: 0.</p>';
 const visible=phase>=2?parts.map((n,i)=>({n,i})).filter(p=>p.n>0):[{n:whole,i:-1}];
 const label=phase<3?'Whole':knownTotal?'Whole: '+whole:phase>=6?'Whole: '+whole:phase>=4?'Whole: ?':'Whole';
 let svg=F.bar({widths:visible.map(p=>p.n/whole),shaded:phase>=2?[0]:[],label,animate:true,color:'#793dc2'});
 if(phase>=3){let x=60,labels='';for(const p of visible){const w=p.n/whole*480,isTarget=!isSum&&p.i===1,v=isTarget?(phase>=6?p.n:phase>=4?'?':''):p.n,small=w<45,y=small?174:112;if(v!=='')labels+=(small?'<path class="bar-label-guide" d="M'+(x+w/2)+' 147V155"/>':'')+'<text class="add-part-label'+(!small&&p===visible[0]?' on-purple':'')+'" x="'+(x+w/2)+'" y="'+y+'" text-anchor="middle">'+esc(v)+'</text>';x+=w;}svg=svg.replace('</svg>',labels+'</svg>');}
 if(c.compare&&phase>=2){let shorter='';if(c.b){shorter=F.bar({widths:[1],shaded:[0],label:'',width:480*c.b/c.a,color:'#db671d'}).replace(/^<svg[^>]*>|<\/svg>$/g,'').replace(/<title>[\s\S]*?<\/title>|<path class="whole-bracket"[^>]*\/>|<text[^>]*>[\s\S]*?<\/text>/g,'');if(phase>=3)shorter+='<text class="add-part-label on-purple" x="'+(60+240*c.b/c.a)+'" y="112" text-anchor="middle">'+c.b+'</text>';}else shorter='<text x="60" y="112" class="add-part-label">Other amount: 0</text>';svg=svg.replace('0 0 600 200','0 0 600 300').replace('</svg>','<g transform="translate(0,100)">'+shorter+'</g></svg>');}
 const zero=phase>=3&&parts.includes(0)?'<p class="zero-part">'+(!isSum&&c.result===0&&phase<6?(phase>=4?'Remaining part: ?':'The known part fills the whole.'):'One part is 0; it has no length.')+'</p>':'';
 return '<div class="add-bar-model" aria-label="'+esc(c.compare?'Comparison bar model':'Part-whole bar model')+'">'+svg+zero+'</div>';
}
function counters(c,phase){const total=c.op==='+'?c.result:c.a,visible=c.op==='+'&&phase<2?c.a:total;let index=0;
 let html=P.collectionHTML(visible,{counted:0,c:'purple'}).replace(/class="count-object /g,()=>{const i=index++;return 'class="count-object '+(c.op==='+'&&i>=c.a?'incoming ':c.op==='−'&&i>=c.result&&phase>=2?'taken-away ':'');});
 return '<div class="operation-counters">'+html+'</div>';
}
function rawBlocks(tens,ones,removeTens=0,removeOnes=0){return '<div class="raw-blocks"><section><h3>Tens</h3><div class="raw-tens">'+Array.from({length:tens},(_,i)=>'<span class="raw-piece'+(i>=tens-removeTens?' crossed-block':'')+'">'+P.rod()+'</span>').join('')+'</div></section><section><h3>Ones</h3><div class="raw-ones">'+Array.from({length:ones},(_,i)=>'<span class="raw-piece'+(i>=ones-removeOnes?' crossed-block':'')+'">'+P.unit()+'</span>').join('')+'</div></section></div>';}
function regroup(c,phase){const a=P.decompose(c.a),b=P.decompose(c.b),sum=c.op==='+';
 if(phase===0)return '<div class="add-bar-placeholder" aria-hidden="true"></div>';
 if(phase===1)return '<div class="given-blocks"><section><h3>'+c.a+'</h3>'+P.baseTenHTML(c.a,{hundreds:false})+'</section><section><h3>'+(sum?'+':'−')+' '+c.b+'</h3>'+P.baseTenHTML(c.b,{hundreds:false})+'</section></div>';
 if(sum){const ones=a.ones+b.ones;if(phase<=5)return '<p class="model-caption">'+ones+' ones · '+(a.tens+b.tens)+' tens kept aside</p>'+P.groupingHTML(ones,Math.max(1,phase-1));return P.baseTenHTML(c.result,{hundreds:false});}
 if(phase===2)return P.baseTenHTML(c.a,{hundreds:false});
 if(phase===3)return '<div class="unbundle-view">'+rawBlocks(a.tens-1,a.ones+10)+'</div>';
 if(phase<=5)return rawBlocks(a.tens-1,a.ones+10,phase>=5?b.tens:0,b.ones);
 return P.baseTenHTML(c.result,{hundreds:false});
}
function make(kind,o={}){const a=o.a??8,b=o.b??5;
 if(kind==='join')return problem('join',o.prompt||'There '+(a===1?'is ':'are ')+a+' counter'+(a===1?'':'s')+'. '+b+' more '+(b===1?'joins':'join')+'. How many are there now?',[calc(a,'+',b,'Find the whole')],o.unit||'counters');
 if(kind==='take')return problem('take',o.prompt||'There '+(a===1?'is ':'are ')+a+' counter'+(a===1?'':'s')+'. '+b+(b===1?' is':' are')+' taken away. How many remain?',[calc(a,'−',b,'Find what remains')],o.unit||'counters');
 if(kind==='difference')return problem('difference',o.prompt||'A has '+a+' counters. B has '+b+'. How many more does A have?',[calc(a,'−',b,'Find the difference',true)],o.unit||'counters');
 if(kind==='missing')return problem('missing',o.prompt||'A box holds '+a+' pencils. '+b+' are red and the rest are green. How many are green?',[calc(a,'−',b,'Find the missing part')],'pencils');
 if(kind==='restore')return problem('restore','Some books were on a shelf. '+b+' are lent out, leaving '+a+'. How many books were on the shelf at the start?',[calc(a,'+',b,'Restore the books lent')],'books');
 if(kind==='start')return problem('start',o.prompt||'Some beads are in a box. '+b+' more are added. Now there are '+a+'. How many were there at the start?',[calc(a,'−',b,'Recover the starting amount')],'beads');
 if(kind==='regroup-add'||kind==='regroup-subtract')return problem(kind,o.prompt||'Calculate '+a+(kind==='regroup-add'?' + ':' − ')+b+'. Explain each exchange.',[calc(a,kind==='regroup-add'?'+':'−',b,'Use tens and ones')]);
 if(kind==='compare-combine'){const d=o.d??7,t=o.t??9;const other=a-d,total=a+other;return problem(kind,o.prompt||'Mia has '+a+' stickers. Sam has '+d+' fewer than Mia. Together they give '+t+' stickers to the class. How many stickers do they keep altogether?',[calc(a,'−',d,'Find Sam’s amount'),calc(a,'+',other,'Combine both amounts'),calc(total,'−',t,'Find what remains')],'stickers');}
 if(kind==='reverse'){const received=o.received??17,used=o.used??28,final=o.final??36,after=final+used;return problem(kind,'A library receives '+received+' books, then lends '+used+' books. It now has '+final+' books. How many books were there before the delivery?',[calc(final,'+',used,'Undo lending: restore the books lent'),calc(after,'−',received,'Undo the delivery: find the original amount')],'books');}
 if(kind==='transfer'){const t=o.t??6;return problem(kind,'Box A has '+a+' beads and Box B has '+b+'. A child moves '+t+' beads from Box A to Box B. How many more beads are now in Box A than in Box B?',[calc(a,'−',t,'Find Box A after the move'),calc(b,'+',t,'Find Box B after the move'),calc(a-t,'−',b+t,'Compare the new groups',true)],'beads');}
 if(kind==='target'){const extra=o.extra??12,target=o.target??80,first=a+b;return problem(kind,'A team collects '+a+' cans on Monday and '+b+' on Tuesday. Another team collects '+extra+' more than that two-day total. How many more cans does the second team need to reach '+target+'?',[calc(a,'+',b,'Find the first team’s total'),calc(first,'+',extra,'Find the second team’s total'),calc(target,'−',first+extra,'Find the gap to the target')],'cans');}
 if(kind==='journey'){const last=o.last??18;return problem(kind,'A walker plans to travel '+a+' m. After walking '+b+' m, she walks another '+last+' m. How far must she still walk to finish?',[calc(b,'+',last,'Combine the distances already walked'),calc(a,'−',b+last,'Find the remaining distance')],'m');}
 throw Error('Unknown additive structure');
}
function practice(mode,seed){const r=rng(seed),int=(a,b)=>a+Math.floor(r()*(b-a+1)),offset=int(0,4);return Array.from({length:4},(_,i)=>{
 if(mode==='join'){const a=int(3,10),b=int(1,Math.min(8,20-a)),contexts=[['shells','on a tray','are added'],['children','on a bus','get on'],['books','on a shelf','are put there'],['points','on a scorecard','are scored']][i];return make('join',{a,b,unit:contexts[0],prompt:'There are '+a+' '+contexts[0]+' '+contexts[1]+'. '+b+' more '+(b===1?contexts[2].replace(/^are /,'is ').replace(/^get on$/,'gets on'):contexts[2])+'. How many '+contexts[0]+' are there now?'});}
 if(mode==='take'){const a=int(6,20),b=int(1,a);return make('take',{a,b,unit:['crayons','passengers','flowers','points'][i],prompt:['A box contains '+a+' crayons. '+b+(b===1?' is':' are')+' handed out. How many remain?','There are '+a+' passengers on a bus. '+b+(b===1?' gets':' get')+' off. How many are still on the bus?','A garden has '+a+' flowers. '+b+(b===1?' is':' are')+' picked. How many remain?','A player has '+a+' points and loses '+b+'. What is the new score?'][i]});}
 if(mode==='parts'){const b=int(3,12),a=b+int(2,10);return make(['difference','missing','start','restore'][i],{a,b});}
 if(mode==='regroup'){if(i%2===0){const ao=int(4,9),bo=int(10-ao,9),at=int(1,3),bt=int(1,3);return make('regroup-add',{a:at*10+ao,b:bt*10+bo});}const at=int(3,8),bt=int(1,at-1),ao=int(0,5),bo=int(ao+1,9);return make('regroup-subtract',{a:at*10+ao,b:bt*10+bo});}
 return Array.from({length:1},()=>{const k=(i+offset)%5;if(k===0)return make('compare-combine',{a:int(18,35),d:int(3,9),t:int(5,15)});if(k===1)return make('reverse',{received:int(8,25),used:int(20,40),final:int(25,60)});if(k===2)return make('transfer',{a:int(40,65),b:int(8,16),t:int(3,8)});if(k===3)return make('target',{a:int(12,22),b:int(10,20),extra:int(5,15),target:int(75,95)});return make('journey',{a:int(80,140),b:int(15,30),last:int(12,28)});})[0];
 });}
root.KaizenAdditiveModel={calc,problem,make,practice,equation,bar,counters,regroup,rawBlocks,esc};
})(window);
