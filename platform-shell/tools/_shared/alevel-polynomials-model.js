/* Polynomial and rational algebra: teacher-led reasoning and exact, seeded practice. */
(function(root){'use strict';
const core=typeof module==='object'&&module.exports?require('./alevel-functions-model'):root.KaizenALevelAlgebraModel;
const s=(text,tex,mark)=>({text,tex,mark}),gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),F=(n,d=1)=>{if(d===0)throw Error('Zero denominator.');if(d<0){n=-n;d=-d;}const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):`\\frac{${n}}{${d}}`;},frac=(n,d)=>`\\frac{${n}}{${d}}`;
const term=(n,v='')=>n===0?'':(n<0?'-':'+')+(Math.abs(n)===1&&v?'':Math.abs(n))+v;
function poly(cs){const degree=cs.length-1,result=cs.map((c,i)=>term(c,degree-i===0?'':degree-i===1?'x':`x^{${degree-i}}`)).join('');return result.replace(/^\+/,'')||'0';}
const B=p=>`(x${term(-p)})`,L=(a,b)=>poly([a,b]),evaluate=(cs,x)=>cs.reduce((v,c)=>v*x+c,0),piece=(a,d)=>a===0?'':(a<0?'-':'+')+frac(Math.abs(a),d),sumFractions=parts=>parts.map(([a,d])=>piece(a,d)).join('').replace(/^\+/,'')||'0';
const q=(id,prompt,tex,answer,steps,marks,values)=>{const text=tex.split(',\\quad ').join('\\\\');return{id,prompt,tex,displayTex:text===tex||tex.startsWith('\\begin{gathered}')?text:'\\begin{gathered}'+text+'\\end{gathered}',answer,steps,marks,kind:'algebra',values};};
function division(a=1,b=-3,c=4,r=2,R=5){const cs=[a,b-a*r,c-b*r,R-c*r],Q=poly([a,b,c]),P=poly(cs),D=B(r),afterFirst=poly([b,c-b*r,R-c*r]);return q('polynomial-division','Divide P(x) by the linear divisor. State the quotient and remainder, and verify the identity.',`P(x)=${P},\\quad D(x)=x${term(-r)}`,`Q(x)=${Q},\\quad R=${R}`,[
 s('Divide the leading terms.',`${poly([a,0,0,0])}\\div x=${poly([a,0,0])}`,'M1'),
 s('Multiply this quotient term by the divisor.',`${poly([a,0,0])}${D}=${poly([a,-a*r,0,0])}`),
 s('Subtract the product from the original polynomial.',`P(x)-(${poly([a,-a*r,0,0])})=${afterFirst}`,'M1'),
 s('Divide the new leading term.',`${poly([b,0,0])}\\div x=${poly([b,0])}`),
 s('Multiply the next quotient term by the divisor.',`(${poly([b,0])})${D}=${poly([b,-b*r,0])}`),
 s('Subtract to leave a linear remainder.',`(${afterFirst})-(${poly([b,-b*r,0])})=${poly([c,R-c*r])}`,'A1'),
 s('Divide the final leading term.',`${poly([c,0])}\\div x=${c}`,'M1'),
 s('Subtract the last product.',`(${poly([c,R-c*r])})-${c}${D}=${R}`),
 s('Collect the quotient terms and verify the form.',`P(x)=${D}(${Q})${term(R)}`,'A1')],5,{a,b,c,r,R,cs});}
