# GCSE Algebra: ready-to-teach course pilot

Implemented locally, 30 December 2026. **Not deployed.** Find it under Ready-to-Teach Lessons → GCSE Algebra course. This is a teacher-led classroom course, not a new pupil-portal enrolment or automatic assessment system.

## Structure

The original nine units contain four course lessons each. The expanded Quadratics pathway adds ten routes in three further short catalogue units. There are now 46 course lessons: 45 new routes and the existing simultaneous-equations elimination lesson. A focused 18-lesson Quadratics pathway links the relevant lessons in four teaching parts, each containing at most five lessons. The catalogue retains that existing lesson in its original topic, and the course map links it without creating a duplicate tool. The new algebra topic uses a compact unit selector rather than nine rows of tabs.

| Unit | Lessons |
| --- | --- |
| Language, powers and substitution | Like terms; products/index laws; negative-input substitution; formula inputs |
| Expanding and factorising | Single brackets; double brackets; common factors; quadratic factors |
| Equations and changing the subject | Inverse equations; both sides; brackets; linear formulae |
| Inequalities, structure and proof | Linear inequalities; negative multipliers; repeated subjects/powers; proof |
| Quadratics and solution sets | Factorised solutions; completing the square; quadratic formula; quadratic inequalities |
| Sequences and functions | Linear nth terms; quadratic nth terms; function notation; composite/inverse functions |
| Graphs and connections | Gradient; line equations; quadratic graphs; cubic/reciprocal families |
| Algebraic fractions | Simplification; products/quotients; sums/differences; fractional equations |
| Connected problems | Existing linear systems; line/quadratic intersections; iteration; forming contextual equations |

Foundation → Higher labels indicate intended progression and support teacher choice. This is an initial generic GCSE teaching sequence, not a claim of exhaustive coverage or formal endorsement by an examination board. The detailed Quadratics pathway now includes monic, fractional and positive non-monic completed-square forms, a formula derivation, error analysis and contextual equations. See `docs/quadratics-teaching-pathway.md` for the sequence and boundaries. The reciprocal/cubic lesson defines both families and practises reciprocal outputs and restrictions; it is not a full graph-transformations unit. Some lessons intentionally combine related ideas and can take more than one teaching session.

## Lesson experience

Every new lesson has a four-question prerequisite check, objectives, date and five-minute timer; question-first definitions, keywords and contrasting examples; selected worked examples with slow independent reveals; four-question practice with new/original-set controls and separately controlled answers; worked solutions with Back/Next/Reset/Complete; a notebook takeaway; and the shared Thinking About Thinking page. All openings restart at Getting Started. Teacher guidance is in Teacher Notes. Questions are displayed for students and work is done on paper.

Early symbolic structures have canonical x-tile, distribution/area and balance models. Graph questions retain diagrams from their original generator; course-specific quadratic/reciprocal models add graphical reveals. Enlarge diagram opens the exact current illustration. The course map and unit links use the normal top-level classroom routes, preserving the workspace shell.

## Generator reuse and access

`source.js` loads the existing same-origin source tool and uses its **existing `KaizenWorksheet.generate` API**, including its portable diagram/working normalisation. For the other algebra lessons, the source must confirm its existing access guard as allowed before generation begins. The fifteen enhanced quadratic lessons use a shared, purpose-built teaching model for both selected examples and fresh practice so the visual frames and algebra agree. No trust bypass or permission exception was added. A temporary seeded random function is restored in `finally`; the worksheet adapter restores the source level/type. Original practice is retained and a fresh set must differ from the current set; each set avoids duplicate question/answer pairs.

Source tools: Simplification, Substitution, Bracket Expansion, Common-Factor/Advanced Factorisation, Quadratic Factorisation, Linear Equations, Changing the Subject, Inequalities, Quadratic Equations, Sequences, Functions, Straight Lines and Algebraic Fractions. These original tool implementations remain unchanged.

`model.js` provides bounded course-specific powers, proof, square-completion, quadratic-inequality/graph, reciprocal, nonlinear-system, iteration and ticket-price problems. Source-generated procedures retain their existing explanations; the course does not silently rewrite upstream methods. A failure to load an authorised source produces an explicit retry message; the existing starter, definitions, lesson map and teacher links remain available.

No database, payment, subscription, school licence or pupil progress schema changes were made. New routes use the existing Trial access category.

## Validation

Automated checks cover course structure, entry points, strict typesetting, deterministic custom questions, identities, system solutions, inequality intervals, unrounded iteration and contextual answers. The existing lesson, practice, bookend and discussion tests also run against the expanded 130-entry catalogue.

`scripts/check-algebra-course.cjs` runs local-only browser checks with an explicitly fake authorised session. It checks all new routes, mathematical reveal states, original/fresh practice, solution controls, keywords and restart. Desktop, mobile and projector checks identified and resolved long contextual text and iteration spacing. Focused projector rechecks cover final pool/layout refinements.

The legacy `tool-access-slugs.test.cjs` could not run in this environment because its optional jsdom runtime was missing. The production guard source is unchanged; the course's source loader explicitly waits for the existing allowed state. No production deployment is included.

Teacher classroom review remains appropriate before wider rollout, especially pacing, mixed-attainment entry points, upstream generator working and graph readability on the actual projector.
