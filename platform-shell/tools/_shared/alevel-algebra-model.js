/* Shared, reproducible teaching examples and paper practice for Pure Algebra module 1. */
(function(root){
'use strict';
const frac=(a,b)=>`\\frac{${a}}{${b}}`,pow=(a,n)=>`${a}^{${n}}`;
const step=(text,tex,mark)=>({text,tex,mark});
const q=(id,prompt,tex,answer,steps,marks=3)=>({id,prompt,tex,answer,steps,marks,kind:'algebra'});
function rational(r=2,n=4,m=3,negative=false){const base=r**n,den=r**m,ex=(negative?'-':'')+frac(m,n);return q('index','Evaluate exactly, without a calculator.',pow(base,ex),negative?frac(1,den):String(den),[
 step('The denominator of the index names the root.',`\\sqrt[${n}]{${base}}=${r}`,'M1'),
 step('The numerator names the power.',`${r}^{${m}}=${den}`,'M1'),
 step(negative?'The negative index takes the reciprocal.':'The index is positive, so retain this value.',`${pow(base,ex)}=${negative?frac(1,den):den}`,'A1')]);}
function laws(a=2,b=3){const n=2*a-b,answer=n===0?'1':n===2?'x':n%2===0?`x^{${n/2}}`:`x^{${frac(n,2)}}`;return q('laws','For x > 0, simplify to a single power of x.',`\\frac{(x^{${frac(a,3)}})^3}{x^{${frac(b,2)}}}`,answer,[
 step('Multiply the indices for a power raised to a power.',`(x^{${frac(a,3)}})^3=x^{${a}}`,'M1'),
 step('Subtract the denominator index when dividing equal bases.',`x^{${a}}\\div x^{${frac(b,2)}}=x^{${a}-${frac(b,2)}}`,'M1'),
 step('Use a common denominator for the index.',answer,'A1')]);}
function equation(t=3){return q('equation','Solve for x > 0. Check your solution.',`x^{${frac(3,2)}}=${t**3}`,String(t*t),[
 step('Write the fractional power as a power of the positive square root.',`(\\sqrt{x})^3=${t**3}`,'M1'),
 step('Take cube roots on both sides.',`\\sqrt{x}=${t}`,'M1'),
 step('Square both sides; check in the original equation.',`x=${t*t},\\quad (${t*t})^{${frac(3,2)}}=${t**3}`,'A1')]);}
function surd(k=3,d=2,j=2){return q('surd','Simplify fully, giving an exact answer.',`\\sqrt{${k*k*d}}+${j}\\sqrt{${d}}`,`${k+j}\\sqrt{${d}}`,[
 step('Extract a square factor from the radicand.',`\\sqrt{${k*k*d}}=\\sqrt{${k*k}\\times${d}}`,'M1'),
 step('The positive square root of the square factor comes outside.',`\\sqrt{${k*k*d}}=${k}\\sqrt{${d}}`,'M1'),
 step('Combine multiples of the same surd.',`${k}\\sqrt{${d}}+${j}\\sqrt{${d}}=${k+j}\\sqrt{${d}}`,'A1')]);}
function conjugate(a=3,d=2){const den=a*a-d;return q('conjugate','Rationalise the denominator and simplify.',frac(1,`${a}+\\sqrt{${d}}`),frac(`${a}-\\sqrt{${d}}`,den),[
 step('Multiply by one, written using the conjugate.',`${frac(1,`${a}+\\sqrt{${d}}`)}\\times${frac(`${a}-\\sqrt{${d}}`,`${a}-\\sqrt{${d}}`)}`,'M1'),
 step('Expand the denominator: the two surd terms cancel.',`(${a}+\\sqrt{${d}})(${a}-\\sqrt{${d}})=${a*a}-${d}=${den}`,'M1'),
 step('Write the exact result with a rational denominator.',frac(`${a}-\\sqrt{${d}}`,den),'A1')]);}
function error(d=5){return q('error','A student claims the following equality. Decide whether it is true and justify your answer.',`\\sqrt{${d}+${d}}=\\sqrt{${d}}+\\sqrt{${d}}`,'\\text{False}',[
 step('Evaluate the left side as one square root.',`\\text{Left side}=\\sqrt{${2*d}}`,'M1'),
 step('Combine the like surds on the right.',`\\text{Right side}=2\\sqrt{${d}}`,'M1'),
 step('Both sides are positive; their squares differ, so they are unequal.',`(\\sqrt{${2*d}})^2=${2*d}\\ne${4*d}=(2\\sqrt{${d}})^2`,'A1')]);}
function rectangle(a=4,d=3){return q('rectangle','A rectangle has the dimensions shown. Find its exact area and perimeter. Explain why one answer is rational.',`l=${a}+\\sqrt{${d}},\\quad w=${a}-\\sqrt{${d}}`, `A=${a*a-d},\\quad P=${4*a}`,[
 step('Multiply the two lengths to find the area.',`A=(${a}+\\sqrt{${d}})(${a}-\\sqrt{${d}})`,'M1'),
 step('Use a difference of squares.',`A=${a*a}-${d}=${a*a-d}`,'A1'),
 step('Add the two lengths, then double.',`P=2\\bigl((${a}+\\sqrt{${d}})+(${a}-\\sqrt{${d}})\\bigr)=${4*a}`,'M1'),
 step('The surd terms cancel in both expressions.',`A=${a*a-d},\\quad P=${4*a}`,'A1')],4);}
function parameter(b=3,t=2){return q('parameter','Solve the equation. State the restriction on x and check the result.',`(x-${b})^{-${frac(1,2)}}=${frac(1,t)}`,`x=${b+t*t}`,[
 step('The square root is in a denominator, so x must exceed the shift.',`x>${b}`,'B1'),
 step('Write the negative index as a reciprocal.',`${frac(1,`\\sqrt{x-${b}}`)}=${frac(1,t)}`,'M1'),
 step('Equate the positive denominators.',`\\sqrt{x-${b}}=${t}`,'M1'),
 step('Square, solve, and check in the original equation.',`x-${b}=${t*t}\\Rightarrow x=${b+t*t},\\quad (${t*t})^{-${frac(1,2)}}=${frac(1,t)}`,'A1')],4);}
function indexQuadratic(a=2,b=3){return q('index-quadratic','Solve for real x. Use a substitution and check every solution.',`x-${a+b}\\sqrt{x}+${a*b}=0`,`x=${a*a}\\text{ or }x=${b*b}`,[
 step('Set t = √x. Then x = t² and t ≥ 0.',`t^2-${a+b}t+${a*b}=0`,'M1'),
 step('Factorise the quadratic in t.',`(t-${a})(t-${b})=0`,'M1'),
 step('Both roots satisfy the restriction on t.',`t=${a}\\text{ or }t=${b}`,'A1'),
 step('Return to x by squaring each permitted value.',`x=${a*a}\\text{ or }x=${b*b}`,'M1'),
 step('Check both values in the original equation.',`${a*a}-${a+b}(${a})+${a*b}=0,\\quad ${b*b}-${a+b}(${b})+${a*b}=0`,'A1')],5);}
function selected(lesson){return lesson===1?[rational(),rational(3,2,1,true),laws(),equation(),parameter()]:lesson===2?[surd(),conjugate(),error(),surd(2,3,4),rectangle()]:[laws(3,5),indexQuadratic(),conjugate(4,3),rectangle(5,2),parameter(5,3)];}
function practice(lesson,seed){if(seed==null)return selected(lesson);let state=seed>>>0;const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;},pick=a=>a[Math.floor(random()*a.length)],r=pick([2,3,4]),d=pick([2,3,5,7]),a=pick([3,4,5,6]),t=pick([2,3,4,5]);
 const out=lesson===1?[rational(r,pick([2,3,4]),pick([1,2,3]),random()<.5),laws(pick([2,3,4]),pick([1,3,5,7])),equation(t),parameter(a,t),rational(pick([2,3]),3,2,true)]:lesson===2?[surd(a,d,pick([2,3,4])),conjugate(a,d),error(d),surd(r,pick([2,3,5]),a),rectangle(a,d)]:[laws(r,pick([1,3,5])),indexQuadratic(r,r+pick([1,2,3])),conjugate(a,d),rectangle(a,d),parameter(a,t)];
 return out.map((p,i)=>({...p,id:`L${lesson}-${seed}-Q${i+1}`}));}
const starters={1:[['2^3\\times2^4','2^7=128'],['(3^2)^3','3^6=729'],['\\sqrt{81}','9'],['\\frac{1}{4}\\div\\frac{1}{2}','\\frac{1}{2}']],2:[['\\sqrt{49}','7'],['3x+2x','5x'],['(x+3)(x-3)','x^2-9'],['\\frac{3}{5}\\times\\frac{2}{2}','\\frac{6}{10}=\\frac{3}{5}']],3:[['16^{\\frac{1}{2}}','4'],['8^{-1}','\\frac{1}{8}'],['\\sqrt{12}','2\\sqrt{3}'],['(5+\\sqrt{2})(5-\\sqrt{2})','23']]};
const lessons=[{title:'Rational indices and algebraic powers',objectives:['Interpret rational, negative and zero indices.','Simplify algebraic powers and solve equations with domain checks.'],kickoff:'Can a power make a positive number smaller?',kickoffTex:'16^{\\frac{3}{4}},\\quad16^{-\\frac{3}{4}}',terms:[['Rational index','A fractional exponent combines a root and a power. For a positive base, take the denominator root and apply the numerator power.'],['Negative index','A negative exponent means taking a reciprocal. It does not make a positive base negative.'],['Domain','The set of inputs for which an expression is defined.']],key:'For a > 0: take the denominator root, apply the numerator power, then use a reciprocal if the index is negative.',example:rational(),challenge:parameter(),tool:'exponents-index-notation',pack:'p2-1'},
{title:'Surds and rationalising denominators',objectives:['Simplify and combine like surds.','Use a conjugate to rationalise and retain exact values.'],kickoff:'Can an exact length be useful without a decimal?',kickoffTex:'\\frac{1}{3+\\sqrt{2}}',terms:[['Surd','An irrational root left in exact form, for example √2. √9 = 3 is not a surd.'],['Like surds','Terms with the same simplified irrational root, such as 3√2 and 5√2.'],['Conjugate','For a + √b, the paired expression a − √b; their product is a² − b.']],key:'Simplify the roots before combining like surds. Rationalise by multiplying numerator and denominator by the same non-zero expression.',example:surd(),challenge:conjugate(),tool:'surds-radicals',pack:'p2-2'},
{title:'Exact algebra: connected exam practice',objectives:['Choose between index laws, surd manipulation and conjugates.','Show a complete argument, check restrictions and interpret exact results.'],kickoff:'Can two irrational lengths give a rational area?',kickoffTex:'l=4+\\sqrt{3},\\quad w=4-\\sqrt{3}',terms:[['Exact value','A value without rounding, including a fraction or a surd.'],['Equivalent expressions','Expressions with the same value for every input in the stated domain.'],['Restriction','A condition needed to keep each algebraic step valid.']],key:'Keep exact values, state restrictions before manipulating, and check solutions in the original expression.',example:rectangle(),challenge:parameter(),tool:'surds-radicals',pack:'p2-2'}];
root.KaizenALevelAlgebraModel={practice,selected,starters,lessons};
if(typeof module==='object'&&module.exports)module.exports=root.KaizenALevelAlgebraModel;
})(typeof window!=='undefined'?window:globalThis);
