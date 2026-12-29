# Ratio and proportion: ready-to-teach bar-model lessons

Find the three linked sequences in **Ready-to-Teach Lessons → Ratio and Proportion · Bar Model Lessons**, or the Numbers catalogue. They use the existing trial/membership access control.

## Lesson routes and content

- `#/classroom/ratio-lesson`: meaning of a ratio through equal-size groups, equivalent ratios, sharing a total between two and three groups, and the difference between a part-to-part ratio and a fraction of the whole.
- `#/classroom/ratio-problems-lesson`: finding amounts from a known share or a known difference, fractional measured unit values, and changing one share after a ratio allocation. A separate changed model retains the original for reference.
- `#/classroom/proportion-lesson`: fixed unit prices, decimal unit prices, recipe scaling and inverse proportion for identical pumps working at a constant rate on a fixed job. A separate target bar shows the new quantity or allocation.

Each sequence contains selected worked examples, thinking questions, at least two fresh-practice activities and a reasoning/reflection finish. The shared classroom shell retains Start, Back, Next, lesson map, full screen, enlarged diagrams, notebook key ideas and optional reflection support. Teacher guidance is in the notes dialog, not the student-facing explanation.

## Reveal sequence

The written question appears alone first. Clicks then reveal the full model, equal divisions, reference span, how the equal units fit, question marks, and one unit value. Each required amount is calculated separately. Direct/inverse problems draw a separate target bar before dividing it and revealing its unknowns. Changed ratios copy the original shares before adding to one amount.

Original and fresh practice contain three problems with independently hidden models and answers. Bar-model working opens the exact generated problem in a dialog with Next, Back, Replay and Problem first. Original questions restores the selected set. Students explain and work on paper; no new response collection or automated grading is added.

## Safeguards

- Total, known share and difference are different reference spans.
- All ratio units use the same physical width within a model.
- A 2 : 3 share is two fifths of the combined amount, not two thirds.
- Equivalent ratios scale both terms together; adding to one amount can change the ratio.
- Direct proportion requires a constant unit rate.
- Inverse proportion requires a fixed job and identical constant work rates; pump-count × time is invariant.
- Rational arithmetic and local KaTeX keep fractional values exact and vertically formatted.
- Reduced-motion preferences are respected. Desktop stages retain space for reveals; narrow screens allow accessible scrolling.

## Implementation and verification

The new model, renderer, lesson sequences, working dialog and scoped styles live in `tools/ratio-lesson/`. The other two directories contain linked page wrappers. The unit reuses the established lesson shell and exact rational utilities, without changing existing generators, worksheet exports, database schemas or subscriptions.

`tests/ratio-lessons.test.cjs` covers selected answers, 300 seeded mixed sets, invariants, generated mathematics, every model reveal and question-first lesson structures. Browser checks cover each selected reveal, canvas label bounds, hidden answers/models, exact-problem dialogs, fresh/original controls, and desktop/mobile layouts. Deployment is separate from these local changes.

## Context pictures

Selected ribbon-difference, notebook-price, recipe-scaling and pump examples now have compact context illustrations. Fresh notebook and inverse-proportion pump questions use matching pictures; unrelated budget-sharing and abstract ratio examples stay picture-free. The same picture remains beside the question during the slow reveals and in the exact-problem working dialog. Pictures do not encode task-specific counts, lengths or ratios: quantitative reasoning stays in the live text and bar model.

Shared rendering and responsive styles live in `tools/_shared/lesson-pictures/`. Locally bundled assets, provenance and complete generation prompts are documented in its `assets/README.md`. Reserved image dimensions prevent loading from moving the question. No external image service, new access rule or change to arithmetic is introduced.
