# Addition and subtraction — five ready-to-teach lessons

Implemented locally on 29 December 2026. Location: Ready-to-Teach Lessons → Addition & subtraction. Access follows the existing Trial lesson permissions. No subscription, account or pupil-task settings were changed.

## Teaching sequence

1. **Joining and counting on** (`addition-joining-lesson`): join two parts, count on one new object at a time, connect to a part-whole bar, compare order of addition, explore chosen quantities and practise.
2. **Taking away and counting back** (`subtraction-taking-away-lesson`): remove objects, count back after each removal, separate remaining/removed parts, check with addition and distinguish a true equation from one answering the wrong question.
3. **Differences and missing amounts** (`addition-subtraction-missing-lesson`): compare quantities, find a missing part and recover an unknown start. The “more” misconception challenges keyword-only operation selection.
4. **Exchanging tens and ones** (`addition-subtraction-regrouping-lesson`): add two-digit numbers across a ten; exchange a ten for ten ones before subtraction; remove ones and tens separately; connect the models with vertical calculations and inverse checks. A controlled list of examples makes the exchange explicit; fresh questions vary both operations.
5. **Multi-step bar-model problems** (`addition-subtraction-problems-lesson`): compare/combine/remove, reverse two changes, transfer between two collections then compare, and reach a target through a comparison chain. Fresh practice additionally includes a two-section journey and remaining distance.

The first lessons support early primary learners; regrouping and the final two-/three-stage reasoning problems extend into upper primary. This is not a promise that all five lessons fit a particular age or a fixed contact-hour schedule. Use prerequisites and teacher judgement to choose entry and pacing.

## Agreed lesson experience

Every opening uses the shared Getting Started page: date, two goals, four independently hidden answers, a controllable five-minute timer and a notebook reminder. Each new opening returns to the start. The ending is Thinking About Thinking with nine unlabelled colour circles selected from the existing 42 prompts and the writing timer.

Teaching guidance and optional discussion routines remain in Teacher notes. Only a teacher-chosen question is projected. Students respond orally, by drawing or on paper; no submissions, personal data or mastery records are created.

A teacher can reveal manually or play steps at 2.2-second intervals. Playback stops at the current slide’s final reveal and when opening teacher notes or the lesson map. Animations respect reduced-motion preferences.

## Slow bar-model sequence

Each calculation has seven stages: draw the full bar; divide into the relevant parts; label known values; mark unknowns; show a matching calculation with a missing result; calculate; check and interpret. Known unequal quantities have proportionate unequal lengths; these are not fraction bars that imply equal parts.

Multi-step problems create a new model for every calculation. A separate result strip retains earlier findings. The next bar uses the relevant intermediate result. Models can use a different scale at a new stage; teacher notes warn against comparing physical lengths across different models.

In practice, each of four questions has its own slow model controls, a separately hidden final answer and a complete worked-solution dialog with all intermediate calculations and inverse checks. New questions replaces the set; Original questions restores the selected set. New sets reset the model and answer state. Four structurally different multi-step families appear in each mixed set, rather than four copies with different numbers.

## Reuse and scope

- `tools/_shared/primary-manipulative-model.js` supplies the same counter, unit-square, ten-rod, base-ten and grouping representations used in the existing primary tools and counting lessons.
- `tools/fraction-whole-lesson/model.js` supplies the existing straight-edged proportional bar primitive. The additive model composes it with known/unknown labels and matched comparison bars. No existing fraction explanation was changed.
- `tools/addition-joining-lesson/model.js` holds controlled additive relationships and seeded practice. It creates calculation records used by teaching, animated models and worked solutions.
- The original Build and Take Away, Bar Models and Whole-number Practice tools remain available through teacher-note links.

Multiplication, division, fractions, negative-number answers, decimals and three-digit written algorithms are outside this series. The complex problems challenge additive reasoning rather than adding unrelated operations.

## Verification

Unit checks cover whole-number calculations, non-negative outputs, worked-stage arithmetic, forward/reverse/transfer examples, 1,000 seeded sets in each practice mode, distinct multi-step structures, zero-valued parts, proportional bar phases, shared model dependencies and regrouping values. Math rendering uses strict KaTeX and rejects unintended JavaScript control characters.

Browser checks cover every authored reveal, every model step for the selected practice questions, worked-solution dialogs, boundary values/presets, fresh/original restoration, teacher notes, restart/reload, reflection, desktop overflow and 390/820px widths. Classroom review and production deployment remain separate steps.

Final local checks: all 28 relevant tests passed. Browser checks found no desktop overflow across the five lessons and their selected practice/model stages, verified all 45 library links, and confirmed the expanded index fits the tested desktop/tablet layouts. Context-specific answer units were checked so, for example, counters representing children produce an answer in children rather than counters.
