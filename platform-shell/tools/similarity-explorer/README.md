# Similarity: Length, Area and Volume

Routes: `#/tools/similarity-explorer`, `#/classroom/similarity-explorer`.
Geometry → Vectors and Similarity; also linked from Visual Manipulatives and
Proofs. The existing similarity generator remains in place with reciprocal
related-tool links. The normal tool access guard remains enabled.

Four modes share five guided stages and a fixed classroom workspace:

- Similar triangles: right/scalene triangles, corresponding sides and vertices,
  numerical ratios, one corresponding angle, turning the copy and stretching
  one direction to produce a non-example.
- Similar shapes: rectangles and regular pentagons. A stretched rectangle keeps
  right angles but fails the side-ratio condition.
- Area: rectangles and right triangles, each scaled in two directions. Integer
  factors fill the enlarged shape with k² congruent copies of the original.
  Triangle copies alternate orientation, retaining their original side lengths.
- Volume: cubes/cuboids, all three dimensions scaled. A k² base layer is stacked
  through k original heights. SVG faces are depth sorted in an orthographic 3D
  view, with front-facing surfaces/edges and labels on visible edges. Drag,
  keyboard arrows, reset-view and auto-rotate control the camera independently
  of the mathematical dimensions.

Scale factors 0.5–4 (two decimals in the UI) include reductions, identity and
non-integer enlargements. Fractional area tiles are clipped against the true
boundary; partial 3D blocks retain their true widths/heights/depths. They are
never labelled as whole congruent copies. Rectangle tile weights sum to k²;
triangle tile weights are polygon areas divided by the original triangle area;
block weights sum to k³, or k²h while building height h. The camera preserves
3D geometry; the displayed 2D projection need not preserve apparent lengths.

Numerical dimensions are in generic units, areas in square units and volumes in
cubic units. Corresponding ratios are copy/original. Arbitrary plotted lengths
are rounded and marked approximately; k² and k³ are displayed to six decimals,
sufficient for the UI's two-decimal k. Live intermediate dimensions are marked
approximately when rounded. Integer copy counts are exact.

Play/pause/replay and scrubbing cover the enlargement and build/compare stages.
Stage/mode/shape/scale changes, the teacher dialog and page hiding cancel active
animation; reduced-motion preferences suppress automatic stage playback.
Controls remain outside the redrawn SVG. On phones the original and copy stack
vertically with a taller diagram, preserving readable labels rather than
shrinking the desktop comparison. No additional libraries, services,
student data or database schema changes are required.

Run `node tests/similarity-explorer.test.cjs` with KAIZEN_PACK_NODE_MODULES set
to a directory containing jsdom. Tests cover length/angle invariants, area and
volume sums with partial edges, congruent triangle tiles, projection rotation,
non-similar stretches, UI modes and state, reductions, animation and navigation.
