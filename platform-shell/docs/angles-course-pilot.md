# Angles course pilot

Built locally; this document does not indicate production deployment. The migration has not been applied.

## Scope

One chapter of the existing expanded Angles workbook, pages 6–10. Six activities: a worked example (E01), guided practice (Q007), recognition (Q008–009), practice (Q010–012), choosing the fact (Q013–015), and checkout (Q016–018). Original question IDs, answers and worked steps are retained. The diagrams reproduce the workbook's parameters as accessible SVGs; the published PDFs are unchanged.

Pupils see one question at a time and write their calculations and reasons on paper. They can revisit any activity, save their place, record an optional confidence reflection, and mark paper ready for checking. This is **not automatic marking or a mastery award**. There are no uploads, timers, pass gates or email notifications. The example reveals each line of reasoning; the other worked solutions are in the teacher view. Public teacher PDFs already exist, so solution hiding is a teaching convention, not a security boundary.

## Where to open it

- `#/angles-course/preview`: sample pupil/teacher views; in-memory changes only. No real pupil record or API writes. Reloading or leaving the page resets the sample.
- `#/angles-course`: enabled-school/admin teacher workspace. Link in Pupil Module and Angles workbook card.
- `#/pupil-course/<course-code>`: pupil-only layout, course code plus existing private class pupil code. Course links also appear in the teacher workspace.

This uses the existing code-based pupil identity, not Google accounts for children. Private pupil codes travel in POST bodies, never in URLs or local storage. Leaving/reloading requires re-entering the code. Saved database progress is restored after joining again. Only aliases, not pupil names/contact details, should be entered in class rosters.

## Teacher workflow

1. Create an active class and pupil roster in the existing Pupil Module.
2. Open Angles course pilot; select that class and create course access.
3. Share the course link/code and each pupil's existing private class code separately.
4. Select the assignment and pupil in the teacher view. Each activity displays the pupil's readiness and confidence separately from teacher judgement.
5. See the paper, tick **I have seen the paper work**, then choose Not checked yet, Checked, Secure, More practice needed, or Revisit together. Add optional feedback. Work seen alone is supported without a judgement.
6. Save the review. Pupils see it when they save/reopen the course; there is no real-time subscription. Refresh the teacher report to load new pupil activity.
7. Close access when finished. Closing disables pupil join and progress writes, retaining records for teacher review. No deletion UI is included.

Pupil readiness is a self-report, not proof of completion. Teacher review can be recorded even before the pupil marks ready. Pupils can keep working without waiting for teacher review. A subsequent pupil save does not overwrite the previous teacher review; that judgement describes the last paper checked. Teachers must update it after checking revised work.

## Database and access

New migration: `migrations/20261213_angles_course_pilot.sql`. Requires the existing `profiles`, `schools`, `class_groups` and `class_group_members` schema.

- `pupil_course_assignments`: teacher/class/course version, shared random 14-character access code, active flag.
- `pupil_course_progress`: one record per assignment/pupil/activity, readiness, confidence, work-seen flag, teacher judgement, feedback, submission/review timestamps and reviewer.
- Both tables have RLS enabled and no direct anonymous/authenticated privileges or policies. Access is through `api/pupil-courses.js`, using the existing server-only Supabase service-role setup.
- Every teacher request verifies the session and enabled-school/admin role. Non-admins can only access their own assignments and active class groups. School/module-disabled and inactive class/pupil records cannot join.
- Pupil requests verify both codes and return only that pupil's progress. They whitelist pupil-writable fields and cannot submit teacher judgements or feedback. Teacher reports omit private pupil codes. Responses use `Cache-Control: no-store`.
- Closing an assignment blocks pupil access immediately. Removing an active class member also blocks their access. Existing foreign-key cascades remove dependent course records when a roster/class is deleted, so take care with class deletion.
- No new third-party services, credentials, or recurring service subscriptions are required. Database/API usage still counts toward existing quotas.

## Activation and verification

1. Review this change locally at `http://127.0.0.1:8765/#/angles-course/preview`.
2. In a staging Supabase project, apply the new migration after the pupil-module schema and deploy the API/client to a preview environment using that staging project's server credentials.
3. With disposable staging classes, verify teacher creation, private-code join, save/rejoin on another browser, all review choices, pupil field spoofing, cross-class and cross-teacher denial, disabled schools, inactive members, and closing access. Confirm real PostgREST upserts preserve teacher fields on pupil updates and pupil fields on teacher updates.
4. Check desktop/mobile pupil and teacher views. Ensure paper question IDs match the linked workbook pages.
5. Only after approval, apply the migration and deploy to production. No production changes have been made by this implementation task. Keep existing workbook PDFs and ordinary pupil tasks unchanged.
6. Rollback: remove the new links/routes/API deployment to stop use; preserve the two tables until any pupil records have been handled under the school's retention policy. Do not drop records blindly.

Automated checks: `tests/angles-course.test.cjs` exercises source provenance, mocked API permissions, field separation, rejoin, disabled/closed access and the sample pupil/teacher UI. These are not a live-database integration test. SQL still needs execution in staging before real pupil use.

## Deliberately outside this pilot

Full workbook conversion, extra chapters, course certificates, pupil uploads, notifications, parent accounts, class analytics exports, and self-registration. School retention/erasure arrangements should cover these new progress records before real rollout.
