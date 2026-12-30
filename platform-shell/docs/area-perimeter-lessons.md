# Area and perimeter lessons

Local pilot, 29 December 2026. Available in Ready-to-Teach Lessons → Area & perimeter after deployment; this change does not deploy the site or alter permissions.

| Lesson | Route | Progression |
| --- | --- | --- |
| Covering and boundary | `#/classroom/area-boundary-lesson` | Unit square → grid → one row at a time → area; trace each boundary edge; compare equal areas with different perimeters. |
| Rectangles and missing lengths | `#/classroom/area-rectangles-lesson` | Rows × columns; recover a length from area or perimeter; equal perimeter need not give equal area. |
| Triangles and parallelograms | `#/classroom/area-triangles-parallelograms-lesson` | Perpendicular height, including outside an obtuse triangle; rotate a congruent copy; cut and translate a parallelogram piece; derive formulae. |
| Compound shapes | `#/classroom/area-compound-shapes-lesson` | Split/add or outer rectangle/subtract; recover missing sides; trace boundaries; compare corner cut-outs with centred notches. |
| Applied area and perimeter | `#/classroom/area-applied-problems-lesson` | Fencing with a gate, an inside border, minimum complete tile packs and cost; retain units at every stage. |

## Shared lesson experience

Every opening has four independently hidden prerequisite answers, two objectives, the date and a controllable five-minute timer. Each new opening starts at the beginning. Every ending uses the existing nine-colour Thinking About Thinking selection and writing timer. Teacher notes and optional discussion prompts stay separate from the projected lesson.

Every lesson has selected examples, an explorer and two four-question practice sections: forty selected practice questions in total. Practice provides independent model stepping and answer visibility, fresh/original sets, and the shared Next/Back/Reset/Complete worked-solution dialog. There is no pupil answer collection or assessment tracking. Rectangle explorers allow bounded whole-number dimension changes; other explorers offer reviewed examples and a 90° turn.

## Geometry and implementation

The model reuses `KaizenAreaMath.area` and `rotate` from the existing Area Rearrangement explainer. Triangle copies rotate rigidly through 180°. The parallelogram's cut triangle translates without stretching. The display reserves the complete motion bounds so the drawing does not rescale during the animation. Reduced-motion mode shows the completed rearrangement without motion. No existing standalone tool is moved or replaced.

Measurements have edge-specific positions and leader lines; notch widths are labelled beside the notch floor to avoid its depth label. Unknown sides remain hidden until their corresponding calculation. Rotated and reflected practice diagrams retain the mathematical shape and measurements. Comparison pairs use a common geometric scale. Fencing shows the gate opening on its own boundary segment.

This unit uses whole-number dimensions and square/rectangular, triangular and parallelogram geometry. It does not claim coverage of circles, sectors, trapezia, surface area or volume; these remain existing separate tools or later lesson work.

## Validation

The area/perimeter regression suite checks exact areas and boundary lengths, rigid rearrangements, compound L/U shapes, inverse calculations, minimal tile packs and strict mathematical rendering across 150 fresh seeds per practice mode. Shared catalogue, bookend, discussion and practice contracts cover 70 lessons and thirteen engines. Browser checks cover every lesson reveal, all explorer examples, all forty selected practice questions, fresh/original restoration, common solution controls, notes, auto-play, restart, reflection and responsive widths. Animation frames and generated measurement-label collisions are checked separately.

Validation result: 42 focused regression checks passed, and the five-lesson browser, forty-solution, animation, label-collision and library checks passed. The older `tests/area-rearrangement.test.cjs` could not start because its external `jsdom` dependency is absent; the existing explainer itself was not modified. The new suite independently checks the reused area and rigid-rotation mathematics.