function synthetic(cs=[2,-3,-11,8],r=3){
 const bottom=[cs[0]],products=[null];for(let i=1;i<cs.length;i++){products[i]=r*bottom[i-1];bottom[i]=cs[i]+products[i];}
 const quotient=bottom.slice(0,-1),R=bottom[bottom.length-1],D=B(r),P=poly(cs);
 const steps=[s('Find the zero of the divisor.',`x${term(-r)}=0\\quad\\Rightarrow\\quad r=${r}`),s('Write all coefficients, including any zero.',`(${cs.join(',\\ ' )})`),s('Bring the first coefficient down.',`b_0=${cs[0]}`)];
 for(let i=1;i<cs.length;i++){steps.push(s(`Multiply the latest total by ${r}.`,`(${r})\\times(${bottom[i-1]})=${products[i]}`),s('Add the two entries in this column.',`${cs[i]}+(${products[i]})=${bottom[i]}`));}
 steps.push(s('Read the quotient: one degree lower.',`Q(x)=${poly(quotient)}`,'M1'),s('Read the final entry as the remainder.',`R=${R}`,'A1'),s('Verify the quotient–remainder identity.',`P(x)=${D}(${poly(quotient)})${term(R)}`,'A1'));
 const problem=q('synthetic-division','Divide P(x) by D(x) using synthetic division.',`P(x)=${P},\\quad D(x)=x${term(-r)}`,`Q(x)=${poly(quotient)},\\quad R=${R}`,steps,3,{cs,r,bottom,products,quotient,R});problem.synthetic=problem.values;return problem;
}
function remainder(a=2,b=-1,c2=2,c1=-1,c0=1){const cs=[1,c2,c1,c0],num=b**3+c2*b*b*a+c1*b*a*a+c0*a**3,root=F(b,a),value=F(num,a**3);return q('nonmonic-remainder','Find the exact remainder when P(x) is divided by the stated divisor.',`P(x)=${poly(cs)},\\quad D(x)=${L(a,-b)}`,`R=${value}`,[
 s('Set the divisor equal to zero.',`${L(a,-b)}=0\\quad\\Rightarrow\\quad x=${root}`,'M1'),
 s('Apply the remainder theorem at this input.',`R=P\\left(${root}\\right)`,'M1'),
 s('Substitute into every term.',`R=(${root})^3${term(c2,`(${root})^2`)}${term(c1,`(${root})`)}${term(c0)}`),
 s('Express the terms over a common denominator.',`R=${frac(`${b**3}${term(c2*b*b*a)}${term(c1*b*a*a)}${term(c0*a**3)}`,a**3)}`,'A1'),
 s('Add the numerators.',`R=${frac(num,a**3)}`),
 s('Reduce to the exact remainder.',`R=${value}`,'A1')],4,{a,b,c2,c1,c0,cs,num});}
function parameters(u=-2,v=-5,r=1,t=2){const c=-(r**3)-u*r*r-v*r,T=evaluate([1,u,v,c],t),C=-(r**3)-c,D=T-t**3-c,factor=t/r,K=t*t-factor*r*r,N=D-factor*C;return q('factor-parameters','The first linear expression is a factor of P. The second division has remainder R. Find a and b.',`\\begin{gathered}P(x)=x^3+ax^2+bx${term(c)}\\\\x${term(-r)}\\text{ is a factor}\\\\D(x)=x${term(-t)},\\ R=${T}\\end{gathered}`,`a=${u},\\quad b=${v}`,[
 s('Use the factor condition.',`P(${r})=0`,'M1'),
 s('Rearrange to the first linear equation.',`${r*r}a${term(r,'b')}=${C}\\quad(1)`),
 s('Use the remainder condition.',`P(${t})=${T}`,'M1'),
 s('Rearrange to the second linear equation.',`${t*t}a${term(t,'b')}=${D}\\quad(2)`),
 s('Eliminate b using the two equations.',`(2)-(${factor})(1):\\quad ${K}a=${N}`,'M1'),
 s('Solve for the first parameter.',`a=${F(N,K)}=${u}`,'A1'),
 s('Substitute into equation (1).',`${r*r}(${u})${term(r,'b')}=${C}\\quad\\Rightarrow\\quad ${r}b=${C-r*r*u}`,'M1'),
 s('Solve for the second parameter.',`b=${F(C-r*r*u,r)}=${v}`,'A1')],6,{u,v,r,t,c,T});}
