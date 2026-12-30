# Whole-site lesson practice consistency audit

29 December 2026. Scope: the original 55 implemented lessons in Ready-to-Teach Lessons, across 13 topic groups. Changes are local; deployment is separate. Planned series and standalone generators are not counted as implemented lessons.

## Findings and changes

All 55 lessons already had independent practice, fresh question generation and restoration of the original set. There were 167 practice sections containing 483 selected questions. The gap was consistency of worked solutions: counting/place value and early fractions often offered just a final answer and short explanation; many secondary lessons opened the complete working at once.

Every lesson now uses `tools/_shared/lesson-practice.js` and its stylesheet for a common worked-solution workflow: open with working hidden, Next step, Back a step, Reset working, and Complete solution. Each opening resets its working. The question stays available. Answer visibility in the lesson remains independently controlled.

- Counting/place value adds explicit object-by-object counting, matching, missing-ten calculations and tens/ones decomposition using the existing manipulatives.
- Foundational fractions adds explicit equal-part, naming, equivalence and comparison reasoning; operations use the existing exact fraction quantities.
- Fraction quantity, percentage, ratio and decimal practice retains every authored explanation and formula. Existing interactive bar, Fraction Snap and place-value working remains available.
- Addition/subtraction, multiplication/division and time/money/measurement use their existing slow model renderers inside the solution dialog. Complete solution retains the full original worked solution for every stage.
- Simultaneous equations, binomial, Pythagoras, angles and trigonometry retain their original typesetting, diagrams, working, checks, colours and illustrative mark allocations. The common controls reveal those authored steps progressively.

Fresh-question generators and their mathematics have not been replaced. The shared controls collect no pupil answers, add no personal-data storage, and do not change access or subscriptions. Guidance remains in Teacher notes. The normal starter and reflection pages are retained.

## Lesson coverage

Each row has in-lesson practice, fresh questions, original-set restoration, separately hidden answers and progressive worked solutions.

| Lesson route | Practice sections | Selected questions |
| --- | ---: | ---: |
| `clock-reading-lesson` | 2 | 8 |
| `elapsed-time-lesson` | 2 | 8 |
| `dollars-change-lesson` | 2 | 8 |
| `measuring-tools-lesson` | 2 | 8 |
| `time-money-measure-problems-lesson` | 2 | 8 |
| `multiplication-groups-lesson` | 2 | 8 |
| `multiplication-arrays-lesson` | 2 | 8 |
| `division-sharing-grouping-lesson` | 2 | 8 |
| `multiplication-division-facts-lesson` | 2 | 8 |
| `multiplication-division-problems-lesson` | 2 | 8 |
| `addition-joining-lesson` | 2 | 8 |
| `subtraction-taking-away-lesson` | 2 | 8 |
| `addition-subtraction-missing-lesson` | 2 | 8 |
| `addition-subtraction-regrouping-lesson` | 2 | 8 |
| `addition-subtraction-problems-lesson` | 2 | 8 |
| `counting-collections-lesson` | 2 | 8 |
| `comparing-quantities-lesson` | 2 | 8 |
| `making-ten-lesson` | 2 | 8 |
| `tens-ones-lesson` | 2 | 8 |
| `fraction-whole-lesson` | 4 | 12 |
| `fraction-building-lesson` | 5 | 15 |
| `fraction-equivalence-lesson` | 5 | 15 |
| `fraction-comparison-lesson` | 6 | 18 |
| `fraction-operations-lesson` | 6 | 18 |
| `fraction-product-lesson` | 4 | 12 |
| `fraction-division-lesson` | 4 | 12 |
| `fraction-quantity-lesson` | 3 | 9 |
| `fraction-change-lesson` | 3 | 9 |
| `fraction-groups-lesson` | 3 | 9 |
| `fraction-problems-lesson` | 3 | 9 |
| `percentage-lesson` | 3 | 9 |
| `percentage-change-lesson` | 3 | 9 |
| `percentage-problems-lesson` | 3 | 9 |
| `ratio-lesson` | 3 | 9 |
| `ratio-problems-lesson` | 3 | 9 |
| `proportion-lesson` | 3 | 9 |
| `decimal-lesson` | 3 | 9 |
| `decimal-product-lesson` | 2 | 6 |
| `decimal-division-lesson` | 2 | 6 |
| `simultaneous-equations-lesson` | 3 | 8 |
| `binomial-expansion-lesson` | 2 | 4 |
| `binomial-combinations-lesson` | 3 | 6 |
| `binomial-exam-lesson` | 4 | 8 |
| `pythagoras-lesson` | 5 | 10 |
| `pythagoras-applications-lesson` | 5 | 10 |
| `angle-facts-lesson` | 3 | 6 |
| `triangle-angles-lesson` | 4 | 8 |
| `parallel-angles-lesson` | 3 | 6 |
| `polygon-angles-lesson` | 3 | 6 |
| `circle-angles-lesson` | 4 | 8 |
| `sohcahtoa-lesson` | 4 | 8 |
| `sine-rule-lesson` | 4 | 8 |
| `cosine-rule-lesson` | 3 | 6 |
| `elevation-depression-lesson` | 4 | 8 |
| `spatial-trigonometry-lesson` | 4 | 8 |

