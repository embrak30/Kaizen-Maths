# Lesson introductions and classroom layout review

30 December 2026. Scope: the 85 currently catalogued ready-to-teach lessons across 19 topic groups. This review distinguishes implemented layout repairs from a proposed teaching-template change. The approved introduction and vocabulary structure is now implemented locally across all 85 lessons. The original Similarity/Transformations pilot and historical findings are recorded below; see `docs/lesson-concepts-rollout.md` for the subsequent 75-lesson rollout.

## Findings from the existing lesson structure

All 85 lessons use the common Getting Started opening with prerequisite questions, learning goals, date and timer. The shared normaliser then retains each lesson's authored content and adds the Thinking About Thinking ending. It does not require an opening concept problem, a precise projected definition or a vocabulary stage.

Some individual lessons already introduce concepts: simultaneous equations includes “What are simultaneous equations?”; Pythagoras identifies the hypotenuse; the similarity lesson asks what makes shapes similar; early fractions tests equal and unequal parts. These should be retained and brought into alignment with agreed wording. A missing shared requirement does not mean every lesson contains no definitions.

Teacher notes, key-idea pop-ups and prerequisite questions also contain useful language, but do not guarantee that students encounter a complete definition in the main sequence. The latest series can move rapidly from the starter into solving an example. This is a teaching-design gap as well as a vocabulary gap.

## Implemented layout repairs

The area SVG used a grid item's automatic minimum, so a nominal 310 px display could contain a roughly 358 px SVG. Some comparison diagrams and labels extended beyond their boxes. Area, volume and related similarity players also displayed two authored working steps in a fixed-height panel; some combinations overflowed internally even when the outer page appeared to fit.

Changes apply to fifteen area/perimeter, volume/surface-area and scale/similarity lessons:

- Constrain SVG viewports and comparison-grid rows to their measured display boxes, without clipping off labels or changing shape geometry.
- Reserve the complete half-turn movement envelope for copied triangles, including intermediate positions rather than only the starting and finishing outlines.
- Show one complete authored step per reveal. Back and the complete-solution view retain the full sequence; question data, methods, answers and step counts are unchanged.
- Add an opt-in shared mathematical layout helper for these engines. It stacks separate comparisons, long boundary sums and plan-scale references vertically. It does not alter the default mathematics renderer used by other lessons.
- Put independently hidden answers alongside controls when the available width permits, retaining their allocated space when hidden. Smaller stacked layouts can scroll vertically while keeping diagrams and mathematics within their panels.
- Add browser checks for the actual diagram/text bounds, inner working panels and mathematical scroll widths, not only the outer page.

## Validation and limits

- 79 focused checks pass across shared formatting, mathematical models, the lesson library, practice consistency and bookends. Motion checks sample the full triangle turn in every generated orientation and intermediate area/volume polygon positions.
- Browser checks pass for all fifteen affected lessons and 1,664 selected/practice/explorer states at 1366 × 768 and 390 × 844. Tablet checks at 1024 × 768 also pass. Mobile layouts allow vertical scrolling rather than compressing the mathematics to desktop proportions.
- The reusable local-only browser check is `scripts/check-classroom-lesson-layout.cjs`. Supply `KAIZEN_PLAYWRIGHT_MODULE` if Playwright is outside normal module resolution; optionally set `KAIZEN_BROWSER_PATH`, `KAIZEN_LAYOUT_WIDTH`, `KAIZEN_LAYOUT_HEIGHT` and `KAIZEN_LAYOUT_REPORT`.
- These are local code repairs, not a production deployment. The checks cover the sampled lesson states and generated model cases, not every possible random question on every device.

## Agreed teaching sequence — pilot implementation

Keep the agreed Getting Started and Thinking About Thinking pages. Within the main lesson use:

