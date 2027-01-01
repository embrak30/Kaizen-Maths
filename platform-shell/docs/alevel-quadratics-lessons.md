# A-level Pure: Quadratic structure and reasoning

Three teacher-led classroom lessons, following the existing A-level Algebra and Functions series. No pupil-module, enrolment, tracking or database integration is introduced.

## Where to find them

Ready-to-Teach Lessons → A-level Algebra and Functions → Quadratic structure and reasoning.

- `#/classroom/alevel-completing-square-lesson`: completed-square form, exact roots, turning points and range, recovering a quadratic from its vertex and another point, and positivity for every real input.
- `#/classroom/alevel-discriminants-lesson`: root classification, parameter inequalities/equalities, tangency and coordinates of contact.
- `#/classroom/alevel-quadratic-inequalities-lesson`: interval signs, negative leading coefficients, strict/inclusive boundaries, rational inequalities and excluded values, and comparing a curve with a line.

The A-level worksheet library also links to these lessons. Existing P2.3c, P2.3b and P2.5a PDFs and quadratic/inequality generators remain available through lesson teacher notes. PDFs have not been regenerated or altered.

## Teaching structure

Four retrieval questions, date/objectives and five-minute timer → one compact refresh → a mathematical kickoff → selected exam-style applications with slow cumulative working → single-problem guided practice → an argument to evaluate → Thinking About Thinking.

Prior terminology is assumed. Detailed working remains on one page, with each earlier line retained. Teacher notes are separate. Questions and mark allocations are original Kaizen guidance, not official examination-board material. Every new opening starts at Getting Started.

The existing A-level player supports configurable topic metadata; the first three lessons retain their content and fresh-practice model. `tools/_shared/alevel-quadratics-model.js` supplies the new examples and seeded sets, shared between teaching and practice solutions. There are ten question families, including reverse and parameter tasks, rather than one example with only number changes. The fresh set can be reopened by reference.

## Checks

`node tests/alevel-quadratics-lessons.test.cjs` checks 3,750 reproducible questions with strict KaTeX, marks, completed-square identities, exact roots, discriminant intervals, tangency, strict/inclusive inequality intervals and excluded denominators. It also checks selected examples and linked PDF existence.

Run `node tests/alevel-algebra-module.test.cjs` for the existing A-level foundations questions. Browser checks cover retrieval, all reveal stages, complete worked solutions, stable panels, fresh practice and mobile rendering. These tests do not constitute validation of every question in the original PDF bank or live deployment.

No SQL is required. Deployment is separate from local implementation.

Guided-practice update: all twelve A-level classroom lessons, including the three binomial lessons, display one practice problem at a time. New problem resets the working; Reveal next line, Show full working and Hide working preserve the same question and earlier revealed lines. Four-question retrieval starters remain unchanged. Internal generator banks retain their coverage; no worksheet or pupil-module behaviour changes.
