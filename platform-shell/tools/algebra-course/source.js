/* Reuse the same normalization/generators as Worksheet Builder through a local same-origin frame. */
(function(root){'use strict';let frame,win;
async function load(slug){
 if(slug==='custom')return;
 frame=document.createElement('iframe');
 frame.hidden=true;frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
 frame.title='Connected algebra question generator';
 await new Promise((resolve,reject)=>{
  let settled=false,poll=null;
  const cleanup=()=>{clearTimeout(timeout);clearTimeout(poll);frame.onload=null;frame.onerror=null;};
  const finish=error=>{if(settled)return;settled=true;cleanup();if(error){frame.remove();reject(error);}else resolve();};
  const timeout=setTimeout(()=>finish(Error('The connected tool did not finish loading.')),20000);
  const check=()=>{
   if(settled)return;
   try{
    if(!frame.isConnected){finish(Error('The connected tool was closed.'));return;}
    win=frame.contentWindow;
    const access=frame.contentDocument?.documentElement.dataset.kaizenToolAccessChecked;
    if(access==='blocked'){finish(Error('The connected tool requires an active trial, subscription or school licence.'));return;}
    if(access==='allowed'&&win.KaizenWorksheet?.canGenerate()){finish();return;}
    poll=setTimeout(check,50);
   }catch(error){finish(error);}
  };
  // Bind before insertion so cached tools cannot finish loading before the handler exists.
  frame.onload=()=>{clearTimeout(poll);check();};
  frame.onerror=()=>finish(Error('Could not load the connected tool.'));
  frame.src='../'+slug+'/index.html';
  document.body.appendChild(frame);
 });
}

function generate(d,seed,index=0,pool=''){if(root.KaizenQuadratics?.handles(d.id))return root.KaizenQuadratics.generate(d.id,seed,index,pool);if(d.source==='custom')return root.KaizenAlgebraModels.custom(d.types[0],seed,index);let value=seed>>>0;const random=win.Math.random;try{win.Math.random=()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};let level=d.level,type=d.types[index%d.types.length];if(d.id==='composite-inverse'&&index===0){level=2;type='composite_functions';}if(d.id==='quadratic-factors'&&index===2){level=2;type='one_bracket_coefficient';}if(d.id==='higher-formulae'&&index===2){level=4;type='squares';}if(d.id==='terms'){const easy=['collect_like_terms','simplify_coefficients','two_var_basic','two_var_mixed','identify_terms'],hard=['adv_a_b_vars','adv_xy_like','adv_a_b_vars','adv_xy_like','adv_a_b_vars'];type=(pool==='terms-harder'?hard:easy)[index%5];level=pool==='terms-harder'?3:index>=2?2:1;if(type==='identify_terms')level=1;}const result=win.KaizenWorksheet.generate({level,type,count:1});if(!result.ok||!result.problems[0])throw Error('No question was returned by the connected tool.');return d.id==='terms'&&root.KaizenTermsPractice?root.KaizenTermsPractice.prepare(result.problems[0]):result.problems[0];}finally{win.Math.random=random;}}
root.KaizenAlgebraSource={load,generate};})(window);
