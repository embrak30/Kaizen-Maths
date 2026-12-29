# Percentage bar-model lessons

Three linked ready-to-teach sequences appear in **Ready-to-Teach Lessons → Percentages · Bar Model Lessons** and in the Numbers tool catalogue. They retain the existing trial/membership access arrangements.

- `#/classroom/percentage-lesson`: prerequisite connection between a whole, halves and 50%; percentages of quantities; measured amounts; finding a missing whole; mixed practice; an explanation of why a percentage is not a fixed amount.
- `#/classroom/percentage-change-lesson`: percentage increases and decreases, reverse increases and decreases, fresh practice and a comparison showing why an opposite percentage change does not undo the first.
- `#/classroom/percentage-problems-lesson`: successive uses, successive discounts, reconstructing an original amount through two stages and selecting a percentage before equal sharing.

## Classroom delivery

The written question appears before the bar. Each click draws the whole, partitions it, identifies the reference percentage, fits the reference into its whole, introduces question marks, calculates one part, then rebuilds the required amount. Multi-step problems retain the first bar and draw a separate second bar before repeating this slow sequence. Percentages use manageable equal-part groups (for example 25% as one of four equal parts), rather than squeezing 100 tiny cells onto the board.

Teacher notes, lesson map, notebook key idea and the existing reflection support remain available separately. Students explain and work on paper. There is no new grading, pupil response collection, payment or schema change.

Fresh practice generates three reproducible problems with varied rates, quantities and contexts. Original questions restores the planned set. Models and answers are hidden separately; Bar-model working opens the exact generated problem, with Next, Back, Replay and Problem first. Shared fraction bar arithmetic and rendering are reused; percentage wording and selected examples live in `tools/percentage-lesson/`.

## Mathematical safeguards

- Identify the quantity representing 100% before calculating.
- A reverse change uses the changed amount's correct percentage, not 100%.
- A second percentage uses the remainder or reduced price as its new whole.
- A sharing stage uses its number of recipients, without introducing a recurring decimal percentage for a third.
- Calculations use exact rational arithmetic, and percentage notation is rendered with local KaTeX.
- Rate choices avoid non-terminating percentage labels and keep bar partitions legible.

## Validation

`tests/percentage-lessons.test.cjs` checks selected exact answers, 210 deterministic mixed sets, every generated reveal's renderability and all three lesson structures. Shared fraction-quantity regression tests continue to apply. Browser checks cover all reveal layouts, hidden models/answers, generated-problem working, fresh/original controls, labels within SVG canvases and mobile widths.

These are local application changes; deployment is separate.

## Product-picture pilot

Shopping examples in Changes and Multi-step now include matching, locally bundled backpack, coat and trainer illustrations. The selected backpack discount, reverse sale price and successive coat discounts keep their original numerical answers. The picture remains beside the question in later reveals and in the exact-problem working dialog. Relevant monetary fresh questions use the same products and matching wording; budgets, physical quantities and equal-sharing contexts do not receive unrelated product pictures.

All price and discount labels are live KaTeX/HTML. Reverse examples show only the known changed/sale price, not the hidden original. Pictures have descriptive alt text, reserved dimensions, a compact desktop treatment and responsive narrow-screen layouts. No external image service or tracking request is introduced. Image sources, saved filenames and the complete generation prompts are documented in `tools/percentage-lesson/assets/README.md`.

The percentage wrappers retain their semantic unit number separately from the shared lesson shell's internal level, preventing fraction-specific question formatting from appearing in percentage practice.
