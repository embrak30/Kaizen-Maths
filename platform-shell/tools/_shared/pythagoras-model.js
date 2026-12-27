/* Shared Pythagoras questions, vector diagrams and worked steps for tools and lessons. */
(function(root) {
  'use strict';
  const types = ['hypotenuse_basic','short_side_basic','mixed_basic','exact_surd_hypotenuse','exact_surd_short_side','decimal_units','perimeter_with_pythagoras','area_with_pythagoras','mixed_applications','linked_triangles','cuboid_diagonal','cuboid_hidden_width','decimal_context'];
  const escapeLabel = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  function build(type, supplied = {}) {
    if (type !== 'diagram' && type !== 'prerequisite_starter' && !types.includes(type)) throw new Error('Unknown Pythagoras question type.');
    const options = {...supplied};
    if (options.unit !== undefined && !['cm','m','mm'].includes(options.unit)) throw new Error('Unsupported length unit.');
    if (options.letter !== undefined && !/^[a-z]$/i.test(options.letter)) throw new Error('Use one letter for the missing length.');
    if (options.orientation !== undefined && (!Number.isInteger(options.orientation) || options.orientation < 0 || options.orientation > 3)) throw new Error('Invalid orientation.');
    if (options.triple !== undefined && (!Array.isArray(options.triple) || options.triple.length !== 3 || !options.triple.every(n => Number.isFinite(n) && n > 0) || Math.abs(options.triple[0] ** 2 + options.triple[1] ** 2 - options.triple[2] ** 2) > 1e-8)) throw new Error('The selected lengths must form a right-angled triangle.');
    if (options.legs !== undefined && (!Array.isArray(options.legs) || options.legs.length !== 2 || !options.legs.every(n => Number.isInteger(n) && n > 0))) throw new Error('Invalid shorter sides.');
    if (options.context !== undefined && !['ladder','shadow','ramp','panel'].includes(options.context)) throw new Error('Unknown decimal context.');
    if (options.scale !== undefined && (!Number.isFinite(options.scale) || options.scale <= 0)) throw new Error('Invalid scale.');
    let seed = Number.isInteger(options.seed) ? options.seed >>> 0 : null;
    function rng() {
      if (seed === null) return Math.random();
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const triples = [[3,4,5],[5,12,13],[6,8,10],[7,24,25],[8,15,17],[9,12,15],[10,24,26],[12,16,20]];
    function random(min,max){ return Math.floor(rng()*(max-min+1))+min; }
    function choice(arr){ return arr[Math.floor(rng()*arr.length)]; }
    function square(n){ return n*n; }
    function unit(){ return options.unit || choice(['cm','m','mm']); }
    function fmt(value, suffix){ return value + ' ' + suffix; }
    function decimal(value){ return (Math.round((value + Number.EPSILON)*100)/100).toFixed(2); }
    function isSquare(n){ return Number.isInteger(Math.sqrt(n)); }
    function simplifySqrt(n){
      if(isSquare(n)) return { coef: Math.sqrt(n), rad: 1, text: String(Math.sqrt(n)) };
      let coef = 1;
      let rad = n;
      for(let i=Math.floor(Math.sqrt(n)); i>=2; i--){
        if(n % (i*i) === 0){ coef = i; rad = n/(i*i); break; }
      }
      return { coef, rad, text: coef === 1 ? '√' + rad : coef + '√' + rad };
    }
    function randomOrientation(){
      return options.orientation === undefined ? random(0,3) : options.orientation;
    }
    function missingLetter(){ return options.letter || choice(['x','y','a','b','h']); }
    function showSide(value, missing, letter){ return missing ? letter : value; }

    function semanticLine(key,x1,y1,x2,y2){
      return '<line class="pythagoras-side" data-side-key="'+key+'" stroke="none" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
    }
    function triangleSvg(aLabel,bLabel,cLabel,orientation){
      [aLabel,bLabel,cLabel]=[aLabel,bLabel,cLabel].map(escapeLabel);
      const data = [
        { p:'45 120 160 120 45 35', a:[103,142], b:[24,80], c:[132,56], m:'M45 120 H63 V102 H45' },
        { p:'175 120 60 120 175 35', a:[118,142], b:[196,80], c:[88,56], m:'M175 120 H157 V102 H175' },
        { p:'45 30 160 30 45 115', a:[103,22], b:[24,76], c:[132,98], m:'M45 30 H63 V48 H45' },
        { p:'175 30 60 30 175 115', a:[118,22], b:[196,76], c:[88,98], m:'M175 30 H157 V48 H175' }
      ][orientation % 4];
      function labelClass(label){ return /^[A-Za-z]$/.test(label) ? 'shape-label unknown-label' : 'shape-label'; }
      const points=data.p.split(' ').map(Number);
      return '<svg data-pythagoras-diagram="triangle" viewBox="0 0 220 150" role="img" aria-label="Right triangle diagram">' +
        '<polygon class="triangle-fill" points="' + data.p + '"></polygon>' +
        '<path class="right-mark" d="' + data.m + '"></path>' +
        semanticLine('leg-a',points[0],points[1],points[2],points[3]) +
        semanticLine('leg-b',points[0],points[1],points[4],points[5]) +
        semanticLine('hypotenuse',points[2],points[3],points[4],points[5]) +
        '<text data-side-key="leg-a" class="' + labelClass(aLabel) + '" x="' + data.a[0] + '" y="' + data.a[1] + '" text-anchor="middle">' + aLabel + '</text>' +
        '<text data-side-key="leg-b" class="' + labelClass(bLabel) + '" x="' + data.b[0] + '" y="' + data.b[1] + '" text-anchor="middle">' + bLabel + '</text>' +
        '<text data-side-key="hypotenuse" class="' + labelClass(cLabel) + '" x="' + data.c[0] + '" y="' + data.c[1] + '" text-anchor="middle">' + cLabel + '</text>' +
        '</svg>';
    }

    function problemShell(prompt, diagram, answer, steps, question){
      return { diagram, equation: '<div class="shape-row"><div class="shape-diagram">' + diagram + '</div><div>' + prompt + '</div></div>', question: question || prompt.replace(/<[^>]+>/g,''), answer, steps };
    }

    function genHypotenuseBasic(){
      const [a,b,c] = options.triple || choice(triples);
      const u = unit();
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + '.',
        triangleSvg(fmt(a,u), fmt(b,u), letter, randomOrientation()),
        letter + ' = ' + fmt(c,u),
        [
          'Use a^2 + b^2 = c^2.',
          letter + '^2 = ' + a + '^2 + ' + b + '^2',
          letter + '^2 = ' + square(a) + ' + ' + square(b) + ' = ' + square(c),
          letter + ' = √' + square(c) + ' = ' + c,
          letter + ' = ' + fmt(c,u) + '.'
        ],
        'In the right triangle, the labelled side ' + letter + ' is opposite the right angle. The other two labelled sides are ' + fmt(a,u) + ' and ' + fmt(b,u) + '. Find ' + letter + '.'
      );
    }

    function genShortSideBasic(){
      const [a,b,c] = options.triple || choice(triples);
      const missingA = options.missingA === undefined ? rng() < 0.5 : options.missingA;
      const known = missingA ? b : a;
      const missing = missingA ? a : b;
      const u = unit();
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + '.',
        triangleSvg(showSide(fmt(a,u), missingA, letter), showSide(fmt(b,u), !missingA, letter), fmt(c,u), randomOrientation()),
        letter + ' = ' + fmt(missing,u),
        [
          'Use a^2 + b^2 = c^2.',
          letter + '^2 = hypotenuse^2 - known side^2',
          letter + '^2 = ' + c + '^2 - ' + known + '^2',
          letter + '^2 = ' + square(c) + ' - ' + square(known) + ' = ' + square(missing),
          letter + ' = √' + square(missing) + ' = ' + missing,
          letter + ' = ' + fmt(missing,u) + '.'
        ],
        'In the right triangle, the side opposite the right angle is ' + fmt(c,u) + ', one other side is ' + fmt(known,u) + ', and the remaining side is labelled ' + letter + '. Find ' + letter + '.'
      );
    }

    function genMixedBasic(){
      return rng() < 0.5 ? genHypotenuseBasic() : genShortSideBasic();
    }

    function nonSquareLegs(){
      const pairs = [[5,6],[4,7],[7,9],[8,11],[9,10],[6,13],[10,15],[12,14]];
      return options.legs || choice(pairs);
    }

    function genExactSurdHypotenuse(){
      const [a,b] = nonSquareLegs();
      const c2 = square(a)+square(b);
      const exact = simplifySqrt(c2);
      const u = unit();
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + '. Leave your answer in exact form.',
        triangleSvg(fmt(a,u), fmt(b,u), letter, randomOrientation()),
        letter + ' = ' + exact.text + ' ' + u,
        [
          'Use a^2 + b^2 = c^2.',
          letter + '^2 = ' + a + '^2 + ' + b + '^2',
          letter + '^2 = ' + square(a) + ' + ' + square(b) + ' = ' + c2,
          letter + ' = √' + c2,
          'In simplified surd form, ' + letter + ' = ' + exact.text + '.'
        ],
        'In the right triangle, the labelled side ' + letter + ' is opposite the right angle. The other two labelled sides are ' + fmt(a,u) + ' and ' + fmt(b,u) + '. Find ' + letter + ' in exact surd form.'
      );
    }

    function genExactSurdShortSide(){
      const hyp = choice([10,11,13,14,15,17,20]);
      let known = random(3,hyp-2);
      let m2 = square(hyp)-square(known);
      let guard = 0;
      while(isSquare(m2) && guard < 30){ known = random(3,hyp-2); m2 = square(hyp)-square(known); guard++; }
      const exact = simplifySqrt(m2);
      const u = unit();
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + '. Leave your answer in exact form.',
        triangleSvg(fmt(known,u), letter, fmt(hyp,u), randomOrientation()),
        letter + ' = ' + exact.text + ' ' + u,
        [
          letter + '^2 = hypotenuse^2 - known side^2.',
          letter + '^2 = ' + hyp + '^2 - ' + known + '^2',
          letter + '^2 = ' + square(hyp) + ' - ' + square(known) + ' = ' + m2,
          letter + ' = √' + m2,
          'In simplified surd form, ' + letter + ' = ' + exact.text + ' ' + u + '.'
        ],
        'In the right triangle, the side opposite the right angle is ' + fmt(hyp,u) + ', one other side is ' + fmt(known,u) + ', and the remaining side is labelled ' + letter + '. Find ' + letter + ' in exact surd form.'
      );
    }

    function genDecimalUnits(){
      const findHyp = rng() < 0.55;
      if(findHyp){
        const a = random(4,13), b = random(5,16);
        const c = Math.sqrt(square(a)+square(b));
        const u = unit();
        const letter = missingLetter();
        return problemShell(
          'Find ' + letter + ' to 2 d.p.',
          triangleSvg(fmt(a,u), fmt(b,u), letter, randomOrientation()),
          letter + ' = ' + decimal(c) + ' ' + u,
          [
            letter + '^2 = ' + a + '^2 + ' + b + '^2 = ' + (square(a)+square(b)),
            letter + ' = √' + (square(a)+square(b)),
            letter + ' = ' + decimal(c) + ' to 2 d.p.',
            letter + ' = ' + decimal(c) + ' ' + u + '.'
          ],
          'In the right triangle, the labelled side ' + letter + ' is opposite the right angle. The other two labelled sides are ' + fmt(a,u) + ' and ' + fmt(b,u) + '. Find ' + letter + ' to 2 d.p.'
        );
      }
      const hyp = random(11,22);
      const known = random(4,hyp-3);
      const missing = Math.sqrt(square(hyp)-square(known));
      const u = unit();
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + ' to 2 d.p.',
        triangleSvg(fmt(known,u), letter, fmt(hyp,u), randomOrientation()),
        letter + ' = ' + decimal(missing) + ' ' + u,
        [
          letter + '^2 = ' + hyp + '^2 - ' + known + '^2',
          letter + '^2 = ' + square(hyp) + ' - ' + square(known) + ' = ' + (square(hyp)-square(known)),
          letter + ' = √' + (square(hyp)-square(known)),
          letter + ' = ' + decimal(missing) + ' to 2 d.p.'
        ],
        'In the right triangle, the side opposite the right angle is ' + fmt(hyp,u) + ', one other side is ' + fmt(known,u) + ', and the remaining side is labelled ' + letter + '. Find ' + letter + ' to 2 d.p.'
      );
    }

    function genPerimeterWithPythagoras(){
      const [a,b,c] = options.triple || choice(triples);
      const missingHyp = rng() < 0.55;
      const u = unit();
      if(missingHyp){
        const perimeter = a+b+c;
        const letter = missingLetter();
        return problemShell(
          'Find ' + letter + ', then find the perimeter.',
          triangleSvg(fmt(a,u), fmt(b,u), letter, randomOrientation()),
          perimeter + ' ' + u,
          [
            'First find ' + letter + '.',
            letter + '^2 = ' + a + '^2 + ' + b + '^2 = ' + square(c),
            letter + ' = ' + c,
            'Perimeter = ' + a + ' + ' + b + ' + ' + letter,
            'Perimeter = ' + a + ' + ' + b + ' + ' + c,
            'Perimeter = ' + perimeter + ' ' + u + '.'
          ],
          'In the right triangle, the labelled side ' + letter + ' is opposite the right angle. The other two labelled sides are ' + fmt(a,u) + ' and ' + fmt(b,u) + '. Find ' + letter + ', then find the perimeter.'
        );
      }
      const perimeter = a+b+c;
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + ', then find the perimeter.',
        triangleSvg(fmt(a,u), letter, fmt(c,u), randomOrientation()),
        perimeter + ' ' + u,
        [
          'First find ' + letter + '.',
          letter + '^2 = ' + c + '^2 - ' + a + '^2',
          letter + '^2 = ' + square(c) + ' - ' + square(a) + ' = ' + square(b),
          letter + ' = ' + b,
          'Perimeter = ' + a + ' + ' + b + ' + ' + c + ' = ' + perimeter + ' ' + u + '.'
        ],
        'In the right triangle, the side opposite the right angle is ' + fmt(c,u) + ', one other side is ' + fmt(a,u) + ', and the remaining side is labelled ' + letter + '. Find ' + letter + ', then find the perimeter.'
      );
    }

    function genAreaWithPythagoras(){
      const [a,b,c] = options.triple || choice(triples);
      const u = unit();
      const area = a*b/2;
      const letter = missingLetter();
      return problemShell(
        'Find ' + letter + ', then find the area.',
        triangleSvg(fmt(a,u), letter, fmt(c,u), randomOrientation()),
        area + ' ' + u + '^2',
        [
          'First find ' + letter + '.',
          letter + '^2 = ' + c + '^2 - ' + a + '^2',
          letter + '^2 = ' + square(c) + ' - ' + square(a) + ' = ' + square(b),
          letter + ' = ' + b,
          'Area = 1/2 × base × height',
          'Area = 1/2 × ' + a + ' × ' + b + ' = ' + area + ' ' + u + '^2.'
        ],
        'In the right triangle, the side opposite the right angle is ' + fmt(c,u) + ', one perpendicular side is ' + fmt(a,u) + ', and the other perpendicular side is labelled ' + letter + '. Find ' + letter + ', then find the area.'
      );
    }

    function genMixedApplications(){
      return rng() < 0.5 ? genPerimeterWithPythagoras() : genAreaWithPythagoras();
    }

    function svgText(x,y,value,extra='',key=''){
      return '<text'+(key?' data-side-key="'+key+'"':'')+' class="shape-label '+extra+'" x="'+x+'" y="'+y+'" text-anchor="middle">'+escapeLabel(value)+'</text>';
    }
    function joinedDiagram(a,b,d,u){
      return '<svg class="connected-diagram" data-pythagoras-diagram="linked" viewBox="0 0 300 275" role="img" aria-label="Two connected triangles ABC and ACD. Right angles are at B and C. Find the shared side AC, then AD.">'+
        '<path class="triangle-fill" d="M70 230H200V150Z"/><path class="triangle-fill" d="M70 230L200 150 136 46Z"/>'+
        '<path d="M70 230L200 150" fill="none" stroke="#682de6" stroke-dasharray="6 4" stroke-width="2"/>'+
        '<path class="right-mark" d="M188 230V218H200 M189.8 156.3L183.5 146.1 193.7 139.8"/>'+
        svgText(54,246,'A')+svgText(214,246,'B')+svgText(217,145,'C')+svgText(135,30,'D')+
        semanticLine('a',70,230,200,230)+semanticLine('b',200,230,200,150)+
        semanticLine('p',70,230,200,150)+semanticLine('d',200,150,136,46)+semanticLine('x',70,230,136,46)+
        svgText(135,252,fmt(a,u),'','a')+svgText(244,194,fmt(b,u),'','b')+svgText(184,92,fmt(d,u),'','d')+
        svgText(150,185,'p','unknown-label','p')+svgText(78,128,'x','unknown-label','x')+'</svg>';
    }
    function cuboidDiagram(l,w,h,u,face){
      return '<svg class="connected-diagram" data-pythagoras-diagram="cuboid" viewBox="0 0 390 275" role="img" aria-label="Cuboid with floor diagonal f and space diagonal x. Length '+escapeLabel(fmt(l,u))+', height '+escapeLabel(fmt(h,u))+', width '+escapeLabel(face?'w':fmt(w,u))+(face?', side-face diagonal '+escapeLabel(fmt(face,u)):'')+'.">'+
        '<path class="triangle-fill" d="M60 200L240 220 330 160V50L150 30 60 90Z"/>'+
        '<path d="M60 90L240 110 330 50 M240 110V220 M60 200L150 140 330 160 M150 140V30" stroke="#3182ce" stroke-width="2" fill="none"/>'+
        '<path d="M60 200L330 160" stroke="#eb530d" stroke-width="2" stroke-dasharray="6 4"/>'+
        '<path d="M60 200L330 50" stroke="#682de6" stroke-width="3" stroke-dasharray="6 4"/>'+
        (face?'<path d="M60 200L150 30" stroke="#087e83" stroke-width="2" stroke-dasharray="4 4"/>'+svgText(101,96,fmt(face,u),'','face'):'')+
        semanticLine('l',60,200,240,220)+semanticLine('w',60,200,150,140)+semanticLine('w',240,220,330,160)+
        semanticLine('h',150,140,150,30)+semanticLine('h',330,160,330,50)+semanticLine('h',60,200,60,90)+
        (face?semanticLine('face',60,200,150,30):'')+
        semanticLine('f',60,200,330,160)+semanticLine('x',60,200,330,50)+
        svgText(150,253,fmt(l,u),'','l')+svgText(312,207,face?'w':fmt(w,u),face?'unknown-label':'','w')+svgText(33,150,fmt(h,u),'','h')+
        svgText(208,190,'f','unknown-label','f')+svgText(220,120,'x','unknown-label','x')+'</svg>';
    }
    function orientDiagram(svg,width){
      if(randomOrientation()%2===0) return svg;
      return svg.replace(/(<svg[^>]*>)([\s\S]*)(<\/svg>)/,(_,open,content,close)=>{
        const uprightLabels=content.replace(/(<text[^>]* x="(-?[\d.]+)"[^>]*)(>)/g,
          (_,tag,x,end)=>tag+' transform="translate('+(2*Number(x))+' 0) scale(-1 1)"'+end);
        return open+'<g transform="translate('+width+' 0) scale(-1 1)">'+uprightLabels+'</g>'+close;
      });
    }
    function genLinkedTriangles(){
      const [a,b,p]=options.triple || choice(triples.slice(0,6));
      const d=choice([6,8,12,15]);
      const target=Math.hypot(p,d);
      return {
        ...problemShell(
          'Find x. Give your answer to 2 d.p.',
          orientDiagram(joinedDiagram(a,b,d,'m'),300),
          'x = '+decimal(target)+' m',
          [
            'First find the shared side p = AC using triangle ABC.',
            'p^2 = '+a+'^2 + '+b+'^2 = '+square(p),
            'p = '+p,
            'Now use the right angle at C in triangle ACD.',
            'x^2 = '+p+'^2 + '+d+'^2 = '+(square(p)+square(d)),
            'x = √'+(square(p)+square(d)),
            'x = '+decimal(target)+' m to 2 d.p.'
          ],
          'A frame contains triangles ABC and ACD, with right angles at B and C. AB = '+a+' m, BC = '+b+' m and CD = '+d+' m. Find the straight strut AD, labelled x, to 2 decimal places.'
        ),
        geometry:{a,b,shared:p,extension:d,target},
        stages:2
      };
    }
    function genCuboid(hiddenWidth){
      let l,w,h,face;
      if(hiddenWidth){
        const triple=choice(triples.slice(0,6));
        w=triple[0]; h=triple[1]; face=triple[2];
        l=choice([4,6,9,12]);
      }else{
        const triple=choice(triples.slice(0,6));
        l=triple[0]; w=triple[1]; h=choice([4,6,8,12]);
      }
      const floorSquared=square(l)+square(w);
      const targetSquared=floorSquared+square(h);
      const steps=hiddenWidth?[
        'First find the unknown width w from the side-face diagonal.',
        'w^2 = '+face+'^2 - '+h+'^2 = '+square(w),
        'w = '+w
      ]:[];
      steps.push(
        'Find the floor diagonal f before using the height.',
        'f^2 = '+l+'^2 + '+w+'^2 = '+floorSquared,
        'Keep f^2 = '+floorSquared+' without rounding.',
        'The height is perpendicular to the floor, so use another right-angled triangle.',
        'x^2 = f^2 + '+h+'^2 = '+floorSquared+' + '+square(h)+' = '+targetSquared,
        'x = √'+targetSquared,
        'x = '+decimal(Math.sqrt(targetSquared))+' m to 2 d.p.'
      );
      const prompt=hiddenWidth
        ? 'A rectangular storage bay is '+l+' m long and '+h+' m high. The diagonal across its width-height face is '+face+' m. Find the shortest straight cable from one floor corner to the opposite top corner, labelled x, to 2 decimal places.'
        : 'A rectangular room is '+l+' m long, '+w+' m wide and '+h+' m high. Find the shortest straight cable from one floor corner to the opposite top corner, labelled x, to 2 decimal places.';
      return {
        ...problemShell('Find the space diagonal x to 2 d.p.',orientDiagram(cuboidDiagram(l,w,h,'m',hiddenWidth?face:null),390),'x = '+decimal(Math.sqrt(targetSquared))+' m',steps,prompt),
        geometry:{length:l,width:w,height:h,face:face||null,floorSquared,targetSquared},
        stages:hiddenWidth?3:2
      };
    }
    function genDecimalContext(){
      const context=options.context || choice(['ladder','shadow','ramp','panel']);
      const scale=options.scale || choice([0.1,0.2,0.25]);
      const triple=options.triple || choice(triples.slice(0,6));
      const tidy=n=>Number(n.toFixed(4));
      const a=tidy(triple[0]*scale),b=tidy(triple[1]*scale),c=tidy(triple[2]*scale);
      const a2=tidy(square(a)),b2=tidy(square(b)),c2=tidy(square(c));
      let prompt,diagram,answer,steps,target,allowance=0;
      if(context==='ladder'){
        target=a;
        prompt='A '+c+' m ladder reaches '+b+' m up a vertical wall on horizontal ground. Find the distance x from its foot to the wall, to 2 d.p.';
        diagram=triangleSvg('x',fmt(b,'m'),fmt(c,'m'),randomOrientation());
        steps=[
          'Use a^2 + b^2 = c^2.',
          'x^2 = '+c+'^2 - '+b+'^2',
          'x^2 = '+c2+' - '+b2+' = '+a2,
          'x = √'+a2+' = '+a,
          'x = '+decimal(target)+' m.'
        ];
        answer='x = '+decimal(target)+' m';
      }else if(context==='shadow'){
        target=c;
        prompt='A vertical pole is '+b+' m high and casts a '+a+' m shadow on horizontal ground. Find the straight-line distance x from the pole top to the shadow tip, to 2 d.p.';
        diagram=triangleSvg(fmt(a,'m'),fmt(b,'m'),'x',randomOrientation());
        steps=[
          'The vertical pole and horizontal ground form a right angle.',
          'x^2 = '+a+'^2 + '+b+'^2',
          'x^2 = '+a2+' + '+b2+' = '+c2,
          'x = √'+c2+' = '+c,
          'x = '+decimal(target)+' m.'
        ];
        answer='x = '+decimal(target)+' m';
      }else if(context==='ramp'){
        allowance=choice([0.15,0.25]);
        target=tidy(c+2*allowance);
        prompt='A ramp rises '+a+' m over a horizontal run of '+b+' m. Tape follows one sloping edge, with '+allowance+' m extra at each end. Find the tape length t, to 2 d.p.';
        diagram=triangleSvg(fmt(b,'m'),fmt(a,'m'),'x',randomOrientation());
        steps=[
          'First find the sloping length x of the ramp.',
          'x^2 = '+b+'^2 + '+a+'^2 = '+c2,
          'x = √'+c2+' = '+c,
          'Allow extra tape at both ends.',
          't = '+c+' + 2 × '+allowance+' = '+target,
          't = '+decimal(target)+' m.'
        ];
        answer='t = '+decimal(target)+' m';
      }else{
        target=tidy(a*b);
        prompt='A rectangular panel is '+a+' m long and has a '+c+' m diagonal. Find its area, to 2 d.p. The diagram shows half the panel.';
        diagram=triangleSvg(fmt(a,'m'),'x',fmt(c,'m'),randomOrientation());
        steps=[
          'First find the unknown width x.',
          'x^2 = '+c+'^2 - '+a+'^2 = '+b2,
          'x = √'+b2+' = '+b,
          'Area = length × width',
          'Area = '+a+' × '+b+' = '+target,
          'Area = '+decimal(target)+' m^2.'
        ];
        answer='Area = '+decimal(target)+' m^2';
      }
      return {...problemShell(prompt,diagram,answer,steps,prompt),context,geometry:{a,b,c,allowance,target}};
    }

    function genStarter(){
      const kind=options.starterKind || 'square';
      const n=random(3,12), m=random(2,n-1);
      let question,answer,steps;
      if(kind==='square'){
        question='Calculate '+n+'^2.';
        answer=String(square(n));
        steps=[n+'^2 = '+n+' × '+n+' = '+square(n)];
      }else if(kind==='root'){
        question='Calculate √'+square(n)+'.';
        answer=String(n);
        steps=['√'+square(n)+' = '+n];
      }else if(kind==='difference'){
        question='Calculate '+n+'^2 - '+m+'^2.';
        answer=String(square(n)-square(m));
        steps=[n+'^2 - '+m+'^2 = '+square(n)+' - '+square(m)+' = '+answer];
      }else{
        const total=square(n)+square(m);
        question='Find the positive length x when x^2 + '+m+'^2 = '+total+'.';
        answer='x = '+n;
        steps=['x^2 = '+total+' - '+square(m),'x^2 = '+square(n),'x = '+n];
      }
      return {question,equation:question,diagram:'',answer,steps,kind};
    }

    function generateProblem(){
      if(type === 'decimal_context') return genDecimalContext();
      if(type === 'linked_triangles') return genLinkedTriangles();
      if(type === 'cuboid_diagonal') return genCuboid(false);
      if(type === 'cuboid_hidden_width') return genCuboid(true);
      if(type === 'prerequisite_starter') return genStarter();
      if(type === 'hypotenuse_basic') return genHypotenuseBasic();
      if(type === 'short_side_basic') return genShortSideBasic();
      if(type === 'mixed_basic') return genMixedBasic();
      if(type === 'exact_surd_hypotenuse') return genExactSurdHypotenuse();
      if(type === 'exact_surd_short_side') return genExactSurdShortSide();
      if(type === 'decimal_units') return genDecimalUnits();
      if(type === 'perimeter_with_pythagoras') return genPerimeterWithPythagoras();
      if(type === 'area_with_pythagoras') return genAreaWithPythagoras();
      if(type === 'mixed_applications') return genMixedApplications();
      return genHypotenuseBasic();
    }


    if (type === 'diagram') return triangleSvg;
    return generateProblem();
  }
  const diagramRenderer = build('diagram');
  root.KaizenPythagoras = Object.freeze({
    types: Object.freeze(types),
    generate: (type, options) => {
      if (!types.includes(type)) throw new Error('Unknown Pythagoras question type.');
      return build(type, options);
    },
    starter: options => build('prerequisite_starter', options),
    diagram: (a, b, c, orientation = 0) => {
      if (!Number.isInteger(orientation) || orientation < 0 || orientation > 3) throw new Error('Invalid orientation.');
      return diagramRenderer(a, b, c, orientation);
    }
  });
})(window);