function factorCubic(r=2,p=1,t=-3){const A=-(p+2*t),C=p*t,cs=[2,A-2*r,C-r*A,-r*C],Q=poly([2,A,C]),root=F(p,2);return q('factor-cubic','Use the known root to factorise completely and solve P(x) = 0.',`P(x)=${poly(cs)},\\quad P(${r})=0`,`P(x)=${B(r)}(2x${term(-p)})${B(t)},\\quad x=${r},${root},${t}`,[
 s('Apply the factor theorem.',`P(x)=${B(r)}(2x^2+Ux+V)`,'M1'),
 s('Expand and compare the x-squared coefficients.',`U-${2*r}=${cs[1]}\\quad\\Rightarrow\\quad U=${A}`,'M1'),
 s('Compare the x coefficients.',`V-(${r})(${A})=${cs[2]}\\quad\\Rightarrow\\quad V=${C}`,'A1'),
 s('Check the constant term of the product.',`-(${r})(${C})=${cs[3]}`),
 s('Split the middle term of the quotient.',`${Q}=2x^2${term(-p,'x')}${term(-2*t,'x')}${term(C)}`,'M1'),
 s('Factor by grouping.',`Q(x)=x(2x${term(-p)})-(${t})(2x${term(-p)})`),
 s('Extract the common bracket.',`Q(x)=(2x${term(-p)})${B(t)}`,'A1'),
 s('State the complete factorisation.',`P(x)=${B(r)}(2x${term(-p)})${B(t)}`),
 s('Set each linear factor to zero.',`x=${r},\\quad x=${root},\\quad x=${t}`,'A1')],6,{r,p,t,A,C,cs});}
function reconstruct(a=2,p=-1,r=2,t=3){const cs=[a,-a*(p+r+t),a*(p*r+p*t+r*t),-a*p*r*t],constant=cs[3],prod=-p*r*t;return q('reverse-polynomial','A cubic has the three stated roots and the stated value at zero. Find P(x) in factored and expanded forms.',`\\text{Roots: }${p},${r},${t},\\quad P(0)=${constant}`,`P(x)=${a}${B(p)}${B(r)}${B(t)}=${poly(cs)}`,[
 s('Write the root factors with an unknown scale.',`P(x)=A${B(p)}${B(r)}${B(t)}`,'M1'),
 s('Use the value at zero.',`${constant}=A(${-p})(${-r})(${-t})`,'M1'),
 s('Evaluate the product.',`${constant}=${prod}A`),
 s('Find the scale factor.',`A=${F(constant,prod)}=${a}`,'A1'),
 s('Multiply the first two factors.',`${B(p)}${B(r)}=${poly([1,-p-r,p*r])}`),
 s('Multiply by the remaining factor.',`P(x)=${a}(${poly([1,-p-r,p*r])})${B(t)}`,'M1'),
 s('Collect the coefficients.',`P(x)=${poly(cs)}`,'A1')],5,{a,p,r,t,cs});}
function cancel(p=2,t=4){const cs=[1,t-p,-p*t],answer=frac(`x${term(p)}`,`x${term(t)}`);return q('cancel-factors','Simplify fully and state every restriction from the original expression.',frac(poly([1,0,-p*p]),poly(cs)),`${answer},\\quad x\\ne${p},${-t}`,[
 s('Factor the numerator as a difference of squares.',`x^2-${p*p}=${B(p)}${B(-p)}`,'M1'),
 s('Factor the denominator.',`${poly(cs)}=${B(p)}${B(-t)}`,'M1'),
 s('Record the original denominator exclusions.',`x\\ne${p},\\quad x\\ne${-t}`,'B1'),
 s('Write the complete factors.',frac(`${B(p)}${B(-p)}`,`${B(p)}${B(-t)}`)),
 s('Cancel a common non-zero factor, not separate terms.',`=${answer}`,'A1'),
 s('The cancelled factor still contributes a restriction.',`x\\ne${p},${-t}`)
 ],4,{p,t,cs});}
