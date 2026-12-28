const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={DOMParser:class{parseFromString(){return {querySelector:()=>({textContent:'Which fraction is greater?'})};}}};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync('tools/fraction-whole-lesson/question-first.js','utf8'),w);const q=w.KaizenFractionQuestionFirst,katex=require('../assets/vendor/katex/katex.min.js');
test('all authored fraction questions render before any model or answer',()=>{
 for(const questions of Object.values(q.questions))for(const tex of Object.values(questions))assert.doesNotThrow(()=>katex.renderToString(tex,{throwOnError:true}));
 assert.equal(q.questions[4]['Same denominator'],'\\frac{2}{5}\\quad\\boxed{?}\\quad\\frac{4}{5}');
 assert.equal(q.questions[5]['Opening problem'],'\\frac{2}{5}+\\frac{1}{5}');assert.ok(q.questions[4]['Order three fractions'].indexOf('3}{4')<q.questions[4]['Order three fractions'].indexOf('1}{4'));
});
test('static models follow question, bars, equal parts and original working; explorers retain their own controls',()=>{
 const s={name:'Same denominator',lead:'Compare',steps:2},p=q.plan(s,'<svg class="fraction-bar"></svg>',4);assert.equal(p.extra,2);assert.ok(p.tex.includes('boxed'));
 assert.equal(q.plan({name:'One half'},'<svg class="fraction-bar"></svg>',1).extra,1);
 assert.equal(q.plan({name:'Line up the wholes'},'<div id="comparison-explorer"></div>',4).extra,1);
 assert.equal(q.plan({getProblems:()=>[]},'<svg class="fraction-bar"></svg>',4).extra,0);
 assert.equal(q.plan({name:'Reflect'},'<p>No model</p>',4).extra,0);
});
test('practice uses unsolved givens without giving away visual naming answers',()=>{
 assert.equal(q.problemTex({kind:'name',count:3,n:4},2),'');assert.equal(q.problemTex({kind:'starter',a:1,n:2},3),'');
 assert.equal(q.problemTex({rows:[{a:2,n:3},{a:3,n:4}]},4),'\\frac{2}{3}\\quad\\boxed{?}\\quad\\frac{3}{4}');
 assert.equal(q.problemTex({questionTex:'\\frac12+\\frac14'},5),'\\frac12+\\frac14');
 assert.equal(q.problemTex({kind:'missing',questionTex:'\\frac12=\\frac{?}4'},3),'\\frac12=\\frac{?}4');
});
