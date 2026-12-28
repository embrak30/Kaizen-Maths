# Trigonometry: five ready-to-teach sequences

Location: **Ready-to-Teach Lessons → Trigonometry**. Follows the existing ready-to-teach lesson standard. There are 126 stages across five linked sequences. Teachers select an appropriate entry point and divide the sequences across teaching periods; this is not a promise to cover the full range in five ordinary periods.

| Sequence | Route | Stages | Coverage |
| --- | --- | --- | --- |
| SOHCAHTOA | `#/classroom/sohcahtoa-lesson` | 25 | Similar triangles, reference-angle side names, all three ratios, missing sides in either position, inverse ratios, exact values and an acute cosine-to-sine problem |
| Sine rule and area | `#/classroom/sine-rule-lesson` | 26 | Opposite side-angle pairs, missing sides, half ab sin C, obtuse angles and the SSA ambiguous case |
| Cosine rule | `#/classroom/cosine-rule-lesson` | 22 | SAS sides, SSS angles, method selection, perimeter and dependent area calculations |
| Elevation and depression | `#/classroom/elevation-depression-lesson` | 28 | Horizontal references, heights, distances, depression angles, observer eye heights and two observation stations |
| 3D and mixed exams | `#/classroom/spatial-trigonometry-lesson` | 25 | Base and space diagonals, line-plane angles, angles with vertical edges, unknown heights and mixed triangle exam problems |

## Teaching experience

Each sequence starts with a prerequisite starter and a concrete opening problem. Concepts and examples are interleaved with partially completed solutions and independent practice, preserving the mathematical learning order rather than grouping all worked examples together. The sine-rule area formula is established before area practice. Each sequence follows the five-part progression: prerequisite knowledge; developing the idea; explicit worked examples; increasing independence; checking and reflecting. Includes four-question starters, questions before reveals, vertical worked solutions, misconception discussions, Good/Better/Best responses, selected examples and reproducible fresh practice. The projected workspace contains student-facing mathematics, questions and worked solutions. Learning goals for planning, pacing advice, reveal guidance and follow-up resource links stay in Teacher notes. Notebook key ideas, teacher notes, lesson map, Start, full screen and diagram enlargement remain available. Students work on paper. The existing 42-prompt Exit Ticket Choice Board provides reflective writing and a timer.

Diagrams and matching formula terms use blue for opposite/vertical, orange for adjacent/projection and purple for hypotenuse/sight line, where those roles apply. Non-right triangles use matching side labels and colours. The outer frame retains the shared calm classroom theme. Mathematical expressions use bundled KaTeX, including vertical fractions and inverse functions.

## Live manipulatives

- Similar-triangle scale and angle controls, with switchable reference angle and ratios that remain invariant under scaling.
- Adjustable sine-rule triangle showing the common side/sine ratio.
- SSA circle-and-ray construction showing zero, one or two valid triangles, including the tangent boundary.
- Included-angle cosine-rule explorer showing the acute/obtuse correction and Pythagoras at 90 degrees.
- Elevation/depression explorer distinguishing horizontal and vertical references.
- Adjustable cuboid dimensions and view, with a base diagonal, vertical plane and animated unfolding to a right triangle. Reduced-motion preferences are respected.

## Reuse and scope

The unit reuses the shared triangle renderer, the existing three-dimensional-trigonometry problem model, lesson support and reflective exit prompts. Optional side/angle colours and right-angle markers were added to the shared renderer. The spatial model accepts an optional seeded random generator. Existing default renderer and spatial generator outputs were compared against the previous source and remained unchanged.

This unit covers triangle trigonometry from introductory ratios through GCSE Higher and extension triangle problems. It does not claim to cover a full A-level trigonometry syllabus of identities, equations, calculus or trigonometric graphs.

Original exam-style questions and illustrative method/accuracy marks are Kaizen material, not official or endorsed exam-board questions or marking schemes. Access remains under the existing trial/membership arrangements. No database or payment changes were made. Lesson position and fresh-question seeds are held locally; this unit does not submit pupil answers or assign grades.

## Mathematical safeguards and verification

- Answers use actual displayed givens, with intermediate precision retained until final rounding.
- SSA excludes degenerate triangles, removes duplicate right-boundary solutions and retains both valid supplementary solutions.
- Multi-stage spatial and cosine problems carry full calculated values into subsequent steps.
- Automated tests cover geometry, ratio rearrangements, inverse answers, ambiguous cases, dependent calculations, seeded practice, mark totals and bundled mathematical typesetting.
- Browser checks traverse every reveal at 1366 × 768 and every stage at mobile width; no stage overflow was found. Fresh/restore controls, worked solutions, keyboard question tabs, diagram zoom, reflection and manipulatives were exercised. Additional tablet-width checks passed.
- The relevant mathematics regression suite passed 32 tests across trigonometry, angles, binomial, simultaneous equations and Pythagoras.

Implemented in the local project. Publication requires the normal deployment workflow.
