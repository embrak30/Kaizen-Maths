/* Context artwork only; mathematical quantities stay in live question text. */
(function(root){
'use strict';
const assets=Object.freeze({ribbon:'Blue and teal ribbon rolls',notebooks:'Blue and teal exercise notebooks',flour:'Flour bag, bowl and scoop',pump:'Teal portable water pump',mat:'Rectangular teal floor mat',tank:'Water storage tank with a tap'});
function wrap(q,question,{intro=false,inline=false}={}){const name=q.contextPicture;if(!Object.hasOwn(assets,name))return question;const tag=inline?'span':'div';return '<'+tag+' class="lesson-context'+(intro?' context-introduction':'')+'"><img class="lesson-context-image" src="../_shared/lesson-pictures/assets/'+name+'.jpg" alt="'+assets[name]+'" width="512" height="512" decoding="async"><'+tag+' class="lesson-context-question">'+question+'</'+tag+'></'+tag+'>';}
function decorate(q,html,step){return html.replace(/<p class="(?:word-question|retained-problem)">[\s\S]*?<\/p>/,question=>wrap(q,question,{intro:step===0}));}
function prompt(q,html){return wrap(q,html,{inline:true});}
root.KaizenLessonPictures={assets,wrap,decorate,prompt};
})(window);
