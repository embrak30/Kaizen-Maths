# Compact ready-to-teach lesson library

The `#/ready-to-teach` page now presents fifteen topic tiles in a compact catalogue. All 65 lessons remain linked. The workspace sidebar, lesson routes, subscription permissions and individual lesson interfaces are unchanged.

## Finding a lesson

- Category tabs filter All topics, Number, Algebra, Geometry and Trigonometry.
- Search matches topic names, lesson names and relevant mathematical vocabulary.
- Selecting a topic opens its short introduction and direct lesson links in the adjacent panel.
- Fractions has three sequences: Foundations (five lessons), Multiply & divide (two), and Word problems (four).
- Other topics show their existing lessons directly, with no intermediate page.
- Category and sequence tabs support arrow keys, Home and End. Topic choices expose their selection state; search results have an announced count and an empty-state reset.
- The current selection stays in page memory when returning to the library. No new analytics or storage is added.

On the checked 1366 × 768 and 1280 × 768 desktop layouts, all fifteen topic tiles and the selected five-lesson sequence fit in the viewport. Narrow screens stack the topic grid and lesson panel with accessible scrolling. Compact mathematical illustrations use native SVG, and descriptions appear only for the selected sequence.

## Files and validation

`assets/site/lesson-library.js` contains the grouped catalogue and interaction controller. `assets/site/lesson-library.css` is scoped to the library. `renderReadyToTeachLessons()` in `app.js` mounts it; `index.html` loads its assets before the app.

`tests/lesson-library.test.cjs` checks topic and lesson counts, unique registered routes, file existence, search coverage, category counts and load order. Chrome checks cover all 65 lesson links, categories, fractional sequences, search, empty-state reset and desktop/mobile geometry. Existing lesson content and access guards are retained. Changes are local; deployment is separate.

The Time, money & measurement group adds five linked pilot lessons. Its clock illustration uses native SVG. Desktop and tablet tiles remain compact; mobile keeps accessible vertical scrolling.

Shape properties & language adds five primary pilot lessons with rotating flat shapes, 3D solids, sorting and definition-based reasoning. It is listed under Geometry.

Primary problem solving adds five linked Grades 4–6 pilot lessons under Number. Tablet topic choices omit the secondary lesson-count caption to keep all fifteen groups visible; the selected lesson list retains the links.
