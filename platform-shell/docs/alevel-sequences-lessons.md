# A-level sequences and series

Three teacher-led lessons are linked from **Ready-to-teach → A-level Sequences and Series** and the A-level worksheet library. They use the existing trial/subscription access guard and shared A-level classroom player. There are no pupil-module or database changes.

| Lesson | Route | Existing Topic Practice |
| --- | --- | --- |
| Arithmetic sequences and series | `#/classroom/alevel-arithmetic-series-lesson` | `p4-4-student.pdf` |
| Geometric sequences and series | `#/classroom/alevel-geometric-series-lesson` | `p4-5-student.pdf` |
| Sigma notation and connected sequence problems | `#/classroom/alevel-sigma-sequences-lesson` | `p4-3-student.pdf` |

Each lesson has four Getting Started retrieval questions, date, objectives and five-minute timer; a quick refresh; a single kickoff; four original selected examples; fresh single-problem guided practice; reasoning/error analysis; and the existing Thinking About Thinking reflection board. Teacher guidance is separate. Reveals are cumulative, with space reserved for all working. New openings restart at Getting Started. Students work on paper. Marks are illustrative Kaizen guidance rather than official exam-board schemes.

The arithmetic lesson covers term conditions, deriving the sum by pairing, inverse sums with quadratic equations, blocks of terms including negative terms, and seating models with integer constraints. The geometric lesson covers recovering a negative ratio, deriving a finite-sum formula by shifted subtraction, exact infinite tails including alternating cases, and rebound-distance modelling. The connected lesson covers shifted sigma limits, geometric blocks, affine recurrences via deviations from a fixed point, and logarithmic thresholds with adjacent-integer checks.

`alevel-sequences-model.js` extends the existing A-level model chain. Twelve parameterised problem families supply both selected examples and deterministic fresh practice. Existing `sequences-series` tools and PDFs are linked in teacher notes; their generators and PDF files are unchanged. The shared guided-practice controller displays one problem at a time from each bank of four, supports exact references and restores the selected example.

Validation includes 3,600 seeded problems checked against independent term enumeration, convergence/tail calculations, recurrence iteration, integer threshold bounds, strict KaTeX and valid resource paths. The shared controller is checked across all 18 A-level lessons (15 algebra/sequences plus three binomial lessons). Local Chrome content checks cover cumulative reveals, stable panels, working fit at 1366×768, one-question practice and fresh/reset controls. Browser content tests bypass authentication locally only; production permissions are unchanged. Production deployment is not included.
