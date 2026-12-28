# Fractions Lesson 2: Naming and Building Fractions

Location: **Ready-to-Teach Lessons → Fractions · Two Lessons → Lesson 2: Naming and building**.
Route: `#/classroom/fraction-building-lesson`. Lesson 1 remains at `#/classroom/fraction-whole-lesson`; both have direct lesson navigation links.

## Teaching sequence

An 18-stage projected lesson for early primary learners, approximately ages 5–9. Begin with naming a unit fraction, then an opening challenge to build three fifths. The live builder places exact equal unit pieces into a fixed whole, followed by examples of two thirds and three quarters. Pupils explain the meanings before the terms numerator and denominator are introduced.

The sequence continues with non-adjacent selected pieces, partially supported naming, fresh drawing/construction practice, all parts making a whole, missing parts, an incorrect shaded/unshaded denominator, an unequal-pieces counterexample, mixed independent checks and a short reflection. These are mathematical tasks for students; pacing, misconceptions and delivery guidance remain in separate Teacher notes. No generic presenter instructions are projected.

Halves, thirds and quarters are the core entry points. Fifths, sixths and eighths support extension. Fraction simplification and general fraction-arithmetic rules are outside this lesson's scope.

## Manipulative

Start with an unsplit whole; select the number of equal parts and split. Add a unit piece by button or by activating the unit tile. Each new tile moves from the tray to an exact slot without changing its size. Add/remove, play/pause, show fraction and reset are independent controls. All pieces fill the whole at n/n = 1. Changing the denominator resets the construction. Manual controls remain available for reduced-motion users.

No drag gesture is required. The unit tile works with click, Enter or Space. A timer cleanup stops playback when the teacher leaves the stage. Enlarged diagrams are static copies with interactive roles and duplicate IDs removed.

## Practice and safeguards

Fresh seeded sets contain three questions at a time, navigated individually: name a shaded amount; draw/build a stated fraction; identify missing parts; correct an incorrect denominator; or mixed transfer. Answers remain hidden until selected. New questions and Original questions stay inside the lesson. Parts may be non-adjacent, avoiding the misconception that the selected pieces must touch.

Bars have straight edges, equal abutting widths and a bracket defining the whole. Target and tray tiles share one SVG coordinate system and identical heights. Fractions use the existing bundled KaTeX renderer. Unequal-piece examples are explicitly discussed as counterexamples, never named as valid equal-unit partitions.

## Implementation

New files: `tools/fraction-building-lesson/{index.html,model.js,lesson.js,lesson.css}` and `tests/fraction-building-lesson.test.cjs`.

Reuses the original fraction bar model, styles, lesson navigation, practice controls, storage handling, key-idea dialog and teacher-note shell. The Lesson 1 engine accepts an optional lesson configuration; its original sequence remains the default. Each lesson has a separate browser storage key. New tool registration and the two-lesson hub use existing trial/membership access. No database or subscription changes.

Automated checks cover generated mathematics, equal-unit conservation, reproducibility, construction versus given shading, missing counts, incorrect-denominator stimuli and all selected slide formulae. Browser checks cover reveals, fresh/restore, keyboard interaction, equal tile sizes, playback/completion and cleanup, desktop/mobile layouts, and regression of Lesson 1.

Saved locally. Publishing uses the normal site deployment workflow.
