# Shape properties and mathematical language

Local pilot, 29 December 2026. **Ready-to-Teach Lessons → Shape properties & language** (Geometry). Five trial-access lessons; no database, subscription or production configuration changes. Not yet deployed.

| Lesson | Route | Teaching progression |
| --- | --- | --- |
| Recognising and sorting flat shapes | `#/classroom/shape-sorting-lesson` | Describe before naming; turn the same shape; sort polygons; reject curved-boundary non-examples. |
| Sides, vertices and right angles | `#/classroom/shape-sides-vertices-lesson` | Trace boundaries; count vertices including concave corners; find right angles; include squares among rectangles. |
| Regular and irregular polygons | `#/classroom/regular-polygons-lesson` | Check both equal-side and equal-angle conditions; compare a rhombus, non-square rectangle and regular polygons. |
| Faces, edges and vertices of solids | `#/classroom/solids-properties-lesson` | Rotate polyhedra and curved solids; count hidden features; distinguish flat/curved surfaces and straight/circular edges. |
| Explaining and testing shape claims | `#/classroom/shape-reasoning-lesson` | Use definitions, examples and counterexamples to explain always/sometimes/never claims. |

## Classroom structure

Each lesson uses the established Getting Started page: four prerequisite questions with hidden answers, date, two goals and a controllable five-minute timer. New openings start at the beginning. The final Thinking About Thinking page retains nine unlabelled coloured circles sampled from the existing reflection bank.

Student-facing questions precede one-click explanations. Each lesson has selected examples, an explorer and two four-question practice sections. Teachers can generate fresh sets, restore originals, reveal model steps, show/hide the answer and open the common step-by-step worked-explanation dialog. The dialog offers Next, Back, Reset and Complete solution. Teacher guidance and optional discussion routines remain in Teacher notes.

Flat shapes turn with buttons; solids rotate in genuine 3D with yaw controls and a tilt slider. Fresh solid questions vary their initial view as well as solid type. Reduced-motion mode reveals immediately. Sorting offers select-then-group controls usable by touch/keyboard as well as native drag/drop. No correction is shown until Check sort. Worked explanations can place shapes in the correct groups progressively. Practice changes reset answers, model steps, sorting decisions and orientation. Explanation space is reserved so practice controls stay still while revealing working. Students may respond orally, draw or work on paper; no personal data or pupil responses are stored.

## Mathematical safeguards and reuse

- Flat-shape coordinates are reused from `tools/odd-one-out/model.js`, with a regular octagon and an irregular pentagon added locally. Side counts, lengths, corner cosines, right angles, convexity and regularity are calculated from the coordinates.
- Polygons are closed and bounded only by straight sides. Circles have no straight sides or vertices. Rotating or recolouring a shape does not change its defining properties.
- Definitions are inclusive: a square is a rectangle and a rhombus. A non-square rectangle is not regular; a non-square rhombus has equal sides but unequal angles. Regularity requires both conditions. Equality ticks and angle marks support the gradual reveals.
- Polyhedron vertices, faces and edges are reused from `tools/nets-explorer/solids.js`. The existing nets and Odd One Out tools remain in place and unchanged. Hidden edges are dashed and hidden vertices remain countable. The face types are explained as well as their counts, including why a cube is a special cuboid. Projection changes appearance, not actual face types.
- Cylinder, cone and sphere drawings use lesson-local curved-surface rendering. Mesh strips are not counted as mathematical faces or edges. Explicit convention: cylinder = two flat faces, one curved surface, two circular edges, no vertices; cone = one flat face, one curved surface, one circular edge, one vertex; sphere = one curved surface, no faces/edges/vertices.
- Always/sometimes/never statements identify the family under discussion. “Sometimes” has an example and counterexample. Definitions, rather than a handful of examples, justify “always”. Fresh reasoning sets contain four distinct claims.

The series spans primary foundations with upper-primary extensions; it is not a curriculum certification. Teachers should adapt vocabulary and entry points, especially for concavity, inclusive quadrilateral definitions and solid-surface conventions.

## Files and validation

The new model, selected sequences, player and stylesheet are shared from `tools/shape-sorting-lesson/`. Five wrappers link the lesson tabs and source tools. Shell registration, shared bookends, teacher-owned discussion prompts and the compact library provide discovery without changing existing routes or permissions.

`tests/shape-properties-lessons.test.cjs` checks computed properties, rigid rotations, inclusive sorting, polyhedron Euler/edge incidence invariants, curved-solid conventions, seeded question generation, distinct reasoning claims and all five lesson wrappers. Existing catalogue, bookend, thinking-routine and practice-contract tests now cover 60 lessons and eleven engines.

Chrome checks cover every teaching reveal, every explorer example and all forty selected practice questions, including worked explanations, new/original sets, rotation, tap/drag sorting, notes, opening reset, reflection and responsive widths. Desktop views are checked at 1366 × 768; narrower devices retain vertical scrolling. The catalogue is checked separately for compactness and functioning links. No production deployment has been performed.