function addFractions(A=2,Bc=-1,p=1,t=-2){const n=A+Bc,c=-A*t-Bc*p,expression=sumFractions([[A,`x${term(-p)}`],[Bc,`x${term(-t)}`]]),D=B(p)+B(t);return q('rational-sum','Write as one fraction in simplest form, stating its restrictions.',expression,`${frac(L(n,c),D)},\\quad x\\ne${p},${t}`,[
 s('Identify a common denominator and exclusions.',`D=${D},\\quad x\\ne${p},${t}`,'B1'),
 s('Multiply each numerator by its missing factor.',frac(`${A}${B(t)}${term(Bc,B(p))}`,D),'M1'),
 s('Expand the numerator.',`=${frac(`${L(A,-A*t)}${term(Bc,'x')}${term(-Bc*p)}`,D)}`,'M1'),
 s('Collect the x terms and constants.',`N(x)=${L(n,c)}`,'A1'),
 s('State the single fraction with the original restrictions.',`=${frac(L(n,c),D)},\\quad x\\ne${p},${t}`,'A1')],5,{A,Bc,p,t,n,c});}
function divideFractions(p=2,t=3){const answer=frac(`x${term(p)}`,`x${term(t)}`);return q('rational-division','Simplify the quotient and state all restrictions, including those from dividing by a fraction.',`${frac(`x^2-${p*p}`,`x^2-${t*t}`)}\\div${frac(`x${term(-p)}`,`x${term(-t)}`)}`,`${answer},\\quad x\\ne${p},${t},${-t}`,[
 s('Exclude zeros of both original denominators.',`x\\ne${t},${-t}`,'B1'),
 s('The divisor must also be non-zero.',`x\\ne${p}`,'B1'),
 s('Multiply by the reciprocal of the divisor.',`${frac(`x^2-${p*p}`,`x^2-${t*t}`)}\\times${frac(`x${term(-t)}`,`x${term(-p)}`)}`,'M1'),
 s('Factor both differences of squares.',`${frac(`${B(p)}${B(-p)}`,`${B(t)}${B(-t)}`)}\\times${frac(`x${term(-t)}`,`x${term(-p)}`)}`,'M1'),
 s('Cancel matching factors on the permitted domain.',`=${answer}`,'A1'),
 s('Retain all original exclusions.',`x\\ne${p},${t},${-t}`,'A1')],6,{p,t});}
function rationalEquation(u=-2,v=5,t=3){const r=u+v-t-1,p=t*r-u*v,sum=u+v,product=u*v;return q('rational-equation','Solve the equation and check every candidate against the original restrictions.',`${frac(`x${term(p)}`,`x${term(-t)}`)}=x${term(-r)}`,`x=${u}\\text{ or }x=${v}`,[
 s('Record the excluded denominator value.',`x\\ne${t}`,'B1'),
 s('Clear the denominator on the permitted domain.',`x${term(p)}=${B(t)}${B(r)}`,'M1'),
 s('Expand the product.',`x${term(p)}=${poly([1,-t-r,t*r])}`,'M1'),
 s('Rearrange to a quadratic.',`${poly([1,-sum,product])}=0`),
 s('Factorise the quadratic.',`${B(u)}${B(v)}=0`,'M1'),
 s('Find both candidates.',`x=${u}\\quad\\text{or}\\quad x=${v}`,'A1'),
 s('Check the first in the original equation.',`${F(u+p,u-t)}=${u}${term(-r)}`),
 s('Check the second in the original equation.',`${F(v+p,v-t)}=${v}${term(-r)}`),
 s('Both candidates satisfy the domain restriction.',`${u},${v}\\ne${t}`,'A1')],6,{u,v,t,r,p});}
function cancelledEquation(p=3,offset=0){const target=2*p+offset,candidate=target-p,answer=offset===0?'\\text{No solution}':`x=${candidate}`;return q('cancelled-equation','Solve the equation. Explain why simplifying does not remove its original restriction.',`${frac(`x^2-${p*p}`,`x${term(-p)}`)}=${target}`,answer,[
 s('State the original domain restriction.',`x\\ne${p}`,'B1'),
 s('Factor the numerator.',`${frac(`${B(p)}${B(-p)}`,`x${term(-p)}`)}=${target}`,'M1'),
 s('Cancel on the original domain.',`x${term(p)}=${target},\\quad x\\ne${p}`),
 s('Solve the resulting linear equation.',`x=${target}${term(-p)}=${candidate}`,'A1'),
 s('Apply the restriction to the candidate.',offset===0?`${candidate}=${p}\\quad\\Rightarrow\\quad\\text{No solution}`:`${candidate}\\ne${p}\\quad\\Rightarrow\\quad x=${candidate}`,'A1')],4,{p,offset,target,candidate});}
