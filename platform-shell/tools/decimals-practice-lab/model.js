/* Decimal calculations use scaled integers, so written steps stay exact. */
(function(root){
  'use strict';
  const pick=a=>a[Math.floor(Math.random()*a.length)],int=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const dp=s=>(String(s).split('.')[1]||'').length;
  function scaled(n,places){const sign=n<0?'-':'';let s=String(Math.abs(n)).padStart(places+1,'0');return sign+(places?s.slice(0,-places)+'.'+s.slice(-places):s);}
  const tidy=s=>String(s).replace(/(\.\d*?[1-9])0+$/,'$1').replace(/\.0+$/,'');
  const units=(s,p)=>Math.round(Number(s)*10**p);
  const numeral=p=>scaled(int(1,99*10**p),p);
  const stage=(n,text)=>`<span class="step-indicator">Step ${n}</span> ${text}`;
  const pack=(equation,answer,steps,extra={})=>({badge:'operations',equation,answer,steps,...extra});
  function addSubtract(a,b,op){
    const p=Math.max(dp(a),dp(b));let A=units(a,p),B=units(b,p);
    if(op==='−'&&A<B){[a,b]=[b,a];[A,B]=[B,A];}
    const result=scaled(op==='+'?A+B:A-B,p),top=scaled(A,p),bottom=scaled(B,p),digitsA=String(A).padStart(p+1,'0').split('').map(Number),digitsB=String(B).padStart(p+1,'0').split('').map(Number);
    const width=Math.max(digitsA.length,digitsB.length);while(digitsA.length<width)digitsA.unshift(0);while(digitsB.length<width)digitsB.unshift(0);
    let carry=0,borrow=0;const details=[];
    for(let i=width-1;i>=0;i--){const place=width-1-i-p,label=place===-3?'thousandths':place===-2?'hundredths':place===-1?'tenths':place===0?'ones':place===1?'tens':'hundreds';
      if(op==='+'){const total=digitsA[i]+digitsB[i]+carry;details.push(`${label}: ${digitsA[i]} + ${digitsB[i]}${carry?' + '+carry+' carried':''} = ${total}. Write ${total%10}${total>=10?'; carry '+Math.floor(total/10)+' to the next column':''}.`);carry=Math.floor(total/10);}
      else{const before=digitsA[i]-borrow,need=before<digitsB[i],value=before+(need?10:0);details.push(`${label}: ${digitsA[i]}${borrow?' − 1 (regrouped to the previous column)':''}${need?' + 10 (regroup from the next column)':''} − ${digitsB[i]} = ${value-digitsB[i]}.`);borrow=need?1:0;}}
    if(carry)details.push(`Write the remaining carried ${carry} in the next column.`);
    const length=Math.max(top.length,bottom.length+2,result.length),column=`<pre class="decimal-column" style="white-space:pre;font-family:monospace;overflow-x:auto">${top.padStart(length)}\n${(op+' '+bottom).padStart(length)}\n${'─'.repeat(length)}\n${result.padStart(length)}</pre>`;
    return pack(`${a} ${op} ${b}`,tidy(result),[stage(1,`Align the decimal points. Use zeros to make ${p} decimal place${p===1?'':'s'}: ${top} and ${bottom}.`),stage(2,'Work from right to left.'),...details,column,stage(3,`Keep the decimal point aligned: ${a} ${op} ${b} = ${tidy(result)}.`)],{calculation:{a,b,op,result:tidy(result)}});
  }
  function multiply(a,b){
    const p=dp(a),q=dp(b),A=units(a,p),B=units(b,q),product=A*B,result=tidy(scaled(product,p+q)),rows=[];
    String(B).split('').reverse().forEach((d,i)=>rows.push(`${A} × ${Number(d)*10**i} = ${A*Number(d)*10**i}`));
    return pack(`${a} × ${b}`,result,[stage(1,`Scale each factor to a whole number: ${a} × ${10**p} = ${A}; ${b} × ${10**q} = ${B}.`),stage(2,'Multiply using partial products.'),...rows,`${A} × ${B} = ${product}`,stage(3,`The product was scaled by ${10**p} × ${10**q} = ${10**(p+q)} (${p} + ${q} = ${p+q} decimal places).`),`${product} ÷ ${10**(p+q)} = ${result}`,stage(4,`${a} × ${b} = ${result}.`)],{calculation:{a,b,op:'×',result}});
  }
  function divide(a,b,roundPlaces=null){
    const p=Math.max(dp(a),dp(b)),A=units(a,p),B=units(b,p);if(!B)throw Error('Zero divisor');
    const shift=dp(b),factor=10**shift,wholeDivisor=units(b,shift),shiftedDividend=tidy(scaled(units(a,p)*factor,p));
    const steps=[stage(1,shift?`Make the divisor a whole number. Multiply BOTH numbers by ${factor}.`:'The divisor is already a whole number.'),`${a} ÷ ${b} = ${shiftedDividend} ÷ ${wholeDivisor}`,stage(2,'Divide from left to right. Carry each remainder into the next place.')];
    const [integerPart,fractionPart='']=shiftedDividend.split('.'),digits=integerPart.split('');let remainder=0,whole='';
    for(let i=0;i<digits.length;i++){const n=remainder*10+Number(digits[i]),d=Math.floor(n/wholeDivisor);if(whole||d||i===digits.length-1){whole+=d;steps.push(`${n} ÷ ${wholeDivisor}: write ${d}; ${d} × ${wholeDivisor} = ${d*wholeDivisor}; remainder ${n} − ${d*wholeDivisor} = ${n-d*wholeDivisor}.`);}else steps.push(`${n} is less than ${wholeDivisor}; include the next dividend digit.`);remainder=n-d*wholeDivisor;}
    let decimal='',fractionIndex=0;const limit=roundPlaces===null?8:roundPlaces+1;
    if(remainder||fractionPart)steps.push('Place the decimal point in the quotient above the dividend’s decimal point. Continue through the fractional digits, then append zeros if needed.');
    while((remainder||fractionIndex<fractionPart.length)&&decimal.length<limit){const next=fractionIndex<fractionPart.length?fractionPart[fractionIndex++]:'0',n=remainder*10+Number(next),d=Math.floor(n/wholeDivisor);decimal+=d;steps.push(`Bring down ${next}: ${n} ÷ ${wholeDivisor}: write ${d}; ${d} × ${wholeDivisor} = ${d*wholeDivisor}; remainder ${n} − ${d*wholeDivisor} = ${n-d*wholeDivisor}.`);remainder=n-d*wholeDivisor;}
    const continues=Boolean(remainder||/[1-9]/.test(fractionPart.slice(fractionIndex)));
    const expansion=whole+(decimal?'.'+decimal:'');let result=tidy(expansion);
    // Integer rounding avoids binary floating-point rounding surprises.
    if(roundPlaces!==null){const padded=decimal.padEnd(roundPlaces+1,'0'),kept=Number(whole)*10**roundPlaces+Number(padded.slice(0,roundPlaces)||0),roundUp=Number(padded[roundPlaces])>=5;result=scaled(kept+(roundUp?1:0),roundPlaces);steps.push(stage(3,`${expansion}${continues?'…':''}; the next digit is ${padded[roundPlaces]}. ${roundUp?'Round up':'Keep the last retained digit'}: ${result} (${roundPlaces} decimal places).`));}
    else if(continues)throw Error('Use an explicit rounding instruction for a non-terminating quotient');
    const exact=roundPlaces===null||A*10**roundPlaces===Number(result.replace('.',''))*B;
    steps.push(`${a} ÷ ${b} ${exact?'=':'≈'} ${result}`);
    if(exact)steps.push(`Check: ${result} × ${b} = ${a}.`);
    return pack(`${a} ÷ ${b}${roundPlaces===null?'':`. Give your answer to ${roundPlaces} decimal places.`}`,result,steps,{calculation:{a,b,op:'÷',result,roundPlaces,exact}});
  }
  let lastContext='';
  function application(type){
    let variants=type==='speed_problems'?['journey','cycle','boat']:type==='unit_price'?['ribbon','rice','juice']:type==='measurement_problems'?['cord','bottles','tiles']:['journey','cycle','boat','ribbon','rice','juice','cord','bottles','tiles'];
    if(variants.length>1)variants=variants.filter(x=>x!==lastContext);const kind=pick(variants);lastContext=kind;
    const size=pick(['0.4','0.6','0.75','1.2','1.5','2.5']),count=int(6,35),total=tidy(scaled(units(size,2)*count,2));let q,division,answer,follow;
    if(['journey','cycle','boat'].includes(kind)){
      const hours=pick(['1.5','2.5','3.5','4.5']),baseSpeed=kind==='journey'?int(650,950):kind==='cycle'?int(160,280):int(100,350),distance=tidy(scaled(units(hours,1)*baseSpeed+10,2)),extra=pick(['0.5','0.75','1.25']);division=divide(distance,hours,2);
      if(kind==='journey'){q=`A coach travels ${distance} km in ${hours} hours. Find its average speed to 2 decimal places. Using your rounded speed, how far would it travel in another ${extra} hours at that speed? Give the distance to 2 decimal places.`;const n=Math.round(Number(division.answer)*Number(extra)*100)/100;answer=`${division.answer} km/h; ${n.toFixed(2)} km`;follow=[`Distance = speed × time = ${division.answer} × ${extra} = ${tidy(scaled(units(division.answer,2)*units(extra,2),4))} km.`,`Round the distance to 2 decimal places: ${n.toFixed(2)} km.`];}
      else if(kind==='cycle'){q=`A cyclist covers ${distance} km in ${hours} hours. Find the average speed to 2 decimal places. Then find how much faster this is than 12.5 km/h.`;answer=`${division.answer} km/h; ${tidy(scaled(units(division.answer,2)-1250,2))} km/h faster`;follow=[`${division.answer} − 12.5 = ${tidy(scaled(units(division.answer,2)-1250,2))} km/h faster.`];}
      else{const stop='0.5',wholeTime=tidy(scaled(units(hours,1)+5,1));q=`A boat trip takes ${wholeTime} hours, including a ${stop}-hour stop. It covers ${distance} km. Find the time spent moving, then its average speed while moving, to 2 decimal places.`;answer=`${hours} hours moving; ${division.answer} km/h`;follow=[];return pack(q,answer,[`Moving time = ${wholeTime} − ${stop} = ${hours} hours.`,`Average speed = distance ÷ moving time.`,...division.steps],{badge:'complex',context:kind,calculation:division.calculation});}
    }else if(['ribbon','rice','juice'].includes(kind)){
      const rate=pick(['1.25','2.4','3.6','4.8']),amount=pick(['1.5','2.5','3.5','4.5']),cost=tidy(scaled(units(rate,2)*units(amount,1),3)),extra=pick(['0.5','1.25','2.5']);division=divide(cost,amount);const extraCost=Number(rate)*Number(extra);
      const item=kind==='ribbon'?['Ribbon','metres','per metre']:kind==='rice'?['Rice','kg','per kg']:['Juice','litres','per litre'];q=`${item[0]} costs $${Number(cost).toFixed(2)} for ${amount} ${item[1]}. Find the price ${item[2]}. How much would ${extra} ${item[1]} cost? Give money answers to the nearest cent.`;
      // Prices are chosen so the initial charge is an exact number of cents.
      if(units(cost,3)%10!==0)return application(type);
      answer=`$${Number(rate).toFixed(2)} ${item[2]}; $${extraCost.toFixed(2)}`;follow=[...multiply(rate,extra).steps,`Cost of ${extra} ${item[1]} = $${extraCost.toFixed(2)}.`];
    }else{
      division=divide(total,size);
      if(kind==='cord'){const used=int(1,5);q=`A ${total} m cord is cut into pieces of ${size} m with no waste. ${used} pieces are used for a display. How many pieces are cut, and how many remain?`;answer=`${count} pieces; ${count-used} remain`;follow=[`${count} − ${used} = ${count-used} pieces remain.`];}
      else if(kind==='bottles'){const boxes=pick([3,4,6]);q=`A tank contains ${total} litres. Each bottle holds ${size} litres. How many full bottles can be filled? They are packed into boxes of ${boxes}. How many complete boxes and loose bottles are there?`;answer=`${count} bottles; ${Math.floor(count/boxes)} boxes and ${count%boxes} loose`;follow=[`${count} ÷ ${boxes} = ${Math.floor(count/boxes)} remainder ${count%boxes}.`,`There are ${Math.floor(count/boxes)} complete boxes and ${count%boxes} loose bottles.`];}
      else{const height=pick(['1.2','1.5','2.4']);q=`A rectangular panel has area ${total} m² and width ${size} m. Find its length. A second panel has the same length and width ${height} m. Find the second panel's area.`;answer=`${count} m; ${tidy(scaled(count*units(height,1),1))} m²`;follow=[`Length = area ÷ width.`,...multiply(String(count),height).steps,`Second area = ${tidy(scaled(count*units(height,1),1))} m².`];}
    }
    return pack(q,answer,[stage(1,'Identify the first calculation and its units.'),...division.steps,stage(4,'Use the first result for the next calculation.'),...follow],{badge:'complex',context:kind,calculation:division.calculation});
  }
  function generate(type){
    if(['addition','subtraction','add_sub'].includes(type))return addSubtract(numeral(int(1,3)),numeral(int(1,3)),type==='addition'?'+':type==='subtraction'?'−':pick(['+','−']));
    if(type==='multiply_decimals')return multiply(numeral(int(1,3)),numeral(int(1,3)));
    if(['divide_decimal','divide_whole','whole_by_decimal'].includes(type)){
      if(type==='whole_by_decimal')return divide(String(int(2,250)),pick(['0.2','0.4','0.5','0.8','1.25','2.5','0.125']));
      const b=type==='divide_whole'?String(int(2,12)):pick(['0.2','0.3','0.4','0.6','0.75','1.2','1.5','2.4','3.5','0.125']);const q=numeral(type==='divide_whole'?int(1,3):int(1,2)),p=dp(b)+dp(q),a=tidy(scaled(units(b,dp(b))*units(q,dp(q)),p));return divide(a,b);
    }
    if(type==='division_rounding'){const a=pick(['287.5','134.6','218.9','76.4']),b=pick(['3.5','4.5','6.3','2.7']);return divide(a,b,2);}
    if(['real_world','speed_problems','unit_price','measurement_problems'].includes(type))return application(type);
    if(type==='spot_the_error'){
      const b=pick(['0.3','0.6','1.2','2.4','3.5']),q=numeral(1),p=dp(b)+dp(q),a=tidy(scaled(units(b,dp(b))*units(q,dp(q)),p)),factor=10**dp(b),wrong=tidy(scaled(units(q,dp(q)),dp(q)+dp(b))),solution=divide(a,b);
      return pack(`A student writes: ${a} ÷ ${b} = ${a} ÷ ${units(b,dp(b))} = ${wrong}. Identify the error and calculate the correct answer.`,solution.answer,[`Only the divisor was multiplied by ${factor}. This changes the quotient.`,`Multiply BOTH the dividend and divisor by ${factor} to keep the quotient unchanged.`,...solution.steps],{badge:'advanced',calculation:solution.calculation});
    }
    if(type==='multi_step'){const p=addSubtract(numeral(1),numeral(2),'+'),d=pick(['0.2','0.4','0.5','1.25']),division=divide(p.answer,d);return pack(`Calculate (${p.calculation.a} + ${p.calculation.b}) ÷ ${d}.`,division.answer,[stage(1,'Evaluate the brackets.'),...p.steps,stage(2,'Divide the sum.'),...division.steps],{badge:'complex',calculation:division.calculation});}
    return null;
  }
  root.KaizenDecimalCalculations={generate,addSubtract,multiply,divide,scaled};
})(typeof window==='undefined'?globalThis:window);
