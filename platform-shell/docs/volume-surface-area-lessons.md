# Volume and surface area lessons

Local pilot, 30 December 2026. Ready-to-Teach Lessons → Volume & surface area. This change does not deploy the site or alter permissions.

| Lesson | Route | Progression |
| --- | --- | --- |
| Unit cubes and cuboids | `#/classroom/volume-cubes-lesson` | Unit cube → row → complete layer → layers one at a time → product; recover a missing height. |
| Prisms and capacity | `#/classroom/volume-prisms-lesson` | Identify a right-triangular cross-section, find its area, extend it through the prism; convert internal tank volume to litres and calculate filling time. |
| Surface area through nets | `#/classroom/surface-area-nets-lesson` | Track lettered, colour-matched faces as cuboids and triangular prisms open; calculate closed and open surfaces; buy enough paint. |
| Cylinders and their surfaces | `#/classroom/volume-cylinders-lesson` | Circular layers; radius versus diameter; unroll a curved surface to circumference × height; account for ends or an omitted lid; recover height. |
| Pyramids, cones and spheres | `#/classroom/volume-curved-solids-lesson` | Distinguish perpendicular and slant heights; apply pyramid/cone volume formulae; open a pyramid net; derive cone curved area from its sector; sphere volume/area and hemisphere base. |

## Lesson contract

Each lesson starts with four prerequisite questions and independently hidden answers, two objectives, the date and a controllable five-minute timer. Each new opening returns to the start. The ending uses the shared Thinking About Thinking page: nine blank coloured choices drawn from the existing 42 prompts and a writing timer. Teacher notes and optional discussion prompts remain separate from the projected lesson.

Each lesson contains selected examples, a reviewed-example explorer, and two four-question practice sections: forty selected questions. Every practice question supports a separate slow model, hidden answer, fresh questions, original-set restoration, and the shared Next/Back/Reset/Complete solution dialog. No pupil responses are collected or marked.

Solids can be turned. Relevant explorers include a manual opening slider; the lesson and practice unfold steps animate automatically unless reduced motion is requested. There is no free-form dimension entry in this pilot. Practice generators vary dimensions, orientations and reviewed problem families. The extension sets cover all seven pyramid/cone/sphere/hemisphere applications between them.

## Geometry and mathematical safeguards

- Cuboid, right-triangular-prism and square-pyramid meshes have outward face winding. Nets use the existing `KaizenNetsModel` hinge and polygon transformations. No existing standalone tool is moved or replaced.
- A net opens by rigid face rotations, with an orthonormal camera change and reserved motion bounds. Faces keep their edge lengths and areas. Lettered faces and colour groups correspond before and after unfolding. Open boxes omit the lid.
- The cylinder strip changes curvature without changing its mathematical arc length or generator height. Its final width is `2πr`. Circular ends separate as the surface opens; the animation is not a continuous hinge construction for those detached ends. Curved surfaces are tessellated for display; calculations use exact π.
- The cone net uses a sector of radius equal to slant height and arc equal to the base circumference; the separate circular base is drawn at the same scale. The sector fraction explains curved area before adding the base.
- Sphere and hemisphere diagrams are curved surfaces, not invented flat nets. Pyramid/cone volume and sphere formulae are applied here rather than claimed as visual proofs.
- Dimensions have segment-specific leader lines and collision-aware positions. Perpendicular height, face slant height, radius and diameter are distinguished. Known dimensions stay available in the net question. Cubic versus square units remain explicit.
- Capacity uses internal dimensions and `1000 cm³ = 1 litre`. Paint coverage ignores thickness, waste and overlaps; enough whole tins are required. Fractional sphere-volume coefficients remain exact in terms of π. Rounded intermediate decimals use an approximation sign.

## Scope and validation

This pilot covers cuboids/cubes, right-triangular prisms, closed/open surface area, cylinders, square-based pyramids, right circular cones, spheres and solid hemispheres. It does not claim oblique-solid coverage, general composite-solid unions, similarity scaling, every possible prism cross-section, or proofs of the sphere/pyramid/cone volume formulae.

Regression checks cover exact quantities, strict mathematical rendering, reproducible fresh practice, rigid-face edge/area preservation, planar non-overlapping nets, oriented enclosed volumes, cylinder strip dimensions, open lids, capacity, complete tins and exact fractional π coefficients. Browser checks cover lesson reveals, selected practice, solution controls, fresh/original sets, notes, auto-play, restart, reflection and responsive widths. Separate checks exercise automatic folding, manual sliders, rotation, reduced motion, measurement-label collisions and the compact library.
