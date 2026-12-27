const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({window: {}});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../tools/_shared/pythagoras-model.js'), 'utf8'), context);
const model = context.window.KaizenPythagoras;

function valueOf(text) {
  const surd = text.match(/^(\d*)√(\d+)$/);
  return surd ? Number(surd[1] || 1) * Math.sqrt(Number(surd[2])) : Number(text);
}

test('all question families give mathematically consistent answers and labelled diagrams', () => {
  for (const type of model.types) {
    for (let seed = 1; seed <= 40; seed++) {
      const problem = model.generate(type, {seed});
      const labels = Array.from(problem.diagram.matchAll(/<text[^>]*>([^<]+)<\/text>/g), match => match[1]);
      assert.equal(labels.length, 3);
      const sides = labels.map(label => /^\d/.test(label) ? Number(label.split(' ')[0]) : null);
      const unknown = sides.indexOf(null);
      assert.ok(unknown >= 0);
      const other = sides.filter(side => side !== null);
      sides[unknown] = unknown === 2
        ? Math.hypot(...other)
        : Math.sqrt(sides[2] ** 2 - sides[unknown === 0 ? 1 : 0] ** 2);
      let expected = sides[unknown];
      if (problem.question.includes('perimeter')) expected = sides.reduce((sum, side) => sum + side, 0);
      if (problem.question.includes('area')) expected = sides[0] * sides[1] / 2;
      const answer = problem.answer.replace(/^[a-z] = /, '').split(' ')[0];
      assert.ok(Math.abs(valueOf(answer) - expected) < 0.0051, type + ': ' + problem.answer);
      assert.ok(problem.steps.length >= 4);
      assert.ok(problem.equation.includes(problem.diagram));
    }
  }
});

test('selected teaching examples are reproducible and keep the original worked solution', () => {
  const problem = model.generate('short_side_basic', {
    triple: [12, 5, 13], missingA: true, unit: 'cm', letter: 'x', orientation: 0
  });
  assert.equal(problem.answer, 'x = 12 cm');
  assert.deepEqual(Array.from(problem.steps), [
    'Use a^2 + b^2 = c^2.',
    'x^2 = hypotenuse^2 - known side^2',
    'x^2 = 13^2 - 5^2',
    'x^2 = 169 - 25 = 144',
    'x = √144 = 12',
    'x = 12 cm.'
  ]);
  for (const type of model.types) {
    assert.equal(JSON.stringify(model.generate(type, {seed: 31})), JSON.stringify(model.generate(type, {seed: 31})));
  }
});

test('invalid selected geometry is rejected and diagram labels are escaped', () => {
  assert.throws(() => model.generate('hypotenuse_basic', {triple: [3, 4, 6]}));
  assert.throws(() => model.generate('hypotenuse_basic', {unit: 'invalid'}));
  assert.throws(() => model.generate('unknown'));
  assert.ok(model.diagram('<script>', 'b', 'c').includes('&lt;script&gt;'));
});
