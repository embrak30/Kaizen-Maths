# Teacher-owned discussion in ready-to-teach lessons

The 36 lesson pages retain their existing mathematical design. Discussion is optional and led by the teacher. Students do not see routine names, phase buttons, automatic question cycles or repeated facilitation instructions.

## Teacher workflow

1. Open **Teacher notes** at a useful point in the lesson.
2. Consider the suggested purpose: connect to prior knowledge, explore a relationship, protect an independent attempt, examine different ideas or make sense of learning.
3. Choose a possible structure: See, Think, Wonder; Think, Pair, Share; or Turn and Talk. These describe ways to organise discussion, not a mandatory slide sequence.
4. Select one question, write your own, or continue without one.
5. **Show question** closes the notes and displays only the chosen question for students. Closing it returns to the lesson; teacher guidance stays closed.

Prompts vary by mathematical topic and invite prior connections, original starts, alternative representations, comparisons and challenges. They do not automatically reveal a method or a correct answer. Teacher-written questions and structure preferences remain in page memory only. There is no pupil data collection or new analytics.

## Implementation

`tools/_shared/thinking-routines.js` supplies notes-only facilitation controls and the plain student-question display. Six lesson engines and the exact-problem working dialogs update the context. Source mathematical questions, diagrams, worked solutions, reveal order, hidden answers and fresh-practice controls are preserved. Presentation commentary remains in Teacher notes.

The teacher can adapt questions to the class, allow different approaches, and decide when silence or independent work is more appropriate than discussion. See `docs/ready-to-teach-lesson-standard.md` for the authoring standard.
