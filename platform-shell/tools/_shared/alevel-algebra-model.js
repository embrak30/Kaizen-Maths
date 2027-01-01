/* Shared, reproducible teaching examples and paper practice for Pure Algebra module 1. */
(function(root){
'use strict';
const frac=(a,b)=>`\\frac{${a}}{${b}}`,pow=(a,n)=>`${a}^{${n}}`;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const step=(text,tex,mark)=>({text,tex,mark});
const q=(id,prompt,tex,answer,steps,marks=3)=>({id,prompt,tex,answer,steps,marks,kind:'algebra'});
function rational(r=2,n=4,m=3,negative=false){
 const base=r**n,value=r**m,ex=(negative?'-':'')+frac(m,n),positive=pow(base,frac(m,n)),expression=pow(base,ex),root=`\\sqrt[${n}]{${base}}`,rows=[];
 if(negative)rows.push(step('Write the negative power as a reciprocal.',`${expression}=${frac(1,positive)}`,'M1'));
 rows.push(step('The denominator gives the root.',negative?`${expression}=${frac(1,`(${root})^{${m}}`)}`:`${expression}=(${root})^{${m}}`,negative?undefined:'M1'));
 rows.push(step('Identify the root using an integer power.',`${r}^{${n}}=${base}`));
 rows.push(step('Evaluate this root.',`${root}=${r}`));
 rows.push(step('Substitute the root value.',negative?`${expression}=${frac(1,`${r}^{${m}}`)}`:`${expression}=${r}^{${m}}`,'M1'));
 if(m>1)rows.push(step('Write the power as repeated multiplication.',negative?`${expression}=${frac(1,Array(m).fill(r).join('\\times'))}`:`${expression}=${Array(m).fill(r).join('\\times')}`));
 rows.push(step('Evaluate exactly.',`${expression}=${negative?frac(1,value):value}`,'A1'));
 return q('index','Evaluate exactly, without a calculator.',expression,negative?frac(1,value):String(value),rows);
}
function laws(a=2,b=3){const n=2*a-b,answer=n===0?'1':n===2?'x':n%2===0?`x^{${n/2}}`:`x^{${frac(n,2)}}`,expression=`\\frac{(x^{${frac(a,3)}})^3}{x^{${frac(b,2)}}}`;
 return q('laws','For x > 0, simplify to a single power of x.',expression,answer,[
 step('Start with the power of a power.',`(x^{${frac(a,3)}})^3=x^{${frac(a,3)}\\times3}`,'M1'),
 step('Calculate this index.',`${frac(a,3)}\\times3=${frac(a*3,3)}=${a}`),
 step('Substitute in the original quotient.',`${expression}=${frac(`x^{${a}}`,`x^{${frac(b,2)}}`)}`),
 step('Divide equal bases: subtract the indices.',`=x^{${a}-${frac(b,2)}}`,'M1'),
 step('Give the indices a common denominator.',`=x^{${frac(2*a,2)}-${frac(b,2)}}`),
 step('Subtract the numerators.',`=x^{${frac(n,2)}}`),
 step('Simplify the final power.',`=${answer}`,'A1')]);}
function equation(t=3){const val=t**3;return q('equation','Solve for x > 0. Check your solution.',`x^{${frac(3,2)}}=${val}`,`x=${t*t}`,[
 step('State the domain.',`x>0`),
 step('Write the fractional index as a root and a power.',`(\\sqrt{x})^3=${val}`,'M1'),
 step('Take the cube root of both sides.',`\\sqrt[3]{(\\sqrt{x})^3}=\\sqrt[3]{${val}}`),
 step('Simplify both sides.',`\\sqrt{x}=${t}`,'M1'),
 step('Square both sides.',`(\\sqrt{x})^2=${t}^2`),
 step('State the solution.',`x=${t*t}`,'A1'),
 step('Check by substitution.',`(${t*t})^{${frac(3,2)}}=(\\sqrt{${t*t}})^3=${t}^3=${val}`)]);}
function surd(k=3,d=2,j=2){return q('surd','Simplify fully, giving an exact answer.',`\\sqrt{${k*k*d}}+${j}\\sqrt{${d}}`,`${k+j}\\sqrt{${d}}`,[
 step('Find a square factor.',`\\sqrt{${k*k*d}}+${j}\\sqrt{${d}}=\\sqrt{${k*k}\\times${d}}+${j}\\sqrt{${d}}`,'M1'),
 step('Split the product under the root.',`=\\sqrt{${k*k}}\\sqrt{${d}}+${j}\\sqrt{${d}}`),
 step('Evaluate the square root of the square factor.',`=${k}\\sqrt{${d}}+${j}\\sqrt{${d}}`,'M1'),
 step('Add the coefficients of these like surds.',`=(${k}+${j})\\sqrt{${d}}`),
 step('Give the simplified exact answer.',`=${k+j}\\sqrt{${d}}`,'A1')]);}
function conjugate(a=3,d=2){const den=a*a-d,conj=`${a}-\\sqrt{${d}}`;return q('conjugate','Rationalise the denominator and simplify.',frac(1,`${a}+\\sqrt{${d}}`),frac(conj,den),[
 step('Choose the conjugate.',`${a}+\\sqrt{${d}}\\quad\\longleftrightarrow\\quad${conj}`),
 step('Multiply numerator and denominator by it.',`\\frac{1}{${a}+\\sqrt{${d}}}\\times\\frac{${conj}}{${conj}}`,'M1'),
 step('Multiply the numerators and the denominators.',`=\\frac{${conj}}{(${a}+\\sqrt{${d}})(${conj})}`),
 step('Expand the denominator fully.',`=\\frac{${conj}}{${a*a}-${a}\\sqrt{${d}}+${a}\\sqrt{${d}}-(\\sqrt{${d}})^2}`,'M1'),
 step('The opposite surd terms cancel.',`=\\frac{${conj}}{${a*a}-${d}}`),
 step('Evaluate the rational denominator.',`=${frac(conj,den)}`,'A1')]);}
function error(d=5){return q('error','A student claims the following equality. Decide whether it is true and justify your answer.',`\\sqrt{${d}+${d}}=\\sqrt{${d}}+\\sqrt{${d}}`,'\\text{False}',[
 step('Evaluate the left side as one square root.',`\\text{Left side}=\\sqrt{${2*d}}`,'M1'),
 step('Combine the like surds on the right.',`\\text{Right side}=2\\sqrt{${d}}`,'M1'),
 step('Both sides are positive; their squares differ, so they are unequal.',`(\\sqrt{${2*d}})^2=${2*d}\\ne${4*d}=(2\\sqrt{${d}})^2`,'A1')]);}
function rectangle(a=4,d=3){return q('rectangle','A rectangle has the lengths shown. Find its exact area and perimeter. Explain why both answers are rational.',`l=${a}+\\sqrt{${d}},\\quad w=${a}-\\sqrt{${d}}`, `A=${a*a-d},\\quad P=${4*a}`,[
 step('Use the area formula.',`A=lw=(${a}+\\sqrt{${d}})(${a}-\\sqrt{${d}})`,'M1'),
 step('Expand all four products.',`A=${a*a}-${a}\\sqrt{${d}}+${a}\\sqrt{${d}}-(\\sqrt{${d}})^2`),
 step('Cancel the opposite terms and square the surd.',`A=${a*a}-${d}`),
 step('Calculate the exact area.',`A=${a*a-d}`,'A1'),
 step('Use the perimeter formula.',`P=2(l+w)=2[(${a}+\\sqrt{${d}})+(${a}-\\sqrt{${d}})]`,'M1'),
 step('Collect the lengths inside the brackets.',`P=2(${2*a})`),
 step('Evaluate; the surds have cancelled in both answers.',`P=${4*a}`,'A1')],4);}
function parameter(b=3,t=2){return q('parameter','Solve the equation. State the restriction on x and check the result.',`(x-${b})^{-${frac(1,2)}}=${frac(1,t)}`,`x=${b+t*t}`,[
 step('The square root is in a denominator.',`x-${b}>0\\quad\\Rightarrow\\quad x>${b}`,'B1'),
 step('Rewrite the negative index.',`${frac(1,`(x-${b})^{${frac(1,2)}}`)}=${frac(1,t)}`,'M1'),
 step('Rewrite the half power as a square root.',`${frac(1,`\\sqrt{x-${b}}`)}=${frac(1,t)}`),
 step('Take reciprocals of both positive sides.',`\\sqrt{x-${b}}=${t}`,'M1'),
 step('Square both sides.',`x-${b}=${t}^2`),
 step('Evaluate the square.',`x-${b}=${t*t}`),
 step('Add the constant to both sides.',`x=${t*t}+${b}=${b+t*t}`,'A1'),
 step('Check in the original equation.',`(${b+t*t}-${b})^{-1/2}=${frac(1,`\\sqrt{${t*t}}`)}=${frac(1,t)}`)],4);}
function indexQuadratic(a=2,b=3){return q('index-quadratic','Solve for real x. Use a substitution and check every solution.',`x-${a+b}\\sqrt{x}+${a*b}=0`,`x=${a*a}\\text{ or }x=${b*b}`,[
 step('The square root requires a non-negative input.',`x\\ge0`),
 step('Choose a new variable for the square root.',`t=\\sqrt{x},\\quad t\\ge0,\\quad x=t^2`),
 step('Substitute for both x and its square root.',`t^2-${a+b}t+${a*b}=0`,'M1'),
 step('Find two numbers with the required sum and product.',`(-${a})+(-${b})=-${a+b},\\quad(-${a})(-${b})=${a*b}`),
 step('Factorise the quadratic.',`(t-${a})(t-${b})=0`,'M1'),
 step('Set each factor equal to zero; both roots are allowed.',`t=${a}\\quad\\text{or}\\quad t=${b}`,'A1'),
 step('Return to x by squaring each value.',`x=${a}^2=${a*a}\\quad\\text{or}\\quad x=${b}^2=${b*b}`,'M1'),
 step('Check the first solution.',`${a*a}-${a+b}\\sqrt{${a*a}}+${a*b}=0`),
 step('Check the second solution.',`${b*b}-${a+b}\\sqrt{${b*b}}+${a*b}=0`,'A1')],5);}
function multiLaws(a=3,b=2){const ex=frac(2*a-1,2),ey=(2*b+1)%3===0?String((2*b+1)/3):frac(2*b+1,3),answer=frac(`x^{${ex}}`,`y^{${ey}}`);return q('mixed-indices','For x > 0 and y > 0, simplify using positive indices.',frac(`(x^{${frac(a,2)}}y^{-${frac(b,3)}})^2`,`x^{1/2}y^{1/3}`),answer,[
 step('Apply the outer power to each factor.',`\\frac{x^{${frac(a,2)}\\times2}y^{-${frac(b,3)}\\times2}}{x^{1/2}y^{1/3}}`,'M1'),
 step('Multiply the indices.',`=\\frac{x^{${a}}y^{-${frac(2*b,3)}}}{x^{1/2}y^{1/3}}`),
 step('Divide equal bases separately.',`=x^{${a}-1/2}y^{-${frac(2*b,3)}-1/3}`,'M1'),
 step('Use common denominators.',`=x^{${frac(2*a,2)}-1/2}y^{-${frac(2*b,3)}-1/3}`),
 step('Subtract the indices.',`=x^{${ex}}y^{-${ey}}`,'A1'),
 step('Write the negative power in the denominator.',`=${answer}`,'A1')],4);}
function fractionalQuadratic(a=2,b=3){return q('fractional-quadratic','Solve for x > 0. Give exact values and check both solutions.',`x^{2/3}-${a+b}x^{1/3}+${a*b}=0`,`x=${a**3}\\text{ or }x=${b**3}`,[
 step('Substitute for the repeated fractional power.',`t=x^{1/3},\\quad t>0,\\quad x=t^3`),
 step('Rewrite the higher power using the same variable.',`x^{2/3}=(x^{1/3})^2=t^2`,'M1'),
 step('Form a quadratic in t.',`t^2-${a+b}t+${a*b}=0`),
 step('Factorise.',`(t-${a})(t-${b})=0`,'M1'),
 step('Solve each linear factor.',`t=${a}\\quad\\text{or}\\quad t=${b}`,'A1'),
 step('Cube both possible values to return to x.',`x=${a}^3=${a**3}\\quad\\text{or}\\quad x=${b}^3=${b**3}`,'M1'),
 step('Check the first solution.',`${a**3}^{2/3}-${a+b}(${a**3}^{1/3})+${a*b}=${a*a}-${(a+b)*a}+${a*b}=0`),
 step('Check the second solution.',`${b**3}^{2/3}-${a+b}(${b**3}^{1/3})+${a*b}=${b*b}-${(a+b)*b}+${a*b}=0`,'A1')],5);}
function conjugateSum(a=3,d=2){const den=a*a-d,num=2*a,g=gcd(num,den),answer=den/g===1?String(num/g):frac(num/g,den/g);return q('conjugate-sum','Simplify exactly and explain why the result is rational.',`${frac(1,`${a}+\\sqrt{${d}}`)}+${frac(1,`${a}-\\sqrt{${d}}`)}`,answer,[
 step('Use the product of the two denominators.',`\\frac{(${a}-\\sqrt{${d}})+(${a}+\\sqrt{${d}})}{(${a}+\\sqrt{${d}})(${a}-\\sqrt{${d}})}`,'M1'),
 step('Expand the numerator.',`=\\frac{${a}-\\sqrt{${d}}+${a}+\\sqrt{${d}}}{(${a}+\\sqrt{${d}})(${a}-\\sqrt{${d}})}`),
 step('Cancel opposite surd terms in the numerator.',`=\\frac{${num}}{(${a}+\\sqrt{${d}})(${a}-\\sqrt{${d}})}`,'A1'),
 step('Expand the denominator.',`=\\frac{${num}}{${a*a}-${a}\\sqrt{${d}}+${a}\\sqrt{${d}}-(\\sqrt{${d}})^2}`,'M1'),
 step('Cancel the opposite terms and square the root.',`=\\frac{${num}}{${a*a}-${d}}`),
 step('Evaluate the denominator.',`=${frac(num,den)}`,'A1'),
 ...(g>1?[step('Reduce the fraction to its simplest form.',`=${answer}`)]:[]),
 step('The numerator and non-zero denominator are integers.',`${a*a}>${d}\\quad\\Rightarrow\\quad${den}>0`,'B1')],5);}
function surdEquation(c=2,t=4){const k=t*t-c-t,valid=c+t,invalid=c+1-t,sum=2*c+1,prod=c*c-k,shift=k===0?'x':`x${k>0?'+':'-'}${Math.abs(k)}`,poly=`x^2-${sum}x${prod===0?'':(prod<0?'-':'+')+Math.abs(prod)}`,factor=v=>v===0?'x':v<0?`(x+${-v})`:`(x-${v})`;
 return q('surd-equation','Solve the equation over the reals. Justify rejecting any extraneous solution.',`\\sqrt{${shift}}=x-${c}`,`x=${valid}`,[
 step('The right side must be non-negative.',`x-${c}\\ge0\\quad\\Rightarrow\\quad x\\ge${c}`,'B1'),
 step('Square both sides.',`${shift}=(x-${c})^2`,'M1'),
 step('Expand the squared bracket.',`${shift}=x^2-${2*c}x+${c*c}`),
 step('Rearrange to a quadratic equation.',`${poly}=0`,'M1'),
 step('Factorise.',`${factor(valid)}${factor(invalid)}=0`,'M1'),
 step('Solve both factors.',`x=${valid}\\quad\\text{or}\\quad x=${invalid}`),
 step('Reject the root that violates the original sign condition.',`${invalid}<${c}\\quad\\Rightarrow\\quad x\\ne${invalid}`,'A1'),
 step('Check the retained root in the original equation.',`\\sqrt{${valid}${k>=0?'+':'-'}${Math.abs(k)}}=\\sqrt{${t*t}}=${t}=${valid}-${c}`,'A1')],6);}
function selected(lesson){return lesson===1?[rational(2,5,2,true),laws(3,5),multiLaws(),fractionalQuadratic(),parameter(5,3)]:lesson===2?[surd(3,2,4),conjugate(4,3),conjugateSum(),surdEquation(),rectangle(5,3)]:[multiLaws(4,2),indexQuadratic(),conjugateSum(4,3),surdEquation(3,4),fractionalQuadratic(2,5)];}
function practice(lesson,seed){if(seed==null)return selected(lesson);let state=seed>>>0;const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;},pick=a=>a[Math.floor(random()*a.length)],r=pick([2,3,4]),d=pick([2,3,5,7]),a=pick([3,4,5,6]),t=pick([2,3,4,5]);
 const out=lesson===1?[rational(r,pick([2,3,4]),pick([1,2,3]),random()<.5),laws(pick([2,3,4]),pick([1,3,5,7])),multiLaws(a,r),fractionalQuadratic(r,r+pick([1,2,3])),parameter(a,t)]:lesson===2?[surd(a,d,pick([2,3,4])),conjugate(a,d),conjugateSum(a,d),surdEquation(r,3+(t%2)),rectangle(a,d)]:[multiLaws(a,r),indexQuadratic(r,r+pick([1,2,3])),conjugateSum(a,d),surdEquation(r,3+(t%2)),fractionalQuadratic(r,r+pick([1,2,3]))];
 return out.map((p,i)=>({...p,id:`L${lesson}-${seed}-Q${i+1}`}));}
const starters={1:[['x^3x^4','x^7'],['(x^2)^3','x^6'],['16^{3/4}','8'],['27^{-2/3}','\\frac19']],2:[['\\sqrt{72}','6\\sqrt2'],['3\\sqrt8-\\sqrt{18}','3\\sqrt2'],['(5+\\sqrt3)(5-\\sqrt3)','22'],['\\frac1{\\sqrt5}','\\frac{\\sqrt5}{5}']],3:[['(x^{1/3})^2','x^{2/3}'],['\\sqrt{x^2}','|x|'],['(a+b)(a-b)','a^2-b^2'],['x^{-1/2}\\ (x>0)','\\frac1{\\sqrt{x}}']]};
const lessons=[{title:'Rational indices and algebraic powers',objectives:['Combine index laws with fractional and negative powers.','Solve disguised quadratic equations and justify domain restrictions.'],kickoff:'Which substitution makes this equation a quadratic?',kickoffTex:'x^{2/3}-5x^{1/3}+6=0,\\quad x>0',key:'Use index laws consistently, state restrictions and return to the original variable after a substitution.',example:rational(2,5,2,true),challenge:fractionalQuadratic(),tool:'exponents-index-notation',pack:'p2-1'},
{title:'Surds and rationalising denominators',objectives:['Use conjugates to simplify connected exact expressions.','Solve surd equations and reject extraneous roots.'],kickoff:'Why might this sum be rational?',kickoffTex:'\\frac1{3+\\sqrt2}+\\frac1{3-\\sqrt2}',key:'A conjugate removes surds from a denominator; squaring an equation can introduce roots that fail the original equation.',example:conjugate(4,3),challenge:surdEquation(),tool:'surds-radicals',pack:'p2-2'},
{title:'Exact algebra: connected exam practice',objectives:['Choose and connect index laws, conjugates and substitution.','Present complete exact solutions with valid restrictions and checks.'],kickoff:'Which candidate roots will satisfy the original equation?',kickoffTex:'\\sqrt{x+9}=x-3',key:'Choose the method from the structure, keep exact values and check candidate solutions in the original equation.',example:indexQuadratic(),challenge:fractionalQuadratic(2,5),tool:'surds-radicals',pack:'p2-2'}];
root.KaizenALevelAlgebraModel={practice,selected,starters,lessons,teaching:{rational,laws,equation,parameter,multiLaws,fractionalQuadratic,conjugateSum,surdEquation,conjugate,indexQuadratic}};
if(typeof module==='object'&&module.exports)module.exports=root.KaizenALevelAlgebraModel;
})(typeof window!=='undefined'?window:globalThis);
