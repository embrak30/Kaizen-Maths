# Student-facing discussion across ready-to-teach lessons

The 36 existing ready-to-teach pages now share three discussion routines:

- **See, Think, Wonder:** notice information or features, suggest a relationship, and identify something to investigate.
- **Think, Pair, Share:** form an idea, compare explanations with a partner, and share a justified contribution.
- **Turn and Talk:** explain a method and discuss agreement, questions and evidence.

The projected text addresses students directly. Existing student questions remain the focus. Phase buttons show one discussion question at a time; the routine title opens the full student-facing dialogue and allows another routine to be chosen. Practice discussions use the currently selected question, including fresh questions. Slides without a question panel use the compact discussion control. Dense desktop slides keep discussion in the pop-out rather than shrinking mathematical content or adding scrolling.

Presentation instructions and method commentary are placed in **Teacher notes**. Mathematical working, diagrams, animated reveals, hidden answers, hints and fresh-practice controls are preserved. In particular, algebraic method commentary moves to the notes while mathematical prediction questions stay on screen. Pythagoras prediction questions remain student-facing.

The support is implemented in `tools/_shared/thinking-routines.js` and its stylesheet. Six lesson engines update it after reveal visibility changes; fraction, ratio and decimal exact-problem dialogs also use it. It introduces no authentication, subscription, database, analytics or pupil-response changes. Routine selection is held in page memory, and phase controls do not advance a mathematical reveal. The broader authoring guidance is in `docs/ready-to-teach-lesson-standard.md`.

Validation included 56 lesson/model/routine tests and real Chrome checks across all 36 lesson pages. Initial and final slide states fit the checked desktop viewport; narrow-screen checks found no document-width overflow. Targeted checks verified keyboard behaviour, hidden answers, the current practice question, exact-problem working, student dialogue choices and teacher-note separation. Changes are local; deployment is separate.
