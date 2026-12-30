# Quadratics: conceptual teaching pathway

30 December 2026. Implemented locally; not deployed. Start at **Ready-to-Teach Lessons → GCSE Algebra course → Quadratics: follow the full teaching sequence**. The course map and unit selector connect the existing routes with the new lessons; no original practice tool was moved or removed.

## Sequence

| Part | Lessons |
| --- | --- |
| 1. Patterns and factorisation | Perfect squares and squared brackets; expanding two brackets; factorising when a = 1; factorising when a > 1; common factors and difference of squares |
| 2. Completing the square | Find the missing square; add and subtract to preserve equivalence; fractional coefficients and a > 1; solve using completed squares; derive the quadratic formula |
| 3. Equations and applications | Solve by factorising; solve with the formula; choose a method; model real-world situations; mixed exam-style practice and an illustrative marked response |
| 4. Connections | Existing quadratic graphs, quadratic inequalities and line–quadratic intersections |

This is an 18-lesson linked pathway with at most five lessons in a part. Fifteen lessons have detailed quadratic teaching sequences; the three connection lessons retain their existing engines. Ten new routes expand the underlying Algebra course from 36 to 46 lessons (45 new routes plus the original elimination lesson), with twelve short storage/catalogue units. The site catalogue contains 130 unique ready-to-teach lesson entries.

## The conceptual build-up

- Begin with a numerical square growing by one unit: the two strips and the final corner are distinct reveals.
- Build `(x + p)²` with an x-square, one px strip, the second px strip, and the p² corner. Connect every region to one product.
- Practise identifying perfect-square patterns and near misses. Squared brackets are not expanded by squaring only the first and last terms.
- For `x² + 8x`, represent the two unknown equal strips before naming their widths. Halve eight to obtain four; only then reveal the corner area sixteen. The corner is not visible before that calculation.
- Distinguish **adding a missing term** from **rewriting an equivalent expression**. To preserve the original value, add sixteen and subtract sixteen; the compensation appears separately beside the completed-square model.
- Extend to existing constants, negative middle terms, odd coefficients and leading coefficients greater than one. Fractions remain exact and vertical. The correction inside an outside multiplier must also be multiplied.

Area illustrations explicitly use positive lengths. Negative constants use signed multiplication tables, not negative physical areas. The selected teaching examples and the fresh practice use the same problem/step/frame model so the mathematics and reveal state stay aligned.

## Factorisation and solving

For monic quadratics the product and sum conditions are checked separately, followed by filling each bracket and expanding as a check. Negative and zero constants are included.

For non-monic quadratics the sequence identifies a, b and c; calculates ac; checks a product/sum pair; splits the middle term; groups; factors each group with its sign; extracts the complete common bracket; then verifies all four products. Common factors, negative outside factors and differences of squared expressions are taught separately.

Equation solving first reaches a zero product. Each factor is solved independently, both candidates are kept, and both zero factors are checked. Dividing by an unknown and losing a zero root is an explicit error model. Completing-square solutions isolate the square and retain both square-root branches; repeated roots and no-real-root cases are included.

Formula application labels signed coefficients, computes b² and the signed 4ac separately, calculates the discriminant, negates b, forms the complete denominator and numerator, then explores both branches. Exact values precede requested rounding.

## Formula derivation

The derivation starts with `a ≠ 0`, divides the original equation by a, completes the square by adding the same term to both sides, and combines the fractions. It then multiplies by `(2a)²` to obtain `(2ax + b)² = b² − 4ac` before taking square roots. This avoids the incorrect assumption that `√(4a²) = 2a` when a is negative. The non-negative discriminant condition, both square-root signs and division of the entire numerator by `2a` are explicit. Positive, zero and negative discriminants are distinguished for real solutions.

## Applications and error analysis

Practice includes four distinct application families: rectangle dimensions, consecutive positive integers, a ball-height model with non-negative time, and a uniform outside border. Every family forms an equation before solving, returns to the original domain, rejects only invalid candidates and retains units. Integer-product diagrams do not label integer values as metres.

Error models address missing cross-products, a correct product with an incorrect sum, using c instead of ac, changing an expression while completing its square, losing the outside multiplier, omitting a square-root branch, dividing away a zero root, an incomplete quadratic-formula numerator and signed square-root assumptions.

The marked response is illustrative and is explicitly not an official exam-board scheme. Mixed practice accepts mathematically valid alternative methods; no automatic pupil marking is added.

## Classroom delivery and implementation

The common Getting Started page, objectives, date, timer, definitions, Keywords and Thinking About Thinking ending remain. Worked questions stay visible while one justified step is revealed at a time. Practice has distinct new/original sets, separate answer controls and full worked solutions. Teacher notes remain separate from the projected mathematical questions.

`quadratics-model.js` contains the exact mathematics, visual frames and bounded generators. `quadratics-pathway.js` registers the new lessons, teaching sequences and links. The existing Algebra player uses these models for the fifteen enhanced lessons and retains its existing Worksheet Builder adapter for other lessons. Original standalone tools, access guards, subscription rules and database schemas are unchanged.

The new practice is bounded rather than a general symbolic solver. The pathway covers GCSE real-number quadratics and does not add complex-number solving or claim exam-board endorsement. Teacher review of pacing and entry points remains appropriate.

## Verification

Automated checks cover every authored equation, many fresh seeds, factor coefficients, equivalence of completed-square forms, every generated real root in its original equation, discriminant/root counts, context restrictions and early-frame answer hiding. Browser checks cover teaching and all four practice questions through every reveal, including diagram bounds, panel/page fit, new/original sets, worked solutions, Keywords and restart on projector and mobile layouts. All 182 automated checks pass, including the broader existing lesson regression suite. A final additional screenshot rerun was blocked by an automatic approval timeout; the earlier full projector, mobile and individual-panel checks passed.

No production deployment is included.
