(function(root){
'use strict';
const M=root.KaizenFractionProduct;
const text=(x,y,n,color='#172b49',cls='',style='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" class="'+cls+'"'+' style="fill:'+color+';'+style+'"'+'>'+n+'</text>';
function diagram(q,phase){const phases=M.phases(q),at=phases.indexOf(phase),passed=p=>at>=phases.indexOf(p),flipped=q.op==='/'&&!['question','whole'].includes(phase),flipNow=phase==='reciprocal',top=flipped?q.d:q.c,bottom=flipped?q.c:q.d;
 let b='<rect x="110" y="30" width="300" height="115" rx="8" fill="#f2f5fc"/>'+text(160,63,q.a,'#174ddb')+text(160,124,q.b,'#174ddb')+'<line class="number-line" x1="125" x2="195" y1="86" y2="86"/>';
 if(flipNow)b+=text(260,97,'÷','#172b49','old-operator')+text(260,97,'×','#172b49','new-operator')+text(360,63,q.c,'#bd4200','flip-numerator')+text(360,124,q.d,'#bd4200','flip-denominator');
 else b+=text(260,97,q.op==='*'||flipped?'×':'÷')+text(360,63,top,'#bd4200')+text(360,124,bottom,'#bd4200');
 b+='<line class="number-line" x1="325" x2="395" y1="86" y2="86"/>';
 if(['numerators','denominators','products','reduce','answer'].includes(phase)){
  b+='<line class="number-line" x1="175" x2="345" y1="246" y2="246"/>'+text(125,258,'=');
  if(phase==='numerators'||phase==='denominators'){
   b+=text(215,220,q.a,'#174ddb',phase==='numerators'?'moving-number':'',phase==='numerators'?'--dx:-55px;--dy:-157px':'')+text(260,220,'×')+text(305,220,top,'#bd4200',phase==='numerators'?'moving-number':'',phase==='numerators'?'--dx:55px;--dy:-157px':'');
   if(phase==='denominators')b+=text(215,285,q.b,'#174ddb','moving-number','--dx:-55px;--dy:-161px')+text(260,285,'×')+text(305,285,bottom,'#bd4200','moving-number','--dx:55px;--dy:-161px');
  }else if(phase==='reduce')b+=text(260,220,q.N+' ÷ '+q.g,'#00734e','same-factor')+text(260,285,q.D+' ÷ '+q.g,'#00734e','same-factor');
  else b+=text(260,220,phase==='answer'?q.rn:q.N,phase==='answer'?'#00734e':'#172b49')+text(260,285,phase==='answer'?q.rd:q.D,phase==='answer'?'#00734e':'#172b49');
 }
 return '<svg class="fraction-bar procedure-svg" viewBox="0 0 540 330" role="img" aria-label="'+({reciprocal:'Only the second fraction swaps numerator and denominator',numerators:'Numerators move into the numerator product',denominators:'Denominators move into the denominator product',products:'Evaluate the products',reduce:'Divide both by the same common factor',answer:'Simplified result'}[phase]||'Original expression')+'">'+b+'</svg>';
}
function reason(q,phase){return {whole:'Write a whole number as a fraction with denominator 1.',reciprocal:'Only the divisor is turned over. Division becomes multiplication by its reciprocal.',numerators:'Multiply the two numerators. Their product goes above the fraction line.',denominators:'Multiply the two denominators. Their product goes below the fraction line.',products:'Calculate each product. Keep the numerator and denominator in their own positions.',reduce:'Divide both numbers by '+q.g+'. This changes the name, not the value.',answer:'State the simplified result and check that its size makes sense.'}[phase];}
function calculations(q){const top=q.op==='/'?q.d:q.c,bottom=q.op==='/'?q.c:q.d;return M.phases(q).map(phase=>{const tex={question:q.sourceTex,whole:q.b===1?q.a+'='+M.frac(q.a,1):q.c+'='+M.frac(q.c,1),reciprocal:'\\begin{gathered}'+q.sourceTex+'='+M.frac(q.a,q.b)+'\\times'+M.frac(q.d,q.c)+'\\\\'+M.frac(q.c,q.d)+'\\times'+M.frac(q.d,q.c)+'=1\\end{gathered}',numerators:q.a+'\\times'+top+'='+q.N,denominators:q.b+'\\times'+bottom+'='+q.D,products:M.frac(q.N,q.D),reduce:M.frac(q.N+'\\div'+q.g,q.D+'\\div'+q.g),answer:q.sourceTex+'='+q.answerTex+(q.mixedTex?'\\qquad'+q.answerTex+'='+q.mixedTex:'')}[phase];return {tex,text:reason(q,phase)||'Begin with the original calculation.'};});}
root.KaizenFractionProcedure={diagram,reason,calculations};
})(window);
