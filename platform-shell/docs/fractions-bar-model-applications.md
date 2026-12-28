# Applied fractions: reasoning with bar models

Location: **Ready-to-Teach Lessons → Fractions · Bar Model Problems**.

Four linked sequences, each with eight lesson stages:

| Sequence | Route | Selected examples |
| --- | --- | --- |
| Quantities and the whole | `#/classroom/fraction-quantity-lesson` | 2/5 of 30 pupils; 3/4 of 8 L; 3/5 is 18 stickers, find the whole; a half is 18 m, find a quarter |
| Increases and decreases | `#/classroom/fraction-change-lesson` | 24 cm increased by 1/3; 45 m decreased by 2/5; reverse a 1/4 increase to $60; reverse a 1/5 decrease leaving 64 L |
| Groups and equal sharing | `#/classroom/fraction-groups-lesson` | 5½ m cut into 2/5 m lengths; thirds in 2½ m; 3/4 kg shared among three; 2½ L shared into five portions |
| Multi-step problems | `#/classroom/fraction-problems-lesson` | Two sequential fractional uses of 48 stickers; reconstruct an original collection from a remainder of 24; find 2/5 of 30 cards then share among three; sequential uses of flour |

These complement the five introductory fractions lessons and the multiplication/division extension. Teachers may spread each sequence over several periods. No existing tool or lesson is replaced.

## Problem first, bar throughout, formal logic at the end

Single-stage problems have six controlled model reveals after their written opening:

1. Draw the whole bar and label what it represents.
2. Divide it into appropriate equal parts.
3. Mark known and wanted parts, retaining question marks where values are unknown.
4. Use the known amount to establish a unit value or preceding quantity.
5. Rebuild the wanted amount, new total, original whole, group count or final remainder.
6. Summarise the reasoning with a formal calculation and contextual interpretation.

Multi-step problems use eight reveals. The first calculation is completed before a dedicated reveal draws a separate bar for the intermediate quantity. Only the following reveal divides this new bar, before the next calculation. The first bar stays visible as a reference. Remainder problems use the remainder as the new whole; sharing problems use the selected amount; reverse problems draw a separate original whole after reconstructing the later quantity.

The context remains visible while the bar is developed. The working panel retains the current and preceding mathematical lines, with Back available for earlier steps. Teacher guidance is in separate notes. Students explain, sketch and work on paper; no online answer collection is added.

## Conceptual details

- A bar represents the actual whole quantity in the problem; this can itself be fractional, such as 3/4 kg.
- Fractional increases append copies of original-size units. Decreases move removed units away without stretching them. Reverse changes use the correct known part count to reconstruct the original.
- Missing-whole models label only the known fractional span until the unit value has been established.
- The second fraction of a remainder uses that remainder as its whole, explicitly bracketed. Reverse problems work backwards through the second relationship and then the first.
- Grouping distinguishes physical leftover measurement from a fraction of a divisor-sized group. The 5½ m ribbon example produces 13 complete 2/5 m pieces and 3/10 m left. The exact quotient is 13¾ groups, not 13¾ complete pieces.
- Known half-to-quarter and other known-fraction-to-target problems use common equal units without assuming the whole is already known.
- Bar partitions, copies and removed pieces preserve proportional lengths. Dense fractional unit labels use a separate unit-value label rather than crowding every small cell. Coloured parts have contrasting value text.

## Fresh practice and exact bar working

Every practice set has three independently selected problems, New questions, Original questions, optional bars and hidden answers. **Bar-model working** opens the exact generated problem in a dialog, starting from the question. Draw, divide, mark, find a unit, rebuild and explain controls use the same renderer as the lesson. Back, Replay and Problem first revisit the sequence. Animations respect reduced-motion preferences.

Contexts and quantities vary across tanks, recipes, deliveries, plant heights, prices, ribbon lengths, stock portions and sharing. Count-based selected examples retain whole-number counts. Measurements use exact rational arithmetic; change calculations use the original amount, and group remainders retain the measurement unit. Price examples use $.

## Implementation and safeguards

Shared new code is in `tools/fraction-quantity-lesson/{model.js,bars.js,lesson.js,dialog.js,lesson.css}`. The other three routes have thin wrappers loading those assets. Uses the existing fraction lesson engine, question-first support, bar styling, exact gcd/lcm helpers and local progress/practice storage. The existing opt-in animated-working button accepts a descriptive label for this unit.

App registration, Numbers grouping and the four-link lesson-hub entry are in `app.js`. Teacher notes link to the existing bar-model, fraction and visual-methods tools. Access retains trial/membership arrangements. No database, payment, authentication-policy or pupil-record changes.

Tests: `tests/fraction-quantity-lessons.test.cjs` covers exact selected answers, generated quantities, reverse relationships, group remainder conservation, quotient units, mathematical typesetting and question-first worked stages. Browser checks cover every selected reveal, fresh/original sets, hidden answers, exact-problem dialogs, desktop overflow and mobile/tablet widths.

Saved locally. Publication uses the usual deployment workflow.
