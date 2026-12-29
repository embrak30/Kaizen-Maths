/* Context artwork only; mathematical quantities stay in live question text. */
(function(root){
'use strict';
const assets=Object.freeze({ribbon:'Coral and purple ribbon rolls',notebooks:'Gold, burgundy and plum exercise notebooks',flour:'Flour bag, bowl and scoop',pump:'Red and charcoal portable water pump',mat:'Rectangular green mat with a cream border',tank:'Water storage tank with an amber lid and tap',plant:'Leafy plant in a terracotta pot',juice:'Orange juice in a pitcher with a burgundy handle',rice:'Rice bag, purple bowl and wooden scoop',stickers:'Overlapping sheets of colourful stickers'});
function wrap(q,question,{intro=false,inline=false}={}){const name=q.contextPicture;if(!Object.hasOwn(assets,name))return question;const tag=inline?'span':'div';return '<'+tag+' class="lesson-context'+(intro?' context-introduction':'')+'"><img class="lesson-context-image" src="../_shared/lesson-pictures/assets/'+name+'-colourful.jpg" alt="'+assets[name]+'" width="512" height="512" decoding="async"><'+tag+' class="lesson-context-question">'+question+'</'+tag+'></'+tag+'>';}
function decorate(q,html,step){return html.replace(/<p class="(?:word-question|retained-problem)">[\s\S]*?<\/p>/,question=>wrap(q,question,{intro:step===0}));}
function prompt(q,html){return wrap(q,html,{inline:true});}
root.KaizenLessonPictures={assets,wrap,decorate,prompt};
})(window);
