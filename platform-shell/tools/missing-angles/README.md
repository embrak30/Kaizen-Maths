# Missing Angles

Four-question practice sets retain their existing answers, worked steps, capture and classroom controls.

Core facts cover two to four adjacent angles on a straight line, triangles, quadrilaterals, and three to five angles at a point. Triangle families cycle through right-angled, equilateral, isosceles and scalene examples. Quadrilateral families include rectangles, right trapezia and parallelograms. Algebraic questions use the same geometry and include angles at a point.

`diagrams.js` constructs polygons from their actual angle values and closes the quadrilaterals with positive side lengths. Rotation and reflection apply to geometry before text placement, keeping labels upright. Interior labels follow angle bisectors and move inward until their estimated text boxes fit inside the polygon. Known right angles use square markers. Small arc marks associate each label with its vertex/sector. All SVGs preserve their content for worksheet capture.

Run `node tests/missing-angles-diagrams.test.cjs` with jsdom available through `KAIZEN_PACK_NODE_MODULES` if needed. Checks cover actual geometry, totals, algebra substitutions, triangle families, right-angle markers, orientations and four-question answer/step controls. Browser review covers line, triangle, point and algebra label layouts.
