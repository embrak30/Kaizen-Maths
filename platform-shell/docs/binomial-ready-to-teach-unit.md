# Binomial expansion: three ready-to-teach lessons

Find the unit under **Ready-to-Teach Lessons → Binomial Expansion**. All three lessons use the existing trial/member classroom access checks and the five-part [lesson standard](ready-to-teach-lesson-standard.md). They do not replace the question generator or static resources.

## Lesson 1 — Pascal’s triangle and expansions

Route: `#/classroom/binomial-expansion-lesson`

17 stages: prerequisite powers/multiplication, choices from three brackets, an interactive Pascal triangle (rows 0–8), attaching powers to coefficients, full expansions, scaled terms, signed powers, error diagnosis, generated practice, Good/Better/Best, final mathematical check and the shared reflective choice board.

## Lesson 2 — Combinations and general terms

Route: `#/classroom/binomial-combinations-lesson`

25 stages: factorials and zero factorial, counting large coefficients, the combination formula with cancellation, symmetry, interactive n/r explorer, coefficients and numbered terms, inverse powers, constant terms, two-variable coefficients, equal-coefficient parameter problems (including zero), generated practice and final checks, reflection.

The general-term explorer makes the distinction between term number `r + 1` and counter `r` explicit. It supports n = 3–10 and all r from 0 to n.

## Lesson 3 — Rational indices, validity and exam practice

Route: `#/classroom/binomial-exam-lesson`

23 stages: rational-index prerequisites, why the series continues, the falling-factor formula, a reciprocal-series validity explorer, negative/fractional powers, factoring constants, four-term approximations, product coefficients, misconceptions, Good/Better/Best, original Edexcel-style exam practice, illustrative marking and reflection.

The explorer uses `(1 + 2x)^(-1)` with x from −0.70 to 0.70 and 2–8 terms. It distinguishes the valid open interval from unsupported substitutions and shows the singularity at −0.5. Rounded displayed values use approximation signs. Endpoint behaviour must not be generalised to every rational exponent.

Exam practice covers:

- A rational-index expansion and its range (5 illustrative marks).
- A product coefficient, accounting for both contributing terms (3 marks).
- A positive unknown parameter and a subsequent coefficient (5 marks).
- Expanding a rational expression using **given** partial fractions, with a common validity interval (4 marks). Partial-fraction decomposition itself is not taught here.

Questions are original Kaizen problems. Neither the questions nor the suggested method/accuracy marks are official, reproduced from a past paper, or endorsed by Pearson.

## Scope reference

Reviewed against [Pearson Edexcel 9MA0 Enhanced Content Guidance, section 4.1](https://qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/pearson-edexcel-l3-advanced-gce-mathematics-9ma0-enhanced-content-guidance-issue-2.pdf): positive integer expansion, Pascal’s triangle, combinations, rational indices, approximation, validity and rational-function series. The teaching formula covers a general rational exponent; generated exact-arithmetic examples use negative integers and half-integer exponents with constants whose powers remain rational.

## Implementation and verification

- `tools/_shared/binomial-model.js`: exact rational coefficients, seeded lesson practice, selected examples and mark allocations. The original generator also uses its combination/Pascal calculations. Its existing equal-coefficient question now states the nonzero parameter condition required by its worked division; the new lesson separately teaches the unrestricted case, including zero.
- `tools/binomial-expansion-lesson/lesson.js` and `lesson.css`: shared presentation for three separate routes, with the established classroom frame and mathematical colour roles.
- Each lesson has selected questions plus fresh sets, independent hidden answers and full solution pop-outs; selected sets can be restored. Students work on paper. Browser-local storage holds only lesson progress and question seeds, not pupil responses.
- Start, Back, Next, lesson map, notebook key ideas, teacher notes, full-screen control and the existing 42-prompt reflection board are retained.
- `tests/binomial-model.test.cjs` verifies identities, generated coefficients/constant terms, exact rational recurrence, approximation subtotals, both parameter roots and marking totals.
- Local Chrome checks cover every stage/reveal, fresh/selected-set controls, worked solutions, three explorers, mathematical rendering, reflection, desktop overflow and mobile widths. No external mathematics rendering service is needed; the lessons use the bundled KaTeX assets.

## Single-problem guided practice

All non-starter practice and exam activities display one problem at a time. New practice problem rotates through the available question types and creates fresh values; the original example and exact problem references can be restored. Reveal next line, Show full working and Hide working operate in the adjacent working panel, preserving earlier revealed lines. Four-question Getting Started retrieval pages remain unchanged. The shared state helper is `tools/_shared/alevel-guided-practice.js`; the standalone generators and worksheet exports are unchanged.
