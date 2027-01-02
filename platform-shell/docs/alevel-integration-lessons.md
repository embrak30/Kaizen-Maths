# A-level integration lessons

Five teacher-led lessons are linked under **Ready-to-teach → A-level Integration**, with an entry link from the A-level worksheet library. Existing trial/subscription access remains unchanged. No pupil-module, database, payment or production-infrastructure changes are included.

| Lesson | Classroom route | Existing companion Topic Practice |
| --- | --- | --- |
| Antiderivatives and standard integrals | `#/classroom/alevel-integration-basics-lesson` | `p8-2a-student.pdf` |
| Definite integrals, area and limits of sums | `#/classroom/alevel-definite-area-lesson` | `p8-3b-student.pdf` |
| Integration by substitution | `#/classroom/alevel-integration-substitution-lesson` | `p8-5a-student.pdf` |
| Integration by parts and partial fractions | `#/classroom/alevel-parts-fractions-lesson` | `p8-5b-student.pdf` |
| Separable equations and accumulation models | `#/classroom/alevel-integration-models-lesson` | `p8-7-student.pdf` |

These PDFs are existing companion topic sheets, not new combined packs containing every broader lesson example. Teacher notes also link the existing integration, substitution/parts, rational-integral and differential-equation tools. Their generators and PDF files are unchanged.

## Classroom structure

Each lesson has four Getting Started retrieval questions, date/objectives/five-minute timer, quick refresh, one kickoff, selected worked examples, single-question fresh practice, reasoning/error analysis and the existing Thinking About Thinking reflection. Reopening starts at Getting Started. Students work on paper; teacher guidance stays in the notes dialog. Suggested marks are illustrative Kaizen exam-style guidance rather than an official examination-board scheme.

All worked lines remain visible through subsequent reveals. Their full space is reserved before revealing. The existing guided-practice controller displays only one problem from the current internal bank, generates fresh seeds, restores the selected example and reopens exact problem references. Lessons 2 and 4 have five selected examples/families; the other lessons have four. This does not display five practice cards simultaneously. Each complete solution remains in one classroom frame at the tested desktop/projector sizes; mobile uses a responsive vertical layout.

## Mathematical coverage

The 22 families in `alevel-integration-model.js` cover:

- Rational powers, roots, reciprocals, standard exponential/trigonometric/logarithmic primitives, initial conditions and half-angle identities.
- Explicit upper/lower endpoint substitution, total area across an axis crossing, areas between curves, parametric areas and a right-endpoint Riemann-sum derivation using a supplied sum-of-squares identity.
- Linear and quadratic substitutions, recognising a logarithmic derivative quotient, and changing both bounds for a definite substitution involving a square root.
- Integration by parts, a logarithm treated as a product with one, repeated parts, distinct linear partial fractions, and division followed by simple/repeated-factor decomposition for an improper rational function.
- Separable exponential and rational initial-value problems, the connected interval containing an initial point when the solution has poles, cooling towards ambient with a half-excess time, and position/displacement/total distance from a velocity model.

Constants are explicit in indefinite answers, determined by initial data in particular solutions and absent from definite values. A chosen intermediate primitive in repeated parts has its constant absorbed in the one final C. Logarithmic primitives retain absolute values unless positivity has been established, and constants are interpreted on a connected domain interval. The power rule excludes exponent −1. Substitution changes the differential and either restores the original variable or changes both limits. Division during separation can exclude constant branches; the given positive/non-zero initial values select the intended branch.

The axis-area example deliberately has a zero signed integral with positive geometric area: y=x(x−a) on [0,3a/2]. The two signed contributions are −a³/6 and a³/6; the geometric area is a³/3. The motion example similarly distinguishes signed displacement from distance but uses v(t)=t²−a² and a non-zero initial position.

## Visuals and implementation

The module extends the existing A-level model chain. New conditional hooks in the shared player activate the integration SVG renderer only when a problem carries `integrationDiagram` and the helper is loaded. Other lessons retain their existing renderers.

Fixed-size SVGs show the stated integrand/curves, signed right-endpoint strips and revealed geometric regions. The strip count increases through worked reveals; captions explicitly distinguish a finite approximation from the exact integral. Axis-crossing areas use separate coral/gold regions after the sign/split steps. Between-curve shading appears after intersections and the upper/lower ordering are established. Givens and calculated bounds are labelled at the appropriate stages. The Riemann-sum example provides a full algebraic limiting calculation rather than claiming a finite strip diagram is exact.

## Validation

`tests/alevel-integration-lessons.test.cjs` checks 6,600 seeded questions using numerical differentiation of primitives, independent quadrature of definite values, partial-fraction recombination through primitive derivatives, changed bounds, domains, initial conditions, separation models, signed motion quantities, strict KaTeX and valid resource links. The guided-practice controller tests all 38 A-level lessons (35 in this model chain plus three binomial lessons).

Local Chrome checks cover every selected solution, reserved working dimensions, all practice families, fresh/hide/reveal/original controls, desktop and 1280×720 projector fit, mobile document width and restart behaviour. Focused visual checks cover fixed figure dimensions, strip refinement, both positive and negative strip heights, separate positive geometric regions, between-curve shading, resets and all five exact library links. Authentication is stubbed only in content tests; production guards remain unchanged. Deployment is not included.
