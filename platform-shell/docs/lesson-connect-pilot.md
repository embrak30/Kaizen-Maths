# Ready-to-teach Connect pilot

## Scope and use

The pilot covers **Pythagoras’ theorem — Lesson 1** (`#/classroom/pythagoras-lesson`) and **A-level Integration — Antiderivatives and standard integrals** (`#/classroom/alevel-integration-basics-lesson`). Open either through Ready-to-Teach Lessons, choose **Connect** on the outer classroom toolbar, then join on a phone/tablet using the same teacher account and approve the connection on the classroom display.

The connected remote provides:

- Back a step, reveal the next step, next page, start of lesson and a page-selector lesson map.
- Fresh/original practice where the active page provides it. The classroom display generates the questions; the remote receives the actual reference and question state.
- Full/hide working, starter-answer controls, and individual practice answer controls. Pythagoras practice can open and step through its existing worked-solution dialog.
- The existing starter/reflection timer controls when a timer is present.
- Teacher notes in a remote-only disclosure. While connected, the projected notes button is hidden and any open notes dialog is closed. Disconnect restores the button.

## Architecture

`tools/_shared/lesson-connect.js` is an opt-in bridge, loaded only by the two pilot pages. Each player supplies its actual slide state and callbacks to existing teaching controls. It does not reconstruct mathematics or generate a second question set.

`assets/site/lesson-remote.js` and `.css` provide the lesson-specific phone/tablet interface. The existing generator remote remains available for other tools. The connected lesson view hides the pairing form/workspace chrome and keeps its main navigation controls sticky.

The existing `classroom_remote_sessions.display_state` JSON stores the lesson snapshot and command acknowledgement; `last_command` transports commands. **No SQL migration or additional service is needed** if existing Connect already works. Existing authentication, workspace access, pairing approval, owner RLS and expiry rules are unchanged. There are no production data or infrastructure changes in this implementation.

Every lesson command targets a particular frame instance and state revision. Commands based on a previous page, question or reveal are rejected and acknowledged with a refresh message. Controls wait for acknowledgement before another lesson command is sent. Timer ticks do not invalidate navigation. UI state is published after local interactions and polled during the session. Reopening the phone/controller preserves the mounted classroom lesson. Reopening the classroom lesson itself still starts at Getting Started, following the existing lesson convention.

Notes are authored lesson guidance, not pupil data. They are escaped as text on the remote and never opened by a remote command on the projector. The bridge exposes no notes-opening action.

## Verification

- `tests/lesson-connect.test.cjs`: revision and frame-instance guards, timer stability, notes isolation, safe notes rendering, acknowledgement gating, and opt-in pilot scope.
- `tests/browser/lesson-connect.cjs`: two local browser pages with mocked authentication and session storage; real pairing/approval flow, page controls, local/remote reveals, fresh/original practice, Pythagoras worked-solution steps, A-level single-problem practice, timer, notes isolation, controller reload/brief connection interruption, mobile widths and legacy generator controls.
- Existing marketing/navigation/checkout and all 38 A-level guided-practice tests.

Browser tests use `KAIZEN_PLAYWRIGHT_MODULE`, optional `KAIZEN_CHROME_PATH` and `KAIZEN_PREVIEW_URL` (default `http://127.0.0.1:8765`). Unit tests accept the existing `KAIZEN_MARKETING_NODE_MODULES` dependency location.

## Boundaries

This is not yet a rollout to other lessons or independent visualizer controls. Current polling introduces a short delay; it is not screen-sharing. The pilot does not add pen/pointer controls to the lesson-specific remote. Existing session expiry (25 minutes) remains in force. Two-device tests use local fixtures and do not verify deployed Supabase or a live school account. Production deployment and a real-device smoke test remain separate steps.
