# Counting and place value — first series

Implemented locally on 29 December 2026. Four teacher-led early-primary lessons, broadly Grades 1–3; entry depends on prior knowledge rather than age alone. This is a conceptual counting and two-digit place-value sequence, not the whole primary number curriculum.

## Location and sequence

Ready-to-Teach Lessons → Counting & place value. Each route is also registered in Teaching Tools, with the same Trial access as existing ready-to-teach lessons.

1. `#/classroom/counting-collections-lesson`: one-to-one counting, cardinality, conservation under rearrangement, one more, zero, a counting mistake, adjustable collections, selected/fresh practice and an independent check.
2. `#/classroom/comparing-quantities-lesson`: more/fewer/equal, matching, spacing misconception, comparison symbols as an optional extension, multiple ways of equalising groups and practice.
3. `#/classroom/making-ten-lesson`: complementary parts of ten, full/empty spaces, teen numbers, an adjustable frame, make-ten addition and practice.
4. `#/classroom/tens-ones-lesson`: select ten individual units, line them up, form one ten, read two-digit numbers, compare reversed digits, zero as placeholder, unbundle/regroup and cross a decade boundary.

## Shared representations and controls

`tools/_shared/primary-manipulative-model.js` supplies the original Primary Maths Manipulatives tray and the new lessons with the same counters, ten-frame markup and base-ten blocks. The tray’s base-ten, counter and frame render functions delegate to it. Its other modes remain intact. Seeded practice and grouping displays live alongside the common primitives; no existing pupil task/export format is changed.

Each lesson uses the common Getting Started opening with four hidden-answer prerequisites, date, two goals and a controllable five-minute timer. Every new opening starts at slide zero. The ending uses the existing 42-question reflection bank, nine blank colour choices and writing timer.

Next reveals a single mathematical step. Play steps advances reveals every 1.8 seconds and stops at the end of the current slide; teacher notes, navigation and restart stop playback. Animations respect reduced-motion preferences. Counting objects can be clicked in the next counting order. Explorers have bounded number inputs and separately hidden totals. Practice presents one question at a time, with separate model and answer/reasoning controls, fresh generation and restoration of the selected set. Students respond orally, by drawing or on paper; no online pupil records are created.

Teacher facilitation and optional discussion questions stay in Teacher notes. Only a teacher-selected question is projected. Mathematical questions and explanations remain student-facing.

## Scope and next steps

Addition/subtraction, broader hundreds/thousands work, digit ordering beyond two digits, number-line magnitude, rounding and decimals belong to later series. These four lessons do not claim a complete national-curriculum or exam-board course.

## Verification

- Unit checks cover all base-ten values 0–999, frame counts 0–20, seeded practice arithmetic/variation across four modes, KaTeX validity at every authored reveal and shared renderer use.
- Browser checks exercise every lesson stage, hidden answers, model/solution reveals, selected/fresh restoration, teacher notes, reload/restart, reflection, 390/820px widths and the original tray’s three delegated modes.
- Desktop content reserves reveal space. Mobile allows vertical scrolling rather than clipping teaching content. Production deployment and a classroom teacher review remain separate steps.

## Maths-formatting audit — 29 December 2026

Checked all four lessons, including every authored reveal, all four starter sets, selected practice, sampled fresh-practice text (1,000 seeds per mode) and the adjustable-model displays. The previously corrected exchange remains `10 ones = 1 ten`; no additional broken mathematics formatting was found. New regression checks compare the complete set of authored equations against their intended notation and reject unintended JavaScript control characters, stray commands and replacement characters. KaTeX’s source annotations are intentionally excluded from visible-text checks.

Local Chrome checks passed for all 39 lesson pages/stages and their reveals, with no desktop overflow, raw commands or KaTeX errors. The exchange was visually inspected at desktop and mobile widths. All 21 relevant unit tests passed. This audit does not certify production deployment or every possible future generated set.
