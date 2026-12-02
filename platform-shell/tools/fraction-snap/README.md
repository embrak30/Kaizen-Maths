# Fraction Snap: Rename & Add

Teacher-operated fraction addition manipulative, linked from Visual Manipulatives and Proofs. Production entry point retains the shared tool access guard.

Four stages: original fractions; find and build the common unit; rename original pieces; combine a finite inventory into whole frames. Stage navigation is unrestricted for teacher demonstrations. The common-unit bench represents one original unit from each addend, rather than the entire addend.

All whole frames have the same SVG width (720 units). An original unit has width 720/denominator; each common-unit tile has width 720/LCM. Joining or splitting preserves this width. Rectangular fraction pieces have straight edges. Denominator selections are limited to LCM <=24 for legibility, and each addend is positive and no greater than one whole.

Drag a supply tile into its matching bench outline. Alternatively select then tap the target, use the Place next tile button, or activate a tile with Enter/Space. In the addition stage each tile can be placed only once. Tap a placed tile, or drag it back to its matching bank, to return it. Undo and Restart stage support revisiting demonstrations. The final total includes mixed numbers and simplification where appropriate.

Model and DOM interaction checks: `node tests/fraction-snap.test.cjs` (jsdom location can be supplied with KAIZEN_PACK_NODE_MODULES). Browser review covers real pointer drags, exact quarter/eighth fitting, twentieths and an improper sum.
