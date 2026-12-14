(function(root){
'use strict';
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),F=(n,d=1)=>{if(d<=0)throw RangeError('Invalid denominator');const g=gcd(n,d)||1;return {n:n/g,d:d/g};},mul=(a,b)=>F(a.n*b.n,a.d*b.d),add=(a,b)=>F(a.n*b.d+b.n*a.d,a.d*b.d),complement=a=>F(a.d-a.n,a.d),divide=(a,b)=>F(a.n*b.d,a.d*b.n),equal=(a,b)=>a.n*b.d===b.n*a.d;
const text=p=>p.d===1?String(p.n):`${p.n}/${p.d}`,html=p=>p.d===1?String(p.n):`<span class="fraction"><span class="numerator">${p.n}</span><span class="denominator">${p.d}</span></span>`;
const types={independent_path:'Two independent trials',exactly_one:'Exactly one success',at_least_one:'At least one success',independent_three:'Three independent trials',three_outcomes:'Three outcomes at each stage',without_replacement_path:'Without replacement: ordered path',without_replacement_either:'Without replacement: either order',without_replacement_three:'Three draws without replacement',stopping_tree:'Stop after the first success',missing_branches:'Complete missing probabilities',complete_conditional:'Conditional event tree',total_probability:'Total probability',reverse_conditional:'Reverse conditional probability',three_sources:'Three sources and a test result',mixed_interpretation:'Mixed tree structures'};
function generate(type,rng=Math.random,options={}){
 const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
 if(type==='mixed_interpretation')return generate(pick(['three_sources','reverse_conditional','without_replacement_three','stopping_tree']),rng);
 if(type==='total_probability'&&rng()<.5)return generate('three_sources',rng,{reverse:false});
 let serial=0;const node=()=>({id:'n'+serial++,children:[]}),q={type,title:types[type],root:node(),steps:[],stages:[],legend:[],selected:[],condition:[],orientation:pick(['right','down']),branchOrder:[]};
 const link=(parent,code,label,prob,child=node())=>{child.code=code;child.label=label;child.prob=prob;parent.children.push(child);return child;};
 function shuffled(a){return rng()<.5?a:a.slice().reverse();}
 function repeat(parent,depth,max,options,path=[],replace=true,counts=null){
  if(depth===max)return;
  const total=counts?counts.reduce((a,b)=>a+b,0):null;
  for(const e of shuffled(options)){
   const prob=counts?F(counts[e.index],total):e.prob;
   const child=link(parent,e.code,e.label,prob);const next=counts?counts.map((v,i)=>v-(i===e.index&&!replace?1:0)):null;
   repeat(child,depth+1,max,options,path.concat(e.code),replace,next);
  }
 }
 function leaves(n=q.root,path=[],prob=F(1),edges=[]){if(!n.children.length)return [{path,prob,edges,node:n}];return n.children.flatMap(c=>leaves(c,path.concat(c.code),mul(prob,c.prob),edges.concat(c.id)));}
 function sum(list){return list.reduce((p,l)=>add(p,l.prob),F(0));}
 function solve(predicate,condition=null){const ls=leaves(),selected=ls.filter(l=>predicate(l.path)),denominator=condition?ls.filter(l=>condition(l.path)):ls;const numerator=sum(selected),denom=sum(denominator);q.answer=condition?divide(numerator,denom):numerator;q.selected=selected.map(l=>l.node.id);q.condition=condition?denominator.map(l=>l.node.id):[];q.audit={numerator,denominator:denom,conditional:Boolean(condition)};q.leaves=ls;return {selected,numerator,denom};}
 function pathSteps(result){
  for(const leaf of result.selected){const probabilities=leaf.edges.map(id=>find(q.root,id).prob);q.steps.push(`${leaf.path.join(' → ')}: ${probabilities.map(html).join(' × ')} = ${html(leaf.prob)}.`);}
  if(result.selected.length>1)q.steps.push(`Add the mutually exclusive paths: ${result.selected.map(l=>html(l.prob)).join(' + ')} = ${html(result.numerator)}.`);
 }
 if(['independent_path','exactly_one','at_least_one','independent_three','stopping_tree','missing_branches'].includes(type)){
  const c=pick([{noun:'a basketball free throw',success:'Score',failure:'Miss',unit:'throws'},{noun:'a spinner landing on the marked colour',success:'Marked',failure:'Other',unit:'spins'},{noun:'a penalty kick',success:'Goal',failure:'Miss',unit:'kicks'},{noun:'a seed germinating',success:'Grows',failure:'Fails',unit:'seeds'},{noun:'a randomly tested component working',success:'Works',failure:'Faulty',unit:'components'},{noun:'a quiz answer being correct',success:'Correct',failure:'Wrong',unit:'answers'}]);
  const p=pick([F(1,3),F(2,5),F(3,4),F(2,3),F(3,5),F(1,4)]),other=complement(p),options=[{code:'S',label:c.success,prob:p},{code:'F',label:c.failure,prob:other}];q.contextKey=c.noun;q.legend=[`S = ${c.success.toLowerCase()}`,`F = ${c.failure.toLowerCase()}`];
  const depth=type==='independent_three'||type==='stopping_tree'?3:2;q.parameters={kind:'independent',p,depth};q.stages=Array.from({length:depth},(_,i)=>'Trial '+(i+1));
  if(type==='stopping_tree'){
   let n=q.root;for(let d=0;d<3;d++){for(const e of shuffled(options)){const child=link(n,e.code,e.label,e.prob);if(e.code==='F')child.continue=true;}n=n.children.find(c=>c.code==='F');}
   q.prompt=`The probability of success for ${c.noun} is ${html(p)} on each independent trial. Stop at the first success, or after three trials. Find the probability of stopping with a success on trial ${q.trial=pick([2,3])}.`;
   q.steps.push('A success ends the experiment; do not add further branches after that success.');const result=solve(path=>path.length===q.trial&&path.at(-1)==='S');pathSteps(result);
  }else{
   repeat(q.root,0,depth,options);q.prompt=`The probability of success for ${c.noun} is ${html(p)}. The ${depth} trials are independent. `;
   if(type==='independent_path'){const desired=pick([['S','S'],['S','F'],['F','S'],['F','F']]);q.prompt+=`Find P(${desired.join(' then ')}).`;q.steps.push('Independence keeps the probabilities unchanged at the next stage.');pathSteps(solve(path=>path.join('')===desired.join('')));}
   else if(type==='exactly_one'){q.prompt+='Find the probability of exactly one success.';q.steps.push('Exactly one success can occur in either order. These two paths cannot happen at the same time.');pathSteps(solve(path=>path.filter(c=>c==='S').length===1));}
   else if(type==='at_least_one'){q.prompt+='Find the probability of at least one success.';const result=solve(path=>path.includes('S')),none=leaves().find(l=>l.path.every(c=>c==='F'));q.steps.push('Use the complement: at least one success = 1 − no successes.');q.steps.push(`P(no successes) = ${html(other)} × ${html(other)} = ${html(none.prob)}.`);q.steps.push(`P(at least one) = 1 − ${html(none.prob)} = ${html(q.answer)}.`);}
   else if(type==='independent_three'){q.prompt+='Find the probability of exactly two successes.';q.steps.push('Exactly two successes among three trials can occur on three distinct paths.');pathSteps(solve(path=>path.filter(c=>c==='S').length===2));}
   else{const first=q.root.children[0],second=q.root.children[1].children[0];first.hidden='p';second.hidden='q';q.missing=[first,second];q.prompt+=`Complete the missing branch probabilities p and q, then find P(S then F).`;q.steps.push('The probabilities leaving any split must total 1.');for(const n of q.missing)q.steps.push(`${n.hidden} = 1 − ${html(complement(n.prob))} = ${html(n.prob)}.`);pathSteps(solve(path=>path.join('')==='SF'));q.answerPrefix=`p = ${html(first.prob)}, q = ${html(second.prob)}; `;}
  }
 }else if(['without_replacement_path','without_replacement_either','without_replacement_three','three_outcomes'].includes(type)){
  const three=type==='three_outcomes',depth=type==='without_replacement_three'?3:2,colour=pick([['Red','Blue','Green'],['Gold','Silver','Bronze'],['Orange','Purple','White']]),items=pick(['counters','beads','tokens','marbles']),counts=[ri(3,7),ri(3,7),...(three?[ri(3,6)]:[])],codes=three?['A','B','C']:['A','B'],total=counts.reduce((a,b)=>a+b,0),options=codes.map((code,index)=>({code,label:colour[index],index}));
  q.contextKey=colour.join('/')+' '+items;q.parameters={kind:'draws',counts,replace:three,depth};q.legend=codes.map((code,i)=>`${code} = ${colour[i].toLowerCase()}`);q.stages=Array.from({length:depth},(_,i)=>'Draw '+(i+1));repeat(q.root,0,depth,options,[],three,counts);
  q.prompt=`A bag contains ${counts.map((n,i)=>n+' '+colour[i].toLowerCase()).join(' and ')} ${items}. ${depth===3?'Three':'Two'} are drawn ${three?'with replacement':'without replacement'}. `;
  if(type==='without_replacement_path'){const desired=pick([['A','A'],['B','B'],['A','B'],['B','A']]);q.prompt+=`Find P(${desired.join(' then ')}).`;q.steps.push('The first item is not returned: reduce the total and adjust the count of its colour.');pathSteps(solve(path=>path.join('')===desired.join('')));}
  else if(type==='without_replacement_either'){q.prompt+='Find the probability of one A and one B, in either order.';q.steps.push('Use both orders. The second probability depends on the first item removed.');pathSteps(solve(path=>path[0]!==path[1]));}
  else if(type==='without_replacement_three'){q.prompt+='Find the probability of exactly two A items.';q.steps.push('The denominators decrease after each draw; counts depend on the complete previous path.');pathSteps(solve(path=>path.filter(c=>c==='A').length===2));}
  else{q.prompt+='Find the probability of two different colours.';q.steps.push('There are three possible outcomes at each stage. Replacement restores the original counts.');const result=solve(path=>path[0]!==path[1]);pathSteps(result);}
 }else if(['complete_conditional','total_probability','reverse_conditional','three_sources'].includes(type)){
  const c=pick([{intro:'A parcel is sent by one of the delivery services below.',source:['Service A','Service B','Service C'],event:'Late',other:'On time'},{intro:'A component is chosen from the factory suppliers below.',source:['Supplier A','Supplier B','Supplier C'],event:'Faulty',other:'Working'},{intro:'A pupil is selected from one of the travel groups below.',source:['Walk','Bus','Cycle'],event:'Early',other:'Not early'},{intro:'A sample is selected from one of the growing sites below.',source:['Site A','Site B','Site C'],event:'Sprouts',other:'No sprout'}]);
  const n=type==='three_sources'?3:2,weights=Array.from({length:n},()=>ri(2,6)),total=weights.reduce((a,b)=>a+b,0),rates=Array.from({length:n},()=>pick([F(1,5),F(1,4),F(2,5),F(3,5),F(3,4)]));if(rates.every(p=>equal(p,rates[0])))rates[1]=equal(rates[0],F(1,5))?F(3,5):F(1,5);
  q.contextKey=c.intro;q.parameters={kind:'sources',weights,rates};q.legend=Array.from({length:n},(_,i)=>`${String.fromCharCode(65+i)} = ${c.source[i]}`).concat([`E = ${c.event.toLowerCase()}`,`N = ${c.other.toLowerCase()}`]);q.stages=['Source','Outcome'];
  for(const i of shuffled(Array.from({length:n},(_,i)=>i))){const parent=link(q.root,String.fromCharCode(65+i),c.source[i],F(weights[i],total));for(const e of shuffled([{code:'E',label:c.event,prob:rates[i]},{code:'N',label:c.other,prob:complement(rates[i])}]))link(parent,e.code,e.label,e.prob);}
  const reverse=options.reverse??(type==='reverse_conditional'||(type==='three_sources'&&rng()<.5));q.prompt=c.intro+' The first split gives the source probabilities. The next split gives the conditional outcome probabilities. ';
  if(reverse){q.prompt+=`Given outcome E, find the probability that the source was A.`;const result=solve(path=>path[0]==='A'&&path[1]==='E',path=>path[1]==='E');q.steps.push('For a reverse conditional probability, restrict attention to all paths ending in E.');const evidence=q.leaves.filter(l=>l.path[1]==='E');for(const leaf of evidence)q.steps.push(`${leaf.path.join(' → ')}: ${leaf.edges.map(id=>html(find(q.root,id).prob)).join(' × ')} = ${html(leaf.prob)}.`);q.steps.push(`P(E) = ${evidence.map(l=>html(l.prob)).join(' + ')} = ${html(result.denom)}.`);q.steps.push(`P(A | E) = ${html(result.numerator)} ÷ ${html(result.denom)} = ${html(q.answer)}.`);}
  else{q.prompt+='Find the total probability of outcome E.';q.steps.push('Multiply along each path ending in E; then add those mutually exclusive paths.');pathSteps(solve(path=>path[1]==='E'));}
 }else throw RangeError('Unknown probability type: '+type);
 q.steps.push(`Final probability: ${html(q.answer)}.`);q.answerHtml=(q.answerPrefix||'')+html(q.answer);q.leaves=q.leaves||leaves();q.prompt+=' '+q.legend.join('; ')+'.';return q;
}
function find(n,id){if(n.id===id)return n;for(const c of n.children){const match=find(c,id);if(match)return match;}return null;}
const api={generate,types,F,mul,add,divide,equal,html,text,find};if(typeof module==='object'&&module.exports)module.exports=api;else root.ProbabilityTreeVariations=api;
})(typeof window==='object'?window:globalThis);
