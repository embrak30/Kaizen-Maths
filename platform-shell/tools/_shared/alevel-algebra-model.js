/* Shared, reproducible teaching examples and paper practice for Pure Algebra module 1. */
(function(root){
'use strict';
const frac=(a,b)=>`\\frac{${a}}{${b}}`,pow=(a,n)=>`${a}^{${n}}`;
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
function selected(lesson){return lesson===1?[rational(),rational(3,2,1,true),laws(),equation(),parameter()]:lesson===2?[surd(),conjugate(),error(),surd(2,3,4),rectangle()]:[laws(3,5),indexQuadratic(),conjugate(4,3),rectangle(5,2),parameter(5,3)];}
function practice(lesson,seed){if(seed==null)return selected(lesson);let state=seed>>>0;const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;},pick=a=>a[Math.floor(random()*a.length)],r=pick([2,3,4]),d=pick([2,3,5,7]),a=pick([3,4,5,6]),t=pick([2,3,4,5]);
 const out=lesson===1?[rational(r,pick([2,3,4]),pick([1,2,3]),random()<.5),laws(pick([2,3,4]),pick([1,3,5,7])),equation(t),parameter(a,t),rational(pick([2,3]),3,2,true)]:lesson===2?[surd(a,d,pick([2,3,4])),conjugate(a,d),error(d),surd(r,pick([2,3,5]),a),rectangle(a,d)]:[laws(r,pick([1,3,5])),indexQuadratic(r,r+pick([1,2,3])),conjugate(a,d),rectangle(a,d),parameter(a,t)];
 return out.map((p,i)=>({...p,id:`L${lesson}-${seed}-Q${i+1}`}));}
const starters={1:[['2^3\\times2^4','2^7=128'],['(3^2)^3','3^6=729'],['\\sqrt{81}','9'],['\\frac{1}{4}\\div\\frac{1}{2}','\\frac{1}{2}']],2:[['\\sqrt{49}','7'],['3x+2x','5x'],['(x+3)(x-3)','x^2-9'],['\\frac{3}{5}\\times\\frac{2}{2}','\\frac{6}{10}=\\frac{3}{5}']],3:[['16^{\\frac{1}{2}}','4'],['8^{-1}','\\frac{1}{8}'],['\\sqrt{12}','2\\sqrt{3}'],['(5+\\sqrt{2})(5-\\sqrt{2})','23']]};
const lessons=[{title:'Rational indices and algebraic powers',objectives:['Use index laws to explain zero, negative and fractional powers.','Evaluate exact powers and solve equations, showing every step.'],kickoff:'What does the index tell us to do?',kickoffTex:'5^3',terms:[['Rational index','A fractional exponent combines a root and a power. For a positive base, take the denominator root and apply the numerator power.'],['Negative index','A negative exponent means taking a reciprocal. It does not make a positive base negative.'],['Domain','The set of inputs for which an expression is defined.']],key:'For a > 0: take the denominator root, apply the numerator power, then use a reciprocal if the index is negative.',example:rational(),challenge:parameter(),tool:'exponents-index-notation',pack:'p2-1'},
{title:'Surds and rationalising denominators',objectives:['Simplify and combine like surds.','Use a conjugate to rationalise and retain exact values.'],kickoff:'Can an exact length be useful without a decimal?',kickoffTex:'\\frac{1}{3+\\sqrt{2}}',terms:[['Surd','An irrational root left in exact form, for example √2. √9 = 3 is not a surd.'],['Like surds','Terms with the same simplified irrational root, such as 3√2 and 5√2.'],['Conjugate','For a + √b, the paired expression a − √b; their product is a² − b.']],key:'Simplify the roots before combining like surds. Rationalise by multiplying numerator and denominator by the same non-zero expression.',example:surd(),challenge:conjugate(),tool:'surds-radicals',pack:'p2-2'},
{title:'Exact algebra: connected exam practice',objectives:['Choose between index laws, surd manipulation and conjugates.','Show a complete argument, check restrictions and interpret exact results.'],kickoff:'Can two irrational lengths give a rational area?',kickoffTex:'l=4+\\sqrt{3},\\quad w=4-\\sqrt{3}',terms:[['Exact value','A value without rounding, including a fraction or a surd.'],['Equivalent expressions','Expressions with the same value for every input in the stated domain.'],['Restriction','A condition needed to keep each algebraic step valid.']],key:'Keep exact values, state restrictions before manipulating, and check solutions in the original expression.',example:rectangle(),challenge:parameter(),tool:'surds-radicals',pack:'p2-2'}];
root.KaizenALevelAlgebraModel={practice,selected,starters,lessons,teaching:{rational,laws,equation,parameter}};
if(typeof module==='object'&&module.exports)module.exports=root.KaizenALevelAlgebraModel;
})(typeof window!=='undefined'?window:globalThis);
