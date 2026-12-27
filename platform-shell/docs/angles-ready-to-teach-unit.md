# Angles: five ready-to-teach lesson sequences

Location: **Ready-to-Teach Lessons → Angles**. These five linked sequences follow the [ready-to-teach standard](ready-to-teach-lesson-standard.md), with 111 stages across the unit. Teachers choose an appropriate entry point and can split or extend the sequences across teaching periods; this is not a claim that the entire primary-to-GCSE range fits into five ordinary class periods.

## Lesson 1 — Angle facts (19 stages)

Route: `#/classroom/angle-facts-lesson`

Turns, classification (including reflex/full turns), protractor scales, arm-length invariance, straight-line and point totals, vertically opposite angles and algebraic angle sums. Manipulatives let the teacher change a ray’s direction and arm length, show a protractor, or rotate and divide a straight angle.

## Lesson 2 — Triangles and quadrilaterals (27 stages)

Route: `#/classroom/triangle-angles-lesson`

A moving-corner explanation of the triangle angle sum; isosceles, equilateral and right-triangle properties; exterior angles; quadrilateral totals; algebraic triangles/quadrilaterals; nested triangles, a rhombus and its diagonals, and internal bisectors. Two selected triangle angles can be varied; rigidly rotated/transferred copies of the three corner sectors join on a straight line. The selected angle ranges keep the triangle nondegenerate.

## Lesson 3 — Parallel-line angles (20 stages)

Route: `#/classroom/parallel-angles-lesson`

Corresponding, alternate interior/exterior, co-interior/co-exterior, two/three marked parallel lines, algebra and a linked triangle/bisector challenge. The tilt explorer changes the actual lower-line direction: corresponding angles coincide only when the lines are parallel. Generated questions rotate/reflect without rotating the text.

## Lesson 4 — Polygon angles (19 stages)

Route: `#/classroom/polygon-angles-lesson`

Build an n − 2 triangle fan, use interior sums, walk exterior turns, find regular interior/exterior angles, reverse the method to find the side count, and solve irregular/algebraic examples. Reverse side-count problems show only a single vertex, so the answer is not given away by counting a fully drawn polygon. The fan supports n = 3–10; regular-angle practice uses side counts with exact integer angle values. Irregular examples use genuine convex cyclic polygons whose angle labels match their geometry. The distinction between total sum and equal individual angles is explicit.

## Lesson 5 — Circle theorems and mixed exam practice (26 stages)

Route: `#/classroom/circle-angles-lesson`

Centre/circumference, semicircle, same segment, cyclic quadrilaterals, tangent/radius and alternate segment. Extend to reflex central angles, diameters and radii, two tangents, connected triangle arguments, algebra and mixed GCSE-style exam questions. The circle explorer moves the circumference vertex within the same segment, varies the central angle and optionally adds a radius to expose isosceles triangles.

Reflex central angles use an explicit reflex arc; a minor arc is never labelled with a reflex value. Original mixed exam questions have illustrative method/accuracy marks, not official or endorsed exam-board schemes.

## Classroom experience

Every sequence includes a four-question prerequisite starter, questions before reveals, explicit vertical working, contrasting/error-diagnosis questions, Good/Better/Best responses, selected and fresh practice, a mathematical final check, and the existing 42-prompt reflective exit board with writing timer. Students write on paper. This is not a pupil assessment or grading service.

Diagram practice presents one large question at a time, with Question 1/2 tabs. Answers are independently hidden and space is reserved for them. Fresh questions and the return-to-selected control stay in the lesson. The Diagram button enlarges the currently visible diagram without revealing an answer. Start, Back, Next, lesson map, notebook key ideas, teacher notes and full-screen controls remain available. Reduced-motion preferences are respected.

Colour roles are given angles (blue), intermediate angles (orange), requested values (purple) and final answers (green). Manipulatives label their own parts explicitly (for example a/b/c in the triangle rearrangement). Conditions, angle arcs, named vertices and stated relationships accompany colour. For algebraic angle expressions, x can be a unitless parameter; a degree sign is used only when the answer is an angle.

## Reuse and access

- `tools/angle-facts-lesson/model.js` adapts the existing Missing Angle, Parallel Angle, Circle Theorem and Mixed Angle Challenge engines.
- `lesson-data.js` contains the five teaching sequences; `explorers.js` contains the interactive visualisations; `lesson.js` supplies the common lesson controls and reveals.
- The existing missing/parallel diagram helpers gained an optional `withOrientation` function. It saves/restores their counters so deterministic lesson diagrams do not alter the original generators’ normal orientation sequence.
- Each lesson has a separate registered route and entry in the existing geometry topic group. The ready-to-teach hub and inter-lesson links connect all five. Existing generators and workbooks stay in place.
- Trial/member permissions and the existing classroom access guard are retained. The browser stores only lesson position and fresh-question seeds, not pupil responses.

## Validation

`tests/angle-lessons.test.cjs` checks numeric/algebraic sums, reproducible diagrams, actual geometric angle measures for triangles/polygons/circles, parallel relationships, parameter substitutions, exam mark totals and preservation of the original diagram counters. Browser checks cover every stage/reveal at 1366×768, fresh/selected sets, independently hidden answers, keyboard-accessible question tabs, full working, enlarged diagrams, reflection and mobile widths. Manipulative controls and varied fresh seeds are checked separately.