## Validation

`tests/lesson-practice-consistency.test.cjs` checks coverage of every catalogue route and all ten lesson engines, step generation across fresh seeds, object conservation, exact fraction rendering and preservation of authored quantity explanations. Existing topic-model tests continue to validate the underlying generators independently.

Validation completed: 115 automated checks pass. Browser checks pass for all 55 lessons, 167 practice sections, 483 selected worked solutions, and a fresh-set worked solution in each practice section. They exercise opening/resetting solutions with hidden steps, next/back, complete solution, mathematical rendering, fresh data and original-set restoration. Representative foundational, multi-step and exam solutions are additionally inspected at desktop and mobile widths. Longer solutions automatically bring the newly revealed step into view inside the pop-out; reset returns to the question. A curriculum/classroom review is still useful; these checks establish implementation consistency, not a curriculum certification.

## Shape-series extension

Five shape-properties lessons now use the same practice contract: two four-question sections per lesson, new/original questions, independent answers, model-step controls and the common worked-solution controller. The current total is 60 lessons, 177 practice sections and 523 selected questions. The original 55-lesson checks above remain the prior audit snapshot. New geometry, sorting and browser checks are recorded in [the shape-series notes](shape-properties-lessons.md).

## Primary problem-solving extension

Five primary multi-step lessons add ten four-question practice sections, with fresh/original sets, independent answers, nine-step models and the shared worked-solution controller. Current catalogue: 65 lessons, 187 practice sections and 563 selected questions. Changing a stage creates a new whole and retains prior results with their own units. Reverse-story checks and remainder interpretations are explicit. See [the implementation notes](primary-problem-solving-lessons.md).

## Area and perimeter extension

Five local area/perimeter lessons add ten practice sections and forty selected questions. The catalogue now contains 70 lessons, 16 topic groups and thirteen lesson engines. Across the catalogue there are 197 practice sections and 603 selected questions. The new engine uses the same solution controller and retains its own geometry, authored steps and equations. See [implementation notes](area-perimeter-lessons.md).

## Volume and surface area extension

Five local lessons add ten practice sections and forty selected questions. Current catalogue: 75 lessons, 17 topic groups and fourteen engines; 207 practice sections and 643 selected questions. The shared worked-solution controller retains every authored 3D/net reveal, equation and answer. See [implementation notes](volume-surface-area-lessons.md).

## Scale and similarity extension

Five local lessons add ten practice sections and forty selected questions. Current catalogue: 80 lessons, 18 topic groups and fifteen engines; 217 practice sections and 683 selected questions. Existing scale/angle calculations, area tiles and volume blocks are reused inside the shared solution workflow. Reverse questions retain hidden-length safeguards. See [implementation notes](scale-similarity-lessons.md).

## Transformations extension

Five local lessons add ten practice sections and forty selected questions. Current catalogue: 85 lessons, 19 topic groups and sixteen engines; 227 practice sections and 723 selected questions. One worked step is projected at a time; the common complete-solution workflow retains every construction, coordinate map and summary. Description tasks hide unknown parameters until they are found. See [implementation notes](transformation-lessons.md).
