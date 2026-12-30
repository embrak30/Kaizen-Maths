/* Canonical teaching manipulatives preceding the connected fresh examples. */
(function(root){'use strict';const definitions={
 terms:{title:'What does one x-tile stand for?',question:'How can three x-tiles and two x-tiles become one collection?',formula:'3x+2x=5x',kind:'terms'},
 'single-brackets':{title:'Make every multiplication visible',question:'Three equal groups each contain x and four. What is the total?',formula:'3(x+4)=3x+12',kind:'single'},
 'double-brackets':{title:'Build a product from four regions',question:'What must be included in the area of (x + 2)(x + 3)?',formula:'(x+2)(x+3)=x^2+5x+6',kind:'double'},
 'common-factors':{title:'Rebuild equal groups',question:'How can six x-tiles and nine ones form three identical groups?',formula:'6x+9=3(2x+3)',kind:'factor'},
 'inverse-equations':{title:'Keep both sides balanced',question:'Two equal unknown amounts and three make eleven. What can we remove from both sides?',formula:'2x+3=11',kind:'balance'}
};
const tile=(x,y)=>'<g><rect x="'+x+'" y="'+y+'" width="48" height="32" rx="0" fill="#eee3f8" stroke="#8540b0" stroke-width="2"/><text x="'+(x+24)+'" y="'+(y+23)+'" text-anchor="middle">x</text></g>';
const dot=(x,y,removed=false)=>'<circle cx="'+x+'" cy="'+y+'" r="9" fill="'+(removed?'#fff':'#e98e28')+'" stroke="#b45b14" stroke-width="2"'+(removed?' stroke-dasharray="3 3"':'')+'/>';
function drawing(kind,r){let b='';if(!r)return '<div class="algebra-visual-space"></div>';
 if(kind==='terms'){for(let i=0;i<5;i++)b+=tile(100+i*70,r>=2?100:i<3?65:155);b+='<text x="300" y="225" text-anchor="middle">'+(r>=2?'five equal x-units':'three x-units and two x-units')+'</text>';}
 if(kind==='single'||kind==='factor'){
 if(kind==='single'&&r>=2){for(let i=0;i<3;i++)b+=tile(100+i*70,55);for(let i=0;i<12;i++)b+=dot(120+(i%6)*55,145+Math.floor(i/6)*40);b+='<text x="300" y="267" text-anchor="middle">three x-units and twelve ones</text>';}
 else if(kind==='factor'&&r===1){for(let i=0;i<6;i++)b+=tile(70+i*65,45);for(let i=0;i<9;i++)b+=dot(120+(i%5)*60,130+Math.floor(i/5)*45);}
 else {const xs=kind==='single'?1:2,ones=kind==='single'?4:3;for(let j=0;j<3;j++){const y=35+j*70;b+='<rect x="115" y="'+y+'" width="365" height="52" fill="none" stroke="#a9b5c5" stroke-dasharray="5 4"/>';for(let i=0;i<xs;i++)b+=tile(130+i*60,y+10);for(let i=0;i<ones;i++)b+=dot(280+i*35,y+26);}b+='<text x="300" y="267" text-anchor="middle">'+(kind==='factor'?'3 groups: each has 2x and 3 ones':'each group contains x and four')+'</text>';}}

 if(kind==='double'){b='<rect x="190" y="35" width="180" height="210" fill="#fff" stroke="#253d52" stroke-width="2"/><path d="M310 35V245M190 155H370" stroke="#253d52" stroke-width="2"/><text x="250" y="25">x</text><text x="338" y="25">2</text><text x="170" y="100">x</text><text x="170" y="207">3</text>';if(r>=2)b+='<g fill="#693395"><text x="240" y="105">x²</text><text x="325" y="105">2x</text><text x="235" y="207">3x</text><text x="335" y="207">6</text></g>';}
 if(kind==='balance'){b=tile(65,90)+tile(125,90)+'<text x="285" y="115">=</text>';for(let i=0;i<3;i++)b+=dot(200+i*23,106,r>=2);for(let i=0;i<11;i++){const removed=r>=2&&i>=8,ix=i%4,iy=Math.floor(i/4);b+=dot(355+ix*35,65+iy*45,removed);}if(r>=3)b+='<path d="M335 136H495" stroke="#8540b0" stroke-width="2"/><text x="416" y="225" text-anchor="middle">8 split into 2 equal groups: 4 each</text>';else b+='<text x="300" y="235" text-anchor="middle">'+(r>=2?'Remove three from each side. Equality is preserved.':'Each x-tile has the same unknown value.')+'</text>';}
 return '<svg class="algebra-visual" viewBox="0 0 600 285" role="img" aria-label="'+definitions[Object.keys(definitions).find(k=>definitions[k].kind===kind)].question+'"><g class="visual-step">'+b+'</g></svg>';
}
function stage(id,r,math){const d=definitions[id];return '<section class="course-visual-model"><p class="visual-question">'+d.question+'</p>'+drawing(d.kind,r)+'<div class="visual-equation"'+(r<3?' aria-hidden="true" inert':'')+'>'+math(d.kind==='balance'?'2x+3=11\\\\2x=8\\\\x=4':d.formula)+'</div></section>';}
root.KaizenAlgebraVisuals={definitions,stage};})(window);
