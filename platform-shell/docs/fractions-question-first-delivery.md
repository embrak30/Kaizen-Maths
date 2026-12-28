# Fractions unit: question-first delivery

Applies to all five ready-to-teach fractions lessons (98 lesson stages). This revises the presentation sequence; the mathematical generators, exact answers and unit-piece quantities are retained.

## Default teaching flow

1. Present the written problem, with stacked fraction notation when the fractions are given.
2. Reveal the whole bars and shaded amounts.
3. Reveal the equal-part boundaries.
4. Develop the original reasoning, renaming or calculation in its existing reveal steps.
5. Reveal the answer when the teacher chooses.

Examples: compare 2/5 and 4/5 before seeing their bars; consider 1/2 = ?/4 before subdivision; read 2/5 + 1/5 before joining the pieces. Ordering stimuli retain the original unsorted order. Naming tasks do not print the fraction that pupils are supposed to identify: the diagram supplies their data after the question is read.

The shared engine adds the opening model reveals around the existing content. Unsplit-whole introductions keep their original partitioning/shading steps rather than inserting a duplicate partition stage. Interactive stages open with a written problem, then expose the existing teacher-operated controls.

## Fresh practice

Practice opens with the task and any unsolved fraction givens. The model space stays reserved for layout stability. Show bars reveals the shaded amounts; Show equal parts adds the boundaries. Hide bars restores the question view. Answers remain independently controlled so teachers can also use a question for unsupported practice.

New questions and Original questions reset the model and answer reveals. Switching question tabs preserves each question's display state. Hidden models are excluded from enlargement and marked inert/hidden for accessibility. An enlarged unpartitioned bar does not inadvertently reveal its boundaries.

## Live manipulatives

- Equal-parts and construction tools retain their explicit splitting controls.
- Equivalent-fraction bars initially withhold partition boundaries. Split each part, Group back or Show names introduces the appropriate parts.
- Comparison bars initially withhold boundaries until the wholes are aligned; optional common parts and halfway guides remain available.
- The Snap-based operation board starts with unpartitioned shaded amounts. Check units or Rename pieces introduces actual unit tiles before joining/removing.

The existing addition inventory, subtraction rules, dragging, keyboard controls, Undo, Reset and exact common units are unchanged.

## Files and safeguards

`tools/fraction-whole-lesson/question-first.js` contains authored symbolic questions, practice-stimulus selection and presentation-plan rules. The common fraction lesson engine applies the reveal offset while rendering the original content with its original reveal index. The original source steps and generated mathematics remain authoritative.

Shared fraction styles reserve model space and control hidden boundaries. All five wrappers load the shared question-first delivery module. The equivalence, comparison and operation boards defer initial partitions until a teaching action. App/asset cache versions are refreshed.

Progress uses a new local presentation-version key so old reveal positions are not interpreted as different steps. No account data, database schemas, payments or access permissions change. Teacher guidance remains in Teacher notes. No PDF or original standalone Fraction Snap code is changed.

Checks cover authored formula rendering, unresolved stimuli, visual-naming answer protection and reveal-plan rules. The five mathematics suites remain passing. Browser checks traverse the full desktop reveal sequence, fresh/restore controls, staged model display, live partition actions, mobile/tablet widths and static enlarged diagrams.
