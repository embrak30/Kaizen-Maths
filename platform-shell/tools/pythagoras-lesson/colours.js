/* Presentation only: source questions and worked solutions remain authoritative. */
'use strict';
window.KaizenPythagorasColours=(()=>{
  const roles=['leg-a','leg-b','hypotenuse'];
  const number=value=>Number(Number(value).toPrecision(10));
  function contexts(svg,problem){
    const g=problem?.geometry;
    if(g&&svg.dataset.pythagorasDiagram==='linked')return [
      [['a',g.a],['b',g.b],['p',g.shared]],
      [['p',g.shared],['d',g.extension],['x',g.target]]
    ];
    if(g&&svg.dataset.pythagorasDiagram==='cuboid'){
      const floor=Math.sqrt(g.floorSquared),target=Math.sqrt(g.targetSquared);
      const rest=[[['l',g.length],['w',g.width],['f',floor]],[['f',floor],['h',g.height],['x',target]]];
      return g.face?[[['w',g.width],['h',g.height],['face',g.face]],...rest]:rest;
    }
    const sides=roles.map(role=>{
      const label=svg.querySelector('text[data-side-key="'+role+'"]')?.textContent.trim()||'';
      return [role,/^[a-z]$/i.test(label)?null:Number.parseFloat(label),label];
    });
    const [a,b,c]=sides.map(side=>side[1]);
    if(a===null&&b!=null&&c!=null)sides[0][1]=Math.sqrt(c*c-b*b);
    if(b===null&&a!=null&&c!=null)sides[1][1]=Math.sqrt(c*c-a*a);
    if(c===null&&a!=null&&b!=null)sides[2][1]=Math.sqrt(a*a+b*b);
    return [sides];
  }
  function phase(problem,sets){
    if(sets.length===1)return 0;
    const start=problem?.colourPhase||0;
    return sets.length===3?(start>=6?2:start>=3?1:0):(start>=3?1:0);
  }
  function paintMath(scope,sets,initial){
    let current=initial;
    scope.querySelectorAll('math').forEach(math=>{
      const rows=math.querySelectorAll('mtr[data-expression]');
      (rows.length?[...rows]:[math]).forEach(row=>{
        const expression=row.dataset.expression||row.textContent;
        const lhs=expression.split('=')[0].trim();
        if(sets.length>1){
          const symbol=lhs.match(/^[wpf x](?=[²^\s=]|$)/)?.[0].trim();
          const index=sets.findIndex(set=>set.some(side=>side[0]===symbol&&side[0]!=='f'&&side[0]!=='p')||set[2][0]===symbol);
          if(symbol&&index>=0)current=index;
        }
        const set=sets[current];
        const symbolic=new Map();const numeric=new Map();
        set.forEach(([key,value,label],i)=>{
          symbolic.set(label&&/^[a-z]$/i.test(label)?label:key,roles[i]);
          if(Number.isFinite(value))for(const v of [value,value*value,Number(value.toFixed(2))]){
            const key=number(v);if(!numeric.has(key))numeric.set(key,[]);
            if(!numeric.get(key).includes(roles[i]))numeric.get(key).push(roles[i]);
          }
        });
        symbolic.set('hypotenuse',roles[2]);
        const known=set.findIndex((side,i)=>i<2&&Number.isFinite(side[1])&&!/^[a-z]$/i.test(side[2]||''));
        if(known>=0)symbolic.set('known side',roles[known]);
        // A generic formula must not imply that a reused unknown letter has a different role.
        const general=/^a[²^2]+\s*\+\s*b[²^2]+\s*=\s*c[²^2]+/.test(expression);
        if(general&&set.some((side,i)=>/^[abc]$/.test(side[2]||'')&&side[2]!==['a','b','c'][i]))return;
        if(general){
          symbolic.set('a',roles[0]);symbolic.set('b',roles[1]);symbolic.set('c',roles[2]);
        }
        const counts=new Map();
        const quantity=/Area|Perimeter|\bt\s*=/.test(expression);
        row.querySelectorAll('mi,mn,mtext').forEach(token=>{
          if(token.parentElement.localName==='msup'&&token===token.parentElement.children[1])return;
          const text=token.textContent.trim();let role=symbolic.get(text);
          if(!role&&!quantity&&token.localName==='mn'){
            const key=number(text),choices=numeric.get(key);
            if(choices){const count=counts.get(key)||0;role=choices[Math.min(count,choices.length-1)];counts.set(key,count+1);}
          }
          if(role){token.dataset.sideRole=role;if(token.parentElement.localName==='msup')token.parentElement.dataset.sideRole=role;}
        });
      });
    });
  }
  function apply(scope,problem){
    const svg=scope.querySelector('svg[data-pythagoras-diagram]');
    if(!svg)return;
    // Practice questions each have their own triangle; never share values between cards.
    if(scope.querySelector('[data-source-question]'))return;
    const sets=contexts(svg,problem),active=phase(problem,sets);
    const set=sets[active];
    scope.querySelectorAll('svg[data-pythagoras-diagram] [data-side-key]').forEach(node=>{
      delete node.dataset.sideRole;
      const index=set.findIndex(side=>side[0]===node.dataset.sideKey);
      if(index>=0)node.dataset.sideRole=roles[index];
    });
    paintMath(scope,sets,active);
    scope.classList.add('side-colours');
  }
  return {apply};
})();
