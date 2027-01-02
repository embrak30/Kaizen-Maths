# A-level differentiation lessons

Five teacher-led lessons appear under **Ready-to-teach → A-level Differentiation**, with a direct link from the A-level worksheet library. Existing trial/subscription access remains in place. No pupil-module, database, payment or production infrastructure changes are included.

| Lesson | Classroom route | Linked companion Topic Practice |
| --- | --- | --- |
| Derivative meaning and power rules | `#/classroom/alevel-derivative-power-lesson` | `p7-1b-student.pdf` |
| Chain rule and standard-function derivatives | `#/classroom/alevel-differentiation-chain-lesson` | `p7-2b-student.pdf` |
| Product, quotient, implicit and parametric methods | `#/classroom/alevel-differentiation-methods-lesson` | `p7-4a-student.pdf` |
| Stationary points, curve behaviour and optimisation | `#/classroom/alevel-stationary-optimisation-lesson` | `p7-3b-student.pdf` |
| Connected rates, inverses and differential models | `#/classroom/alevel-connected-rates-lesson` | `p7-4b-student.pdf` |

These existing PDFs are companion topic sheets, not newly generated packs covering every example in the broader lesson. Teacher notes also link the existing first-principles, product/quotient/chain, trig differentiation, and implicit/parametric practice tools.

## Structure

Each lesson keeps four Getting Started retrieval questions, date, objectives, five-minute timer, a quick refresh, one kickoff, four selected examples, single-question fresh practice, reasoning/error analysis, and the existing Thinking About Thinking reflection. Opening begins at Getting Started. Students work on paper; teacher guidance remains separate. Marks are illustrative Kaizen exam-style guidance rather than an official examination-board scheme.

Worked solutions accumulate vertically and reserve their full space before reveal. Product and quotient derivatives end in simplified factored expressions, including extraction of numeric common factors. Implicit differentiation has ten separate lines: dependent-variable notation, the individual term derivatives, the complete differentiated equation, collecting/factoring y′, division, point evaluation and tangent equation. Parametric second derivatives explicitly divide the t-derivative of the gradient by dx/dt. Fresh practice displays only one problem, rotates the internal bank of four families, restores selected examples and reopens exact problem references.

## Coverage

The twenty families in `alevel-differentiation-model.js` cover quadratic first principles, fractional/negative power notation, tangents/normals including vertical normals, second derivatives with positive/negative/zero signs, layered power/trig/exponential/log chains, product/quotient rules, mixed implicit equations, first/second parametric derivatives, stationary cubics and stationary inflections, derivative signs, open-box optimisation with geometric domains and boundary checks, expanding sphere rates, sliding ladders, inverse-function derivatives, and forming/verifying a cooling differential equation. The proposed cooling solution is supplied; integration is not taught here. The selected first-principles worked family is polynomial; this series does not add first-principles sine/cosine proofs.

Domain distinctions are explicit: square-root denominators require x>0, logarithms require a positive whole argument, trig derivatives use radians, quotient cancellations retain original exclusions, and parametric divisions require dx/dt≠0. A zero second derivative is inconclusive by itself. Optimisation rejects degenerate boundary shapes and distinguishes a local test from the global boundary comparison. Signed velocities are separated from positive speeds.

## Visuals and implementation

The new model extends the existing A-level model chain. The shared player's new conditional renderer/update hooks activate only for problems carrying `differentiationDiagram` and when the new graph helper is loaded. Existing lessons retain their own renderers.

A fixed-size SVG illustrates the first-principles process at x=1 while the algebra derives a general f′(x). Q moves towards fixed P through the reveals; the final line represents the limiting tangent rather than an undefined zero-length secant. Tangent/normal overlays reveal after their equations, including a vertical normal for zero tangent gradient. A ladder diagram labels the given lengths beside their corresponding segments. Fresh examples vary between 3–4–5, 5–12–13 and 8–15–17 triples, and the diagram proportions follow those lengths. Figure dimensions stay fixed; reduced-motion preferences disable the moving-point animation.

## Validation

Tests cover 6,000 seeded questions, central finite-difference comparisons, exact factorisation identities, implicit/parametric gradient identities, stationary classifications, geometric global maxima, connected-rate equations, inverse derivatives, cooling-model verification, valid resource links and strict KaTeX. The shared guided-practice controller is tested across all 33 A-level lessons (30 in the main model chain plus three binomial lessons).

Local Chrome content checks cover cumulative working, stable panels, fresh/reset/original controls, catalogue links, desktop and projector layouts, mobile width and restart behaviour. Focused visual checks cover the secant limit, tangent/normal reveal timing, vertical normals and reduced-motion behaviour. Content tests stub authentication locally only; production guards are unchanged. Deployment is not included.
