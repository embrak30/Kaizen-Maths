# Primary multi-step problem-solving lessons

Local pilot, 29 December 2026. **Ready-to-Teach Lessons → Primary problem solving** (Number). Five trial-access lessons for Grades 4–6, adaptable to prior knowledge. No database, payment, subscription or production configuration changes. Not yet deployed.

| Lesson | Route | Progression |
| --- | --- | --- |
| Represent the situation | `#/classroom/problem-representing-lesson` | Known/unknown quantities, part-whole models, comparisons, equal groups and fractional references. |
| Choose and connect calculations | `#/classroom/problem-connecting-lesson` | Shopping, fractions followed by grouping, fractions of remainders and two separate time totals. |
| Work backwards | `#/classroom/problem-working-backwards-lesson` | Recover starting amounts, boxes, original fractional wholes and money; check forwards. |
| Spot and repair an error | `#/classroom/problem-error-repair-lesson` | Examine proposed work; repair relationships, inverse operations, changing wholes, incompatible units and ignored remainders. |
| Independent mixed challenges | `#/classroom/problem-mixed-challenges-lesson` | Plan and solve varied problems involving cutting, volumes, comparison, sharing, money and transport. |

## Agreed classroom structure

Each lesson opens at Getting Started with four prerequisite questions, hidden answers, two objectives, the date and a controllable five-minute timer. Every new opening starts at the beginning. Each ends with the existing Thinking About Thinking selection: nine unlabelled coloured circles sampled from the reflection bank. Teacher guidance, optional discussion routines and links to supporting tools stay in Teacher notes.

Questions precede models. Every calculation has **nine** reveals: draw the whole; partition; identify the reference; label known values; mark unknowns; choose the calculation; calculate; interpret the result with units; check. The next calculation starts a new model from an unsplit whole. A result strip retains earlier results with their own units. A new stage may use a different physical bar scale; labels establish the relationship.

Fractional reference labels distinguish the original whole, the known reference and the new reference whole after a change. Reverse fractions find the value of one known part before rebuilding the complete original. Litres are converted to mL before comparing volumes. Money is calculated in exact integer cents and displayed in dollars.

Each lesson includes an explorer with reviewed situations and two four-question practice sections. New questions creates a fresh set; Original questions restores the selected set. Independent answers, slow-model controls and the shared worked-solution dialog remain inside the lesson. The dialog offers Next, Back, Reset and Complete solution, preserving all stage explanations and checks. Students work on paper or respond orally; no pupil answers or personal data are collected.

## Mathematical content and safeguards

Fifteen problem structures: joining; comparison; packed/loose resources; shopping/change; fraction followed by grouping; fractions of a remaining amount; cutting/trimming; litre/mL packaging; transport capacity; activity/break totals; multiplicative comparison followed by sharing; reverse changes; reverse boxes; reverse fractions; reverse money.

Fresh sets vary structures and reviewed contexts, not just numbers. Each independent mixed set combines a forward problem, a reverse problem, a fractional problem and an error-repair question in a shuffled order. Fraction questions use vertically rendered notation. A remainder is retained with the original item unit: e.g. three full buses and thirteen people waiting. The next model accounts for an extra bus; complete-tie/cup questions instead report full items and unused material. Division by zero and negative/unsafe arithmetic are rejected by the shared arithmetic model.

The error lesson labels its work **Proposed working**. It is intentionally a response to examine, not a correct solution. A separate reveal explains the issue before corrected models begin. The bus example deliberately has a correct division but an incomplete interpretation. The full worked solution repairs the reasoning. Inverse problems check by following the original story forwards, and bus minimum checks establish that one fewer bus is insufficient.

The shown route is one valid method. Teachers should accept other routes that account for all relationships. Operation keywords alone are not a method. Curriculum and classroom review remain advisable; this bounded pilot is not a full curriculum certification or a diagnostic test.

## Reuse and files

- Exact arithmetic comes from `tools/addition-joining-lesson/model.js` and `tools/multiplication-groups-lesson/model.js`.
- The bar SVG primitive and seeded generator come from `tools/fraction-whole-lesson/model.js`.
- Dollar formatting reuses `tools/_shared/primary-time-money.js`.
- New problem structures, sequences, player and stylesheet are shared from `tools/problem-representing-lesson/` by five wrapper pages.
- The existing standalone Primary Problem Solving, Bar Models and Whole-number practice tools are linked in Teacher notes and remain unchanged. This series authors lesson-specific structures rather than claiming to reuse the standalone generator’s entire question bank.
- Shell registration, bookends, teacher-owned discussion prompts and the compact catalogue link the series into the existing workspace.

## Verification

`tests/primary-problem-lessons.test.cjs` covers selected answers/units, changing reference wholes, the correct number and size of fractional parts, nine-phase/new-whole transitions, remainder interpretations, proposed-error diagnostics, forward story checks, bus minimum inequalities, seeded structural variety, exact arithmetic and strict KaTeX rendering across 350 seeds per practice mode.

The focused regression suite passes 48 checks, including the new problem model and the existing arithmetic/lesson contracts. The shared catalogue/bookend/discussion/practice-contract tests cover 65 lessons and twelve engines. Chrome checks exercise every teaching reveal, every explorer preset, all forty selected practice questions, fresh/original restoration, worked explanations, notes, auto-play, restart, reflection and responsive widths. Desktop views are checked at 1366 × 768. The library is checked at 1366/1280/1024/820 pixel widths; mobile retains accessible vertical scrolling.
