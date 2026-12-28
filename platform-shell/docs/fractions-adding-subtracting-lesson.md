# Fractions Lesson 5: Adding and Subtracting

Location: **Ready-to-Teach Lessons → Fractions · Five Lessons → Lesson 5: Adding and subtracting**.
Route: `#/classroom/fraction-operations-lesson`. All five fractions sequences have direct lesson navigation links.

## Teaching sequence

A 24-stage projected sequence for primary learners, approximately ages 6–10. It may be split across teaching periods. Questions, diagrams and mathematical explanations address students; pacing, misconceptions and delivery guidance remain in separate Teacher notes.

Starts with naming equal pieces, then joining two fifths and one fifth. The live board establishes counting equal units. Same-denominator subtraction follows, with fresh practice for both operations and a denominator-addition misconception. Unlike fractions are then renamed visually before joining/removing: one half plus one quarter, three quarters minus one half, and an optional twelfths extension. Equivalent result names connect to Lesson 3. A final extension fills a second whole using three quarters plus five eighths, followed by mixed practice, drawings and reflection.

## Actual Fraction Snap reuse

Loads the existing `tools/fraction-snap/model.js` directly. Addition uses its real common-unit calculation, finite card inventory, split-group state, placement, return and duplicate-prevention rules. The original Fraction Snap tool and its UI remain unchanged and linked in Teacher notes.

The new in-lesson board is a focused presentation surface, rather than a screenshot or a link that takes the teacher away. Subtraction is a new local adapter using the same common-unit quantities, with a finite removal inventory and Undo.

Controls and interactions:

- Check units for equal denominators, or Rename pieces for unlike denominators.
- Join pieces / Take away opens the result workspace.
- Drag an available addition tile into a result frame; it snaps to the next free slot. Or click, activate with Enter/Space, or use Place next tile.
- Click/keyboard-activate a placed addition tile to return it. Tiles cannot be used twice.
- Remove a subtraction unit by clicking it, activating it, or using Remove next tile. Removal is limited to the requested amount; removed pieces remain visible separately.
- Undo and Reset support revisiting the process. Calculation is independently revealed after the complete piece operation.
- A second equal-sized whole frame holds improper addition totals. Tile colour identifies the source addend and is matched in the live calculation.

## Mathematical safeguards

All source/result/tray pieces use one fixed SVG coordinate system and fixed whole width. Stage changes do not shrink the whole. Piece movements preserve width and height; common subdivisions conserve source amounts. Bars have straight edges, equal abutting units and explicit whole frames. Subtraction does not permit negative results. Zero results and mixed/reduced names are handled exactly.

Source bars during subtraction are references to the givens. The operation takes place in the result frame. Removed tiles are distinct from the remaining amount. The whole and unit denominator stay fixed during an operation; using equivalent names changes counts and unit size together without changing the amount.

Animations respect reduced-motion preferences. Button alternatives remain available to drag/tile actions. Enlarged diagrams are static, with interactive roles and duplicate IDs removed by the existing lesson engine.

## Practice and implementation

Fresh seeded sets contain three individually selected questions with hidden answers, New questions and Original questions. Modes: starter naming; same-denominator addition; same-denominator subtraction; unlike addition; unlike subtraction; totals beyond one whole; mixed conceptual/context questions. Unlike practice samples varied numerators and denominator pairs, with common units at most twelve for the main lesson. Existing Fraction Snap supports up to twenty-four units. Practice answers show the result and explain the count in common units.

New files: `tools/fraction-operations-lesson/{index.html,model.js,board.js,lesson.js,lesson.css}`, `tests/fraction-operations-lesson.test.cjs`. Reuses the existing configurable fractions lesson engine, key-idea/teacher-note dialogs, local progress and practice controls. Each lesson has a separate browser storage key. New registration and lesson-hub links are in `app.js`; previous fractions wrappers link to Lesson 5.

Access retains existing trial/membership arrangements. No database, subscription, original Fraction Snap code or pupil-record changes.

## Verification

Automated checks cover exact common units and arithmetic, result simplification, zero/negative boundaries, finite addition/removal inventories, duplicate prevention, Undo/completion, seeded generation and formula rendering. Browser checks cover every reveal, fresh/restore and hidden answers, real drag placement, keyboard return, tile/whole size conservation, improper totals, subtraction, reduced motion, enlarged diagrams and responsive layouts.

Saved locally. Publication uses the usual deployment workflow.
