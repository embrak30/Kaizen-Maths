# Fractions Lesson 4: Comparing and Ordering

Entry point: **Ready-to-Teach Lessons → Fractions · Four Lessons → Lesson 4: Comparing and ordering**.
Route: `#/classroom/fraction-comparison-lesson`. All four fractions sequences are linked directly in the lesson navigation.

## Student-facing learning sequence

A 20-stage projected lesson for primary learners, approximately ages 6–10. Starts with comparisons using equal-sized pieces and an opening question about thirds versus quarters of identical wholes. Pupils explain choices before symbols and reasoning are revealed. Stage-specific delivery guidance remains in Teacher notes.

The sequence develops equal denominators, unit fractions, one half as a benchmark, renaming unlike fractions with common parts, fixed-numerator reasoning, equal-value cases and ordering three fractions. It includes a larger-numbers misconception, a different-sized-wholes counterexample, drawing tasks and an explain-your-thinking reflection.

The teacher can split the sequence across sessions. Same-numerator reasoning and common subdivisions are extensions when pupils need more time with unit fractions and benchmarks. No pupil account, submission or automated grading is added.

## Live bar explorer

Choose a comparison from nine selected pairs, including equivalent values. The whole bars initially have different horizontal starting positions. Align wholes slides the complete bars to a common start without changing their widths. Once aligned, optional Halfway mark and Common parts checks can be shown. The comparison symbol remains hidden until requested. Reset restores the initial alignment question.

Wholes and all pieces have straight edges. Shaded widths use the exact fractional proportion of a fixed 480-unit whole, independent of alignment and subdivision. Common parts use a least common multiple of at most 24 for the selected pairs. Numerator/denominator labels remain the original fraction names even when finer guide lines are added. Colour supplements labels and geometry; it is not the sole indication of value. Reduced-motion preferences disable slide and guide animations.

## Fresh practice

Three individually selected questions per set, with New questions, Original questions and separate hidden answers:

- Equal denominators: count equal-sized pieces.
- Unit fractions: compare unit sizes.
- Benchmark: compare one amount strictly below one half with one strictly above.
- General comparisons: less than, greater than and equality cases.
- Ordering: three distinct proper fractions, smallest first.
- Mixed final transfer across comparison, benchmark and ordering tasks.

Values and ordering are calculated by exact integer comparisons, avoiding rounded decimal judgements. Practice denominators are at most eight. Equivalent fractions remain valid equality cases; ordering logic also supports ties even though generated ordering tasks use distinct values.

## Reuse and access

Uses the original fractions lesson engine, practice controls, bar styles and local-storage workflow through the same optional lesson configuration as Lessons 2 and 3. No shared engine changes are needed. Earlier lessons and their functionality remain available.

New files: `tools/fraction-comparison-lesson/{index.html,model.js,lesson.js,lesson.css}`, `tests/fraction-comparison-lesson.test.cjs`. Tool registration, Numbers grouping and the lesson hub are updated in `app.js`; previous fractions wrappers link to Lesson 4. Existing trial/membership access is retained. No database or payment changes.

## Checks

Automated tests cover exact comparison/ordering, reproducibility, strategy-specific conditions, equal-value cases, fixed whole/shading geometry, common-part counts and selected mathematical rendering. Browser checks cover every reveal, interactive alignment and guides, equality cases, fresh/restore controls, revealed answers, enlarged bars, reduced motion and responsive layouts.

Saved locally; publication uses the normal deployment workflow.
