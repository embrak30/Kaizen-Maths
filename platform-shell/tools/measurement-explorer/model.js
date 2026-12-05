(function(root){'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v))),fmt=v=>Number(v.toFixed(3)).toLocaleString('en-GB'),mix=(a,b,t)=>a+(b-a)*t,phase=(n,k)=>clamp(n-k+1,0,1);
function defaults(mode){return{mode,lengthMm:74,startCm:0,angle:65,direction:'right',marks:13,maximum:1000,massUnit:'g',manual:null,turn:0};}
function metrics(s){if(s.mode==='length'){const value=clamp(s.lengthMm,10,100),start=clamp(s.startCm,0,3)*10;return{value,start,end:start+value,minor:1,major:10,unit:'mm',answer:`${fmt(value/10)} cm = ${fmt(value)} mm`};}if(s.mode==='angle'){const value=clamp(s.angle,10,170);return{value,unit:'°',scale:s.direction==='right'?'inner':'outer',answer:`${fmt(value)}°`};}const maximum=[1000,2000].includes(Number(s.maximum))?Number(s.maximum):1000,minor=maximum/20,value=clamp(Math.round(s.marks),0,20)*minor,major=maximum/5,lower=Math.floor(value/major)*major,gaps=Math.round((value-lower)/minor);return{value,maximum,minor,major,lower,gaps,unit:s.mode==='mass'?'g':'ml',answer:s.mode==='mass'?`${fmt(value)} g = ${fmt(value/1000)} kg`:`${fmt(value)} ml = ${fmt(value/1000)} litres`};}
function rulerPose(s,n){return s.manual||{x:mix(350,200-s.startCm*40,phase(n,2)),y:mix(390,280,phase(n,2))};}
function protractorPose(s,n){return s.manual||{x:mix(560,480,phase(n,2)),y:mix(520,440,phase(n,2)),turn:mix(15,0,phase(n,3))+s.turn};}
function aligned(s,n){if(s.mode==='length'){const p=rulerPose(s,n);return Math.abs(p.x+s.startCm*40-200)<2&&Math.abs(p.y-280)<2;}if(s.mode==='angle'){const p=protractorPose(s,n);return Math.abs(p.x-480)<2&&Math.abs(p.y-440)<2&&Math.abs(p.turn)<.5;}return true;}
function dialAngle(value,max){return 225-270*value/max;}
function dialMarks(x,y,cx=480,cy=425){let a=Math.atan2(cy-y,x-cx)*180/Math.PI;if(a< -45)a+=360;const ratio=a>225?(a<270?0:1):(225-a)/270;return Math.round(clamp(ratio,0,1)*20);}
function liquidY(value,max){return 566-356*value/max;}
function steps(s){const m=metrics(s),quantity=s.mode==='mass'&&s.massUnit==='kg'?v=>fmt(v/1000)+' kg':v=>fmt(v)+' '+m.unit;
 if(s.mode==='length')return[
 ['Find the zero mark.','The ruler’s physical end is not necessarily zero. Find the numbered zero before measuring.','Use the zero graduation, not the plastic edge.'],
 ['Line up the starting mark.','Slide the ruler alongside the object. Put '+(s.startCm===0?'zero':s.startCm+' cm')+' exactly at its left end.','A non-zero start is valid if the start reading is subtracted from the end reading.'],
 ['Find the size of one gap.','There are 10 equal gaps in 1 cm. Each small gap is 1 mm, or 0.1 cm.','Count the gaps between marks, not the number of marks. Eleven marks bound ten intervals.'],
 ['Trace the other end to the scale.','Look straight down at the object’s right end. Read the centimetres, then count the extra millimetres.','The enlarged section shows one centimetre, not a second ruler with a different unit size.'],
 ['Read the length.','Subtract the start reading from the end reading. Include the unit.','An endpoint reading is a length only when the starting reading is zero.']];
 if(s.mode==='angle')return[
 ['Find the centre mark.','Find the protractor’s centre cross and the vertex of the angle.','The vertex is where the two arms meet; it is not an endpoint along an arm.'],
 ['Put the centre on the vertex.','Move the centre cross exactly onto the angle’s vertex.','The protractor must be centred before either number scale can be used.'],
 ['Align the baseline with an arm.','Rotate the protractor until its straight baseline lies along the starting arm.','The baseline, centre and starting arm must line up. A tilted baseline gives a wrong reading.'],
 ['Choose the scale that starts at zero.','The starting arm points '+s.direction+'. Follow the '+m.scale+' scale from its zero.','With this protractor, the inner scale starts at zero on the right; the outer scale starts at zero on the left.'],
 ['Follow the second arm.','Each small gap is 1°. Trace the other arm to the scale, counting from the zero you selected.','Estimate whether the angle is acute or obtuse before choosing between the two printed numbers.'],
 ['Read the angle.','Read the value where the second arm crosses the correct scale.','The example is an angle no larger than 180°. This semicircular protractor does not directly measure reflex angles.']];
 if(s.mode==='mass')return[
 ['Check zero before loading.','The scale must read zero when the platform is empty.','This is a calibrated mass scale. Its graduations represent grams or kilograms, not newtons.'],
 [m.value?'Place the load on the platform.':'Keep the platform empty.',m.value?'Let the pointer move and settle before reading it.':'With no added load, the pointer remains at zero.','Read the settled pointer, not its movement while the load is being placed.'],
 ['Work out one small gap.','There are 4 equal gaps between 0 and '+quantity(m.major)+'. Each gap is '+quantity(m.minor)+'.','Four gaps are bounded by five marks. Changing the dial range changes the value of each gap.'],
 ['Read from a labelled mark.','Start at the nearest lower labelled value and count the small gaps to the pointer.','Do not assume every weighing scale uses the same divisions.'],
 ['State the mass and unit.','Read the mass and, if useful, express it in kilograms as well.','1 kg = 1000 g. Decimal kilograms and whole grams describe the same mass.']];
 return[
 ['Check the jug’s unit and range.','Read the millilitre labels before adding liquid.','Capacity is the maximum the container can hold; the reading shows the volume of liquid currently in it.'],
 ['Find the value of one gap.','There are 4 equal gaps between 0 and '+quantity(m.major)+'. Each gap is '+quantity(m.minor)+'.','Equal volume intervals are equally spaced in this straight-sided measuring jug.'],
 ['Pour in the liquid.','Let the surface settle. The liquid curves slightly near the walls.','The concave meniscus shown here represents water in a wetting container. Other liquids can form different menisci.'],
 ['Move your eye to the liquid level.','Keep your eye level with the bottom of the curved surface, not above it.','Reading from above or below produces parallax error. The horizontal sight line shows the correct eye level.'],
 ['Read the bottom of the meniscus.','Trace the lowest point of the curved surface to the scale. Count the small gaps.','Read the centre-bottom of this concave meniscus, not the raised edges at the walls.'],
 ['State the volume and unit.','Read the volume in millilitres. Convert to litres if needed.','1 litre = 1000 ml. The jug capacity and the current liquid volume are different quantities.']];
}
const api={defaults,metrics,rulerPose,protractorPose,aligned,dialAngle,dialMarks,liquidY,steps,phase,fmt,clamp};if(typeof module==='object'&&module.exports)module.exports=api;else root.KaizenMeasurementModel=api;
})(typeof window==='object'?window:globalThis);
