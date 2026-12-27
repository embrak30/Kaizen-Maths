/* Exact binomial arithmetic shared by the practice tool and ready-to-teach unit. */
(function(root){
 'use strict';
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1;};
 function Q(n,d=1){if(!Number.isInteger(n)||!Number.isInteger(d)||!d)throw new Error('Invalid rational');if(d<0){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
 const as=v=>typeof v==='number'?Q(v):Q(v.n,v.d);
 const add=(a,b)=>{a=as(a);b=as(b);return Q(a.n*b.d+b.n*a.d,a.d*b.d);};
 const mul=(a,b)=>{a=as(a);b=as(b);return Q(a.n*b.n,a.d*b.d);};
 const div=(a,b)=>{a=as(a);b=as(b);return Q(a.n*b.d,a.d*b.n);};
 function pow(a,k){a=as(a);return k<0?Q(a.d**(-k),a.n**(-k)):Q(a.n**k,a.d**k);}
 const val=q=>{q=as(q);return q.n/q.d;};
 const tex=q=>{q=as(q);return q.d===1?String(q.n):(q.n<0?'-':'')+'\\frac{'+Math.abs(q.n)+'}{'+q.d+'}';};
 function choose(n,r){if(!Number.isInteger(n)||!Number.isInteger(r)||n<0)throw new Error('Integer n and r required');if(r<0||r>n)return 0;let c=1;for(let i=1;i<=Math.min(r,n-r);i++)c=c*(n-i+1)/i;return Math.round(c);}
 const pascal=n=>Array.from({length:n+1},(_,r)=>choose(n,r));
 function binomial(n,r){n=as(n);let result=Q(1);for(let i=0;i<r;i++)result=div(mul(result,add(n,-i)),i+1);return result;}
 function scale(a,n){n=as(n);if(n.d===1)return pow(a,n.n);if(n.d===2&&Number.isInteger(Math.sqrt(a)))return pow(Math.sqrt(a),n.n);throw new Error('Select an exact rational scale');}
 function coefficients(a,b,n,degree){return Array.from({length:degree+1},(_,r)=>mul(scale(a,n),mul(binomial(n,r),pow(Q(b,a),r))));}
 const variable=(name,p)=>p===0?'':p===1?name:name+'^{'+p+'}';
 function monomial(c,p=0,v='x'){c=as(c);const sign=c.n<0?'-':'';const magnitude=Q(Math.abs(c.n),c.d);const power=variable(v,p);return sign+(power&&magnitude.n===magnitude.d?'':tex(magnitude))+power;}
 function poly(list){return list.filter(t=>as(t.c).n!==0).map((t,i)=>{const s=monomial(t.c,t.p,t.v||'x');return i?(s.startsWith('-')?' - '+s.slice(1):' + '+s):s;}).join('')||'0';}
 const bracket=(a,b,p=0,q=1)=>'\\left('+monomial(a,p)+(b<0?' - ':' + ')+monomial(Math.abs(b),q)+'\\right)';
 const powered=(a,b,n,p=0,q=1)=>bracket(a,b,p,q)+'^{'+tex(as(n))+'}';
 const step=(text,formula,mark)=>({text,tex:formula,mark:mark||''});
 const polynomial=(cs)=>poly(cs.map((c,p)=>({c,p})));
 function finite({a=1,b=1,n=3,p=0,q=1,kind='expand',r=2,secondVariable=false}={}){
  const original=powered(a,b,n,p,q),cs=pascal(n).map((c,i)=>Q(c*a**(n-i)*b**i));
  const term=i=>secondVariable?tex(cs[i])+variable('x',n-i)+variable('y',i):monomial(cs[i],p*n+(q-p)*i);
  const general='T_{r+1}=\\binom{'+n+'}{r}('+monomial(a,p)+')^{'+n+'-r}('+monomial(b,q)+')^r';
  let prompt='Expand and simplify.',answer=poly(cs.map((c,i)=>({c,p:p*n+(q-p)*i}))),steps=[];
  if(kind==='expand'){
   steps.push(step('Read the row labelled n = '+n+'; the top row is n = 0.',pascal(n).join('\\quad ')));
   for(let i=0;i<=n;i++)steps.push(step('Term '+(i+1)+': use r = '+i+'. The two bracket-part powers add to '+n+'.','\\binom{'+n+'}{'+i+'}('+monomial(a,p)+')^{'+(n-i)+'}('+monomial(b,q)+')^{'+i+'}='+term(i)));
   steps.push(step('Collect the terms. Check the first and last terms.',answer));
  }else{
   const power=p*n+(q-p)*r;
   if(secondVariable){prompt='Find the coefficient of the displayed product of powers.';answer=tex(cs[r]);}
   else if(kind==='term'){prompt='Find term '+(r+1)+' in the expansion, in the order written.';answer=term(r);}
   else if(kind==='constant'){prompt='Find the term independent of x.';answer=tex(cs[r]);}
   else {prompt='Find the coefficient of '+(power===1?'x':'x to the power '+power)+'.';answer=tex(cs[r]);}
   steps.push(step('Write the general term. Term numbering starts at 1; r starts at 0.',general));
   if(kind==='term')steps.push(step('For term '+(r+1)+', use r = '+r+'.','r='+r));
   else steps.push(step(kind==='constant'?'Set the total power of x equal to zero.':'Match the required powers before calculating.',secondVariable?n+'-r='+(n-r)+',\\quad r='+r:p+'('+n+'-r)+('+q+')r='+power+'\\;\\Rightarrow\\;r='+r));
   steps.push(step('Calculate the combination factor.','\\binom{'+n+'}{'+r+'}=\\frac{'+n+'!}{'+r+'!'+(n-r)+'!}='+choose(n,r)));
   steps.push(step('Raise the complete signed bracket parts to their powers.','T_{'+(r+1)+'}='+choose(n,r)+'('+monomial(a,p)+')^{'+(n-r)+'}('+monomial(b,q)+')^{'+r+'}='+term(r)));
   steps.push(step(kind==='term'?'State the whole term, including its variable power.':'Read off the coefficient; do not include the variable powers.',(kind==='term'?'T_{'+(r+1)+'}=':'\\text{Coefficient} = ')+answer));
  }
  if(secondVariable){const originalTwo='('+monomial(a,1)+(b<0?'-':'+')+monomial(Math.abs(b),1,'y')+')^{'+n+'}';return {kind:'two-variable',parts:[monomial(a,1),monomial(b,1,'y')],prompt,expression:originalTwo,target:'x^{'+(n-r)+'}y^{'+r+'}',answer,steps:steps.map(s=>({...s,tex:s.tex.replace('('+monomial(b,q)+')^r','('+monomial(b,1,'y')+')^r').replace('('+monomial(b,q)+')^{'+r+'}','('+monomial(b,1,'y')+')^{'+r+'}')})),data:{a,b,n,p,q,r,coefficients:cs}};}
  return {kind,prompt,expression:original,answer,steps,parts:[monomial(a,p),monomial(b,q)],data:{a,b,n,p,q,r,coefficients:cs}};
 }
 function combination(n=7,r=3){
  const factors=Array.from({length:r},(_,i)=>n-i),den=Array.from({length:r},(_,i)=>r-i);
  return {kind:'combination',prompt:'Calculate the combination without evaluating both large factorials.',expression:'\\binom{'+n+'}{'+r+'}',answer:String(choose(n,r)),steps:[step('Use the factorial definition.','\\binom{n}{r}=\\frac{n!}{r!(n-r)!}'),step('Substitute n = '+n+' and r = '+r+'.','\\binom{'+n+'}{'+r+'}=\\frac{'+n+'!}{'+r+'!'+(n-r)+'!}'),step('Cancel the common factorial before multiplying.','=\\frac{'+factors.join('\\times')+'}{'+den.join('\\times')+'}'),step('Evaluate the remaining quotient.','\\binom{'+n+'}{'+r+'}='+choose(n,r))],data:{n,r}};
 }
 function series({a=1,b=-2,n=Q(-1,2),degree=3}={}){
  n=as(n);const cs=coefficients(a,b,n,degree),expression=powered(a,b,n);
  const steps=[step('Factor out the constant before using the series.',expression+'='+tex(scale(a,n))+'\\left(1+('+tex(Q(b,a))+')x\\right)^{'+tex(n)+'}'),step('Use u = (b/a)x. For a non-integer or negative power, the series does not terminate.','\\begin{aligned}(1+u)^n&=1+nu+\\frac{n(n-1)}{2!}u^2\\\\&\\quad+\\frac{n(n-1)(n-2)}{3!}u^3+\\cdots\\end{aligned}')];
  for(let r=1;r<=degree;r++)steps.push(step('Calculate the coefficient of x'+(r===1?'':(' to the power '+r))+'.',''+tex(scale(a,n))+'\\times\\frac{'+Array.from({length:r},(_,i)=>'('+tex(add(n,-i))+')').join('')+'}{'+r+'!}\\times('+tex(Q(b,a))+')^{'+r+'}='+tex(cs[r])));
  const expansion=polynomial(cs);
  steps.push(step('Write the terms in ascending powers; further terms remain.',expression+'='+expansion+'+\\cdots'));
  steps.push(step('The binomial series is valid where |(b/a)x| < 1.','|'+tex(Q(b,a))+'x|<1\\quad\\Rightarrow\\quad|x|<'+tex(Q(Math.abs(a),Math.abs(b)))));
  return {kind:'series',parts:[String(a),monomial(b,1)],prompt:'Find the expansion through the term in x cubed and state its range of validity.',expression,answer:expansion+'+\\cdots,\\quad |x|<'+tex(Q(Math.abs(a),Math.abs(b))),steps,data:{a,b,n,degree,coefficients:cs,radius:Q(Math.abs(a),Math.abs(b))}};
 }
 function approximation({n=Q(1,2),b=1,x=Q(1,50)}={}){
  n=as(n);x=as(x);const cs=coefficients(1,b,n,3),terms=cs.map((c,r)=>mul(c,pow(x,r))),sum=terms.reduce(add,Q(0)),base=add(1,mul(b,x));
  return {kind:'approximation',prompt:'Use the first four terms of the binomial series. Give the resulting approximation to six decimal places.',expression:'('+tex(base)+')^{'+tex(n)+'}',answer:'\\approx '+val(sum).toFixed(6),steps:[step('Choose a small x that makes the bracket the required number.','(1+'+b+'x)^{'+tex(n)+'},\\quad x='+tex(x)),step('Form the first four terms before substituting.','(1+'+b+'x)^{'+tex(n)+'}\\approx '+polynomial(cs)),step('Check that the substitution lies inside the validity interval.','|'+b+'x|='+tex(as(mul(Math.abs(b),Q(Math.abs(x.n),x.d))))+'<1'),step('Substitute into each term and add.',terms.map((t,i)=>(i&&t.n>=0?'+':'')+tex(t)).join('')+'='+tex(sum)),step('Round the truncated approximation, not the intermediate terms.','\\approx '+val(sum).toFixed(6))],data:{n,b,x,coefficients:cs,approximation:sum,actual:Math.pow(val(base),val(n))}};
 }
 function product({n=5,b=3,h=-2}={}){
  const cs=coefficients(1,b,n,2),result=add(cs[2],mul(h,cs[1]));
  return {kind:'product',prompt:'Find the coefficient of x squared in the product. Show which terms contribute.',expression:'(1'+(h<0?'-':'+')+Math.abs(h)+'x)(1'+(b<0?'-':'+')+Math.abs(b)+'x)^{'+n+'}',answer:tex(result),steps:[step('Expand the power only as far as x squared.','(1'+(b<0?'-':'+')+Math.abs(b)+'x)^{'+n+'}='+polynomial(cs)+'+\\cdots','M1'),step('Find both contributions: 1 times the quadratic term, and hx times the linear term.','[x^2] = '+tex(cs[2])+'+('+h+')('+tex(cs[1])+')','M1'),step('Add the contributions and state the coefficient.','[x^2] = '+tex(result),'A1')],marks:3,data:{n,b,h,coefficients:cs,result}};
 }
 function parameter({n=6,k=2}={}){
  const target=choose(n,2)*k*k,third=choose(n,3)*k**3;
  return {kind:'parameter',prompt:'The coefficient of x squared is '+target+'. Given k > 0, find k and then the coefficient of x cubed.',expression:'(1+kx)^{'+n+'}',answer:'k='+k+',\\quad [x^3]='+third,steps:[step('Express the quadratic coefficient using the general term.','\\binom{'+n+'}{2}k^2='+target,'M1'),step('Solve for k squared before taking square roots.','k^2='+k*k,'A1'),step('Use the stated condition k > 0 to choose the positive root.','k='+k,'A1'),step('Substitute that value into the cubic coefficient.','[x^3]=\\binom{'+n+'}{3}('+k+')^3','M1'),step('Evaluate the coefficient.','[x^3]='+third,'A1')],marks:5,data:{n,k,target,third}};
 }
 function equalCoefficients(n=6,a=1){
  const root=Q(3*a,n-2);
  return {kind:'equal-parameters',prompt:'The coefficients of x squared and x cubed are equal. Find all possible values of p.',expression:'('+a+'+px)^{'+n+'}',answer:'p=0\\quad\\text{or}\\quad p='+tex(root),steps:[step('Write the quadratic and cubic coefficients separately.','[x^2]=\\binom{'+n+'}{2}'+a+'^{'+(n-2)+'}p^2,\\quad[x^3]=\\binom{'+n+'}{3}'+a+'^{'+(n-3)+'}p^3'),step('Set the coefficients equal; retain the factor p squared.','p^2\\left('+choose(n,2)*a+'-'+choose(n,3)+'p\\right)=0'),step('One solution is p = 0. Solve the remaining linear factor for the other.','p=0\\quad\\text{or}\\quad p='+tex(root)),step('Do not divide by p squared unless p is known to be nonzero.','p='+tex(root)+'\\;\\text{is the nonzero solution}')],data:{n,a,roots:[Q(0),root]}};
 }
 function partial({c=1,d=1}={}){
  const cs=Array.from({length:4},(_,r)=>Q(c+d*(-2)**r));
  return {kind:'partial',prompt:'Using the given partial fractions, expand through x cubed and state the common range of validity.',expression:'\\frac{'+(c+d)+'+'+(2*c-d)+'x}{(1-x)(1+2x)}=\\frac{'+c+'}{1-x}+\\frac{'+d+'}{1+2x}',answer:polynomial(cs)+'+\\cdots,\\quad |x|<\\frac12',steps:[step('Expand the first reciprocal using n = −1.','\\frac{'+c+'}{1-x}='+c+'(1+x+x^2+x^3+\\cdots)','M1'),step('Expand the second reciprocal with u = 2x; keep the signs.','\\frac{'+d+'}{1+2x}='+d+'(1-2x+4x^2-8x^3+\\cdots)','M1'),step('Collect the coefficients at each power.',polynomial(cs)+'+\\cdots','A1'),step('Both series must be valid at the same x.','|x|<1\\;\\text{and}\\;|2x|<1\\quad\\Rightarrow\\quad|x|<\\frac12','B1')],marks:4,data:{c,d,coefficients:cs}};
 }
 function examSeries(options){
  const p=series(options);p.prompt='(a) Expand through x cubed. (b) State the range of validity. Show your working.';
  p.steps=p.steps.map((s,i)=>({...s,mark:i===0?'M1':i===2?'M1':i===4?'A1':i===5?'A1':i===6?'B1':''}));p.marks=5;return p;
 }
 function rng(seed){let state=seed>>>0;return(a,b)=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return a+Math.floor(state/4294967296*(b-a+1));};}
 function practice(level,seed,mode='practice'){
  const r=rng(seed),pick=items=>items[r(0,items.length-1)];
  if(level===1)return [finite({a:pick([1,2]),b:pick([-2,-1,1,2]),n:r(2,4)}),finite({a:1,b:pick([-3,-2,2,3]),p:1,q:0,n:r(3,4)})];
  if(level===2&&mode==='challenge')return [finite({a:pick([1,2]),b:-1,n:6,p:pick([1,2]),q:-1,kind:'constant',r:0}),equalCoefficients(pick([5,6,8]),pick([1,2]))].map(p=>{if(p.kind==='constant'){const g=p.data,rr=g.p*g.n/(g.p-g.q);return finite({...g,kind:'constant',r:rr});}return p;});
  if(level===2)return [finite({a:r(1,3),b:pick([-3,-2,2,3]),n:r(4,7),r:r(2,3),kind:'coefficient'}),finite({a:1,b:pick([-2,-1,2]),p:1,q:0,n:r(4,6),r:r(2,3),kind:'term'})];
  if(mode==='exam-a')return [examSeries({a:pick([4,9]),b:pick([-2,-1,1,2]),n:pick([Q(-1,2),Q(1,2)])}),product({n:r(4,6),b:pick([-2,-1,2,3]),h:pick([-3,-2,2])})];
  if(mode==='exam-b')return [parameter({n:r(5,8),k:r(1,4)}),partial({c:r(1,3),d:1})];
  return [series({a:pick([1,4,9]),b:pick([-2,-1,1,2]),n:pick([Q(-1),Q(-2),Q(1,2),Q(-1,2),Q(3,2)])}),approximation({n:pick([Q(1,2),Q(-1,2),Q(-1)]),b:pick([-2,-1,1,2]),x:Q(1,pick([20,40,50]))})];
 }
 function starter(level,seed){
  const r=rng(seed),a=r(2,5),b=r(2,4),n=r(4,7);
  const simple=(prompt,expression,answer,text,working)=>({kind:'starter',prompt,expression,answer,steps:[step(text,working||expression+'='+answer)]});
  if(level===1)return [simple('Evaluate the signed power.','(-'+a+')^2',String(a*a),'The negative sign is inside the power.'),simple('Multiply and simplify.','x^'+a+'x^'+b,'x^{'+(a+b)+'}','Add indices when multiplying the same base.'),simple('Expand both brackets.','(x+1)(x+'+b+')','x^2+'+(b+1)+'x+'+b,'Multiply every term of one bracket by every term of the other.'),simple('How many terms are in this Pascal row?','n='+n,String(n+1),'Rows begin at n = 0; row n contains n + 1 entries.','\\text{Entries}='+n+'+1='+(n+1))];
  if(level===2)return [simple('Evaluate the factorial.',''+n+'!',String(Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a*b,1)),'Multiply the positive integers from 1 to '+n+'.'),simple('Evaluate zero factorial.','0!','1','By definition 0! = 1.'),simple('Which r gives term number '+a+'?','r+1='+a,'r='+(a-1),'The first term corresponds to r = 0.','r='+a+'-1='+(a-1)),simple('Simplify the power.','(x^2)^{'+b+'}','x^{'+2*b+'}','Multiply indices when raising a power to a power.')];
  const power=r(1,3),root=r(2,3),left=2*r(1,3)-1,right=2*r(1,3)-1;
  return [simple('Rewrite as a reciprocal, for z ≠ 0.','z^{-'+power+'}','\\frac{1}{'+variable('z',power)+'}','A negative index denotes a reciprocal, not a negative value.'),simple('Rewrite using a root, for nonnegative z.','z^{1/'+root+'}',root===2?'\\sqrt z':'\\sqrt[3]{z}','A reciprocal positive-integer index denotes a root.'),simple('Evaluate the signed product.','(-\\frac{'+left+'}{2})(-\\frac{'+right+'}{2})',tex(Q(left*right,4)),'Two negative factors produce a positive product.'),simple('State the equivalent bound.','|'+b+'x|<1','|x|<\\frac{1}{'+b+'}','Divide the modulus bound by the positive constant.','|'+b+'x|<1\\quad\\Leftrightarrow\\quad |x|<\\frac{1}{'+b+'}')];
 }
 root.KaizenBinomialModel=Object.freeze({Q,add,mul,div,pow,val,tex,choose,pascal,binomial,coefficients,polynomial,finite,combination,series,approximation,product,parameter,equalCoefficients,partial,examSeries,practice,starter});
})(typeof window==='undefined'?globalThis:window);
