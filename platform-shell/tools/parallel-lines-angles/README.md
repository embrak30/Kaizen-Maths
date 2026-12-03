# Parallel Lines and Transversals

Separate Geometry practice generator with the shared classroom controls, answers, worked steps and worksheet capture integration. Existing Missing Angles questions remain separate.

Levels: two parallel lines; three parallel lines; algebra with two parallel lines. All levels offer corresponding, alternate interior, alternate exterior, co-interior and co-exterior angle pairs, plus the shared mixed-practice option. Three-line questions compare the first and last parallels, with the middle parallel visible.

`model.js` defines sector pairs. With a downward transversal at theta, sectors clockwise from the rightward parallel ray are theta, 180-theta, theta, 180-theta. The top line's interior sectors are 0 and 1; the bottom line's are 2 and 3. Rotations/reflections preserve these relationships. Co-interior and co-exterior pairs sum to 180; other pairs are equal.

`diagrams.js` draws matching arrow marks and applies the same rigid transform to every line, arc and angle position. Text stays upright. Label boxes are positioned within their angle wedge, and the SVG viewBox expands if needed to preserve outer labels; the display frame has a fixed height. Algebra solutions first apply the angle fact, then solve and substitute x back into the angle expression.

Validation: `node tests/parallel-lines-angles.test.cjs`, with jsdom available via KAIZEN_PACK_NODE_MODULES when necessary. Covers all sector pairs, acute/obtuse examples, 2/3 parallels, algebra substitutions, display margins, rotations and controls. Browser review covers corresponding algebra and three-line co-interior layouts.

PDF portability: every line, arrow mark, arc and text label carries its own SVG presentation attributes. Worksheet Builder uses a bounded print frame; high-resolution pack preparation preserves label sizes and renders at 6× source resolution. Run `scripts/pack-library/check-transversal-pdfs.cjs` to generate local PDF QA fixtures through the real worksheet adapter, then prepare/build those samples. These fixtures do not add new ready-made packs to the public catalogue.
