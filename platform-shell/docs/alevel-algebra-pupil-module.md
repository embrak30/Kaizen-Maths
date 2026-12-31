# A-level Pure: Algebra and Functions — first module

Implemented locally; not a deployment or confirmation of live Supabase activation.

## Review routes

- `#/alevel-algebra-course/preview`: sample pupil/teacher views. In-memory records only; leaving/reloading resets them.
- `#/alevel-algebra-course`: enabled-school/admin assignment and teacher paper-check workspace.
- `#/pupil-course/<course-code>`: existing course/private-class-code join; API resolves the assigned course/version.
- `tools/alevel-algebra-foundations-lesson/index.html?lesson=1` (or 2/3): standalone classroom lesson player.
- Entry links: Pupil Module, A-level ready-made resource library and Ready-to-Teach Lessons.

Module 1 covers rational indices and algebraic powers; surds and rationalising denominators; connected exact-algebra exam practice. It is the beginning of Algebra and Functions, not the completed Pure course or a completed functions unit.

## Teaching and provenance

Uses the existing Getting Started layout, four prerequisite questions, current date, objectives, five-minute timer, question-first kickoff, definitions and non-examples, cumulative vertical worked examples, five-question paper practice, error analysis, notebook key idea and existing random nine-colour Thinking About Thinking board. Teacher guidance is in a separate dialog; embedded pupil lessons hide that guidance. Reveals change visibility inside reserved working space, preserving earlier lines.

Existing P2.1/P2.2 Topic Practice and teacher PDFs remain unchanged and linked, along with the existing exponents-index-notation and surds-radicals tools. A shared, deterministic module model supplies additional curated examples and fresh five-question sets. This does not call the legacy generators or imply their unrestricted mixed modes are fully 9MA0-filtered. Mixed practice includes a fractional-power equation solved by substitution, restrictions, exact geometry and conjugates. All suggested marks are original Kaizen guidance, not official Pearson marking.

The module player starts from Getting Started on each opening. In the pupil course, reopening the lesson dialog without changing the page retains the same lesson step; returning to the course does not change the selected question set. The pupil can follow the explanation, then work on paper below it. No uploads, automatic security judgements, or pass gates are introduced.

## Persistence and teacher reviews

`assets/courses/registry.js` allowlists the existing Angles pilot and new module. The existing API validates every activity against its assignment course/version and retains ownership, school enablement, active roster and private-code checks. Pupil fields are whitelisted separately from teacher judgements.

Fresh practice seeds are saved with activity progress; teacher reports reconstruct precisely the same set and worked solutions. Pupils write the lesson/set/Q number on paper. Choosing a different seed changes readiness to in-progress; the previous judgement/feedback remain labelled as applying to an earlier set. Such a judgement is not counted as secure for the current set. A review request with a stale set reference is rejected and must refresh. The current implementation checks this before the write; it is not a transactional lock against simultaneous changes in another browser. Server-side transactional concurrency is a future hardening item if concurrent multi-device reviewing is required.

Teacher statuses: not checked, checked, secure, more practice, revisit together; checked judgements require confirming paper was seen. A pupil can continue without waiting. The preview simulates this without touching real records.

## Database activation (not performed)

1. Confirm the existing school/pupil-module schema is installed (schools, classes and class members).
2. Run `migrations/20261231_alevel_pure_courses.sql` in staging. This is now a complete setup: it creates missing course tables, or upgrades an existing Angles installation, in one transaction. The older Angles course migration is not required first. It preserves existing records, broadens course/activity constraints and adds current/reviewed practice references. If a prerequisite school/class table is absent, it stops with an explicit message before making changes.
3. Deploy the API/client to a staging preview. Use disposable school/class/pupil records to verify creation, code join, save/rejoin, exact seed reconstruction, paper review, pupil/teacher field separation, cross-class denial, disabled/closed access and old Angles behaviour against real PostgREST.
4. Verify that partial upserts preserve fields owned by the other role; mocked tests are not live database integration tests.
5. Deploy the migration and application together only after staging verification. The updated API selects the new columns for both courses. On an old schema it shows an explicit database-update message; it must not be deployed alone ahead of its migration.

No production SQL, credentials, payment or access configuration was changed. No new paid service is required. Existing hosting/database quotas still apply. School retention/deletion policies must include these course records as for the Angles pilot.

Rollback application and schema as a coordinated change. Retain real pupil records; do not reapply Angles-only constraints while A-level rows exist.

## Validation

`node tests/alevel-algebra-module.test.cjs`: 3,000 seeded questions; strict KaTeX; independent numerical checks for fractional powers, surd sums and substitution roots; mocked API course membership, ownership, school enablement, field spoofing, saved set references, paper judgement requirements and Angles compatibility.

Browser checks cover all three lesson players, cumulative working, fresh practice, preview paper-review flow, discovery links, Angles preview and mobile layout. This is not a claim that all questions in the original PDF bank have been newly validated.
