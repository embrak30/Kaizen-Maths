# Advanced Angle Challenges

Registered in the Geometry / Angles and Shape Geometry library at
`#/tools/advanced-angle-challenges`, with classroom route
`#/classroom/advanced-angle-challenges`. Linked from the Angles workbook
and existing challenge-card pack. Uses the site's existing trial/subscription
access rules; no database changes or new services.

Twelve parameterised families:

| Family | Connected methods |
| --- | --- |
| Crossing triangles | Two triangle sums and vertically opposite angles |
| Nested isosceles triangles | Equal bases, whole/part angles, another triangle |
| Internal bisectors | Triangle sum, halves, triangle at the incenter |
| Rhombus diagonals | Diagonal bisection, adjacent supplementary angles |
| Parallel line and bisector | Alternate angles, triangle sum, bisection |
| Cyclic quadrilateral and diagonals | Opposite supplementary angles, same-segment angles, subtraction |
| Semicircle and radii | Semicircle, adjacent angles, isosceles radii triangle |
| Two tangents | Radius/tangent perpendicularity, quadrilateral sum, centre/circumference |
| Tangent, chord and triangle | Alternate segment theorem, triangle sum, central angle |
| Intersecting chords | Triangle sum, vertically opposite angles, same-segment angles |
| Algebraic cyclic chase | Form and solve a linear equation, same-segment angles, adjacent angles |
| Spot the incorrect theorem | Correct the cyclic theorem, then complete the angle chase |

Each generated problem carries actual Euclidean coordinates, supplied angles,
explicit angle names, independent targets, reasons and calculations. Generation
ranges avoid degenerate triangles and unreadably small wedges. Rotation and
reflection change presentation without changing the reasoning. Mixed practice
chooses two different families; a selected family produces numerical variants.
The generator is a bounded collection of authored structures, not arbitrary
Olympiad geometry generation. Questions are original, not official exam items.

Two large questions by default, optional shared single-example mode. Answers and
worked steps reveal independently, with fixed-height solution panels to avoid
moving the page. The teacher guide opens separately. Angle text is kept off
straight edges; short leaders identify awkward positions, and an explicit named
angle key accompanies every question.

Uses the standard Worksheet Builder `generateProblem()` bridge. SVG presentation
attributes are self-contained and the bridge freezes styling for worksheets and
pupil tasks. This tool owns its mixed-pair generation rather than using the shared
mixed-set wrapper, while still using shared export, board persistence, capture,
and teacher-example features.

Both questions and their working boxes fit on one A4 page. The worked-solutions mode adds a second page with every step. These use vector SVG diagrams and the browser's Print / Save as PDF.
Browser headers/footers can be disabled for a clean page. Printing does not alter
the on-screen reveal state after the print dialog closes.

Validation: `tests/advanced-angle-challenges.test.cjs` checks 1,200 generated
problems against actual angles, equal lengths, bisectors, parallel lines, circle
radii, tangency, algebraic consistency and label/edge clearance. It also checks
independent reveal controls, print-state restore, family selection and portable
Worksheet Builder exports. Existing geometry tools and printable cards are kept.
