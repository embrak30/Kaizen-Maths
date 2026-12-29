# Time, money and measurement lessons

Local pilot, 29 December 2026. Registered under **Ready-to-Teach Lessons → Time, money & measurement**. Five trial-access lessons; no access, subscription, database or production configuration changes. Not yet deployed.

| Lesson | Route | Progression |
| --- | --- | --- |
| Reading clocks | `#/classroom/clock-reading-lesson` | Hour hand, half past, quarter to, individual minutes, nearly the next hour; adjustable hour/minute clock. |
| Elapsed time and schedules | `#/classroom/elapsed-time-lesson` | Duration, finishing time, working backwards and crossing midnight using time-line jumps. |
| Dollars, cents and change | `#/classroom/dollars-change-lesson` | Count values, compare coin counts with value, total costs, equal prices and change. |
| Reading measuring tools | `#/classroom/measuring-tools-lesson` | Align a ruler at a non-zero start, count scale intervals, read a weighing scale and jug, choose the correct protractor scale. |
| Multi-step time, money and measurement | `#/classroom/time-money-measure-problems-lesson` | Outing schedule, shopping budget, read/add/share liquid, cut/trim/group ribbon and reverse departure time. |

## Classroom experience

Every opening has four individually hidden prerequisite answers, two objectives, the date and a controllable five-minute timer. Every new opening starts at the beginning. Every ending uses the established nine-circle Thinking About Thinking selection from the existing prompt bank. Teacher guidance, optional discussion routines and links to the source tools stay in Teacher notes. Only a teacher-selected question is projected in the discussion dialog.

Questions precede supporting models. Clock faces, money pieces and measurement readings remain visible as essential question data. Reveals identify the scale or whole, intervals/parts, known and missing quantities, calculation, result and check. Time-line hops are revealed one at a time. Instrument placement, loading and scale movements interpolate between stages using the shared drawing model; reduced-motion mode reveals immediately. Multi-step questions draw a new model for each stage and carry the result **with that stage’s unit** into the next stage. Instrument and clock diagrams can be enlarged without unlocking answers.

Each lesson includes two four-question practice sets with independent model controls, hidden answers, full worked solutions, fresh questions and restoration of the original set. Selected teaching examples remain fixed. The first four lessons also have an example explorer. Students work on paper or respond orally; no pupil answers or personal data are collected.

## Shared code and correctness

- `tools/_shared/primary-time-money.js`: the existing playground clock and teaching-money renderer, extracted for reuse. Defaults preserve the playground appearance and its existing currencies. New lessons deliberately use generic **$** teaching money, not real banknotes or country-specific labels.
- `tools/measurement-explorer/drawing.js`: the existing explorer drawing functions, extracted as a shared renderer. The original controller keeps its explanations, parameters, animations, alignment and dragging. Lesson-only compact views and larger numerals are opt-in.
- `tools/clock-reading-lesson/model.js`: typed clock, time-line, money, instrument and arithmetic stages. Money uses whole integer cents; time uses whole minutes. Clock hour hands move between numerals. Time-line directions and next-day labels are explicit. Length is end reading minus start reading. Equal intervals are counted, not tick marks.
- `tools/clock-reading-lesson/series.js`, `lesson.js`, `lesson.css`: five authored lesson sequences and their shared player, extending the established primary lesson frame and additive/multiplicative bar models.
- Five wrapper pages, shell registration, compact catalogue, shared bookends and optional teacher-discussion bank complete the links.

The course is a primary pilot with upper-primary extensions, not a curriculum certification. Simulations supplement practical measuring. A 12-hour clock alone does not establish AM/PM. Finish/start calculations use labelled time-line arrows rather than decimal addition to time notation. Money results are displayed as dollars and two decimal places. Changing units at a later stage never relabels earlier measurements.

## Validation

`tests/time-money-measure-lessons.test.cjs` covers all 720 hour/minute positions, exact cents and denominations, forward/backward minute conservation including midnight, non-zero rulers, both scale ranges, multi-stage units and deterministic practice across 150 seeds per mode. It renders all sampled equations with strict KaTeX and checks drawings for invalid values.

The new tests and existing counting, addition/subtraction, multiplication/division, measurement, library, bookend and thinking-routine tests pass (44 checks). Browser checks cover every selected reveal, all four practice questions and all explorer presets, answer/solution controls, new/original questions, notes, zoom, auto-play, restart, reflection and responsive widths. Original measuring-tool and playground regressions are checked separately. Classroom review remains advisable before wider use.
