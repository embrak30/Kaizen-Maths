/* A-level Quadratics: teacher-led applications, exact working and reproducible practice. */
(function(root){'use strict';
const core=typeof module==='object'&&module.exports?require('./alevel-algebra-model'):root.KaizenALevelAlgebraModel;
const s=(text,tex,mark)=>({text,tex,mark}),sign=n=>n<0?'-'+(-n):'+'+n,term=(n,v)=>n===0?'':(n<0?'-':'+')+(Math.abs(n)===1&&v?'':Math.abs(n))+v;
const poly=(a,b,c)=>((Math.abs(a)===1?(a<0?'-':''):a)+'x^2'+term(b,'x')+term(c,''));
const bracket=h=>`(x${h===0?'':sign(h)})`,f=(n,d)=>`\\frac{${n}}{${d}}`;
const q=(id,prompt,tex,answer,steps,marks,values)=>({id,prompt,tex,answer,steps,marks,kind:'algebra',values});
function squareForm(a=2,h=-2,k=5){const b=2*a*h,c=a*h*h+k,B=bracket(h),C=poly(a,b,c),form=`${a===1?'':a===-1?'-':a}${B}^2${term(k,'')}`,rel=a>0?'\\ge':'\\le';return q('completed-form','Write in completed-square form. Hence state the turning point and range.',`y=${C}`,`y=${form},\\quad V=(${-h},${k}),\\quad y${rel}${k}`,[
 s('Factor the leading coefficient from the variable terms.',`y=${a}[x^2${term(2*h,'x')}]${term(c,'')}`,'M1'),
 s('Add and subtract the square of half the linear coefficient.',`y=${a}[x^2${term(2*h,'x')}+${h*h}-${h*h}]${term(c,'')}`),
 s('Recognise the perfect square.',`y=${a}[${B}^2-${h*h}]${term(c,'')}`,'M1'),
 s('Distribute the outside coefficient.',`y=${a}${B}^2${term(-a*h*h,'')}${term(c,'')}`),
 s('Collect the constants.',`y=${form}`,'A1'),
 s('The squared bracket is non-negative.',`${B}^2\\ge0\\quad\\Rightarrow\\quad y${rel}${k}`,'B1'),
 s('Equality occurs when the bracket is zero.',`x${h?sign(h):''}=0\\quad\\Rightarrow\\quad x=${-h}`),
 s('State the turning point and range.',`V=(${-h},${k}),\\quad y${rel}${k}`,'A1')],5,{a,h,k,b,c});}
function squareSolve(a=2,h=3,d=5){const b=2*a*h,c=a*(h*h-d),C=poly(a,b,c),B=bracket(h);return q('square-solve','Solve by completing the square. Give exact answers.',`${C}=0`,`x=${-h}\\pm\\sqrt{${d}}`,[
 s('Divide the equation by the non-zero leading coefficient.',`x^2${term(2*h,'x')}${term(h*h-d,'')}=0`,'M1'),
 s('Move the constant to the other side.',`x^2${term(2*h,'x')}=${d-h*h}`),
 s('Add the same square to both sides.',`x^2${term(2*h,'x')}+${h*h}=${d-h*h}+${h*h}`,'M1'),
 s('Write the perfect square.',`${B}^2=${d}`,'A1'),
 s('Take both square roots.',`x${h?sign(h):''}=\\pm\\sqrt{${d}}`,'M1'),
 s('Isolate x.',`x=${-h}\\pm\\sqrt{${d}}`,'A1'),
 s('Check both signs in the squared equation.',`(\\pm\\sqrt{${d}})^2=${d}`)
 ],5,{a,h,d,b,c});}
function vertexRecover(h=-2,k=3,a=2,t=3){const X=h+t,Y=k+a*t*t,B=bracket(-h),form=`${a===1?'':a===-1?'-':a}${B}^2${term(k,'')}`;return q('vertex-reverse','A quadratic has the turning point V and passes through P. Find its equation in completed-square and expanded forms.',`V=(${h},${k}),\\quad P=(${X},${Y})`,`y=${form}=${poly(a,-2*a*h,a*h*h+k)}`,[
 s('Use the turning point to set up the equation.',`y=A${B}^2${term(k,'')}`,'M1'),
 s('Substitute the coordinates of P.',`${Y}=A(${X}${term(-h,'')})^2${term(k,'')}`,'M1'),
 s('Evaluate the squared difference.',`${Y}=${t*t}A${term(k,'')}`),
 s('Isolate the multiple of A.',`${Y-k}=${t*t}A`),
 s('Divide to find A.',`A=${f(Y-k,t*t)}=${a}`,'A1'),
 s('State the completed-square equation.',`y=${form}`,'A1'),
 s('Expand the square and distribute.',`y=${a}[x^2${term(-2*h,'x')}+${h*h}]${term(k,'')}`),
 s('Collect the terms.',`y=${poly(a,-2*a*h,a*h*h+k)}`,'A1')],5,{h,k,a,t,X,Y});}
function positiveAll(h=3){return q('positive-all','Find all values of k for which the expression is strictly positive for every real x.',`x^2${term(2*h,'x')}+k`,`k>${h*h}`,[
 s('Complete the square in x.',`x^2${term(2*h,'x')}+k=${bracket(h)}^2-${h*h}+k`,'M1'),
 s('Use the smallest possible squared value.',`${bracket(h)}^2\\ge0`),
 s('The minimum occurs when the bracket is zero.',`x=${-h},\\quad\\min=k-${h*h}`,'A1'),
 s('The minimum must be strictly positive.',`k-${h*h}>0`,'M1'),
 s('Solve for the parameter.',`k>${h*h}`,'A1'),
 s('The equality boundary is excluded.',`k=${h*h}\\Rightarrow y=0\\text{ at }x=${-h}`)
 ],4,{h});}
function rootCount(a=2,h=2,k=3){const b=2*a*h,c=a*h*h+k,D=b*b-4*a*c,answer=D>0?'\\text{Two distinct real roots}':D===0?'\\text{One repeated real root}':'\\text{No real roots}';return q('root-count','Determine the number of real roots without solving the equation.',`${poly(a,b,c)}=0`,answer,[
 s('Identify the coefficients, including their signs.',`a=${a},\\quad b=${b},\\quad c=${c}`),
 s('Substitute into the discriminant.',`\\Delta=b^2-4ac=(${b})^2-4(${a})(${c})`,'M1'),
 s('Evaluate each product.',`\\Delta=${b*b}${term(-4*a*c,'')}`),
 s('Calculate the discriminant.',`\\Delta=${D}`,'A1'),
 s('Use its sign to classify the roots.',`${D}${D>0?'>':D===0?'=':'<'}0\\quad\\Rightarrow\\quad${answer}`,'B1')],3,{a,b,c,D});}
function parameterRoots(u=2,kind='distinct'){const rel=kind==='distinct'?'>':kind==='equal'?'=':'<',answer=kind==='distinct'?`k<${-u}\\text{ or }k>${u+1}`:kind==='equal'?`k=${-u}\\text{ or }k=${u+1}`:`${-u}<k<${u+1}`;return q('discriminant-parameter',`Find all values of k giving ${kind==='distinct'?'two distinct real roots':kind==='equal'?'a repeated real root':'no real roots'}.`,`x^2-2kx+(k+${u*(u+1)})=0`,answer,[
 s('Express the discriminant in terms of k.',`\\Delta=(-2k)^2-4(k+${u*(u+1)})`,'M1'),
 s('Expand and collect the terms.',`\\Delta=4k^2-4k-${4*u*(u+1)}`,'A1'),
 s('Apply the required discriminant condition.',`4k^2-4k-${4*u*(u+1)}${rel}0`,'M1'),
 s('Divide by the positive common factor.',`k^2-k-${u*(u+1)}${rel}0`),
 s('Factorise the parameter quadratic.',`(k-${u+1})(k+${u})${rel}0`,'M1'),
 s('Find the boundary values.',`k=${-u}\\quad\\text{or}\\quad k=${u+1}`),
 s(kind==='equal'?'Use both equality values.':kind==='distinct'?'The upward quadratic is positive outside its roots.':'The upward quadratic is negative between its roots.',answer,'A1'),
 s('Keep the stated strict or equality condition.',kind==='equal'?'\\Delta=0':'\\Delta'+rel+'0','B1')],6,{u,kind});}
function tangent(m=3,h=2,c=7){const p=m+2*h,C=c-h*h,y=-m*h+C;return q('line-tangent','The line is tangent to the curve. Find c and the point of contact.',`y=${poly(1,p,c)},\\quad y=${m===1?'x':m+'x'}+c`,`c=${C},\\quad T=(${-h},${y})`,[
 s('Equate the curve and line.',`${poly(1,p,c)}=${m===1?'x':m+'x'}+c`,'M1'),
 s('Rearrange to an equation for the x-coordinate.',`x^2${term(2*h,'x')}+(${c}-c)=0`,'M1'),
 s('Tangency means a repeated root.',`\\Delta=(${2*h})^2-4(${c}-c)=0`,'M1'),
 s('Expand the discriminant equation.',`${4*h*h}${term(-4*c,'')}+4c=0`),
 s('Solve for c.',`4c=${4*(c-h*h)}\\quad\\Rightarrow\\quad c=${C}`,'A1'),
 s('Use the repeated-root formula.',`x=${f(-2*h,2)}=${-h}`,'M1'),
 s('Substitute into the line.',`y=${m}(${-h})${term(C,'')}=${y}`),
 s('State the point of contact.',`T=(${-h},${y})`,'A1')],6,{m,h,c,C,y});}
function quadraticInequality(p=-3,r=2,a=1,symbol='\\ge'){const b=-a*(p+r),c=a*p*r,positive=symbol==='>'||symbol==='\\ge',outside=positive===(a>0),closed=symbol==='\\ge'||symbol==='\\le',left=closed?'\\le':'<',right=closed?'\\ge':'>',answer=outside?`x${left}${p}\\text{ or }x${right}${r}`:`${p}${left} x${left} ${r}`,mid=(p+r)/2,sg=v=>v>0?'>':'<';return q('quadratic-inequality','Solve the inequality, showing how you choose the intervals.',`${poly(a,b,c)}${symbol}0`,answer,[
 s('Factorise the quadratic.',`${a===1?'':a}${bracket(-p)}${bracket(-r)}${symbol}0`,'M1'),
 s('Find the critical values.',`x=${p},\\quad x=${r}`,'A1'),
 s('Test a value to the left.',`x=${p-1}:\\quad ${a*((p-1)-p)*((p-1)-r)}${sg(a)}0`),
 s('Test a value between the roots.',`x=${mid}:\\quad ${a*(mid-p)*(mid-r)}${sg(-a)}0`,'M1'),
 s('Test a value to the right.',`x=${r+1}:\\quad ${a*((r+1)-p)*((r+1)-r)}${sg(a)}0`),
 s(closed?'Include roots where equality holds.':'Exclude the roots for a strict inequality.',`x=${p},${r}:\\quad y=0`),
 s('State the required interval or intervals.',answer,'A1')],4,{p,r,a,symbol,outside,closed});}
function rationalInequality(p=-2,r=3){return q('rational-inequality','Solve the inequality. State any excluded values.',`${f(`x${term(-p,'')}`,`x${term(-r,'')}`)}\\ge0`,`x\\le${p}\\text{ or }x>${r}`,[
 s('Exclude the zero denominator.',`x\\ne${r}`,'B1'),
 s('Multiply by a square, which is positive on the domain.',`${bracket(-r)}^2>0`),
 s('Multiply by the positive square.',`${f(`x${term(-p,'')}`,`x${term(-r,'')}`)}${bracket(-r)}^2\\ge0`,'M1'),
 s('Cancel one denominator factor on the domain.',`${bracket(-p)}${bracket(-r)}\\ge0`),
 s('Locate both critical values.',`x=${p},\\quad x=${r}`,'A1'),
 s('The product is non-negative outside the roots.',`x\\le${p}\\text{ or }x\\ge${r}`,'M1'),
 s('Remove the excluded denominator value.',`x\\le${p}\\text{ or }x>${r}`,'A1'),
 s('Only the numerator zero is an included boundary.',`x=${p}:\\quad ${f(p-p,p-r)}=0`)
 ],5,{p,r});}
function curveLine(p=-2,r=4,m=3,d=2){const b=m-p-r,c=d+p*r;return q('curve-line-inequality','Find where the curve lies strictly above the line.',`y=${poly(1,b,c)},\\quad y=${m===1?'x':m+'x'}${term(d,'')}`,`x<${p}\\text{ or }x>${r}`,[
 s('Compare the two y-values at the same x.',`${poly(1,b,c)}>${m===1?'x':m+'x'}${term(d,'')}`,'M1'),
 s('Bring all terms to the left.',`${poly(1,-p-r,p*r)}>0`,'A1'),
 s('Factorise the difference.',`${bracket(-p)}${bracket(-r)}>0`,'M1'),
 s('Locate where the graphs meet.',`x=${p},\\quad x=${r}`),
 s('An upward quadratic is positive outside its roots.',`x<${p}\\text{ or }x>${r}`,'A1'),
 s('Strictly above excludes the intersection points.',`x\\ne${p},\\quad x\\ne${r}`)
 ],4,{p,r,m,d,b,c});}
const selected=n=>n===4?[squareForm(1,3,-4),squareForm(-2,2,5),squareSolve(),vertexRecover(),positiveAll()]:n===5?[rootCount(),parameterRoots(),parameterRoots(3,'equal'),tangent(),parameterRoots(1,'none')]:[quadraticInequality(),quadraticInequality(-2,4,-2,'\\ge'),rationalInequality(),curveLine(),positiveAll(2)];
function practice(n,seed){if(seed==null)return selected(n);let state=seed>>>0;const pick=arr=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return arr[Math.floor(state/4294967296*arr.length)];},a=pick([1,2,3]),h=pick([-3,-2,1,2,3]),k=pick([-5,-3,2,5]),u=pick([1,2,3,4]),p=pick([-5,-3,-2,-1]),r=pick([1,2,3,4]);
 const questions=n===4?[squareForm(a,h,k),squareForm(-a,h,k),squareSolve(a,h,pick([2,3,5,7])),vertexRecover(h,k,a,pick([2,3,4])),positiveAll(h)]:n===5?[rootCount(a,h,pick([-3,0,4])),parameterRoots(u),parameterRoots(u,'equal'),tangent(a,h,k),parameterRoots(u,'none')]:[quadraticInequality(p,r,a,pick(['>','\\ge','<','\\le'])),quadraticInequality(p,r,-a,pick(['>','\\ge','<','\\le'])),rationalInequality(p,r),curveLine(p,r,a,k),positiveAll(h)];return questions.map((q,i)=>({...q,id:`Q${i+1}-${seed}`}));}
const examples=(...items)=>items.map(([id,title,problem,note])=>({id,title,problem,note}));
const meta=[
 {title:'Completing the square and quadratic structure',unit:'Quadratics',unitLesson:1,objectives:['Use completed-square form to solve exact equations and describe a quadratic.','Recover a quadratic from geometric information and reason about its range.'],kickoff:'What does the completed-square form tell you immediately?',kickoffTex:'y=2x^2-8x+13',kickoffPrompt:'Identify the turning point and decide whether the curve can cross the x-axis. Justify your answer.',recall:[['Complete the square','x^2+2hx=(x+h)^2-h^2'],['Retain both roots','(x-h)^2=d\\Rightarrow x=h\\pm\\sqrt d'],['Read a turning point','y=a(x-h)^2+k\\Rightarrow V=(h,k)']],condition:'The sign of a determines whether the turning point is a minimum or a maximum.',key:'Complete the square without changing the expression; use the sign of the squared term to interpret roots, turning points and range.',tool:'quadratic-equations',pack:'p2-3c',examples:examples(['completed-form','Turning point and range',squareForm(),'State why the completed-square form is equivalent. Interpret the sign before stating the range.'],['exact-roots','Solve with exact roots',squareSolve(),'Keep both square-root signs and the exact surd. Do not approximate the roots.'],['reverse-vertex','Recover an equation from a turning point',vertexRecover(),'This reverses the usual task: obtain the coefficient from a point before expanding.'],['positive-parameter','Exam practice: positive for every real x',positiveAll(),'Distinguish positive from non-negative and explain why the boundary is excluded.']),reasoning:{prompt:'A student completes the square but changes the constant. Identify the error and correct the turning point.',tex:'x^2+6x+5=(x+3)^2+5',note:'The missing compensation is −9. The correct form is (x+3)²−4 and the turning point is (−3,−4).'}},
 {title:'Discriminants, parameters and tangency',unit:'Quadratics',unitLesson:2,objectives:['Use the discriminant to classify roots and find parameter intervals.','Translate tangency into a repeated-root condition and locate the point of contact.'],kickoff:'For which values of k do two real intersections exist?',kickoffTex:'y=x^2,\\quad y=2kx-k-6',kickoffPrompt:'Form the intersection equation. What must be true of its discriminant?',recall:[['Discriminant','\\Delta=b^2-4ac'],['Count real roots','\\Delta>0:\\ 2,\\quad\\Delta=0:\\ 1\\text{ repeated},\\quad\\Delta<0:\\ 0'],['A tangent contact','\\text{Curve}=\\text{line},\\quad\\Delta=0']],condition:'Check that the equation remains quadratic before applying a discriminant condition.',key:'A discriminant condition can become an inequality in a parameter. A tangent produces a repeated intersection root.',tool:'quadratic-equations',pack:'p2-3b',examples:examples(['classify','Classify without solving',rootCount(),'A short bridge: identify signs accurately, then focus on parameter questions.'],['parameter-distinct','Exam practice: two distinct roots',parameterRoots(),'The discriminant inequality is a quadratic in k, not a linear inequality.'],['parameter-equal','Exam practice: a repeated root',parameterRoots(3,'equal'),'Use equality rather than a strict inequality. Include both parameter values.'],['tangency','Exam practice: tangent line and contact',tangent(),'The repeated-root condition finds the line; substitute to find both coordinates of contact.']),reasoning:{prompt:'A student says a positive discriminant means that both roots are positive. Is that justified?',tex:'x^2-1=0,\\quad\\Delta=4>0',note:'A positive discriminant gives two distinct real roots, not their signs. This example has roots −1 and 1.'}},
 {title:'Quadratic and rational inequalities',unit:'Quadratics',unitLesson:3,objectives:['Solve quadratic inequalities by analysing signs and boundary points.','Connect graph comparisons and rational inequalities, retaining excluded values.'],kickoff:'Why can multiplying by the denominator give the wrong interval?',kickoffTex:'\\frac{x+2}{x-3}\\ge0',kickoffPrompt:'Where is the expression undefined? Can you multiply by x − 3 without considering its sign?',recall:[['Critical values','f(x)=0\\quad\\text{or a denominator is }0'],['Strict inequalities','f(x)>0\\text{ excludes zeros};\\quad f(x)\\ge0\\text{ includes zeros}'],['Safe multiplication','(x-r)^2>0\\quad(x\\ne r)']],condition:'A zero denominator is never included, even when the inequality allows equality.',key:'Separate critical values, interval signs and endpoint rules. Never multiply an inequality by an unknown-sign expression without a case analysis.',tool:'inequalities',pack:'p2-5a',examples:examples(['quadratic-signs','Choose the correct sign intervals',quadraticInequality(),'Use a sign argument, not a memorised rule that all answers lie between roots.'],['negative-leading','A negative leading coefficient',quadraticInequality(-2,4,-2,'\\ge'),'Reversing the leading sign changes the intervals. Distinguish strict from inclusive boundaries.'],['rational-domain','Exam practice: a rational inequality',rationalInequality(),'Multiplication by a positive square preserves the direction; retain the excluded denominator root.'],['graph-comparison','Exam practice: curve above a line',curveLine(),'Compare y-values at the same x; strict above excludes intersection points.']),reasoning:{prompt:'A student multiplies by x − 3 and obtains this answer. Explain the missing case and give the complete solution.',tex:'\\frac{x+2}{x-3}\\ge0\\quad\\Rightarrow\\quad x\\ge-2',note:'The multiplier can be negative and is zero at 3. The correct solution is x ≤ −2 or x > 3.'}}
];
meta.forEach((L,i)=>{core.lessons.push(L);core.starters[i+4]=i===0?[['\\text{Expand }(x+3)^2','x^2+6x+9'],['\\text{Complete: }x^2-4x','(x-2)^2-4'],['\\text{Solve }x^2=7','x=\\pm\\sqrt7'],['2(x-1)^2+3\\ge3\\ ?','\\text{True for all real }x']]:i===1?[['\\Delta\\text{ for }x^2-5x+6=0','1'],['\\Delta=0\\text{ means?}','\\text{A repeated real root}'],['(k-3)(k+2)=0','k=-2\\text{ or }3'],['(k-3)(k+2)>0','k<-2\\text{ or }k>3']]:[['(x-2)(x+3)=0','x=-3\\text{ or }2'],['x^2-1\\text{ at }x=0','-1'],['(x-2)^2>0\\ ?','\\text{True except at }x=2'],['\\frac{x+1}{x-4}\\text{ is undefined when?}','x=4']];});
const oldPractice=core.practice,oldSelected=core.selected;core.practice=(n,seed)=>n>=4?practice(n,seed):oldPractice(n,seed);core.selected=n=>n>=4?selected(n):oldSelected(n);
core.quadratics={squareForm,squareSolve,vertexRecover,positiveAll,rootCount,parameterRoots,tangent,quadraticInequality,rationalInequality,curveLine};
if(typeof module==='object'&&module.exports)module.exports=core;
})(typeof window!=='undefined'?window:globalThis);
