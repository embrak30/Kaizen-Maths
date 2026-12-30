# Lesson concepts: whole-site rollout

30 December 2026. Implemented locally; not deployed. All 85 catalogued lessons now have the approved question-first concept introduction and vocabulary reference. The existing ten-lesson Similarity/Transformations pilot is retained. The other 75 lessons across 17 topic groups use the shared rollout described here.

## Student-facing sequence

1. Getting Started retains its four prerequisite questions, learning goals, date and five-minute timer.
2. Explore and Define starts with a topic-specific question. Three separate reveals show the representations, a precise definition, then the keywords.
3. Examples and Non-examples compares two mathematical cases. Each explanation is hidden and revealed independently. Cases may contrast interpretations of the same model, rather than always contrasting different-looking shapes.
4. Existing authored teaching examples, animations, adjustable manipulatives, slow worked steps, fresh/original practice and worked solutions continue unchanged.
5. Thinking About Thinking remains the final stage.

Keywords can be reopened throughout the lesson. The button occupies the previous repeated topic-name position in the header. Each lesson has three to five defined terms, with age-appropriate language. Classroom questions are addressed to students; pacing and discussion guidance are in Teacher Notes.

## Coverage

| Topic group | Lessons added |
| --- | ---: |
| Counting and place value | 4 |
| Addition and subtraction | 5 |
| Multiplication and division | 5 |
| Time, money and measurement | 5 |
| Shape properties and language | 5 |
| Primary problem solving | 5 |
| Fractions | 11 |
| Percentages | 3 |
| Ratio and proportion | 3 |
| Decimals | 3 |
| Area and perimeter | 5 |
| Volume and surface area | 5 |
| Simultaneous equations | 1 |
| Binomial expansion | 3 |
| Pythagoras | 2 |
| Angles | 5 |
| Trigonometry | 5 |
| **Total new lessons covered** | **75** |

## Mathematical safeguards

The content explicitly distinguishes the chosen whole from a fractional/percentage part, later-stage reference amounts from the original amount, sharing from grouping, quotient values from their units, and contextual interpretations of remainders. Geometry uses inclusive square/rectangle definitions, flat polyhedral faces versus curved surfaces, perpendicular versus slant heights, and conditions for angle rules. Trigonometry preserves opposite side–angle pairs and the chosen reference angle/triangle. Algebra distinguishes satisfying one equation from satisfying a system, coefficients from powers, and a truncated approximation from an exact identity. Generalized binomial-series convergence is stated with a separate endpoint qualification.

The representations are illustrative teaching cases, not a new random problem generator. Existing manipulatives and generators supply the dynamic exploration and fresh practice. New mathematical content remains subject to classroom review and teacher judgment about pacing and entry point.

## Implementation

- `tools/_shared/lesson-concept-content.js`: 75 lesson-specific definitions, vocabulary sets, questions and contrast cases. Shared term definitions avoid contradictory wording.
- `tools/_shared/lesson-concepts.js`: accessible representations, staged reveals and vocabulary dialog.
- `tools/_shared/lesson-concepts.css`: scoped projection/mobile layout; no styling changes to existing model stages.
- `tools/_shared/lesson-bookends.js`: inserts the new stages after Getting Started only for registered routes; preserves original indices and is idempotent.
- Fourteen existing lesson players update concept visibility through their existing reveal lifecycle. Seventy-five entry points load the assets before normalizing their lesson sequence.
- The original Similarity/Transformations pilot still uses `geometry-lesson-concepts.js`; it does not receive duplicate stages.

No authentication, subscription, database, worksheet/PDF or production configuration changes are included.

## Validation

- Automated coverage, strict KaTeX rendering, vocabulary, original-stage/index preservation, repeated normalization and labelled geometric proportions are checked in `tests/lesson-concepts.test.cjs`.
- The broader lesson checks cover existing mathematical models, fresh practice, shared bookends, thinking routines and classroom formatting.
- `scripts/check-all-lesson-concepts.cjs` checks all 75 routes and 525 introduction reveal states at 1366 × 768, 1280 × 720 and 390 × 844. It checks hidden/revealed content, mathematical and SVG bounds, stage fit, Keywords, Teacher Notes, Back/Next and restart. The desktop run also opens original fresh practice and worked-solution controls where available.
- Narrow mobile screens stack vertically; desktop/projector introductions fit their lesson stage. Nine lessons with final illustration refinements received a further projector-size check.
- These are local automated/sample checks, not a guarantee of every random question on every device. Production has not been deployed.

Run the browser script from the repository root with Playwright available. Optional environment variables: `KAIZEN_PLAYWRIGHT_MODULE`, `KAIZEN_BROWSER_PATH`, `KAIZEN_LAYOUT_WIDTH`, `KAIZEN_LAYOUT_HEIGHT`, `KAIZEN_LAYOUT_REPORT`, `KAIZEN_ONLY_TOPIC`, `KAIZEN_ONLY_ROUTES`, `KAIZEN_OPENINGS_ONLY`, `KAIZEN_SCREENSHOT_DIR`.
