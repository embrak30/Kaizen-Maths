/* Shared Pythagoras questions, vector diagrams and worked steps for tools and lessons. */
(function(root) {
  'use strict';
  const types = ['hypotenuse_basic','short_side_basic','mixed_basic','exact_surd_hypotenuse','exact_surd_short_side','decimal_units','perimeter_with_pythagoras','area_with_pythagoras','mixed_applications'];
  const escapeLabel = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  function build(type, supplied = {}) {
    if (type !== 'diagram' && !types.includes(type)) throw new Error('Unknown Pythagoras question type.');
    const options = {...supplied};
    if (options.unit !== undefined && !['cm','m','mm'].includes(options.unit)) throw new Error('Unsupported length unit.');
    if (options.letter !== undefined && !/^[a-z]$/i.test(options.letter)) throw new Error('Use one letter for the missing length.');
    if (options.orientation !== undefined && (!Number.isInteger(options.orientation) || options.orientation < 0 || options.orientation > 3)) throw new Error('Invalid orientation.');
    if (options.triple !== undefined && (!Array.isArray(options.triple) || options.triple.length !== 3 || !options.triple.every(n => Number.isFinite(n) && n > 0) || Math.abs(options.triple[0] ** 2 + options.triple[1] ** 2 - options.triple[2] ** 2) > 1e-8)) throw new Error('The selected lengths must form a right-angled triangle.');
    if (options.legs !== undefined && (!Array.isArray(options.legs) || options.legs.length !== 2 || !options.legs.every(n => Number.isInteger(n) && n > 0))) throw new Error('Invalid shorter sides.');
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

    function triangleSvg(aLabel,bLabel,cLabel,orientation){
      [aLabel,bLabel,cLabel]=[aLabel,bLabel,cLabel].map(escapeLabel);
      const data = [
        { p:'45 120 160 120 45 35', a:[103,142], b:[24,80], c:[132,56], m:'M45 120 H63 V102 H45' },
        { p:'175 120 60 120 175 35', a:[118,142], b:[196,80], c:[88,56], m:'M175 120 H157 V102 H175' },
        { p:'45 30 160 30 45 115', a:[103,22], b:[24,76], c:[132,98], m:'M45 30 H63 V48 H45' },
        { p:'175 30 60 30 175 115', a:[118,22], b:[196,76], c:[88,98], m:'M175 30 H157 V48 H175' }
      ][orientation % 4];
      function labelClass(label){ return /^[A-Za-z]$/.test(label) ? 'shape-label unknown-label' : 'shape-label'; }
      return '<svg viewBox="0 0 220 150" role="img" aria-label="Right triangle diagram">' +
        '<polygon class="triangle-fill" points="' + data.p + '"></polygon>' +
        '<path class="right-mark" d="' + data.m + '"></path>' +
        '<text class="' + labelClass(aLabel) + '" x="' + data.a[0] + '" y="' + data.a[1] + '" text-anchor="middle">' + aLabel + '</text>' +
        '<text class="' + labelClass(bLabel) + '" x="' + data.b[0] + '" y="' + data.b[1] + '" text-anchor="middle">' + bLabel + '</text>' +
        '<text class="' + labelClass(cLabel) + '" x="' + data.c[0] + '" y="' + data.c[1] + '" text-anchor="middle">' + cLabel + '</text>' +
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

    function generateProblem(){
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
    diagram: (a, b, c, orientation = 0) => {
      if (!Number.isInteger(orientation) || orientation < 0 || orientation > 3) throw new Error('Invalid orientation.');
      return diagramRenderer(a, b, c, orientation);
    }
  });
})(window);
