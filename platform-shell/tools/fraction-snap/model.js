(function(root){
'use strict';
const denominators=[2,3,4,5,6,8,10,12];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const names={2:'halves',3:'thirds',4:'quarters',5:'fifths',6:'sixths',8:'eighths',10:'tenths',12:'twelfths',15:'fifteenths',20:'twentieths',24:'twenty-fourths'};
const presets=[{label:'Three quarters + five eighths',a:3,b:4,c:5,d:8},{label:'One quarter + four fifths',a:1,b:4,c:4,d:5},{label:'One half + two thirds',a:1,b:2,c:2,d:3},{label:'Two thirds + three quarters',a:2,b:3,c:3,d:4},{label:'Three fifths + seven tenths',a:3,b:5,c:7,d:10},{label:'Five sixths + three eighths',a:5,b:6,c:3,d:8},{label:'One third + one sixth',a:1,b:3,c:1,d:6},{label:'One half + one half',a:1,b:2,c:1,d:2},{label:'One half + one quarter',a:1,b:2,c:1,d:4}];
function question(a,b,c,d){if(!denominators.includes(b)||!denominators.includes(d)||![a,c].every(Number.isInteger)||a<1||a>b||c<1||c>d)throw new RangeError('Choose a positive fraction up to one whole.');const unit=lcm(b,d);if(unit>24)throw new RangeError('Choose denominators whose LCM is 24 or less.');const ra=unit/b,rb=unit/d,total=a*ra+c*rb,divisor=gcd(total,unit);return {a,b,c,d,unit,ra,rb,na:a*ra,nb:c*rb,total,whole:Math.floor(total/unit),remainder:total%unit,reduced:[total/divisor,unit/divisor],name:names[unit]};}
function create(q){return {q,bench:{A:q.ra===1?1:0,B:q.rb===1?1:0},joined:false,split:[],placed:[],selected:null};}
function cards(q){return ['A','B'].flatMap(group=>Array.from({length:group==='A'?q.na:q.nb},(_,i)=>({id:group+':'+i,group,index:i,weight:1/q.unit})));}
function addBench(state,group){const max=group==='A'?state.q.ra:state.q.rb;if(!['A','B'].includes(group)||state.bench[group]>=max)return false;state.bench[group]++;state.joined=false;return true;}
function splitGroup(state,group,index){const max=group==='A'?state.q.a:state.q.c,ratio=group==='A'?state.q.ra:state.q.rb;if(!['A','B'].includes(group)||!Number.isInteger(index)||index<0||index>=max||ratio===1)return false;const key=group+':'+index,i=state.split.indexOf(key);if(i<0)state.split.push(key);else state.split.splice(i,1);return true;}
function place(state,id){if(!cards(state.q).some(c=>c.id===id)||state.placed.includes(id))return false;state.placed.push(id);state.selected=null;return true;}
function remove(state,id){const i=state.placed.indexOf(id);if(i<0)return false;state.placed.splice(i,1);return true;}
const api={denominators,gcd,lcm,names,presets,question,create,cards,addBench,splitGroup,place,remove};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenFractionSnap=api;
})(typeof window==='object'?window:globalThis);
