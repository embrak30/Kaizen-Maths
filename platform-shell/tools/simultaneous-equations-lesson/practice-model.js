/* Lesson practice: exact arithmetic, elimination of y, and checks in both originals. */
(function(root){
  'use strict';
  const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1;};
  function fraction(n,d=1){if(!d)throw new Error('Undefined fraction');if(d<0){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
  const show=f=>f.d===1?String(f.n):f.n+'/'+f.d;
  const term=(n,v)=>n===1?v:n===-1?'−'+v:String(n).replace('-','−')+v;
  const equation=([a,b,c])=>term(a,'x')+' '+(b<0?'−':'+')+' '+term(Math.abs(b),'y')+' = '+String(c).replace('-','−');
  function parse(row){
    const m=row.replace(/−/g,'-').match(/^\s*([+-]?\d*)x\s*([+-])\s*(\d*)y\s*=\s*([+-]?\d+)\s*$/);
    if(!m)throw new Error('Unsupported lesson equation: '+row);
    return [m[1]===''?1:m[1]==='-'?-1:Number(m[1]),(m[2]==='-'?-1:1)*Number(m[3]||1),Number(m[4])];
  }
  function fromRows(rows){
    const coefficients=rows.map(parse),[[a,b,c],[d,e,f]]=coefficients;
    const determinant=a*e-b*d;if(!determinant)throw new Error('A unique solution is required');
    const x=fraction(c*e-b*f,determinant),y=fraction(a*f-c*d,determinant);
    const lcm=Math.abs(b*e)/gcd(b,e),s1=lcm/Math.abs(b),s2=lcm/Math.abs(e);
    const first=[a*s1,b*s1,c*s1],second=[d*s2,e*s2,f*s2];
    const add=b*e<0,sign=add?1:-1;
    const coefficient=first[0]+sign*second[0],constant=first[2]+sign*second[2];
    let next=3;const labels=[1,2],steps=[];
    [s1,s2].forEach((scale,i)=>{if(scale!==1){labels[i]=next++;steps.push({text:'Multiply every term of equation ('+(i+1)+') by '+scale+'. Label the result ('+labels[i]+').',math:equation(i?second:first)});}});
    const operator=add?'+':'−';
    steps.push({text:(add?'Add equations ('+labels[0]+') and ('+labels[1]+').':'Subtract the whole of equation ('+labels[1]+') from equation ('+labels[0]+').')+' The y-terms cancel.',math:term(first[1],'y')+' '+operator+' ('+term(second[1],'y')+') = 0'});
    steps.push({text:'Apply the same operation to the x-column and to the right-hand sides.',math:term(first[0],'x')+' '+operator+' ('+term(second[0],'x')+') = '+first[2]+' '+operator+' ('+second[2]+')'});
    steps.push({text:'Collect the x-terms and evaluate the right-hand side.',math:term(coefficient,'x')+' = '+constant});
    steps.push({text:'Divide both sides by '+coefficient+' to find x.',math:'x = ('+constant+') ÷ ('+coefficient+') = '+show(fraction(constant,coefficient))});
    steps.push({text:'Substitute x = '+show(x)+' into original equation (1).',math:a+' × ('+show(x)+') '+(b<0?'−':'+')+' '+term(Math.abs(b),'y')+' = '+c});
    const remaining=fraction(c*x.d-a*x.n,x.d);
    steps.push({text:'Subtract the evaluated x-term from both sides.',math:term(b,'y')+' = '+c+' − ('+show(fraction(a*x.n,x.d))+') = '+show(remaining)});
    steps.push({text:'Divide both sides by '+b+' to find y.',math:'y = ('+show(remaining)+') ÷ ('+b+') = '+show(y)});
    const checks=coefficients.map(([a,b,c],i)=>({text:'Check original equation ('+(i+1)+').',math:a+' × ('+show(x)+') '+(b<0?'−':'+')+' '+Math.abs(b)+' × ('+show(y)+') = '+c,checked:true}));
    return {original:rows,answer:['x = '+show(x),'y = '+show(y)],steps:[...steps,...checks],coefficients,solution:{x,y},scales:[s1,s2],operation:add?'add':'subtract'};
  }
  function random(seed){let state=seed>>>0;return (a,b)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return a+Math.floor(state/4294967296*(b-a+1));};}
  function generate(kind,seed,count=3){
    const r=random(seed),items=[],seen=new Set();
    while(items.length<count){
      const i=items.length;let x=r(1,8),y=i===2?-r(1,5):r(1,7),a=r(2,5),d=r(1,4),b=1,e=i%2?-1:1;
      if(kind==='scaling'){b=i===0?1:r(2,4);e=i===0?r(2,4):r(2,5)*(i===2?-1:1);}
      if(a*e===b*d)continue;
      const rows=[[a,b,a*x+b*y],[d,e,d*x+e*y]].map(equation),key=rows.join('|');
      if(seen.has(key))continue;seen.add(key);items.push(fromRows(rows));
    }
    return items;
  }
  function starter(seed){
    const r=random(seed),a=r(4,12),b=r(2,8),x=r(2,7),y=r(1,6),m=r(2,5),scale=r(2,4),c=r(7,15);
    return [
      {prompt:'Calculate.',math:a+' − (−'+b+')',answer:[a+' + '+b+' = '+(a+b)],steps:[{text:'Subtracting a negative is equivalent to adding its opposite.',math:a+' + '+b+' = '+(a+b)}]},
      {prompt:'Find 2x − y when x = '+x+' and y = '+y+'.',answer:['2 × '+x+' − '+y+' = '+(2*x-y)],steps:[{text:'Substitute each value, then multiply before subtracting.',math:'2 × '+x+' − '+y+' = '+(2*x-y)}]},
      {prompt:'Solve.',math:m+'x = '+m*x,answer:['x = '+x],steps:[{text:'Divide both sides by '+m+'.',math:'x = '+x}]},
      {prompt:'Multiply every term of this equation by '+scale+'.',math:'2x + y = '+c,answer:[''+2*scale+'x + '+scale+'y = '+c*scale],steps:[{text:'Multiply both variable terms and the right-hand side by '+scale+'.',math:2*scale+'x + '+scale+'y = '+c*scale}]}
    ];
  }
  root.KaizenSimultaneousLessonPractice=Object.freeze({fromRows,generate,starter});
})(typeof window==='undefined'?globalThis:window);
