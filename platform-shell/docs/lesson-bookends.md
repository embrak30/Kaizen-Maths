# Shared lesson opening and ending

All 36 ready-to-teach lesson pages now open and finish with the same two distinct page types.

## Getting Started

Each lesson opens at **Getting Started**, with four topic-specific prerequisite questions in a compact two-by-two grid. Answers start hidden and can be shown individually. Returning with Start or reopening the lesson hides them again. Narrow mobile screens stack the cards where needed.

The shared catalogue in `tools/_shared/lesson-bookends.js` contains one four-question set for every lesson route. Questions connect to prior knowledge needed for that particular lesson. Existing mathematical teaching stages remain in order. An older prerequisite starter is removed when the standard opening replaces it, so it is not shown twice. Source indices are retained for the simultaneous-equations section headings.

A lesson now opens at its first page rather than restoring an already-revealed screen from the previous visit. Generated-practice preferences are preserved; the lesson map still permits navigation to any stage.

## Thinking About Thinking

The last page is **Thinking About Thinking**. It samples nine distinct questions from the existing 42-question Exit Ticket Choice Board bank. Nine solid-colour circles are arranged in a diamond, in rows of 1, 2, 3, 2 and 1. No title, number or question is visible on the circles. Accessible labels identify colours without disclosing their questions.

Choosing a circle reveals its question and starts the five-minute writing timer. Pause/resume, reset and choosing another colour remain available. Returning to the colour choices draws a fresh set; revisiting the final page also draws a fresh set. Colour assignments are shuffled separately from question identities. The same nine-question set is not repeated on consecutive draws.

The standalone 42-question choice-board tool is unchanged. The shared bank remains the authoritative source; no extra reflection questions are invented for this feature.

## Implementation and checks

The six lesson engines normalise their slide arrays before starting. Shared opening/ending behaviour uses `lesson-bookends.js`, `ready-lesson-support.js` and its stylesheet. All wrappers load the local mathematical typesetter and shared prompt bank as needed. Teacher-owned discussion remains optional in Teacher notes.

`tests/lesson-bookends.test.cjs` checks all 36 four-question sets, mathematical typesetting, hidden-answer markup, endpoint normalisation, nine distinct choices from the existing 42 and wrapper dependencies. Chrome checks cover answer toggles, Start/reopen behaviour, blank circle labels, distinct random draws, prompt display, timer controls and desktop/mobile sizing. Existing worked examples and access arrangements are retained. Changes are local; deployment is separate.

## Getting Started identity

Every opening retains its four prerequisite questions and hidden individual answers. A consistent opening spread places today's date, two topic-specific learning goals, a notebook reminder and a five-minute timer alongside the questions. Dates use the viewer's current local calendar date, formatted in UK English. The timer starts on demand, supports pause/resume/reset and uses elapsed wall time to avoid drifting in background tabs. Leaving the page stops its interval. Each new opening starts at slide zero with answers hidden and the timer reset; restoration from the browser back/forward cache also restarts the lesson.