function distinct(A=2,C=-3,p=1,t=-2){const cs=[A+C,-A*t-C*p],D=`${B(p)}${B(t)}`;return q('distinct-fractions','Express the rational function in partial fractions.',frac(poly(cs),D),sumFractions([[A,B(p)],[C,B(t)]]),[
 s('Use one constant numerator for each distinct linear factor.',`${frac(poly(cs),D)}=${frac('U',B(p))}+${frac('V',B(t))}`,'M1'),
 s('Clear denominators to obtain a polynomial identity.',`${poly(cs)}=U${B(t)}+V${B(p)}`,'M1'),
 s('Substitute the first root into this identity.',`${evaluate(cs,p)}=(${p-t})U`),
 s('Solve for the first numerator.',`U=${frac(evaluate(cs,p),p-t)}=${A}`,'A1'),
 s('Substitute the other root into the identity.',`${evaluate(cs,t)}=(${t-p})V`),
 s('Solve for the second numerator.',`V=${frac(evaluate(cs,t),t-p)}=${C}`,'A1'),
 s('Recombine the coefficients as a check.',`U+V=${A+C},\\quad -(${t})U-(${p})V=${cs[1]}`),
 s('State the decomposition on its original domain.',`${frac(poly(cs),D)}=${sumFractions([[A,B(p)],[C,B(t)]])},\\quad x\\ne${p},${t}`,'B1')],5,{A,C,p,t,cs});}
function repeated(A=2,Bc=-3,C=1,p=1,t=-2){const cs=[A+C,-A*(p+t)+Bc-2*p*C,A*p*t-Bc*t+C*p*p],D=`${B(p)}^2${B(t)}`;return q('repeated-fractions','Decompose the expression, including every term required by the repeated factor.',frac(poly(cs),D),sumFractions([[A,B(p)],[Bc,`${B(p)}^2`],[C,B(t)]]),[
 s('Include both powers of the repeated factor.',`${frac('U',B(p))}+${frac('V',`${B(p)}^2`)}+${frac('W',B(t))}`,'M1'),
 s('Let N(x) be the original numerator; clear denominators.',`N(x)=U${B(p)}${B(t)}+V${B(t)}+W${B(p)}^2`,'M1'),
 s('Set x equal to the repeated root.',`${evaluate(cs,p)}=(${p-t})V`),
 s('Find its squared-denominator coefficient.',`V=${frac(evaluate(cs,p),p-t)}=${Bc}`,'A1'),
 s('Set x equal to the other root.',`${evaluate(cs,t)}=(${t-p})^2 W`),
 s('Find the remaining root coefficient.',`W=${frac(evaluate(cs,t),(t-p)**2)}=${C}`,'A1'),
 s('Compare the coefficients of the squared term.',`U+W=${cs[0]}\\quad\\Rightarrow\\quad U=${cs[0]}-(${C})=${A}`,'A1'),
 s('Write the complete decomposition.',`${frac(poly(cs),D)}=${sumFractions([[A,B(p)],[Bc,`${B(p)}^2`],[C,B(t)]])}`),
 s('Retain the original excluded inputs.',`x\\ne${p},${t}`,'B1')],6,{A,Bc,C,p,t,cs});}
