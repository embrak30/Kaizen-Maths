# Transformations: ready-to-teach pilot

Local pilot, 30 December 2026. Ready-to-Teach Lessons → Transformations. These teacher-led lessons are for individual review; this change does not deploy the site or alter permissions.

| Lesson | Route | Teaching sequence | Prerequisites |
| --- | --- | --- | --- |
| Translation and column vectors | `#/classroom/translation-lesson` | Read a vector → horizontal move → vertical move → rigid slide → map vertices → join/check/record; describe and undo translations. | Four-quadrant coordinates, signed addition. |
| Reflection and mirror lines | `#/classroom/reflection-lesson` | Locate mirror → perpendicular path → equal distance → coordinate rule → map vertices; offset axis-parallel mirrors and both diagonals; recover a mirror from midpoints. | Coordinates, perpendicular distance, midpoints. |
| Rotation about a centre | `#/classroom/rotation-lesson` | Locate centre → radius/displacement → rigid quarter/half turn → turned displacement → add centre back → map vertices; identify a hidden centre using perpendicular bisectors. | Turn direction, quarter/half turns, coordinates, perpendicular bisectors. |
| Enlargement about a centre | `#/classroom/enlargement-lesson` | Centre → displacement/ray → signed multiplier → add centre back → map vertices; reductions, negative factors and recovering centre/factor. | Scale factors, signed multiplication, displacement. |
| Combined transformations and order | `#/classroom/combined-transformations-lesson` | Complete one image → new model from that intermediate image → final image; reverse an inverse sequence; compare two non-commuting orders. | The preceding four lessons. |

## Classroom structure

Each opening has four independently hidden prerequisite answers, two objectives, the date and a controllable five-minute timer. Every new opening returns to the start. The ending uses the shared Thinking About Thinking page: nine blank coloured choices sampled from the 42-prompt bank and a writing timer.

There are 22 selected teaching examples. Teacher notes contain a lesson-specific prerequisite/progression guide, slide guidance, misconceptions, scope limitations and links to the existing tools. Optional teacher-owned discussion prompts remain separate from student projection. The projected working shows one step per reveal; complete solutions preserve every step. Students work on paper; no responses are collected or marked.

Each lesson has two four-question practice sections: forty selected questions. Every question has independently hidden answers, model-step controls, the common Next/Back/Reset/Complete worked-solution dialog, fresh questions and restoration of the original set. Identification and inverse tasks complement forward construction.

## Manipulation and presentation

- Translation, rotation and positive enlargement have genuine geometric animations. Reflection traces a reference point across a perpendicular; it does not pretend that the intermediate positions form rigid reflected polygons. Negative enlargement traces a point through the centre without depicting a collapsed zero-factor polygon.
- The explorer provides bounded live vectors, six mirror choices, quarter/half-turn and centre choices, or signed factors and centres. The mixed explorer has reviewed sequence choices. The Movement slider scrubs an active movement stage.
- Enlarge grid opens a larger view with the current question/step and independent Back/Next/Reset model controls. Guides can be hidden. Reduced-motion mode skips automatic movement.
- Grid bounds are reserved before the reveals, including complete rotation arcs. Explorer grids have a fixed reference extent. Question changes reset working; no grid zoom or layout change occurs between reveal steps.
- Original and image outlines use different colours and solid/dashed lines. Coincident or fixed vertices combine their labels. Prime notation advances with each stage; inverse work counts primes back down. Coordinate summaries use valid KaTeX primes, vertical vectors and grouped coordinate rows.
- Axis numbers are separated from captions and vertex labels. Candidate placement keeps labels close to their vertices, with short leader lines when needed. The work panel reserves space and is checked for internal scrolling.

## Mathematics and reuse

`tools/_shared/transformation-geometry.js` isolates array-based coordinate rules consistent with the existing standalone generator. Parity tests compare its translations, axis/diagonal reflections, quarter-turns and enlargements directly with the corresponding functions extracted from `tools/transformations/index.html`. Reflection in `y = −x` and continuous rotation for animation are additional supported cases. The standalone generator is unchanged; this is not a refactor of its internal code.

Description questions show the two given shapes but hide unknown vectors, mirror lines or centres until their worked construction establishes them. Reflection uses distinct midpoints. Rotation chooses independent correspondence pairs for its perpendicular bisectors. Enlargement chooses nonparallel correspondence rays. A complete rotation description includes centre and angle, plus direction when necessary.

Translation, reflection and rotation preserve lengths/areas. Reflection reverses orientation; positive or negative enlargement preserves orientation in 2D and multiplies area by `k²`. Negative factor `−1` is the same mapping as a half-turn about the centre, not a reflection. Non-origin enlargements multiply displacements and then add the centre back; they do not simply multiply raw coordinates.

Combined models apply operations in order and create a fresh diagram based on the intermediate image for the second stage. Inverse sequences reverse that order and invert each operation. The order comparison is a specific counterexample; some transformation pairs can commute.

## Scope and safeguards

KS3/GCSE pilot: integer-coordinate polygons in several asymmetric shapes and orientations, axis-parallel mirrors and `y = ±x`, 90°/180° rotations, origin/non-origin centres, positive/fractional/negative factors and two-step sequences. Explorer factors are `−2, −1, 0.5, 1, 2`; fresh enlargement tasks use reviewed factors and parity-controlled original coordinates so image vertices stay integral. Source/image/stage vertices are bounded; rejected generation candidates are replaced by validated alternatives.

This does not claim general oblique mirror-line equations, arbitrary rotation angles as exam tasks, transformation matrices, locus problems or pupil assessment tracking. Animation interpolation is a display aid; intermediate positions are not additional task answers. No workbook/PDF, payment or production configuration changes are included.

## Validation

Regression checks cover strict mathematical rendering, deterministic/bounded fresh practice, parity with the existing generator, inverse recovery, length/area/orientation invariants, reflection geometry, rigid rotation/slide animation, positive scaling, hidden-parameter safeguards and intermediate-stage bookkeeping. Browser checks cover every lesson reveal, every explorer choice, selected practice, solution controls, new/original questions, notes, auto-play, restart, reflection and responsive widths. Separate checks exercise enlarged-grid controls, manual motion, reduced motion, annotation collisions/clipping and all catalogue links.

Validation result: 70 regression checks passed across the new and preceding lesson contracts. All forty selected worked solutions passed browser checks. Lesson/explorer reveals, work-panel fit, fresh/original practice, animation/reduced-motion, enlarged-grid/manual controls, annotation placement and desktop/mobile checks passed. All 85 catalogue links remain accessible. Changes have not been deployed.


## Concept introduction pilot — 30 December 2026

All five lessons now keep Getting Started first, then add a question-first visual comparison, a precise projected definition and keywords, followed by examples/non-examples with separate reasoning reveals. A Keywords header button revisits the definitions throughout the lesson. Existing visual manipulatives, slow mathematical reveals, fresh practice and worked solutions remain. Teaching guidance is confined to Teacher Notes. The implementation is opt-in through `tools/_shared/geometry-lesson-concepts.js` and `.css`; see `docs/lesson-introductions-review.md` for scope and validation. Local changes only; not deployed.
