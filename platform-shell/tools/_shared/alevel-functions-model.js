/* A-level Functions: exact domains, inverse branches, composition and transformations. */
(function(root){'use strict';
const core=typeof module==='object'&&module.exports?require('./alevel-quadratics-model'):root.KaizenALevelAlgebraModel;
const s=(text,tex,mark)=>({text,tex,mark}),gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const F=(n,d)=>{if(d===undefined)return n;const g=gcd(n,d);if(d<0){n=-n;d=-d;}n/=g;d/=g;return d===1?String(n):`\\frac{${n}}{${d}}`;};
const frac=(n,d)=>`\\frac{${n}}{${d}}`,add=n=>n===0?'':n<0?'-'+(-n):'+'+n,mul=(a,x)=>a===1?x:a===-1?'-'+x:`${a}${x}`,B=h=>`(x${add(-h)})`,lin=(a,b)=>mul(a,'x')+add(b);
const q=(id,prompt,tex,answer,steps,marks,values,graph)=>{const stacked=tex.split(',\\quad ').join('\\\\'),displayTex=stacked===tex?tex:tex.startsWith('\\begin{gathered}')?stacked:'\\begin{gathered}'+stacked+'\\end{gathered}';return{id,prompt,tex,displayTex,answer,steps,marks,kind:'algebra',values,graph};};
function quadraticRange(a=2,h=1,k=-3,L=2,U=null){if(a===0||(U!==null&&U<L))throw Error('Choose a non-zero quadratic and an ordered domain.');const bounded=U!==null,near=L<=h&&(!bounded||h<=U)?0:bounded?Math.min((L-h)**2,(U-h)**2):(L-h)**2,far=bounded?Math.max((L-h)**2,(U-h)**2):Infinity,lo=a>0?a*near+k:bounded?a*far+k:-Infinity,hi=a<0?a*near+k:bounded?a*far+k:Infinity,range=bounded?`[${lo},${hi}]`:a>0?`[${lo},\\infty)`:`(-\\infty,${hi}]`,domain=bounded?`[${L},${U}]`:`[${L},\\infty)`,formula=mul(a,B(h)+'^2')+add(k);return q('quadratic-range','Find the range on the stated domain. Justify which values determine the bounds.',`f(x)=${formula},\\quad x\\in${domain}`,`R_f=${range}`,[
 s('Identify the vertex of the unrestricted quadratic.',`V=(${h},${k})`),
 s('Check whether the vertex belongs to the stated domain.',`${h}${L<=h&&(!bounded||h<=U)?'\\in':'\\notin'}${domain}`,'B1'),
 s('Evaluate the included left endpoint.',`f(${L})=${a}(${L}${add(-h)})^2${add(k)}=${a*(L-h)**2+k}`,'M1'),
 ...(bounded?[s('Evaluate the included right endpoint.',`f(${U})=${a}(${U}${add(-h)})^2${add(k)}=${a*(U-h)**2+k}`,'M1')]:[s('Determine the unbounded direction.',`x\\to\\infty\\quad\\Rightarrow\\quad f(x)\\to${a>0?'\\infty':'-\\infty'}`,'M1')]),
 s('The closest permitted input to the vertex gives the smallest square.',`\\min ${B(h)}^2=${near}`),
 s('Apply the leading sign to choose the output bounds.',bounded?`${lo}\\le f(x)\\le${hi}`:a>0?`f(x)\\ge${lo}`:`f(x)\\le${hi}`,'A1'),
 s('Include every attained finite boundary.',`R_f=${range}`,'A1')],5,{a,h,k,L,U,lo,hi},{mode:'restricted',family:'quadratic',a,h,k,L,U,revealAt:6});}
function reciprocalRoot(h=2,p=3,r=-2){if(r===0)throw Error('The reciprocal coefficient must be non-zero.');const rel=r>0?'>':'<',formula=`${p}${r<0?'-':'+'}${frac(Math.abs(r),`\\sqrt{x${add(-h)}}`)}`;return q('reciprocal-root-domain','Find the maximal real domain and the range.',`f(x)=${formula}`,`D_f=(${h},\\infty),\\quad R_f=${r>0?`(${p},\\infty)`:`(-\\infty,${p})`}`,[
 s('A real square root requires a non-negative radicand.',`x${add(-h)}\\ge0`,'M1'),
 s('The denominator must also be non-zero.',`x${add(-h)}>0\\quad\\Rightarrow\\quad x>${h}`,'A1'),
 s('The reciprocal of the positive root is positive.',`${frac(1,`\\sqrt{x${add(-h)}}`)}>0`),
 s('Use the sign of its coefficient.',`${frac(r,`\\sqrt{x${add(-h)}}`)}${r>0?'>':'<'}0`,'M1'),
 s('The output cannot reach the horizontal boundary.',`f(x)${rel}${p}`,'A1'),
 s('Every output on that side is attained.',`x=${h}+\\left(${frac(r,`y${add(-p)}`)}\\right)^2,\\quad y${rel}${p}`),
 s('State the domain and range with open boundaries.',`D_f=(${h},\\infty),\\quad R_f=${r>0?`(${p},\\infty)`:`(-\\infty,${p})`}`,'A1')],5,{h,p,r},{family:'sqrtReciprocal',a:r,b:1,h,k:p,revealAt:5,baseLabel:'y = 1/√x',targetLabel:'Given function'});}
function rationalDomain(a=2,h=-1,r=3){if(r===0)throw Error('A non-constant rational function is required.');const b=r-a*h,formula=frac(lin(a,b),`x${add(-h)}`);return q('rational-domain','Find the maximal real domain and range. Show why each excluded value is necessary.',`f(x)=${formula}`,`D_f=\\mathbb R\\setminus\\{${h}\\},\\quad R_f=\\mathbb R\\setminus\\{${a}\\}`,[
 s('Exclude the zero denominator.',`x${add(-h)}\\ne0\\quad\\Rightarrow\\quad x\\ne${h}`,'B1'),
 s('Rewrite the numerator using the denominator.',`${lin(a,b)}=${a}(${`x${add(-h)}`})${add(r)}`,'M1'),
 s('Split the rational function.',`f(x)=${a}${r<0?'-':'+'}${frac(Math.abs(r),`x${add(-h)}`)}`,'A1'),
 s('The non-zero numerator prevents this output value.',`${frac(r,`x${add(-h)}`)}\\ne0\\quad\\Rightarrow\\quad f(x)\\ne${a}`,'B1'),
 s('Rearrange to test all other output values.',`y${add(-a)}=${frac(r,`x${add(-h)}`)}`),
 s('Every other y gives a valid input.',`x=${h}+${frac(r,`y${add(-a)}`)},\\quad y\\ne${a}`,'M1'),
 s('State both sets.',`D_f=\\mathbb R\\setminus\\{${h}\\},\\quad R_f=\\mathbb R\\setminus\\{${a}\\}`,'A1')],6,{a,h,r,b},{family:'reciprocal',a:r,b:1,h,k:a,revealAt:6,baseLabel:'y = 1/x',targetLabel:'Given function'});}
function compositeDomain(h=1,k=2,d=3){const c=k+d*d;return q('composite-domain','Find f(g(x)), its maximal real domain and its range.',`f(x)=\\sqrt{x${add(-c)}},\\quad g(x)=${B(h)}^2${add(k)}`,`\\begin{gathered}f(g(x))=\\sqrt{${B(h)}^2-${d*d}}\\\\x\\le${h-d}\\text{ or }x\\ge${h+d},\\quad R_{fg}=[0,\\infty)\\end{gathered}`,[
 s('Substitute the whole inner function into f.',`f(g(x))=\\sqrt{[${B(h)}^2${add(k)}]${add(-c)}}`,'M1'),
 s('Simplify the radicand.',`f(g(x))=\\sqrt{${B(h)}^2-${d*d}}`,'A1'),
 s('The radicand must be non-negative.',`${B(h)}^2-${d*d}\\ge0`,'M1'),
 s('Use both branches of the squared inequality.',`x${add(-h)}\\le-${d}\\text{ or }x${add(-h)}\\ge${d}`),
 s('State the composite domain.',`x\\le${h-d}\\text{ or }x\\ge${h+d}`,'A1'),
 s('The output is non-negative, reaches zero and is unbounded.',`f(g(${h-d}))=0,\\quad f(g(x))\\to\\infty\\text{ as }x\\to\\infty`),
 s('State the range.',`R_{fg}=[0,\\infty)`,'A1')],5,{h,k,d,c});}
function compositeOrder(a=2,b=1,h=3,k=-2){if(a===0||a===1)throw Error('This comparison requires a non-zero, non-unit affine coefficient.');const C=a*k+b,fg=mul(a,B(h)+'^2')+add(C),gf=`(${lin(a,b-h)})^2${add(k)}`;return q('composite-order','Find both composites. Decide, with justification, whether the order matters.',`f(x)=${lin(a,b)},\\quad g(x)=${B(h)}^2${add(k)}`,`\\begin{gathered}f(g(x))=${fg}\\\\g(f(x))=${gf}\\\\\\text{The order matters.}\\end{gathered}`,[
 s('Apply g first in f(g(x)).',`f(g(x))=${a}[${B(h)}^2${add(k)}]${add(b)}`,'M1'),
 s('Distribute the coefficient.',`=${mul(a,B(h)+'^2')}${add(a*k)}${add(b)}`),
 s('Collect the constants.',`f(g(x))=${fg}`,'A1'),
 s('Apply f first in g(f(x)).',`g(f(x))=(${lin(a,b)}${add(-h)})^2${add(k)}`,'M1'),
 s('Simplify inside the squared bracket.',`g(f(x))=${gf}`,'A1'),
 s('Compare the leading coefficients.',`[x^2]f(g(x))=${a},\\quad[x^2]g(f(x))=${a*a}`),
 s('The different coefficients prove the functions differ.',`f\\circ g\\ne g\\circ f`,'B1')],5,{a,b,h,k,C});}
function inverseQuadratic(a=2,h=3,k=-4,branch=1){if(a<=0||![1,-1].includes(branch))throw Error('Choose a positive coefficient and one inverse branch.');const rel=branch>0?'\\ge':'\\le',inverse=`${h}${branch>0?'+':'-'}\\sqrt{${frac(`x${add(-k)}`,a)}}`;return q('inverse-quadratic','Find the inverse function, stating its domain and range. Justify the root branch.',`f(x)=${mul(a,B(h)+'^2')}${add(k)},\\quad x${rel}${h}`,`\\begin{gathered}f^{-1}(x)=${inverse}\\\\D_{f^{-1}}=[${k},\\infty),\\quad R_{f^{-1}}=${branch>0?`[${h},\\infty)`:`(-\\infty,${h}]`}\\end{gathered}`,[
 s('Introduce the output variable.',`y=${mul(a,B(h)+'^2')}${add(k)}`),
 s('Interchange input and output.',`x=${a}(y${add(-h)})^2${add(k)}`,'M1'),
 s('Isolate the squared term.',`${frac(`x${add(-k)}`,a)}=(y${add(-h)})^2`,'M1'),
 s('The original domain selects the sign.',`y${rel}${h}\\quad\\Rightarrow\\quad y${add(-h)}${branch>0?'\\ge':'\\le'}0`,'B1'),
 s('Take only the permitted square-root branch.',`y${add(-h)}=${branch>0?'':'-'}\\sqrt{${frac(`x${add(-k)}`,a)}}`,'A1'),
 s('State the inverse function.',`f^{-1}(x)=${inverse}`,'A1'),
 s('Its inputs are the original outputs.',`D_{f^{-1}}=[${k},\\infty)`,'B1'),
 s('Its outputs are the original inputs.',`R_{f^{-1}}=${branch>0?`[${h},\\infty)`:`(-\\infty,${h}]`}`,'B1')],7,{a,h,k,branch},{mode:'inverse',family:'quadratic',a,h,k,branch,revealAt:6});}
function inverseRational(a=2,h=-1,r=3){if(r===0)throw Error('A constant function has no inverse in this family.');const b=r-a*h;return q('inverse-rational','Find the inverse function and state its domain and range.',`f(x)=${frac(lin(a,b),`x${add(-h)}`)},\\quad x\\ne${h}`,`\\begin{gathered}f^{-1}(x)=${frac(lin(h,b),`x${add(-a)}`)}\\\\D_{f^{-1}}=\\mathbb R\\setminus\\{${a}\\},\\quad R_{f^{-1}}=\\mathbb R\\setminus\\{${h}\\}\\end{gathered}`,[
 s('Interchange the variables.',`x=${frac(lin(a,b).replace(/x/g,'y'),`y${add(-h)}`)}`,'M1'),
 s('Multiply by the denominator.',`x(y${add(-h)})=${lin(a,b).replace(/x/g,'y')}`),
 s('Expand the left side.',`xy${h===0?'':mul(-h,'x').startsWith('-')?mul(-h,'x'):'+'+mul(-h,'x')}=${lin(a,b).replace(/x/g,'y')}`,'M1'),
 s('Collect terms containing y.',`y(x${add(-a)})=${lin(h,b)}`,'M1'),
 s('Divide to isolate y.',`f^{-1}(x)=${frac(lin(h,b),`x${add(-a)}`)}`,'A1'),
 s('Exclude its denominator zero.',`D_{f^{-1}}=\\mathbb R\\setminus\\{${a}\\}`,'B1'),
 s('The inverse cannot output the original excluded input.',`R_{f^{-1}}=\\mathbb R\\setminus\\{${h}\\}`,'B1')],6,{a,h,r,b});}
function compositeSolve(a=2,b=1,h=3,k=-2,d=5){if(a===0||d<=0)throw Error('Choose a non-zero coefficient and a positive squared value.');const target=a*(d+k)+b;return q('composite-equation','Solve f(g(x)) = c for the stated c. Give exact answers.',`f(x)=${lin(a,b)},\\quad g(x)=${B(h)}^2${add(k)},\\quad c=${target}`,`x=${h}\\pm\\sqrt{${d}}`,[
 s('Substitute the inner function.',`${a}[${B(h)}^2${add(k)}]${add(b)}=${target}`,'M1'),
 s('Subtract the outer constant.',`${a}[${B(h)}^2${add(k)}]=${target-b}`),
 s('Divide by the non-zero outer coefficient.',`${B(h)}^2${add(k)}=${F(target-b,a)}`,'M1'),
 s('Isolate the squared bracket.',`${B(h)}^2=${d}`,'A1'),
 s('Take both square roots.',`x${add(-h)}=\\pm\\sqrt{${d}}`,'M1'),
 s('State both exact solutions.',`x=${h}\\pm\\sqrt{${d}}`,'A1'),
 s('Both signs give the required original output.',`f(g(${h}\\pm\\sqrt{${d}}))=${a}(${d}${add(k)})${add(b)}=${target}`)
 ],5,{a,b,h,k,d,target});}
const baseValue=(family,u)=>family==='quadratic'?u*u:family==='reciprocal'?1/u:family==='sqrt'?Math.sqrt(u):Math.abs(u),baseTex={quadratic:'x^2',reciprocal:'\\frac1x',sqrt:'\\sqrt x',abs:'|x|'};
function transformMapping(a=-2,b=3,h=2,k=1,family='quadratic'){if(a===0||b===0)throw Error('Transformation coefficients must be non-zero.');const u=family==='sqrt'?4:family==='abs'?-2:2,v=baseValue(family,u),vd=family==='reciprocal'?2:1,vn=v*vd,Qx=h+u/b,Qy=a*v+k,X=F(b*h+u,b),Y=F(a*vn+k*vd,vd),input=mul(b,B(h)),formula=mul(a,`f(${input})`)+add(k);return q('transform-point','Describe the transformations and find the image of P. Give exact coordinates.',`\\begin{gathered}f(x)=${baseTex[family]},\\quad g(x)=${formula}\\\\P=(${u},${F(vn,vd)})\\end{gathered}`,`\\begin{gathered}\\text{Horizontal factor }${F(1,Math.abs(b))}${b<0?',\\text{ reflect in }y\\text{-axis}':''}\\\\\\text{Vertical factor }${Math.abs(a)}${a<0?',\\text{ reflect in }x\\text{-axis}':''}\\\\\\text{Translate }\\begin{pmatrix}${h}\\\\${k}\\end{pmatrix},\\quad Q=(${X},${Y})\\end{gathered}`,[
 s('Match the transformed input to the original input.',`${input}=${u}`,'M1'),
 s('Divide by the input coefficient.',`x${add(-h)}=${F(u,b)}`),
 s('Translate to obtain the new x-coordinate.',`x=${h}+(${F(u,b)})=${X}`,'A1'),
 s('Transform the original output.',`y=${a}(${F(vn,vd)})${add(k)}=${Y}`,'A1'),
 s('The horizontal scale factor is the reciprocal magnitude.',`\\text{Horizontal scale }${F(1,Math.abs(b))}${b<0?',\\quad\\text{reflect in the }y\\text{-axis}':''}`,'B1'),
 s('Use the outside coefficient for the vertical change.',`\\text{Vertical scale }${Math.abs(a)}${a<0?',\\quad\\text{reflect in the }x\\text{-axis}':''}`,'B1'),
 s('Apply the translation after the scale changes and reflections.',`\\text{Translate by }\\begin{pmatrix}${h}\\\\${k}\\end{pmatrix}`),
 s('State the image of the given point.',`Q=(${X},${Y})`,'A1')],6,{a,b,h,k,family,u,v,Qx,Qy},{family,a,b,h,k,P:[u,v],Q:[Qx,Qy],revealAt:4});}
function rootTransform(a=-2,b=-3,h=2,k=1){if(a===0||b===0)throw Error('Transformation coefficients must be non-zero.');const domain=b>0?`[${h},\\infty)`:`(-\\infty,${h}]`,range=a>0?`[${k},\\infty)`:`(-\\infty,${k}]`;return q('root-transform-domain','Find the domain and range after the combined transformations.',`g(x)=${mul(a,`\\sqrt{${mul(b,B(h))}}`)}${add(k)}`,`D_g=${domain},\\quad R_g=${range}`,[
 s('The inner argument of the square root must be non-negative.',`${mul(b,B(h))}\\ge0`,'M1'),
 s(b<0?'Divide by the negative number and reverse the inequality.':'Divide by the positive number.',`x${add(-h)}${b>0?'\\ge':'\\le'}0`,'M1'),
 s('State the input domain.',`D_g=${domain}`,'A1'),
 s('The square root can take any non-negative value.',`t=\\sqrt{${mul(b,B(h))}},\\quad t\\ge0`),
 s('Apply the outside scale and reflection.',`${a}t${a>0?'\\ge':'\\le'}0`,'M1'),
 s('Apply the vertical translation.',`g(x)${a>0?'\\ge':'\\le'}${k}`),
 s('State the range, including the attained endpoint.',`R_g=${range}`,'A1')],5,{a,b,h,k},{family:'sqrt',a,b,h,k,revealAt:6});}
function transformRecover(a=-2,b=3,h=1,k=2){if(a===0||b===0)throw Error('Transformation coefficients must be non-zero.');const u=2*b,v=u*u,X=h+2,Y=a*v+k;return q('transform-recover','The transformation maps P to Q. Find the non-zero constants a and b.',`\\begin{gathered}g(x)=a f(b${B(h)})${add(k)}\\\\P=(${u},${v}),\\quad Q=(${X},${Y})\\end{gathered}`,`a=${a},\\quad b=${b}`,[
 s('The transformed input at Q must be the original input.',`b(${X}${add(-h)})=${u}`,'M1'),
 s('Evaluate the coordinate difference.',`2b=${u}`),
 s('Solve for the horizontal input coefficient.',`b=${F(u,2)}=${b}`,'A1'),
 s('Use the transformed output coordinate.',`${Y}=a(${v})${add(k)}`,'M1'),
 s('Isolate the multiple of a.',`${Y-k}=${v}a`),
 s('Solve for the vertical coefficient.',`a=${F(Y-k,v)}=${a}`,'A1'),
 s('Check both coordinate mappings.',`b(${X}${add(-h)})=${u},\\quad a(${v})${add(k)}=${Y}`)
 ],4,{a,b,h,k,u,v,X,Y});}
function orderCompare(b=2,h=3){if(b<=1||h<=0)throw Error('Use a compression and a positive right translation.');const u=2*b,correct=h+u/b,wrong=(u+h)/b;return q('transform-order','A student translates right first, then compresses horizontally. Does this give g? Use a point to justify your answer.',`g(x)=f(${b}${B(h)}),\\quad P=(${u},v)`,`\\text{No: compress first, then translate right }${h}.`,[
 s('Match the input in g to the original input.',`${b}${B(h)}=${u}`,'M1'),
 s('Solve for the correct image x-coordinate.',`x=${h}+${F(u,b)}=${correct}`,'A1'),
 s('Apply the student’s first proposed change.',`x_1=${u}+${h}=${u+h}`),
 s('Then apply the proposed compression.',`x_2=${F(u+h,b)}`,'M1'),
 s('Compare the two image coordinates.',`${F(u+h,b)}\\ne${correct}`,'A1'),
 s('State an order that gives g.',`\\text{Horizontal scale }${F(1,b)}\\text{ first; then translate right }${h}.`,'B1')],5,{b,h,u,correct,wrong});}
const selected=n=>n===7?[quadraticRange(),quadraticRange(-2,1,4,-2,3),reciprocalRoot(),rationalDomain(),compositeDomain()]:n===8?[compositeOrder(),inverseQuadratic(),inverseRational(),compositeSolve(),compositeDomain(-1,2,2)]:[transformMapping(),transformMapping(2,-2,-1,3,'reciprocal'),rootTransform(),transformRecover(),orderCompare()];
function practice(n,seed){if(seed==null)return selected(n);let state=seed>>>0;const pick=arr=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return arr[Math.floor(state/4294967296*arr.length)];},a=pick([-3,-2,2,3]),b=pick([-3,-2,2,3]),h=pick([-2,-1,1,3]),k=pick([-4,-2,1,3]),d=pick([2,3,4]),positive=Math.abs(a),r=pick([-3,-2,2,3]);
 const questions=n===7?[quadraticRange(positive,h,k,h+pick([-1,1,2])),quadraticRange(-positive,h,k,h-2,h+3),reciprocalRoot(h,k,r),rationalDomain(a,h,r),compositeDomain(h,k,d)]:n===8?[compositeOrder(a,k,h,1),inverseQuadratic(positive,h,k,pick([-1,1])),inverseRational(a,h,r),compositeSolve(a,k,h,1,pick([2,3,5])),compositeDomain(h,k,d)]:[transformMapping(a,positive,h,k,pick(['quadratic','abs'])),transformMapping(positive,b,h,k,'reciprocal'),rootTransform(a,b,h,k),transformRecover(a,b,h,k),orderCompare(positive,Math.abs(h))];return questions.map((q,i)=>({...q,id:`F${n}-${seed}-${i+1}`}));}
const examples=(...items)=>items.map(([id,title,problem,note])=>({id,title,problem,note}));
const meta=[
 {title:'Domain and range',unit:'Functions',unitLesson:1,objectives:['Determine ranges on restricted domains and justify boundary values.','Combine root, denominator and composite-function restrictions.'],kickoff:'Does the vertex still determine the range?',kickoffTex:'f(x)=2(x-1)^2-3,\\quad x\\ge2',kickoffPrompt:'Use the stated domain before deciding which output values are possible.',recall:[['Inputs and outputs','D_f=\\text{allowed inputs},\\quad R_f=\\text{attained outputs}'],['Root and denominator restrictions','\\sqrt{u}:u\\ge0,\\quad\\frac1{\\sqrt u}:u>0'],['Restricted quadratics','\\text{Check permitted vertex and endpoints.}']],condition:'An algebraic formula alone does not specify the range when the domain is restricted.',key:'Apply the actual domain first; justify both finite bounds and excluded output values.',tool:'functions',pack:'p2-8',examples:examples(['restricted-quadratic','Range on a restricted domain',quadraticRange(),'The vertex is excluded here. Ask students to justify the new minimum from the nearest allowed input.'],['root-denominator','A root in a denominator',reciprocalRoot(),'The denominator changes a weak inequality to a strict one. Use the sign of the reciprocal term to obtain the range.'],['excluded-range','An excluded output value',rationalDomain(),'A horizontal asymptote alone is not a proof of the full range. Rearrange to show every other output occurs.'],['composite-domain','Exam practice: domain of a composite',compositeDomain(),'Apply the outer domain condition to the whole inner output, not to x in isolation.']),reasoning:{prompt:'A student uses the unrestricted vertex to state this range. What condition has been overlooked?',tex:'f(x)=(x-2)^2+1,\\quad x\\ge4,\\quad R_f=[1,\\infty)',note:'The vertex input 2 is excluded. The minimum on the given domain is f(4) = 5; the range is [5,∞).'}},
 {title:'Composite and inverse functions',unit:'Functions',unitLesson:2,objectives:['Form and solve composite functions in the correct order.','Find inverse functions with justified branches, domains and ranges.'],kickoff:'Which square root belongs in the inverse?',kickoffTex:'f(x)=2(x-3)^2-4,\\quad x\\le3',kickoffPrompt:'Predict the inverse’s domain and range before rearranging. Which branch respects the original domain?',recall:[['Order of composition','(f\\circ g)(x)=f(g(x))'],['Inverse domains','D_{f^{-1}}=R_f,\\quad R_{f^{-1}}=D_f'],['Invertibility','\\text{A one-to-one restriction selects an inverse branch.}']],condition:'An inverse function is not the reciprocal of a function.',key:'Substitute the whole inner expression; for an inverse, swap variables, rearrange, and retain the original domain restriction.',tool:'functions',pack:'p2-8',examples:examples(['composition-order','Order matters',compositeOrder(),'Distinguish f(g(x)) from g(f(x)); different leading coefficients prove the functions differ.'],['restricted-inverse','An inverse with a restricted branch',inverseQuadratic(2,3,-4,-1),'Use the original domain to reject the positive square-root branch, rather than selecting it by habit.'],['rational-inverse','Exam practice: a rational inverse',inverseRational(),'Retain excluded values while rearranging. The non-zero determinant prevents a constant function.'],['composite-equation','Exam practice: solve a composite equation',compositeSolve(),'Undo the outer affine function before solving the inner quadratic. Keep exact roots and check both signs.']),reasoning:{prompt:'A student chooses the positive square root for this inverse. Explain why it is the wrong branch.',tex:'f(x)=(x-2)^2+1,\\quad x\\le2,\\quad f^{-1}(x)=2+\\sqrt{x-1}',note:'The inverse outputs must lie at or below 2. The correct inverse is 2−√(x−1), with domain x≥1.'}},
 {title:'Graph transformations',unit:'Functions',unitLesson:3,objectives:['Connect input and output transformations to exact point mappings.','Recover transformation parameters and analyse order, domain and range.'],kickoff:'Where does the point go?',kickoffTex:'g(x)=-2f(3(x-2))+1,\\quad P=(2,4)\\in y=f(x)',kickoffPrompt:'Which coordinate is controlled by the inside expression? Predict the reflections and scale factors.',recall:[['Input change','b(X-h)=u\\Rightarrow X=h+\\frac ub'],['Output change','Y=av+k'],['Order matters','\\text{Apply stretches and reflections before the final translation.}']],condition:'The inside coefficient is the reciprocal horizontal scale factor; its sign can also reflect the graph.',key:'Map an original point (u,v) to (h+u/b,av+k). State reflections, positive scale factors and the final translation precisely.',tool:'graph-transformations-curve-sketching',pack:'p2-9',examples:examples(['point-mapping','Combined stretches, reflection and translation',transformMapping(),'Follow the input equation rather than memorising that inside signs look opposite. The graph reveals after the coordinate calculations.'],['transformed-domain','Reflection and a transformed square-root domain',rootTransform(),'Dividing an inequality by a negative input coefficient reverses its direction. The outside sign controls the output range.'],['reverse-transformation','Exam practice: recover the parameters',transformRecover(),'Use the x-coordinate mapping to find b and the output mapping to find a.'],['transformation-order','Exam practice: test a proposed order',orderCompare(),'Compare one exact point image to show why translation and horizontal scaling do not commute.']),reasoning:{prompt:'A student says this moves the graph right by 6. Explain the correct horizontal change.',tex:'g(x)=f(2x-6)=f(2(x-3))',note:'Compress horizontally by scale factor 1/2, then translate right 3. A point with original x-coordinate u moves to 3+u/2, not u+6.'}}
];
meta.forEach((L,i)=>{core.lessons.push(L);core.starters[i+7]=i===0?[['\\sqrt{x-2}\\text{ is real when?}','x\\ge2'],['\\frac1{x+3}\\text{ is defined when?}','x\\ne-3'],['(x-2)^2+1\\text{ has minimum?}','1\\text{ at }x=2'],['\\sqrt{x^2}','|x|']]:i===1?[['f(x)=2x+1:\\ f(3)','7'],['g(x)=x^2:\\ g(-2)','4'],['\\text{Solve }y=2x+3\\text{ for }x','x=\\frac{y-3}{2}'],['x^2\\text{ on }x\\ge0\\text{ is one-to-one?}','\\text{Yes}']]:[['y=f(x)+3\\text{ translates?}','\\text{Up }3'],['y=f(x-2)\\text{ translates?}','\\text{Right }2'],['y=f(2x)\\text{ has horizontal scale?}','\\frac12'],['y=-f(x)\\text{ reflects in?}','\\text{The }x\\text{-axis}']];});
const oldPractice=core.practice,oldSelected=core.selected;core.practice=(n,seed)=>n>=7?practice(n,seed):oldPractice(n,seed);core.selected=n=>n>=7?selected(n):oldSelected(n);
core.functionTopics={quadraticRange,reciprocalRoot,rationalDomain,compositeDomain,compositeOrder,inverseQuadratic,inverseRational,compositeSolve,transformMapping,rootTransform,transformRecover,orderCompare};
if(typeof module==='object'&&module.exports)module.exports=core;
})(typeof window!=='undefined'?window:globalThis);