function improper(K=2,A=3,C=-1,p=1,t=-2){const cs=[K,-K*(p+t)+A+C,K*p*t-A*t-C*p],rem=[A+C,-A*t-C*p],D=`${B(p)}${B(t)}`;return q('improper-fractions','Express the improper rational function as a polynomial plus partial fractions.',frac(poly(cs),D),`${K}${piece(A,B(p))}${piece(C,B(t))}`,[
 s('The numerator and denominator have the same degree: divide first.',`${poly(cs)}=${K}(${poly([1,-p-t,p*t])})+(${poly(rem)})`,'M1'),
 s('Separate the polynomial and proper fraction.',`${frac(poly(cs),D)}=${K}+${frac(poly(rem),D)}`,'A1'),
 s('Introduce the two partial fractions.',`${frac(poly(rem),D)}=${frac('U',B(p))}+${frac('V',B(t))}`,'M1'),
 s('Clear the remaining denominators.',`${poly(rem)}=U${B(t)}+V${B(p)}`),
 s('Use the first root.',`${evaluate(rem,p)}=(${p-t})U\\quad\\Rightarrow\\quad U=${A}`,'A1'),
 s('Use the second root.',`${evaluate(rem,t)}=(${t-p})V\\quad\\Rightarrow\\quad V=${C}`,'A1'),
 s('Include the polynomial part in the final answer.',`${frac(poly(cs),D)}=${K}${piece(A,B(p))}${piece(C,B(t))}`,'A1'),
 s('State the original domain.',`x\\ne${p},${t}`)],6,{K,A,C,p,t,cs,rem});}
function threeDistinct(A=1,C=-2,E=3,p=1,t=-1,r=2){const cs=[A+C+E,-A*(t+r)-C*(p+r)-E*(p+t),A*t*r+C*p*r+E*p*t],D=`${B(p)}${B(t)}${B(r)}`;return q('three-fractions','Express the function as three partial fractions.',frac(poly(cs),D),sumFractions([[A,B(p)],[C,B(t)],[E,B(r)]]),[
 s('Use a numerator for every distinct linear factor.',`${frac('U',B(p))}+${frac('V',B(t))}+${frac('W',B(r))}`,'M1'),
 s('Clear denominators.',`\\begin{aligned}${poly(cs)}&=U${B(t)}${B(r)}\\\\&\\quad+V${B(p)}${B(r)}+W${B(p)}${B(t)}\\end{aligned}`,'M1'),
 s('Set x to the first root.',`${evaluate(cs,p)}=(${p-t})(${p-r})U\\Rightarrow U=${A}`,'A1'),
 s('Set x to the second root.',`${evaluate(cs,t)}=(${t-p})(${t-r})V\\Rightarrow V=${C}`,'A1'),
 s('Set x to the third root.',`${evaluate(cs,r)}=(${r-p})(${r-t})W\\Rightarrow W=${E}`,'A1'),
 s('Check the leading coefficient.',`U+V+W=${cs[0]}`),
 s('State the decomposition and exclusions.',`${sumFractions([[A,B(p)],[C,B(t)],[E,B(r)]])},\\quad x\\ne${p},${t},${r}`,'B1')],6,{A,C,E,p,t,r,cs});}
function reverse(A=2,C=-3,p=1,t=-2){const k=A+C,n=-A*t-C*p;return q('reverse-fractions','Find k and V so that the identity holds for all permitted x.',`${frac(`kx${term(n)}`,`${B(p)}${B(t)}`)}=${frac(A,B(p))}+${frac('V',B(t))}`,`k=${k},\\quad V=${C}`,[
 s('Clear denominators.',`kx${term(n)}=${A}${B(t)}+V${B(p)}`,'M1'),
 s('Set x to the first root in the polynomial identity.',`(${p})k${term(n)}=${A}(${p-t})`,'M1'),
 s('Isolate the multiple of k.',`(${p})k=${A*(p-t)-n}`),
 s('Solve for k.',`k=${frac(A*(p-t)-n,p)}=${k}`,'A1'),
 s('Use the second root.',`${k*t+n}=(${t-p})V`,'M1'),
 s('Solve for V.',`V=${frac(k*t+n,t-p)}=${C}`,'A1'),
 s('Check both coefficients in the cleared identity.',`k=${A}+(${C})=${k},\\quad ${n}=-(${A})(${t})-(${C})(${p})`),
 s('State the domain of the original identity.',`x\\ne${p},${t}`)],5,{A,C,p,t,k,n});}
