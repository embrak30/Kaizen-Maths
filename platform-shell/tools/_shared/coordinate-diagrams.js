/* Portable, equal-scale coordinate diagrams and stable classroom review panels. */
(function (global) {
  'use strict';
  const ink='#244155',teal='#146e80',purple='#794998',orange='#a65e22';
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number=n=>Math.abs(n-Math.round(n))<1e-9?String(Math.round(n)):String(Math.round(n*100)/100);
  function render(model,reveal=false){
    const width=500,height=350,pad=43,plotW=width-2*pad,plotH=height-2*pad;
    const points=[...(model.points||[]),...(reveal?model.solutionPoints||[]:[])];
    const segments=[...(model.segments||[]),...(reveal?model.solutionSegments||[]:[])];
    const lines=[...(model.lines||[]),...(reveal?model.solutionLines||[]:[])];
    const circles=model.circles||[];
    const focus=[...(model.points||[]),...(model.solutionPoints||[]),...(model.focus||[]),...(model.segments||[]).flatMap(s=>[s.from,s.to]),...(model.solutionSegments||[]).flatMap(s=>[s.from,s.to])];
    for(const c of circles)focus.push({x:c.x-c.r,y:c.y-c.r},{x:c.x+c.r,y:c.y+c.r});
    const bounds=values=>{const min=Math.min(-2,...values),max=Math.max(2,...values),gap=Math.max(1,(max-min)*.12);return [min-gap,max+gap]};
    let [minX,maxX]=bounds(focus.map(p=>p.x)),[minY,maxY]=bounds(focus.map(p=>p.y));
    const unit=Math.min(plotW/(maxX-minX),plotH/(maxY-minY)),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
    minX=cx-plotW/(2*unit);maxX=cx+plotW/(2*unit);minY=cy-plotH/(2*unit);maxY=cy+plotH/(2*unit);
    const X=x=>pad+(x-minX)*unit,Y=y=>height-pad-(y-minY)*unit;
    const line=(a,b,color=teal,dashed=false,weight=2.6)=>`<line x1="${X(a.x)}" y1="${Y(a.y)}" x2="${X(b.x)}" y2="${Y(b.y)}" stroke="${color}" stroke-width="${weight}" ${dashed?'stroke-dasharray="6 5"':''}/>`;
    const boxes=[];
    const text=(x,y,label,anchor='middle',color=ink)=>{
      const w=String(label).length*8+6;
      boxes.push({x:x-(anchor==='middle'?w/2:anchor==='end'?w:0),y:y-16,w,h:20});
      return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Segoe UI,Tahoma,sans-serif" font-size="14" font-weight="500" fill="${color}" paint-order="stroke" stroke="white" stroke-width="4" stroke-linejoin="round">${escape(label)}</text>`;
    };
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(model.title||'Coordinate geometry diagram')}"><title>${escape(model.title||'Coordinate geometry diagram')}</title><rect width="${width}" height="${height}" fill="white"/>`;
    // Shared unit size preserves circular shapes and perpendicular directions.
    const raw=Math.max(maxX-minX,maxY-minY)/9,base=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(n=>n*base).find(n=>n>=raw);
    for(let x=Math.ceil(minX/step)*step;x<=maxX+1e-9;x+=step){svg+=line({x,y:minY},{x,y:maxY},'#e0e8ee',false,1);if(Math.abs(x)>1e-8)svg+=text(X(x),Y(0)+20,number(x))}
    for(let y=Math.ceil(minY/step)*step;y<=maxY+1e-9;y+=step){svg+=line({x:minX,y},{x:maxX,y},'#e0e8ee',false,1);if(Math.abs(y)>1e-8)svg+=text(X(0)-10,Y(y)+5,number(y),'end')}
    svg+=line({x:minX,y:0},{x:maxX,y:0},ink,false,1.8)+line({x:0,y:minY},{x:0,y:maxY},ink,false,1.8);
    svg+=text(X(maxX)+17,Y(0)+5,'x')+text(X(0),Y(maxY)-15,'y')+text(X(0)-8,Y(0)+20,'0','end');
    circles.forEach((c,i)=>{svg+=`<circle cx="${X(c.x)}" cy="${Y(c.y)}" r="${c.r*unit}" fill="${i?'#f4edf7':'#edf6f7'}" fill-opacity=".42" stroke="${c.color|| (i?purple:teal)}" stroke-width="2.6"/>`});
    for(const l of lines){
      const hits=[],add=(x,y)=>{if(x>=minX-1e-8&&x<=maxX+1e-8&&y>=minY-1e-8&&y<=maxY+1e-8&&!hits.some(p=>Math.hypot(p.x-x,p.y-y)<1e-7))hits.push({x,y})};
      if(l.b!==0){add(minX,(-l.c-l.a*minX)/l.b);add(maxX,(-l.c-l.a*maxX)/l.b)}
      if(l.a!==0){add((-l.c-l.b*minY)/l.a,minY);add((-l.c-l.b*maxY)/l.a,maxY)}
      if(hits.length>=2)svg+=line(hits[0],hits[1],l.color||purple,l.dashed,2.5);
    }
    for(const s of segments)svg+=line(s.from,s.to,s.color||(s.alt?purple:teal),s.dashed||s.alt,s.weight||2.5);
    for(const triangle of model.triangles||[]){
      const a=triangle.from,b=triangle.to,c={x:b.x,y:a.y};
      if(a.x===b.x||a.y===b.y)continue;
      svg+=line(a,c,orange,true,1.6)+line(c,b,orange,true,1.6);
      svg+=text(X((a.x+b.x)/2),Y(a.y)+(b.y>a.y?23:-10),reveal?`Δx = ${number(b.x-a.x)}`:'Δx','middle',orange);
      const right=X(b.x)>width-110;
      svg+=text(X(b.x)+(right?-12:12),Y((a.y+b.y)/2),reveal?`Δy = ${number(b.y-a.y)}`:'Δy',right?'end':'start',orange);
      const n=8/unit,dx=Math.sign(a.x-b.x)*n,dy=Math.sign(b.y-a.y)*n;
      svg+=line({x:c.x+dx,y:c.y},{x:c.x+dx,y:c.y+dy},orange,false,1.5)+line({x:c.x+dx,y:c.y+dy},{x:c.x,y:c.y+dy},orange,false,1.5);
    }
    for(const corner of [...model.rightAngles||[],...(reveal?model.solutionRightAngles||[]:[])]){
      const norm=p=>Math.hypot(p.x,p.y),n=9/unit,u={x:corner.u.x/norm(corner.u)*n,y:corner.u.y/norm(corner.u)*n},v={x:corner.v.x/norm(corner.v)*n,y:corner.v.y/norm(corner.v)*n};
      const a={x:corner.at.x+u.x,y:corner.at.y+u.y},b={x:corner.at.x+u.x+v.x,y:corner.at.y+u.y+v.y},c={x:corner.at.x+v.x,y:corner.at.y+v.y};
      svg+=line(a,b,orange,false,1.6)+line(b,c,orange,false,1.6);
    }
    const unique=[];for(const p of points){const existing=unique.find(q=>Math.hypot(q.x-p.x,q.y-p.y)<1e-8);if(existing){if(p.label&&!existing.label?.includes(p.label))existing.label=[existing.label,p.label].filter(Boolean).join('/')}else unique.push({...p})}
    for(const p of unique){
      const x=X(p.x),y=Y(p.y),label=p.label||'',w=Math.max(18,label.length*8+6);
      const candidates=[[11,-12],[11,24],[-w-11,-12],[-w-11,24],[11,-30],[-w-11,40]].map(([dx,dy])=>({x:x+dx,y:y+dy-16,w,h:20}));
      const overlaps=(a,b)=>a.x<b.x+b.w+3&&a.x+a.w+3>b.x&&a.y<b.y+b.h+3&&a.y+a.h+3>b.y;
      const possible=candidates.filter(b=>b.x>=7&&b.x+b.w<=width-7&&b.y>=7&&b.y+b.h<=height-7);
      const score=b=>boxes.filter(o=>overlaps(b,o)).length*100+unique.filter(o=>Math.abs(X(o.x)-(b.x+b.w/2))<b.w/2+6&&Math.abs(Y(o.y)-(b.y+10))<16).length*20+Math.hypot(b.x-x,b.y-y)*.02;
      const box=(possible.length?possible:candidates).reduce((best,next)=>score(next)<score(best)?next:best);
      boxes.push(box);svg+=`<circle cx="${x}" cy="${y}" r="4.5" fill="${p.color||teal}" stroke="white" stroke-width="1.5"/>`;
      if(label)svg+=text(box.x+2,box.y+16,label,'start',p.color||teal);
    }
    return svg+'</svg>';
  }
  function decorate(p,model){
    const prompt=p.prompt||p.equation||p.question,diagram=render(model),solutionDiagram=render(model,true);
    const objectSteps=typeof p.steps?.[0]==='object';
    return {...p,prompt,diagram,solutionDiagram,model,question:prompt,equation:`<div class="coordinate-row"><div class="coordinate-diagram">${diagram}</div><div class="coordinate-prompt">${prompt}</div></div>`,steps:[...p.steps,objectSteps?{html:`<div class="coordinate-solution-diagram">${solutionDiagram}</div>`,math:false}:`<div class="coordinate-solution-diagram">${solutionDiagram}</div>`]};
  }
  function renderCards(problems,container){
    container.innerHTML='';
    problems.forEach((p,i)=>{
      const li=document.createElement('li');li.className='problem-item';
      const steps=p.steps.map(s=>`<div class="step">${typeof s==='object'?s.html:s}</div>`).join('');
      li.innerHTML=`<div class="problem-header"><div class="problem-number">${i+1}</div><div class="coordinate-row">
        <div class="coordinate-diagram diagram-wrap" data-kaizen-scale-note="true">${p.diagram}</div>
        <div class="coordinate-copy"><div class="coordinate-prompt" tabindex="0" aria-label="Question ${i+1}">${p.prompt}</div>
        <div class="problem-answer" id="quick-answer-${i}">${p.answer}</div>
        <div class="steps-section" id="steps-${i}" tabindex="0" aria-label="Worked solution ${i+1}"><div class="review-header"><div class="answer-label">Worked solution</div><button class="review-close" type="button" onclick="closeQuestionSteps(${i})">Back to question</button></div><div class="solution-steps" data-kaizen-step-structured="true">${steps}<div class="final-answer">${p.answer}</div></div></div>
        </div></div></div>`;
      container.appendChild(li);
    });
  }
  global.KaizenCoordinateDiagrams={render,decorate,renderCards};
})(typeof window!=='undefined'?window:globalThis);
