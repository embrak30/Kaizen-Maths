/* Locally bundled pictures provide context; all mathematical labels remain live text. */
(function(root){
'use strict';
const products={backpack:{name:'Backpack',alt:'Blue and teal backpack'},coat:{name:'Coat',alt:'Ochre hooded coat'},trainers:{name:'Trainers',alt:'Blue and teal trainers'}};
function knownPrice(q){if(q.type==='reverse-decrease')return {label:'Sale price',value:q.given};if(q.type==='reverse-increase')return {label:'After increase',value:q.given};if(q.type==='reverse-remainder')return {label:'Final price',value:q.given};if(q.type==='reverse')return {label:'Known '+q.percent+'%',value:q.given};return {label:q.type==='of'?'Price':'Original price',value:q.whole};}
function markup(q,question,intro=false,inline=false){const product=products[q.product];if(!product)return question;const M=root.KaizenPercentageLessonModel,known=knownPrice(q),money=root.katex.renderToString(M.quantity(known.value,'$'),{throwOnError:true}),discount=['decrease','reverse-decrease','remainder','reverse-remainder'].includes(q.type),increase=['increase','reverse-increase'].includes(q.type),tags=discount?[q.percent+'% off',...(['remainder','reverse-remainder'].includes(q.type)?['then '+q.secondPercent+'% off']:[])]:increase?[q.percent+'% increase']:[];
 const tag=inline?'span':'div';return '<'+tag+' class="percentage-scene'+(intro?' scene-introduction':'')+'"><img class="percentage-product" src="../percentage-lesson/assets/'+q.product+'.jpg" alt="'+product.alt+'" width="512" height="512" decoding="async"><'+tag+' class="percentage-scene-copy">'+question+'<'+tag+' class="percentage-scene-facts"><span class="percentage-price">'+known.label+': '+money+'</span>'+tags.map(t=>'<span class="percentage-offer">'+t+'</span>').join('')+'</'+tag+'></'+tag+'></'+tag+'>';
}
root.KaizenPercentagePictures={products,knownPrice,markup};
})(window);
