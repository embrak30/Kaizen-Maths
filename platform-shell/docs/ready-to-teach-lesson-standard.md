# Ready-to-teach lesson standard

Use this structure for future Kaizen Maths ready-to-teach units. The Pythagoras lessons and the simultaneous-equations elimination lesson are the current examples. Existing generators remain separate tools; lessons provide a selected teaching sequence with fresh practice inside that sequence.

## 1. Start with what students know

Provide a prerequisite starter, selected questions, individual hidden answers and worked solutions, fresh questions and a return to the selected set. Follow with a visual or real-world problem that motivates the concept. Students work on paper.

## 2. Establish the concept

Build the relationship through diagrams or manipulatives. Ask students to predict before revealing. Include a short notebook key idea. Explain what the mathematics means before introducing a procedure.

## 3. Model the method carefully

Label equations and diagrams, align working vertically, and reveal one justified step at a time. Use consistent mathematical fonts. Match colours between representations and algebraic terms; never rely on colour alone. Include contrasting cases, common misconceptions and Good, Better, Best responses where appropriate.

## 4. Move towards independence

Progress from completing partially worked examples to independently choosing a method, mixed practice, applications and exam-style questions. Show illustrative method and accuracy marks, clearly distinguished from official board schemes. Fresh questions stay inside the lesson, with the original selected set recoverable. Worked solutions must show the method, not just answers, and include appropriate checks.

## 5. Check understanding and reflect

Provide a mathematical final check and an Exit Ticket Choice Board prompt for written reflection. Keep answers behind reveals. Teacher notes, support and notebook ideas belong in optional pop-outs. Provide Start, Back, Next and a lesson map; save progress locally without collecting pupil responses.

## Presentation and safeguards

Use a calm outer frame, white mathematical workspace and strong, readable mathematical colours. Keep each diagram or term's identity consistent; when a side changes role, match the active calculation. Provide text labels as well as colour. Use green for checked answers. Reserve space for reveals so desktop layouts stay stable; allow accessible scrolling on smaller screens rather than clipping content.

Use no more than five lessons in a unit. Retain the existing tools, access controls and worksheet workflow. Verify generated mathematics, hidden answers, fresh/selected-set controls, saved progress, keyboard navigation, desktop layout and mobile behaviour. Keep lesson-specific styles separate from shared base styles to prevent unintended changes to other lessons.

## Student-facing thinking routines

All ready-to-teach lessons use the shared `tools/_shared/thinking-routines.js` support. Keep the projected screen directed to students. A discussion question should ask students what they notice, what strategy they would use, what they want to check, or how they can justify a claim. Do not display instructions such as “ask pupils”, teaching commentary, or prompts about managing the reveal.

Use these routines deliberately:

- **See, Think, Wonder** for an opening question, diagram, representation or new relationship. Students identify information, suggest a connection and raise a question.
- **Think, Pair, Share** for worked-example decisions and practice. Students form an idea, compare explanations with a partner and prepare a justified contribution.
- **Turn and Talk** for contrasting approaches, misconceptions, checks and reflection. Students explain a method and discuss evidence for agreement or disagreement.

The routine appears in the existing question space. Its phase buttons show one student question at a time; the routine title opens a student-facing dialogue with all questions and the choice of another routine. Slides without a question panel use a compact discussion button. The underlying problem, diagram, mathematical reveals, hidden answers and fresh-practice controls are preserved. Discussion does not advance the mathematical reveal or collect pupil responses.

Keep facilitation guidance in **Teacher notes**. The shared support moves projected presentation commentary there and retains mathematical working on the main screen. Source methods should continue to store teaching advice in the slide's `note` field. Add explicit `[data-teacher-only]` to future guidance that must never appear on the projected screen. Questions for students belong in a student prompt, not in teacher commentary.

The six lesson engines call the shared presenter after updating reveal visibility; the fraction, ratio and decimal exact-problem dialogs do the same. Routines stay available across original and fresh questions, and keyboard arrows inside their phase controls do not advance the lesson. No new registration, analytics, permissions or data storage is introduced.
