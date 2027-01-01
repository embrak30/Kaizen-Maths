# A-level exponentials and logarithms lessons

Five teacher-led lessons are linked from **Ready-to-teach → A-level Exponentials and Logarithms** and the A-level worksheet library. Existing trial/subscription access is preserved. There are no pupil-module, database, payment or production-infrastructure changes.

| Lesson | Classroom route | Linked Topic Practice |
| --- | --- | --- |
| Exponential functions and logarithmic inverses | `#/classroom/alevel-exponential-functions-lesson` | `p6-3-student.pdf` |
| Log laws and logarithmic equations | `#/classroom/alevel-log-laws-lesson` | `p6-4-student.pdf` |
| Solving exponential equations | `#/classroom/alevel-exponential-equations-lesson` | `p6-5-student.pdf` |
| Logarithmic straight-line models | `#/classroom/alevel-log-models-lesson` | `p6-6-student.pdf` |
| Growth, decay and proportional rates | `#/classroom/alevel-growth-decay-lesson` | `p6-7-student.pdf` |

The lessons reuse the shared A-level classroom player: four Getting Started retrieval questions, date/objectives/five-minute timer, quick refresh, one kickoff, four selected examples, one-question fresh practice, reasoning/error analysis, and the existing Thinking About Thinking reflection. Earlier solution lines remain visible. Space is reserved before reveal, and reopening begins at Getting Started. Teacher guidance and source-resource links remain in the notes dialog. Original questions and marks are illustrative Kaizen exam-style material rather than official examination-board questions or schemes.

`alevel-exponentials-model.js` extends the existing model chain with twenty problem families: exponential inverse/domain/range; exact logarithms; change-of-base equations; quotient log domains; full log expansions; product/quotient equations with argument checks; unknown log bases; common-base and different-base exponential equations; quadratics and reciprocal quadratics in eˣ; natural-log semi-log lines; log–log power lines; base-ten semi-log lines; powered-response linearisation; growth calibration; strict decay thresholds; annual percentage versus continuous growth; and a supplied proportional-rate relationship. Each internal bank contains four families, but the existing guided-practice controller shows only one question, supports fresh seeds, restores the selected example and reopens exact references.

Important domain distinctions are explicit. A log of a quotient can be valid with two negative factors, whereas splitting it into two real logs would be invalid there. Original arguments remain positive in log-law equations. A log base is positive and differs from one. A substituted variable eˣ is strictly positive. A whole-hour decay threshold uses a strict inequality, with adjacent whole-hour checks; continuous doubling times are not rounded to integers. The proportional-rate relationship is supplied, so this lesson does not attempt to teach differentiation from scratch.

The exponential-function question includes a local SVG graph of the stated original function, its axes and horizontal asymptote. It does not draw the inverse. The optional graph hook is conditional on `exponentialDiagram`; other lessons retain their renderers. The existing `logarithms-practice`, functions and graph-transformation tools and existing PDFs are linked, not modified or regenerated.

Validation: 6,000 reproducible problem instances, strict KaTeX, independent inverse compositions and domain tests, original-equation checks, rejected-root checks, reconstructed straight-line models, growth/decay identities and strict integer threshold checks. The shared practice controller is tested across all 28 A-level lessons (25 in this model chain plus three binomial lessons). Local Chrome content checks cover selected examples, fresh practice, cumulative reveals, stable working panels, catalogue links, desktop/projector fit, mobile document width and restart behaviour. Production authentication guards are unchanged; browser content tests stub them locally only. Deployment is not included.
