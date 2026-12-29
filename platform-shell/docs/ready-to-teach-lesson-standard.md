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

## Teacher-owned discussion and original thought

Thinking routines are optional facilitation choices in **Teacher notes**, not a visible sequence or script for students. The teacher decides whether, when and how to use one. No routine label, phase control or supplementary discussion question appears automatically on the projected lesson.

Prioritise these learning opportunities:

- Connect to prior knowledge before offering a procedure.
- Allow an individual attempt or original conjecture before comparing methods.
- Invite different representations, approaches, counterexamples and student-generated questions.
- Compare explanations without requiring agreement or replacing an original approach with the modelled one.
- Reflect on changes in thinking and questions worth pursuing.

**See, Think, Wonder**, **Think, Pair, Share** and **Turn and Talk** remain possible structures in Teacher notes. Suggestions are subject-specific and vary by purpose. Choose one useful question, use your own, or skip discussion when independent practice is more valuable. Do not run every routine at every reveal.

Teacher notes provides a **Show question** button for each suggestion and a field for the teacher's own question. Showing one closes the notes and projects only that question. Closing the question returns to the lesson without reopening the notes. No pupil responses are collected or saved. The original mathematical questions, animations, hidden answers, practice and lesson progression remain unchanged.

Presentation instructions and commentary stay in Teacher notes. Student-facing mathematical questions remain in their normal position. The six lesson engines and the fraction, ratio and decimal exact-problem dialogs call `tools/_shared/thinking-routines.js` after updating their displays. Future teaching guidance belongs in the slide's `note` field, or an explicit `[data-teacher-only]` element that is moved into the notes.

## Required common opening and ending

Start every lesson with **Getting Started**: four topic-related prerequisite questions, compactly displayed, with individually hidden answers. Finish with the distinct **Thinking About Thinking** page: nine unlabelled coloured circles in a diamond, drawn freshly from the existing 42-question reflection bank, revealing a question and the controllable five-minute timer when chosen. Use the shared normalisation in `tools/_shared/lesson-bookends.js`; retain mathematical teaching stages and avoid duplicating a replaced starter. New lesson routes need their own four-question prerequisite set.


## Practice contract (29 December 2026)

Every implemented lesson must include an independent practice stage, in-lesson fresh questions, restoration of the selected set, separately hidden final answers and a worked solution with Next step, Back a step, Reset working and Complete solution. Use the shared `tools/_shared/lesson-practice.js` controls, while retaining the topic’s own mathematical generator, diagrams and explanations. Reset working whenever a solution opens; do not reveal later results prematurely. Keep the question available and preserve units across multi-step models. Existing native manipulative animations can remain alongside the common worked solution.

The complete catalogue is covered by `tests/lesson-practice-consistency.test.cjs`. See [the practice consistency audit](lesson-practice-consistency-audit.md) for the original 55 routes and subsequent series updates and their practice counts.