const selected=n=>n===10?[division(),remainder(),parameters(),factorCubic(),reconstruct()]:n===11?[cancel(),addFractions(),divideFractions(),rationalEquation(),cancelledEquation()]:[distinct(),repeated(),improper(),threeDistinct(),reverse()];
function practice(n,seed){if(seed==null)return selected(n);let state=seed>>>0;const pick=arr=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return arr[Math.floor(state/4294967296*arr.length)];};const a=pick([1,2,3]),b=pick([-3,-2,2,4]),p=pick([1,2,3]),t=pick([-3,-2,-1]),c=pick([2,3,5]),r=pick([1,2,3]);return n===10?[division(a,b,c,r,pick([-3,1,5])),remainder(pick([2,3]),pick([-2,-1,1]),b,a,c),parameters(pick([-3,-2,1]),pick([-5,-1,3]),1,2),factorCubic(r,pick([1,3,5]),t),reconstruct(a,t,p,p+2)]:n===11?[cancel(p,p+2),addFractions(a,b,p,t),divideFractions(p,p+2),rationalEquation(t,p+3,0),cancelledEquation(p,pick([0,1,2]))]:[distinct(a,b,p,t),repeated(a,b,c,p,t),improper(a,c,b,p,t),threeDistinct(a,b,c,p,t,p+2),reverse(a,b,p,t)];}
const examples=(...items)=>items.map(([id,title,problem,note])=>({id,title,problem,note}));
const meta=[
 {title:'Polynomial division and factor theorems',unit:'Polynomial and rational algebra',unitLesson:1,objectives:['Divide a polynomial and verify its quotient–remainder identity.','Use factor and remainder conditions to determine coefficients and exact roots.'],kickoff:'What does a remainder tell us about an input?',kickoffTex:'P(x)=(2x-3)Q(x)+5',kickoffPrompt:'Find a value of x that removes the unknown quotient. What does this tell you about P?',recall:[['Division identity','P(x)=D(x)Q(x)+R(x)'],['Remainder theorem','D(a)=0\\Rightarrow R=P(a)\\quad\\text{for linear }D'],['Factor theorem','P(a)=0\\iff(x-a)\\text{ is a factor}']],condition:'For a non-monic linear divisor, solve D(x)=0 before evaluating the polynomial.',key:'The identity must account for every coefficient, including zero coefficients and the constant term.',tool:'remainder-theorem',pack:'p2-6a',examples:examples(['synthetic','Synthetic division: multiply, then add',synthetic(),'Start with the zero of the monic divisor. Each click reveals exactly one operation. The final column is the remainder.'],['synthetic-zero','Synthetic division: a missing power and a negative root',synthetic([1,0,-7,6],-3),'Keep the zero coefficient of x squared. For x+3 use −3, not +3. All previous operations remain visible.'],['division','Polynomial division: quotient and remainder',division(),'Reserve every line while subtracting. Ask which leading term must be cancelled next.'],['remainder','An exact non-integer input',remainder(),'The zero of 2x+1 is −1/2. Evaluate exactly rather than using the constant from the divisor.'],['parameters','Two conditions, two unknown coefficients',parameters(),'Translate each condition into an equation before eliminating.'],['factor','From a known factor to every root',factorCubic(),'Compare coefficients to find the quadratic quotient, then factor it completely.']),reasoning:{prompt:'A student evaluates P(3) to find this remainder. Which input should be used, and why?',tex:'P(x)\\div(2x-3)',note:'Set 2x−3=0. The remainder is P(3/2), since substituting 3/2 removes the quotient term.'}},
 {title:'Rational algebra and equations',unit:'Polynomial and rational algebra',unitLesson:2,objectives:['Simplify and combine rational expressions without losing restrictions.','Solve rational equations and reject excluded candidates.'],kickoff:'Can a cancelled factor still rule out a solution?',kickoffTex:'\\frac{x^2-9}{x-3}=6',kickoffPrompt:'Predict whether this equation has a solution. Keep the original denominator in view.',recall:[['Factor before cancelling','\\frac{AB}{AC}=\\frac BC,\\quad A\\ne0,\\ C\\ne0'],['Common denominator','\\frac A{D_1}+\\frac B{D_2}=\\frac{AD_2+BD_1}{D_1D_2}'],['Division','\\frac AB\\div\\frac CD=\\frac{AD}{BC},\\quad B,C,D\\ne0']],condition:'A simplified expression is equivalent only on the original permitted domain.',key:'Record exclusions before simplifying; check every candidate in the original equation.',tool:'algebraic-fractions',pack:'p2-6b',examples:examples(['cancel','Simplification with an excluded input',cancel(),'Distinguish a cancelled factor from a value restored to the domain.'],['divide','Division and a non-zero divisor',divideFractions(),'The second fraction must itself be defined and non-zero.'],['equation','A rational equation leading to a quadratic',rationalEquation(),'Multiply only on the permitted domain, then check both roots in the original equation.'],['excluded','An apparent solution that is excluded',cancelledEquation(),'The simplified linear equation has a candidate; the original equation has no solution.']),reasoning:{prompt:'A student cancels the common factor and concludes x=3. Explain the missing check.',tex:'\\frac{x^2-9}{x-3}=6\\Rightarrow x+3=6\\Rightarrow x=3',note:'The original denominator excludes x=3, so this equation has no solution.'}},
 {title:'Partial fractions',unit:'Polynomial and rational algebra',unitLesson:3,objectives:['Choose complete forms for distinct and repeated linear factors.','Divide improper fractions first and determine unknown numerators using identities.'],kickoff:'Which terms are needed before any coefficients are calculated?',kickoffTex:'\\frac{3x^2-4x+5}{(x-1)^2(x+2)}',kickoffPrompt:'Write the form of the decomposition. Why is a squared denominator alone insufficient?',recall:[['Distinct factors','\\frac{N(x)}{(x-p)(x-q)}=\\frac A{x-p}+\\frac B{x-q}'],['Repeated factor','\\frac A{x-p}+\\frac B{(x-p)^2}'],['Improper fraction','\\deg N\\ge\\deg D\\Rightarrow\\text{divide first}']],condition:'Substitution at excluded inputs is made in the cleared polynomial identity, not in the original rational function.',key:'Choose a complete form, clear denominators, determine coefficients, then retain the original exclusions.',tool:'partial-fractions',pack:'p2-10',examples:examples(['distinct','Two distinct linear factors',distinct(),'Substituting roots into the cleared identity isolates one coefficient at a time.'],['repeated','A repeated linear factor',repeated(),'Include both the first and second powers; compare coefficients to find the remaining numerator.'],['improper','An improper fraction',improper(),'Division produces a polynomial part that must remain in the final answer.'],['three','Three distinct factors',threeDistinct(),'Each root isolates a different coefficient; recombine as an independent check.']),reasoning:{prompt:'What is missing from this proposed decomposition?',tex:'\\frac{3x+1}{(x-1)^2(x+2)}=\\frac A{(x-1)^2}+\\frac B{x+2}',note:'Include a term C/(x−1) as well as A/(x−1)². A repeated factor requires each power up to its multiplicity.'}}
];
meta.forEach((L,i)=>{core.lessons.push(L);core.starters[i+10]=i===0?[['P(x)=x^3-2x+1:\\ P(-1)','2'],['2x-3=0','x=\\frac32'],['x^2-9','(x-3)(x+3)'],['(x-2)(x+3)\\text{: coefficient of }x','1']]:i===1?[['x^2-4','(x-2)(x+2)'],['\\frac1{x-2}\\text{ is defined when?}','x\\ne2'],['\\frac23\\div\\frac45','\\frac56'],['x^2-3x-10=0','x=-2\\text{ or }5']]:[['(x-1)(x+2)','x^2+x-2'],['2x+1=A(x+2)+B(x-1):\\ A+B','2'],['\\frac{x^2+1}{x^2-1}\\text{ is proper?}','\\text{No}'],['(x-1)^2=0','x=1\\text{ (repeated)}']];});
const oldPractice=core.practice,oldSelected=core.selected;core.practice=(n,seed)=>n>=10?practice(n,seed):oldPractice(n,seed);core.selected=n=>n>=10?selected(n):oldSelected(n);
core.polynomialTopics={synthetic,division,remainder,parameters,factorCubic,reconstruct,cancel,addFractions,divideFractions,rationalEquation,cancelledEquation,distinct,repeated,improper,threeDistinct,reverse};
if(typeof module==='object'&&module.exports)module.exports=core;
})(typeof window!=='undefined'?window:globalThis);
