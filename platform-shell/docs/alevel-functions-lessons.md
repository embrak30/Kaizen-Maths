# A-level Pure: Functions and transformations

Teacher-led classroom lessons only. No pupil enrolment, submission, tracking or database changes.

## Routes and discovery

Ready-to-Teach Lessons → A-level Algebra and Functions → Functions and transformations:

1. `#/classroom/alevel-domain-range-lesson`
2. `#/classroom/alevel-composite-inverse-lesson`
3. `#/classroom/alevel-function-transformations-lesson`

The A-level worksheet library also links to this sequence. Teacher notes link to the existing Functions and Graph Transformations/Curve Sketching tools, and the existing P2.8/P2.9 Topic Practice PDFs. The PDFs themselves are unchanged.

## Content

- Domain and range: restricted and bounded quadratics, reciprocal square roots, rational functions and excluded outputs, composite-domain inequalities.
- Composite and inverse functions: order of composition, exact composite equations, quadratic inverse branches selected by a one-to-one domain restriction, rational inverses, inverse domains and ranges.
- Transformations: combined horizontal/vertical scaling and reflections, translation, exact point images, recovering coefficients from point mappings, square-root domains/ranges after transformations, and non-commuting transformation order.

Each lesson has four retrieval questions, date/objectives and a five-minute timer, one compact refresh, a challenging kickoff, complete cumulative vertical worked examples, single-problem guided practice, an argument to evaluate and the existing Thinking About Thinking reflection. Teacher guidance is in the notes dialog. Every new opening begins at Getting Started. Marks are original illustrative Kaizen guidance, not an official examination-board scheme.

## Graphs and working

`alevel-functions-model.js` extends the existing lesson data for these pages; earlier lesson banks remain available unchanged. `alevel-function-graphs.js` draws local SVG reference/transformed curves, restricted domains and an inverse comparison where applicable. The transformed curve and point image reveal with the working. Panel space and graph axes stay fixed during those reveals. Bounded-domain plots include their relevant finite output endpoints. These are finite plotting windows, not substitutes for the algebraic domain/range arguments. Reduced-motion settings suppress animation.

Long function givens stack in the worked examples. Guided practice shows one problem, with cumulative worked lines in the adjacent panel. A problem reference reopens the exact same example. No lesson work is sent to a pupil service.

## Validation

`node tests/alevel-functions-lessons.test.cjs` validates 3,000 reproducible questions with strict KaTeX, illustrative mark totals, exact domain/range bounds, composition restrictions, inverse identities and branches, transformation mappings and source links. Degenerate coefficient combinations are rejected by the relevant question families.

The earlier foundations and quadratics test suites remain applicable. Browser checks cover cumulative reveal stability, full solution boxes, fresh questions, graph activation, navigation and responsive presentation. They do not establish live deployment or newly validate every original PDF question.

No SQL is needed; deployment is separate from local implementation.

Guided-practice update: all twelve A-level classroom lessons, including the three binomial lessons, display one practice problem at a time. New problem resets the working; Reveal next line, Show full working and Hide working preserve the same question and earlier revealed lines. Four-question retrieval starters remain unchanged. Internal generator banks retain their coverage; no worksheet or pupil-module behaviour changes.