1. **Opening problem.** A short visual question that creates a reason to learn the idea. Students can offer observations, predictions and approaches before seeing a method.
2. **Explore and notice.** Manipulate the picture, compare cases and bring out the essential property.
3. **Name and define.** Reveal the precise mathematical term and definition, attached to the part of the picture it describes.
4. **Check the meaning.** Compare an example and a carefully chosen non-example; ask which condition matters.
5. **Use the language.** Continue into the existing slow worked examples, guided/fresh practice, independent work and reflection.

Introduce only a few new terms at a time—typically three to five, fewer for younger learners. Avoid a glossary wall at the start. Definitions should appear in the main sequence when first needed, then be available from a compact Keywords control for later recall. A short copyable takeaway can be revealed when the teacher chooses.

Teacher explanations, suggested responses, background and pacing stay in Teacher notes. Student screens contain the problem, questions, diagrams, agreed definitions and mathematics.

## Example pilot: similarity

**Opening task:** show an original rectangle and two proposed copies. In one, both independent lengths use the same multiplier; in the other, only one direction changes. Ask: “Which copy preserves the shape? What evidence would convince someone?”

Use the manipulation to reveal the corresponding sides and angles, then introduce the agreed language. Suggested precise wording for review:

- **Similar polygons:** corresponding angles are equal and all corresponding side lengths are in the same ratio.
- **Similar shapes, general description:** uniformly scaled copies, allowing a move, turn or reflection. A scale factor of one is allowed.
- **Corresponding parts:** parts that match under the stated mapping between the shapes.
- **Positive length scale factor:** image length divided by its corresponding original length, with direction A → B stated.

Check a non-example before moving to calculations. Later lessons should explicitly connect this definition to two independent length factors for area and three for volume. They can recall familiar terms briefly and introduce only the new ones.

## Example pilot: transformations

**Opening task:** “How could you describe the change precisely enough for someone else to reproduce the image?” Use a small set of before/after shapes, with a different change in each case.

Suggested precise wording for review:

- **Transformation:** a rule mapping each original point to exactly one image point.
- **Object/original:** the shape before the transformation; **image:** the shape produced by it.
- **Translation:** every point has the same displacement—the same distance and direction when the displacement is nonzero.
- **Reflection:** a point off the mirror maps to the opposite side at the same perpendicular distance; a point on the mirror stays fixed.
- **Rotation:** points turn through the same angle and direction about a fixed centre; the centre stays fixed.
- **Enlargement:** multiply each directed displacement from a fixed centre by a nonzero scale factor. Corresponding lengths change by the absolute value of that factor.

These terms belong in the relevant lessons, not all on one page. Translation then introduces a column vector; reflection introduces perpendicular and midpoint; rotation introduces centre/angle/direction; enlargement links to the previous similarity work.

## Definitions and conventions must be centrally maintained

Use a shared approved vocabulary bank with route-specific selections and age-appropriate explanations. The underlying mathematical meaning should agree across projected definitions, teacher notes and key takeaways. Each term needs an example/non-example and contextual qualifications where necessary.

In particular, distinguish a positive similarity length ratio from the signed scale factor used in a centred negative enlargement. Do not define scale factor universally as a positive ratio and then silently use a negative value elsewhere. Other conventions needing consistent treatment include inclusive shape definitions, flat faces versus curved surfaces, the reference whole for fractions and specified surfaces for open-container problems.

Suggested core measurement wording:

- **Perimeter:** total length of a plane shape's boundary.
- **Area:** measure of the size of a two-dimensional region, in square units.
- **Volume:** measure of three-dimensional space occupied or enclosed, in cubic units.
- **Surface area of a solid:** total area of its boundary surface, in square units. Questions about open containers or material must state which surfaces and modelling assumptions are required.
- **Capacity:** how much a container can hold; relate capacity units to its internal volume.

## Vocabulary planning across the current topic groups — proposed pool, not a per-slide list

