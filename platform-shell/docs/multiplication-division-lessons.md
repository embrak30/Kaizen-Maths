# Multiplication and division — five ready-to-teach lessons

Implemented locally on 29 December 2026. Location: Ready-to-Teach Lessons → Multiplication & division. Routes retain the existing Trial lesson access arrangement. No account, payment, database or pupil-task settings were changed.

## Sequence

1. `multiplication-groups-lesson` — **Equal groups and multiplication.** Build one equal group at a time; count in group-sized jumps; connect to a bar; distinguish a matching numerical total from a valid equal-groups model.
2. `multiplication-arrays-lesson` — **Arrays and connected products.** Reveal rows and columns, turn the same array, split a product into two partial products, explore bounded dimensions and generate fresh array practice.
3. `division-sharing-grouping-lesson` — **Sharing and grouping.** Distribute one object at a time among known recipients, form one complete known-size group at a time, connect each meaning to a bar and explain what the quotient counts.
4. `multiplication-division-facts-lesson` — **Connected facts and remainders.** Connect two products and two divisions, distinguish complete groups from leftovers, decide when an extra bus is needed, and discuss zero dividends versus zero divisors.
5. `multiplication-division-problems-lesson` — **Multi-step multiplication and division.** Work forwards and backwards through packs/donations/sharing, recover a pack count, compare “times as many”, and plan transport with adults and a remainder. Fresh sets also include cutting and regrouping ribbon lengths.

Entry spans primary equal-groups foundations through upper-primary challenges; choose the stage using prior knowledge. This is not a complete written long-multiplication/long-division course, nor a certified national-curriculum sequence. Larger written methods remain in the existing Multiplication Methods tool and can be developed as a later unit.

## Common lesson experience

Every opening uses the shared Getting Started page: date, two goals, four individually hidden answers and a controllable five-minute timer. Every new opening begins at the start. The ending uses Thinking About Thinking: nine blank coloured circles sampled from the existing 42 prompts and a writing timer.

Teacher facilitation stays in Teacher notes. Optional discussion routines are teacher-owned; only a chosen student question is projected. Students can speak, point, draw or work on paper. No pupil responses are collected or saved.

Next reveals a single step. Play advances reveals at 2.2-second intervals and stops at the current slide’s last reveal. Notes/navigation stop playback. Animations respect reduced-motion preferences.

## Representations and pacing

- Equal groups start as empty containers, then one group is filled per click. A supplied total is not shown as a pre-counted pile when the product itself is unknown.
- Sharing preserves the whole: every object moved into a group is removed from the unassigned pile. In non-exact sharing, only complete equal rounds are distributed and the remainder stays unassigned.
- Grouping makes one full group at a time. The number of containers grows with the groups formed, rather than displaying all unknown groups in advance.
- Arrays retain all objects when turned. Split-array examples preserve the original rows and separate two partial products. Classroom explorers keep both array dimensions at most six so a turned array remains clear.
- Multiplicative bars have equal-sized full groups. A remainder is shown as a shorter, separately outlined region, not another full group. Additive stages reuse the existing additive part-whole model.
- General bar stages reveal the whole, partitions, known values, unknowns, calculation, result and check separately. Multi-step problems create a new model for every calculation. Earlier results retain their own units: for example, pencils → packs and pupils → people → buses.

A remainder uses complete-whole-object interpretation. Sharing prompts with a remainder explicitly prohibit splitting the objects and ask about leftovers. In transport problems the remainder can require another vehicle. Division checks use dividend = divisor × quotient + remainder; zero divisors are rejected.

## Fresh practice and solutions

Each practice slide has four questions, one displayed at a time. Each question has its own model steps, hidden final answer and a complete worked-solution dialog. Fresh generation resets the model and answer; Original questions restores the planned set. Multi-step sets contain four distinct structural families rather than only changed numbers.

Answer units follow the story. Stickers per child, bags, packs, metres and buses are not interchangeable. Intermediate result strips use each calculation’s unit, not the final answer’s unit.

## Reuse

- `tools/_shared/primary-manipulative-model.js`: existing counter primitives and primary models.
- `tools/fraction-whole-lesson/model.js`: existing straight-edged proportional bar primitive and seeded random generator.
- `tools/addition-joining-lesson/model.js`: existing additive calculation records and bar model for addition/subtraction stages inside mixed problems.
- Existing shared bookends, timers, reflection bank and teacher-owned discussion support.

These dependencies are reused without changing how the existing tools explain their own working. Teacher notes link to the standalone manipulative tray, Area Models, Multiplication Methods, Bar Models and Whole-number Practice.

## Verification

Unit checks cover calculation validity, zero factors, rejected zero divisors, remainder bounds, distinct sharing/grouping answer units, conservation of objects at every concrete step, turned-array counts, multi-step fixtures with intermediate units, seeded fresh sets, strict KaTeX rendering and route/support dependencies. Browser checks cover every authored reveal, selected practice model steps, full solutions, explorer boundaries/presets, fresh/original restoration, notes, restarting/reloading, reflection, desktop overflow and 390/820px widths. Production deployment and a classroom teacher review remain separate steps.

Final local checks: all 36 relevant tests passed, including the existing counting and additive regressions. Browser checks passed every authored reveal and selected practice/model stage across all five lessons, with no desktop overflow. Turned arrays were checked inside their panel during animation, and sharing/grouping retained every object. All 50 lesson links remain discoverable; the expanded index fits the tested desktop/tablet sizes. Remainder notation was visually inspected at desktop and mobile widths.
