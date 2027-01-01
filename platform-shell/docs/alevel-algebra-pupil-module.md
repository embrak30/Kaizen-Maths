# A-level Algebra and Functions — teacher-led lessons

Scope corrected on 1 January 2027: this is a ready-to-teach classroom series, not a pupil course. The premature A-level pupil integration has been removed. The original Angles pupil-course API, renderer and styles have been restored; no database rollback or other production SQL has been performed.

## Open the lessons

Ready-to-Teach Lessons → A-level Algebra and Functions → Algebraic foundations:

1. `#/classroom/alevel-algebra-foundations-lesson` — Rational indices and algebraic powers.
2. `#/classroom/alevel-surds-lesson` — Surds and rationalising denominators.
3. `#/classroom/alevel-exact-algebra-lesson` — Exact algebra and connected exam practice.

These use the same classroom route, access settings and lesson catalogue as existing topics. Each opens the lesson directly, with links to all three lessons. The old A-level course bookmark redirects to lesson 1.

## Lesson structure

- Getting Started: four prerequisite questions, date, objectives and five-minute timer.
- One question-first kickoff, followed by precise definitions and non-examples.
- Selected teaching examples with slow cumulative vertical reveals. Earlier lines remain visible in reserved space.
- Single-problem guided practice with fresh problems, restoration of the original example and a reproducible problem reference.
- Individual answers and complete vertical worked solutions in a separate dialog.
- Error analysis, notebook key ideas and the existing nine-colour Thinking About Thinking reflection.
- Teacher guidance in a separate notes dialog.

Existing P2.1/P2.2 student PDFs and the exponents/surds tools remain linked. The shared lesson model provides curated examples and fresh practice. Suggested marks are Kaizen guidance, not an official Pearson scheme.

No pupil join codes, enrolment, saved pupil records, teacher checking forms or calls to the pupil-course API are part of these lessons. Students simply work on paper while the teacher projects the lesson. Every new opening begins at Getting Started.

## Database

The previously supplied `20261231_alevel_pure_courses.sql` is retained as a historical setup file because it may already have been applied. It is not required for these classroom lessons. Existing course tables and records are left alone. No further SQL is needed for this change.

## Checks

`node tests/alevel-algebra-module.test.cjs` validates 3,000 reproducible generated questions with strict KaTeX and independent checks of index values, surd sums and substitution solutions. Browser checks cover the catalogue links, lesson navigation, cumulative reveals, fresh practice, teacher notes, responsive layout and absence of pupil-course network requests.

## A-level retrieval and challenge pacing

The latest revision replaces the extended base/index and elementary-law teaching sequence with a short four-question retrieval starter and one compact refresh page in each of the three lessons. The next page poses an application challenge. Core questions cover combined multivariable index laws, disguised quadratics using fractional powers, conjugate sums, domain restrictions and extraneous roots in surd equations. The lesson map retains separate, cumulative worked examples and fresh practice with exact solutions and illustrative marks. Basic terminology is assumed; targeted reminders belong in teacher notes. The detailed vertical working and same-page solution boxes are retained.

Guided-practice update: all twelve A-level classroom lessons, including the three binomial lessons, display one practice problem at a time. New problem resets the working; Reveal next line, Show full working and Hide working preserve the same question and earlier revealed lines. Four-question retrieval starters remain unchanged. Internal generator banks retain their coverage; no worksheet or pupil-module behaviour changes.
