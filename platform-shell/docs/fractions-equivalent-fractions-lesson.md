# Fractions Lesson 3: Equivalent Fractions

Entry point: **Ready-to-Teach Lessons → Fractions · Three Lessons → Lesson 3: Equivalent fractions**.
Route: `#/classroom/fraction-equivalence-lesson`. All three fractions lessons have direct navigation links.

## Student-facing sequence

An 18-stage projected sequence for primary learners, approximately ages 6–10, following Equal Parts and the Whole and Naming and Building Fractions. The teacher controls the pace; pupil explanations, sketches and paper work remain central. Delivery guidance and misconceptions are in separate stage-specific Teacher notes.

- Starter: name selected equal parts.
- Opening question: can one half and two quarters both be correct names?
- Live subdivision: keep the whole and selected area fixed while introducing new dividing lines.
- Examples: halves/quarters/eighths and two thirds/four sixths.
- Fresh naming and equivalence comparisons, with genuine non-equivalent counterexamples.
- Explain why the two counts change by the same factor.
- Complete missing numerators and denominators.
- Regroup smaller parts into fewer larger parts without removing shaded area.
- Reject the claim that adding one to both numbers preserves the fraction.
- Contrast equal physical shaded lengths on different-sized wholes with equal fractions of a fixed whole.
- Independent mixed practice, drawings and a short reflection.

## Animated manipulative

Choose one half, one third, two thirds, one quarter, three quarters, two fifths or three fifths. Select a subdivision factor, then split every original part, including unselected parts. New dividing lines animate into the second bar. Show names is a separate action; Group back restores the original partition, and Replay repeats the subdivision. Original and renamed shading share exactly the same endpoint throughout. Reduced-motion preferences disable animations.

The builder caps the refined denominator at twelve. It uses a single SVG coordinate system for both same-sized wholes, straight-edged pieces and constant bar heights. Generated equivalent cases preserve exact rational values; inequality cases intentionally change the endpoint. The differently sized-whole counterexample is explicitly labelled and is not used as evidence for equivalence.

## Reuse, access and safeguards

Reuses the original fraction bar model, common lesson navigation and practice controls through the optional fraction lesson configuration. Adds a configurable practice picture renderer to the common engine; Lessons 1 and 2 retain their existing renderers. Each lesson has a separate local progress/practice key. No database or subscription changes. Access uses the same trial/membership arrangements as the other lessons.

Fresh sets have three individually selected questions with hidden answers. New questions and Original questions stay in the lesson. This is a conceptual teaching sequence, not a pupil grading service. Equivalence is introduced visually before a numerical scaling statement; lowest-terms simplification is not required here.

New files: `tools/fraction-equivalence-lesson/{index.html,model.js,lesson.js,lesson.css}`, `tests/fraction-equivalence-lesson.test.cjs`. Tool registration, Numbers grouping and the lesson hub are updated in `app.js`; previous fractions wrappers link to Lesson 3.

## Verification

Automated checks cover conservation of the shaded geometric width, exact rational equivalence, true comparison counterexamples, missing-number stimuli, seeded practice, equal partitions and selected formula rendering. Browser checks cover every reveal, split/group/replay/name controls, conserved shading, fresh/restore controls, answers, enlarged diagrams, reduced motion and responsive layouts.

Saved locally. Publication uses the usual deployment workflow.
