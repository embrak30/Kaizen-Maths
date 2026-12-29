/* Common question-first opening and reflective ending for every taught lesson. */
(function(root){
'use strict';
const q=(question,answer,tex=false)=>({question,answer,tex});
const starters={
 'fraction-whole-lesson':[q('How many objects are in two groups of three?','6'),q('Six counters are shared equally between two people. How many does each get?','3 counters'),q('Which is larger: 4 or 7?','7'),q('Eight counters are shared equally into four groups. How many are in each?','2 counters')],
 'fraction-building-lesson':[q('How many equal halves make one whole?','2'),q('A bar has four equal parts. What is one part called?','One quarter'),q('What does the denominator in 3/5 tell you?','The whole is divided into five equal parts.'),q('How many fifths make one whole?','5 fifths')],
 'fraction-equivalence-lesson':[q('3\\times2','6',true),q('How many quarters make one half?','2 quarters'),q('Name the fraction for two of four equal parts.','2/4',false),q('Why must the parts in a fraction bar be equal?','Each part must represent the same-sized share of the whole.')],
 'fraction-comparison-lesson':[q('Which is greater: 2/5 or 4/5?','4/5'),q('Which is greater: one half or one quarter of the same whole?','One half'),q('Complete: 1/2 = ?/4.','2'),q('What must stay the same when comparing fraction bars?','The size of the whole.')],
 'fraction-operations-lesson':[q('\\frac14+\\frac24','\\frac34',true),q('\\frac45-\\frac15','\\frac35',true),q('\\frac12=\\frac{?}{6}','3',true),q('What is the smallest positive multiple shared by 2 and 3?','6')],
 'fraction-product-lesson':[q('3\\times4','12',true),q('Simplify 3/6.','1/2'),q('Write 5 as a fraction with denominator 1.','5/1'),q('Find one quarter of 8.','2')],
 'fraction-division-lesson':[q('6\\div2','3',true),q('How many halves make one whole?','2'),q('2\\times\\frac13','\\frac23',true),q('Simplify 4/6.','2/3')],
 'fraction-quantity-lesson':[q('24\\div4','6',true),q('3\\times6','18',true),q('Find one fifth of 20.','4'),q('How many equal quarters make a whole?','4')],
 'fraction-change-lesson':[q('Find one quarter of 20.','5'),q('20+5','25',true),q('20-5','15',true),q('15\\div3','5',true)],
 'fraction-groups-lesson':[q('Write 2½ as an improper fraction.','5/2'),q('How many halves are in 3?','6'),q('12\\div4','3',true),q('Complete: 1/2 = ?/4.','2')],
 'fraction-problems-lesson':[q('Find three quarters of 48.','36'),q('Find one third of 36.','12'),q('48-12','36',true),q('24\\div2','12',true)],
 'percentage-lesson':[q('Write 50% as a fraction in simplest form.','1/2'),q('Find one quarter of 80.','20'),q('What percentage represents one whole?','100%'),q('30\\div5','6',true)],
 'percentage-change-lesson':[q('Find 10% of 80.','8'),q('Find 25% of 40.','10'),q('80+20','100',true),q('64\\div4','16',true)],
 'percentage-problems-lesson':[q('Find 25% of 80.','20'),q('80-20','60',true),q('Find 20% of 60.','12'),q('48\\div4','12',true)],
 'ratio-lesson':[q('2+3','5',true),q('40\\div5','8',true),q('2\\times8','16',true),q('Complete: 2 : 3 = 4 : ?.','6')],
 'ratio-problems-lesson':[q('How many units are there altogether in a 2 : 5 ratio?','7'),q('5-2','3',true),q('18\\div2','9',true),q('Share 30 in the ratio 1 : 2.','10 and 20')],
 'proportion-lesson':[q('Three items cost $12. What is the price per item?','$4'),q('4\\times5','20',true),q('3\\times8','24',true),q('24\\div6','4',true)],
 'decimal-lesson':[q('What is the value of 4 in 3.47?','4 tenths, or 0.4'),q('Complete: 0.5 = ? hundredths.','50'),q('7+8','15',true),q('How many tenths have the same value as one whole?','10')],
 'decimal-product-lesson':[q('6\\times3','18',true),q('Write six tenths as a decimal.','0.6'),q('24\\times10','240',true),q('72\\div100','0.72',true)],
 'decimal-division-lesson':[q('84\\div4','21',true),q('0.6\\times10','6',true),q('7.56\\times10','75.6',true),q('What happens to a quotient if both numbers are multiplied by 10?','The quotient stays the same.')],
 'simultaneous-equations-lesson':[q('2x+x','3x',true),q('3x=12\\quad\\text{Find }x.','x=4',true),q('4y-4y','0',true),q('x=3,\\quad x+y=8.\\quad\\text{Find }y.','y=5',true)],
 'pythagoras-lesson':[q('6^2','36',true),q('\\sqrt{81}','9',true),q('6^2-3^2','27',true),q('In a right-angled triangle, which side is the hypotenuse?','The side opposite the right angle; it is the longest side.')],
 'pythagoras-applications-lesson':[q('\\sqrt{13^2-5^2}','12',true),q('A right triangle has shorter sides 3 cm and 4 cm. Find the hypotenuse.','5 cm'),q('Convert 2.5 m to centimetres.','250 cm'),q('\\sqrt{6.25}','2.5',true)],
 'binomial-expansion-lesson':[q('x(x+3)','x^2+3x',true),q('a^2\\times a^3','a^5',true),q('2^3','8',true),q('(-2)^2','4',true)],
 'binomial-combinations-lesson':[q('\\binom52','10',true),q('What is the coefficient of x² in (1 + x)³?','3'),q('x^4\\times x^2','x^6',true),q('(-2)^3','-8',true)],
 'binomial-exam-lesson':[q('\\binom62','15',true),q('a^{-1}','\\frac1a\\quad(a\\ne0)',true),q('(1+u)^2','1+2u+u^2',true),q('Factor 4 out of 4 + 2x.','4(1+x/2)')],
 'angle-facts-lesson':[q('How many degrees make a right angle?','90°'),q('Find the missing angle on a straight line if the other angle is 130°.','50°'),q('How many degrees make a full turn?','360°'),q('A triangle has angles 60° and 70°. Find the third angle.','50°')],
 'triangle-angles-lesson':[q('What is the angle sum in a triangle?','180°'),q('180-45-65','70',true),q('An isosceles triangle has vertex angle 40°. Find each equal base angle.','70°'),q('What is the angle sum in a quadrilateral?','360°')],
 'parallel-angles-lesson':[q('Two angles on a straight line are x and 115°. Find x.','65°'),q('What do you know about vertically opposite angles?','They are equal.'),q('180-62','118',true),q('3x=120\\quad\\text{Find }x.','x=40',true)],
 'polygon-angles-lesson':[q('What is the angle sum in a triangle?','180°'),q('What is the angle sum in a quadrilateral?','360°'),q('360\\div5','72',true),q('180-72','108',true)],
 'circle-angles-lesson':[q('An isosceles triangle has vertex angle 80°. Find a base angle.','50°'),q('180-110','70',true),q('What is the angle sum in a quadrilateral?','360°'),q('2x=140\\quad\\text{Find }x.','x=70',true)],
 'sohcahtoa-lesson':[q('Simplify 6/10.','3/5'),q('In a right triangle, where is the hypotenuse?','Opposite the right angle.'),q('Solve 5x = 20.','x = 4'),q('Find the missing side of a right triangle with hypotenuse 5 and shorter side 3.','4')],
 'sine-rule-lesson':[q('What is the angle sum in a triangle?','180°'),q('In a right triangle, write sin θ using opposite and hypotenuse.','sin θ = opposite ÷ hypotenuse'),q('12\\div3','4',true),q('Solve x/5 = 3.','x = 15')],
 'cosine-rule-lesson':[q('5^2+7^2','74',true),q('2\\times5\\times7','70',true),q('What is cos 60°?','1/2'),q('\\sqrt{49}','7',true)],
 'elevation-depression-lesson':[q('What is the angle between a horizontal and a vertical line?','90°'),q('What do you know about alternate angles between parallel lines?','They are equal.'),q('In a right triangle, write tan θ using opposite and adjacent.','tan θ = opposite ÷ adjacent'),q('Convert 1.2 km to metres.','1200 m')],
 'spatial-trigonometry-lesson':[q('\\sqrt{3^2+4^2}','5',true),q('What is the angle between an upright edge and a horizontal base?','90°'),q('Simplify 6/8.','3/4'),q('Why must a right-triangle trig ratio use lengths in the same triangle?','The side roles and angle are defined within that triangle.')]
};
function route(){return (root.location?.pathname||'').split('/').filter(Boolean).at(-2)||'fraction-whole-lesson';}
function math(tex){return root.katex.renderToString(tex,{displayMode:true,throwOnError:true});}
function textMath(value){return String(value).split(/((?:-?\d+|\?|[a-z])\/\d+)/g).map(part=>{const f=part.match(/^(-?\d+|\?|[a-z])\/(\d+)$/);return f?root.katex.renderToString('\\frac{'+f[1]+'}{'+f[2]+'}',{throwOnError:true}):esc(part);}).join('');}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function gettingStarted(slug=route()){const data=starters[slug]||starters['fraction-whole-lesson'];return {name:'Getting Started',title:'Getting Started',lead:'Try these four questions on paper. Use what you already know.',steps:0,phase:0,bookend:'start',questionFirst:'manual',note:'Use these four questions to activate prior knowledge. Keep answers hidden while students make an individual attempt. Reveal only the answers needed for discussion; use their reasoning to choose where to begin the main lesson.',content:()=>'<section class="getting-started-grid" aria-label="Four getting-started questions">'+data.map((p,i)=>'<article class="getting-started-card"><span class="getting-started-number">'+(i+1)+'</span><div class="getting-started-question">'+(p.tex?math(p.question):'<p>'+textMath(p.question)+'</p>')+'</div><button type="button" class="starter-reveal" data-starter-answer="'+i+'" aria-expanded="false" aria-controls="starter-answer-'+i+'">Show answer</button><div class="getting-started-answer" id="starter-answer-'+i+'" hidden>'+(p.tex?math(p.answer):'<p>'+textMath(p.answer)+'</p>')+'</div></article>').join('')+'</section>'};}
function normalize(slides){const originals=slides.map((s,i)=>({...s,originalIndex:s.originalIndex??i}));const body=originals.filter(s=>!/^starter\b/i.test(s.name)&&!s.bookend&&!/^Exit ticket: Reflect on your learning$/.test(s.name));const end=root.KaizenLessonSupport.reflectionSlide();end.phase=4;end.bookend='finish';end.questionFirst='manual';slides.splice(0,slides.length,gettingStarted(),...body,end);}
root.KaizenLessonBookends={starters,gettingStarted,normalize};
})(window);
