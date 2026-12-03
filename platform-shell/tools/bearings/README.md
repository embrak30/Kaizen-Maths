# Bearings diagram clarity

`diagrams.js` generates self-contained SVGs with explicit line, arrow, text and arc attributes. These survive copying into Worksheet Builder, pupil tasks and PDF extraction without relying on the tool page's CSS. Labels have no thick white text outlines. Each SVG crops to its content with a safety margin; the tool and worksheet use fixed-height display frames.

The renderer reserves text boxes and tests candidate label positions against other labels and line/arc segments. Reverse-bearing diagrams show a separate north arrow at B, without the redundant north-at-B annotation. Component diagrams show a right-angle marker with distances outside the triangle.

`node tests/bearings-diagrams.test.cjs` checks 128 diagrams across bearing quadrants, reverse and hidden bearings, components, explicit SVG styles, label/line separation and display bounds.

Existing starter/exit PDFs were refreshed without changing prompts, answers or worked solutions. The source library retains its 21 Bearings questions. The PDF preparation uses 6× source rendering for Bearings diagrams and preserves their designed font sizes; the rebuilt PDFs have a minimum measured diagram resolution of about 395 dpi.

For a future diagram refresh: run `scripts/pack-library/refresh-bearings.cjs` with the pack runtime dependencies available. Prepare the generated targeted source, merge its prepared packs into the existing prepared library, and build with `KAIZEN_PACK_TOOL=bearings`. Publish only those three packs after rendering and inspecting the student and teacher pages. Preserve the other bounded-build manifests.
