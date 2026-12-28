(function(root){
'use strict';
const base=root.KaizenFractionWhole,frac=f=>'\\frac{'+f.a+'}{'+f.n+'}',cmp=(a,b)=>Math.sign(a.a*b.n-b.a*a.n),gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const pairs=[[[1,2],[3,4]],[[2,3],[3,4]],[[1,3],[1,4]],[[3,8],[2,4]],[[5,6],[3,4]],[[2,5],[3,5]],[[2,3],[2,5]],[[1,2],[2,4]],[[3,4],[6,8]]].map(pair=>pair.map(([a,n])=>({a,n})));
function bars(rows,{half=false,common=false,aligned=true,animate=false}={}){
 if(rows.length<2||rows.length>3||rows.some(f=>!Number.isInteger(f.a)||!Number.isInteger(f.n)||f.a<0||f.a>f.n||f.n<2))throw Error('Use two or three valid fraction bars');
 const d=rows.reduce((n,f)=>lcm(n,f.n),1);if(common&&d>24)throw Error('Too many parts for a clear display');let body='<path class="whole-bracket" d="M60 39V28H540V39"/><text x="300" y="18" text-anchor="middle">Same-sized wholes</text>';
 rows.forEach((f,i)=>{const y=65+i*100,n=common?d:f.n,shift=i===1?30:i===2?15:0;body+='<text x="27" y="'+(y+17)+'" text-anchor="middle" class="fraction-number">'+f.a+'</text><line x1="14" x2="40" y1="'+(y+25)+'" y2="'+(y+25)+'" stroke="#172b49" stroke-width="1.5"/><text x="27" y="'+(y+46)+'" text-anchor="middle" class="fraction-number">'+f.n+'</text>';
 body+='<g data-row="'+i+'" class="comparison-row'+(aligned&&animate?' align-row':'')+'" style="--offset:'+shift+'px;transform:translateX('+(aligned?0:shift)+'px)"><rect x="60" y="'+y+'" width="480" height="58" fill="white"/><rect data-shade="'+i+'" x="60" y="'+y+'" width="'+(480*f.a/f.n)+'" height="58" fill="'+(i===1?'#bd4200':i===2?'#6b2acb':'#174ddb')+'"/>';
 for(let j=1;j<n;j++){const original=(j*f.n)%n===0;body+='<line class="partition'+(common&&!original?' common-cut':'')+'" x1="'+(60+480*j/n)+'" x2="'+(60+480*j/n)+'" y1="'+y+'" y2="'+(y+58)+'"/>';}
 body+='<rect class="bar-outline" x="60" y="'+y+'" width="480" height="58" fill="none"/></g><text x="600" y="'+(y+35)+'" text-anchor="middle">'+String.fromCharCode(65+i)+'</text>';});
 if(half)body+='<line class="half-guide" x1="300" x2="300" y1="44" y2="'+(rows.length*100+34)+'"/><text x="300" y="'+(rows.length*100+62)+'" text-anchor="middle">Half of the whole</text>';
 return '<svg class="fraction-bar comparison-bars" viewBox="0 0 640 '+(rows.length*100+85)+'" role="img" aria-label="'+rows.map(f=>f.a+' over '+f.n).join(', ')+' on same-sized whole bars">'+body+'</svg>';
}
function make(kind,rows){const order=[...rows].sort(cmp),relation=rows.length===2?cmp(rows[0],rows[1]):null;
 const tex=kind==='order'||rows.length===3?order.map((f,i)=>frac(f)+(i<order.length-1?(cmp(f,order[i+1])===0?'=':'<'):'')).join(''):frac(rows[0])+(relation<0?'<':relation>0?'>':'=')+frac(rows[1]);
 let prompt='Compare the two fractions using <, > or =. Explain how the bars support your choice.',answer=relation===0?'The fractions are equivalent: their shaded endpoints match.':'The larger fraction covers more of the same-sized whole.';
 if(kind==='same'){prompt='Which fraction is larger? Explain what is the same about the pieces.';answer='The denominators match, so the pieces have the same size. Compare how many are selected.';}
 if(kind==='unit'){prompt='Which unit fraction is larger? Why does the number of parts matter?';answer='One whole split into fewer equal parts gives a larger unit piece.';}
 if(kind==='order'){prompt='Order the fractions from smallest to largest. Explain your choices.';answer='Compare the shaded amounts on the same-sized wholes. Equal amounts can share a place in the order.';}
 if(kind==='benchmark'){prompt='Which fraction is below one half, and which is above? Use this to compare them.';answer='One fraction is below one half and the other is above it. The fraction above one half is larger.';}
 return {kind,rows,tex,prompt,answer,relation,order};
}
function practice(kind,seed){const r=base.rng(seed),pick=xs=>xs[Math.floor(r()*xs.length)],shuffle=xs=>{for(let i=xs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];}return xs;};
 return [0,1,2].map(i=>{let rows,mode=kind==='mixed'?['compare','benchmark','order'][i]:kind;
 if(mode==='same'||mode==='starter'){const n=pick([3,4,5,6,8]),a=1+Math.floor(r()*(n-1));let b=1+Math.floor(r()*(n-1));if(a===b)b=a===n-1?a-1:a+1;rows=[{a,n},{a:b,n}];mode='same';}
 else if(mode==='unit'){const ns=shuffle([2,3,4,5,6,8]);rows=ns.slice(0,2).map(n=>({a:1,n}));}
 else if(mode==='benchmark'){rows=[pick([{a:1,n:3},{a:1,n:4},{a:2,n:5},{a:3,n:8}]),pick([{a:2,n:3},{a:3,n:4},{a:3,n:5},{a:5,n:8}])];}
 else if(mode==='order'){const pool=shuffle([{a:1,n:4},{a:1,n:3},{a:2,n:5},{a:1,n:2},{a:3,n:5},{a:2,n:3},{a:3,n:4},{a:5,n:6}]);rows=pool.slice(0,3);}
 else rows=pick(pairs).map(f=>({...f}));
 return make(mode,shuffle(rows));});
}
root.KaizenFractionComparison={...base,frac,cmp,gcd,lcm,pairs,bars,make,practice};
})(window);
