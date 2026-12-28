# Fractions: Multiplication and Division

Location: **Ready-to-Teach Lessons → Fractions · Multiplication and Division**.

- Multiplication: `#/classroom/fraction-product-lesson` (14 stages).
- Division: `#/classroom/fraction-division-lesson` (16 stages).

A linked two-sequence extension after the five introductory fractions lessons, aimed approximately at ages 8–12. Foundations remain a five-lesson unit. The extension may be divided across teaching periods; it does not claim that every stage fits into two ordinary class periods. Teacher guidance is separate from the projected student questions.

## Concept, then numerical procedure

Every selected example starts with the written calculation. Multiplication models repeated equal pieces, then a fraction of a fraction through columns, rows and an equal-cell overlap. The overlap count is connected explicitly to the numerator and denominator products. Division models counting divisor-sized groups, including a partial final group, and sharing a fraction between a whole number of recipients. The quotient's remainder is measured against a divisor group, not against one whole.

These are followed by distinct numerical animations:

1. Write whole numbers with denominator 1 where needed.
2. For division, move only the divisor's numerator and denominator to exchange places; change division to multiplication. The dividend stays fixed.
3. Move numerator copies from their original positions into the numerator product.
4. Move denominator copies into the denominator product.
5. Calculate the two products.
6. If needed, divide both result numbers by the same common factor.
7. State the simplified answer, with an additional mixed-number name when appropriate.

The reciprocal motion uses separate paths to avoid overlapping moving numbers. Factor colours follow the same numbers into the products. Green marks the simplified result. Back and Replay revisit each numerical move. Reduced-motion mode retains the same final token positions and every teaching step without motion.

## Practice and exact worked animations

Selected and fresh practice remains inside each lesson. Questions include whole numbers, proper fractions, estimates and independent calculations. Estimate sets contrast factors/divisors below one, above one and equal to one, avoiding an unqualified rule that multiplication always increases or division always decreases a number.

Each generated calculation has **Animate working**, opening that exact question in a step-controlled dialog. The dialog begins with the written expression, then uses the same numerical procedure animation. It supports Next move, Back, Replay move and Reset. This is separate from the independent hidden answer and optional bar model.

A procedure explorer also offers selected examples and a guaranteed-different fresh calculation. It starts again with the written question whenever the example changes. Students work on paper or explain orally; no pupil submissions or grades are collected.

## Reuse and scope

Reuses the existing configurable fraction lesson engine, question-first delivery, bar renderer, local progress/seeds, teacher-note and key-idea dialogs, and Fraction Snap's exact gcd/lcm helpers. The existing visual-methods, fraction-division and multiplication-methods tools are linked in Teacher notes. No existing standalone tool is removed.

New files are in `tools/fraction-product-lesson/` (shared model, procedure renderer, lesson configuration, exact-question dialog and styles) and `tools/fraction-division-lesson/index.html`. App registration and topic/lesson-hub links are in `app.js`. The common lesson engine accepts an optional worked-animation button and passes current problems to an opt-in lesson binder; previous fraction lessons do not enable this feature.

The area model uses proper fractions of one rectangle. The numerical procedure also supports whole-number and selected improper-fraction examples. This is not a full mixed-number conversion or negative-fraction course. Division by zero is rejected. All rational arithmetic is exact integer arithmetic before formatting; result simplification uses the same divisor for numerator and denominator.

Access retains existing trial/membership arrangements. No database, payment, authentication-policy or pupil-record changes.

## Verification

Automated tests cover exact products/quotients and simplification, zero boundaries, selected/fresh formula rendering, procedure order, divisor-only reciprocal stages, area-cell counts, quotient-group remainders and both selected sequences. Browser checks cover all model/procedure reveals, fresh/original practice, matching-question dialogs, replay/reset, stable first-factor values during the reciprocal move, desktop layouts and mobile/tablet widths. The earlier fraction suites remain regression checks.

Saved locally. Publication uses the usual deployment workflow.