| Topic | Terms to select and define at the appropriate lesson |
| --- | --- |
| Counting and place value | quantity, numeral, digit, ones, tens, place value, exchange |
| Addition and subtraction | addend, sum/total, difference, part/whole, inverse, exchange |
| Multiplication and division | equal group, factor, product, array, quotient, remainder |
| Time, money and measurement | unit, interval, scale, duration, value, dollar/cent, change, capacity |
| Shape properties and language | side, vertex, angle, polygon, regular, face, edge; inclusive definitions |
| Primary problem solving | quantity, known/unknown, relationship, intermediate result, inverse, remainder |
| Fractions | whole, equal parts, unit fraction, numerator, denominator, equivalent, reciprocal |
| Percentages | percent, reference whole/100%, percentage change, original amount |
| Ratio and proportion | ratio, ratio part, proportion, unit rate, direct/inverse proportion |
| Decimals | place value, decimal point, tenth/hundredth, divisor, quotient, exchange |
| Area and perimeter | boundary, perimeter, area, unit square, perpendicular height, compound shape |
| Volume and surface area | unit cube, volume, face, net, cross-section, perpendicular/slant height, capacity |
| Scale and similarity | corresponding, similar, congruent, scale factor, length/area/volume ratio |
| Transformations | original/object, image, mapping, vector, mirror line, centre, signed scale factor |
| Simultaneous equations | equation, solution, simultaneous solution, coefficient, elimination, substitution |
| Binomial expansion | term, coefficient, power, expansion, binomial coefficient, combination |
| Pythagoras | right angle, hypotenuse, square, square root, converse |
| Angles | vertex, interior/exterior, parallel, transversal, tangent; relevant named angle facts |
| Trigonometry | opposite/adjacent relative to the chosen angle, hypotenuse, ratio, elevation/depression |

## Original pilot recommendation — subsequently completed

Agree the introduction on Similarity and Transformations first, using their existing manipulatives. Then apply the reviewed pattern to the remaining series in small batches, preserving good existing concept introductions and adding only what is missing. Check mathematical wording, age suitability, non-examples, teacher-note separation and projection layout before marking each lesson reviewed.

The approved ten-lesson pilot is now implemented locally, as recorded below. A rollout to the remaining lessons still requires review.


## Approved Similarity and Transformations pilot

Implemented locally on 30 December 2026 after approval. Each of the ten lessons retains Getting Started first, then adds Explore and Define (question → visual comparison → precise definition → keywords) and Examples and Non-examples (one explanation per reveal). Existing selected examples, adjustable/animated manipulatives, fresh/original practice, worked solutions, teacher notes and Thinking About Thinking remain in place.

A student-facing Keywords button replaces the repeated topic label in the header, avoiding an extra navigation item. It opens the current lesson’s definitions at any stage. The corresponding vocabulary also appears in the main introduction. Pacing and discussion guidance are confined to the existing Teacher Notes dialog. Negative enlargement uses a signed displacement factor; similarity uses the positive length ratio. The combined-transformation comparison illustrates one pair whose order matters, without claiming that no transformations commute.

Implementation: `tools/_shared/geometry-lesson-concepts.js` and `.css`, opted into the two lesson players and their ten HTML entry points. This shared pilot does not modify the global bookend normaliser or the other lesson engines.

Validation: 46 focused automated checks pass, including the unchanged similarity/transformation models, practice and bookends. `scripts/check-geometry-lesson-concepts.cjs` checks all ten lessons’ 70 introduction reveal states, Keywords, teacher notes, navigation and restart/reload at desktop, tablet and mobile sizes. Desktop and tablet introductions fit the stage; narrow mobile screens stack vertically. No production deployment is included.


## Whole-site rollout completed locally

After approval, the remaining 75 lessons received topic-specific question-first introductions, precise definitions, three-to-five-term vocabulary references and examples/non-examples. Existing bookends, authored models, animations, mathematical methods, fresh practice and solutions are retained. The implementation and validation record is in `docs/lesson-concepts-rollout.md`. The earlier statements about a remaining rollout describe the pilot stage; all 85 catalogued lessons are now covered locally. No production deployment is included.
