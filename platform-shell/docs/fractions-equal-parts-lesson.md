# Fractions Lesson 1: Equal Parts and the Whole

Entry point: **Ready-to-Teach Lessons → Fractions · Equal Parts and the Whole**.
Route: `#/classroom/fraction-whole-lesson`.

An 18-stage projected lesson for early primary learners, approximately ages 5–9. The lesson is student-facing; pacing, misconceptions, suggested follow-up questions and support guidance are in the Teacher notes dialog for each stage. The teacher controls the reveals. Pupils explain orally, sketch or work on paper; no online answer collection or grading is introduced.

## Learning sequence

1. Look closely: equal/unequal prerequisite questions, with fresh sets.
2. A fair-sharing opening problem: an unsplit whole, unequal cut, then equal halves.
3. Contrast two halves with two unequal pieces.
4. Move a cut using a slider or dragging; align the resulting pieces without stretching them to test equality.
5. Split a whole into two, three or four equal parts; click or keyboard-toggle the parts to shade them, then reveal fraction notation.
6. Develop one half, one third and one quarter separately, keeping partitioning, shading and naming as distinct steps.
7. Independent equal-parts questions, followed by correcting an incomplete explanation.
8. Name three quarters while preserving the number of parts in the whole, followed by fresh naming practice.
9. Compare the same fraction of different-sized wholes, then mixed questions with matching or different-sized wholes.
10. Compare explanations; finish with fresh reasoning questions, a drawing task and an age-appropriate reflection.

## Conceptual safeguards

- Bars have straight edges and exactly abutting parts, with no rounded fraction pieces or gaps.
- Bar heights remain constant: equal widths represent equal areas.
- A bracket labels each whole; unshaded parts remain visible.
- Whole comparisons share an identical SVG coordinate system and equally sized panel columns. Shorter wholes are not stretched to fill the same width as longer wholes.
- Naming questions use only equal partitions. Unequal examples ask pupils to reject the claim and explain the missing equal-size condition.
- Fresh equal-parts sets include both equal and unequal partitions, in shuffled order. Fresh whole-comparison sets include equal and different wholes.
- Interactive bars use the sequence whole → partition → shading → fraction symbol. Parts cannot be selected before partitioning.
- Animation respects reduced-motion preferences. All draggable cut functionality has a slider/button alternative; shading supports Enter and Space.

## Navigation, access and implementation

Uses existing authentication guard, classroom routes and trial/membership access. Added to the lesson hub and Numbers → Fractions, Decimals and Percentages. Existing fraction generators and Fraction Snap remain intact, with links in teacher guidance.

Includes Start, Back, Next, lesson map, full screen, enlarged bars and an optional notebook key idea. Practice answers are individually hidden; new sets stay inside the lesson and original sets can be restored. Lesson position and practice seeds are saved locally in the browser. No database changes, pupil records or payment changes are required.

Files: `tools/fraction-whole-lesson/{index.html,lesson.css,lesson.js,model.js}`, app registration in `app.js`, and `tests/fraction-whole-lesson.test.cjs`.

## Verification

Automated model checks cover conservation of the whole, exact adjacent boundaries, equal/unequal classifications, shuffled/reproducible practice, correct fraction numerators/denominators and fixed-scale whole comparisons. Browser checks cover all stage reveals, fresh/restore controls, individual answers, dragging and slider controls, keyboard shading and question tabs, teacher notes, key idea, enlarged bars, reduced motion and responsive layouts.

Implemented locally; publishing uses the normal site deployment workflow.
