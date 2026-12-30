# Scale and similarity lessons

Local pilot, 30 December 2026. Ready-to-Teach Lessons → Scale & similarity. These are projected, teacher-led lessons for individual review, not a deployment or a change to access permissions.

| Lesson | Route | Teaching progression | Starting knowledge |
| --- | --- | --- | --- |
| Scale drawings and units | `#/classroom/scale-drawings-lesson` | Read 1:n in the same units; calculate real distance; reverse a plan calculation; distinguish enlargement and reduction. | Multiplication, division, centimetres/metres. |
| Corresponding lengths and similarity | `#/classroom/similar-lengths-lesson` | Equal corresponding angles and one multiplier; rotated triangles; missing image/original lengths; k = 1 and congruence; a non-similar rectangle counterexample. | Ratios, multiplication/division, angle and side language. |
| Area scale factors | `#/classroom/similar-area-lesson` | Original rectangle → width change → height change → original-size tiles → k²; reductions; recover k with a square root; original area. | Rectangle area, length factors, square roots. |
| Volume scale factors | `#/classroom/similar-volume-lesson` | Original cuboid → width → depth → height → original-size blocks → k³; reductions; cube roots and original volume. | Cuboid volume, powers and cube roots. |
| Connecting length, area and volume | `#/classroom/similarity-problems-lesson` | Area ratio → k → volume; volume ratio → k → surface area; capacity conversion; area-linked material cost; repair a proposed answer. | The preceding ideas and unit conversion. |

## Ready-to-teach structure

The opening uses the shared Getting Started design: four topic-related prerequisite questions, independently hidden answers, two objectives, the date and a controllable five-minute timer. Every new opening begins at the start. The ending uses the existing Thinking About Thinking page with nine blank coloured choices sampled from 42 prompts and a writing timer.

Selected examples put the question before the working and reveal one mathematical change at a time. Teacher notes include a lesson-specific prerequisite/progression guide as well as slide guidance, misconceptions, links to the existing tools and pilot-review limitations. Optional teacher-owned discussion prompts remain separate from student projection. Key idea and Start controls remain available.

Each lesson has an adjustable explorer and two four-question independent practice sections: forty selected questions. Students work on paper. Every question has separate model-step controls, independently hidden answers, a shared Next/Back/Reset/Complete worked-solution dialog, fresh questions and restoration of the original set. There is no pupil response collection, marking or mastery tracking.

## Manipulatives and safeguards

- Scaling, angle/edge calculations, area tiles, volume blocks and projection reuse `tools/similarity-explorer/model.js`; the original standalone tool is unchanged.
- Distinct endpoint marker shapes/colours and corresponding angle marks support matching sides when only the image triangle turns. A factor of one is identified as the congruent special case. The rectangle counterexample has equal corresponding angles but inconsistent length ratios.
- Area grows in two independent directions; volume grows in three. Width-only/intermediate shapes are labelled as construction stages, not similar images. Area tiles and volume blocks represent original-size shapes, including fractional pieces for factors such as 0.5 and 1.5.
- The 2D original retains its display scale when the image turns. Explorer scale-factor changes use a fixed reference display domain. The 3D view can be turned; the same projection is used for both solids.
- Supported positive length factors are 0.5 to 4. Explorer choices are 0.5, 1, 1.5, 2, 3 and 4. Fresh questions use reviewed half-integer and integer factors, bounded original dimensions and several orientations.
- Plan scales are 1:100, 1:200, 1:500 and 1:1000, with drawing lengths 1–8 cm. Schematics are not screen measuring instruments. Reverse-plan questions do not show countable unit partitions before recovering the drawing length.
- Reverse area/volume questions hide original side lengths until the requested original quantity is recovered. Area/volume-ratio questions hide image lengths until k has been recovered. Dimension labels have segment-specific leader lines and collision-aware placement.
- Surface-area/capacity contexts explicitly require similar solids/internal containers. Material cost scales with area only under the stated equal price per unit area. Square/cube roots recover a positive length multiplier, not an area/volume multiplier.
- Automatic resizing respects reduced-motion preferences. Teacher pacing, backtracking and manual manipulation remain available.

## Scope and validation

This pilot covers directed positive scale factors, reductions, plan-unit conversions, corresponding lengths, area/volume factors and mixed/reverse applications. It does not claim coverage of coordinate centres of enlargement, negative factors, formal congruence tests or the entire similarity/congruence syllabus.

Regression checks cover valid selected/fresh mathematics, determinism, preserved angles and side ratios, weighted tile/block totals, stage geometry, reverse calculations, mixed-measure units and hidden-data safeguards. Browser checks cover every lesson reveal, every explorer choice, selected practice, solution controls, fresh/original sets, notes, auto-play, restart, reflection and responsive widths. Separate checks cover genuine scale animation, manual choices, turning, reduced motion, measurement-label overlap/clipping and the compact library.

Validation result: 60 regression checks passed across the new and preceding lesson contracts. All forty selected worked solutions passed browser checks. Lesson-flow, explorer choices, animation/reduced-motion, generated label placement and desktop/mobile checks passed. The catalogue's 80 lesson links remain accessible; changes have not been deployed.


## Concept introduction pilot — 30 December 2026

All five lessons now keep Getting Started first, then add a question-first visual comparison, a precise projected definition and keywords, followed by examples/non-examples with separate reasoning reveals. A Keywords header button revisits the definitions throughout the lesson. Existing visual manipulatives, slow mathematical reveals, fresh practice and worked solutions remain. Teaching guidance is confined to Teacher Notes. The implementation is opt-in through `tools/_shared/geometry-lesson-concepts.js` and `.css`; see `docs/lesson-introductions-review.md` for scope and validation. Local changes only; not deployed.
