const crypto = require('crypto');
const { getSignedInUser, readJsonBody, sendJson, supabaseAdmin } = require('./_billing-utils');
const courses = require('../assets/courses/registry');
const defaultCourse = courses['angles-core-pilot'];
const resolveCourse = a => Object.hasOwn(courses, a.course_id) && courses[a.course_id].version === a.content_version ? courses[a.course_id] : null;
const validSeed = n => n === null || (Number.isInteger(n) && n >= 0 && n <= 2147483647);
const REVIEWS = new Set(['not_checked', 'checked', 'secure', 'more_practice', 'revisit_together']);
const CONFIDENCE = new Set(['independent', 'reminder', 'help']);
const assignmentFields = 'id,teacher_id,school_id,class_group_id,course_id,content_version,title,join_code,is_active,created_at';
const progressFields = 'id,assignment_id,pupil_member_id,activity_id,pupil_status,confidence,work_seen,review_status,feedback,submitted_at,pupil_updated_at,reviewed_at,updated_at,practice_seed,reviewed_practice_seed';
const code = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
const fail = (status, message) => { const e = new Error(message); e.status = status; throw e; };
const checked = result => { if (result.error) throw result.error; return result.data; };
async function enabledSchool(db, id) {
  const school = checked(await db.from('schools').select('id,is_active,pupil_module_enabled').eq('id', id).maybeSingle());
  if (!school || !school.is_active || !school.pupil_module_enabled) fail(403, 'Pupil access is not enabled for this school.');
  return school;
}
async function manager(req, db) {
  const auth = await getSignedInUser(req, db);
  if (!auth.user || auth.error) fail(401, 'Please sign in as a teacher.');
  const profile = checked(await db.from('profiles').select('id,role,school_id').eq('id', auth.user.id).maybeSingle());
  if (!profile || !['school', 'admin'].includes(profile.role)) fail(403, 'An enabled school or administrator account is required.');
  if (profile.role !== 'admin') await enabledSchool(db, profile.school_id);
  return { id: auth.user.id, ...profile };
}
async function ownedAssignment(db, who, id) {
  const a = checked(await db.from('pupil_course_assignments').select(assignmentFields).eq('id', id).maybeSingle());
  if (!a || (who.role !== 'admin' && a.teacher_id !== who.id)) fail(404, 'Course assignment not found.');
  return a;
}
async function pupil(db, body) {
  if (code(body.join_code).length < 8 || !code(body.pupil_code)) fail(403, 'Check both codes with your teacher.');
  const a = checked(await db.from('pupil_course_assignments').select(assignmentFields).eq('join_code', code(body.join_code)).eq('is_active', true).maybeSingle());
  if (!a || !resolveCourse(a)) fail(403, 'Check both codes with your teacher.');
  if (a.school_id) await enabledSchool(db, a.school_id);
  const group = checked(await db.from('class_groups').select('id,is_active').eq('id', a.class_group_id).eq('is_active', true).maybeSingle());
  if (!group) fail(403, 'This class is no longer active.');
  const member = checked(await db.from('class_group_members').select('id,pupil_alias').eq('group_id', a.class_group_id).eq('pupil_code', code(body.pupil_code)).eq('is_active', true).maybeSingle());
  if (!member) fail(403, 'Check both codes with your teacher.');
  return { a, member };
}
function pupilUpdate(body, course) {
  if (!course.activities.some(a => a.id === body.activity_id)) fail(400, 'Unknown activity.');
  if (!['in_progress', 'ready_for_check'].includes(body.pupil_status)) fail(400, 'Choose a valid activity status.');
  if (body.confidence && !CONFIDENCE.has(body.confidence)) fail(400, 'Choose a valid reflection.');
  if (course.math && !validSeed(body.practice_seed ?? null)) fail(400, 'Invalid practice reference.');
  // Deliberately whitelist pupil fields: a pupil can never write a teacher judgement.
  return { ...(course.math ? {practice_seed: body.practice_seed ?? null} : {}), activity_id: body.activity_id, pupil_status: body.pupil_status, confidence: body.confidence || null, pupil_updated_at: new Date().toISOString(),
    submitted_at: body.pupil_status === 'ready_for_check' ? new Date().toISOString() : null, updated_at: new Date().toISOString() };
}
function teacherUpdate(body, course) {
  if (!course.activities.some(a => a.id === body.activity_id) || !REVIEWS.has(body.review_status) || typeof body.work_seen !== 'boolean') fail(400, 'Choose a valid review.');
  if (body.review_status !== 'not_checked' && !body.work_seen) fail(400, 'Confirm that you have seen the paper work before recording a judgement.');
  return { work_seen: body.work_seen, review_status: body.review_status, feedback: String(body.feedback || '').trim().slice(0, 1000),
    reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() };
}
async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const action = new URL(req.url, 'http://localhost').searchParams.get('action');
  try {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' });
    const body = await readJsonBody(req);
    const db = supabaseAdmin();
    if (action === 'join' || action === 'progress') {
      const { a, member } = await pupil(db, body);
      if (action === 'progress') {
        const update = pupilUpdate(body, resolveCourse(a));
        if (resolveCourse(a).math) {
          const old = checked(await db.from('pupil_course_progress').select('practice_seed').eq('assignment_id', a.id).eq('pupil_member_id', member.id).eq('activity_id', body.activity_id).maybeSingle());
          if ((old?.practice_seed ?? null) !== update.practice_seed) { update.pupil_status = 'in_progress'; update.submitted_at = null; }
        }
        checked(await db.from('pupil_course_progress').upsert({ ...update, assignment_id: a.id, pupil_member_id: member.id }, { onConflict: 'assignment_id,pupil_member_id,activity_id' }));
      }
      const progress = checked(await db.from('pupil_course_progress').select(progressFields).eq('assignment_id', a.id).eq('pupil_member_id', member.id));
      return sendJson(res, 200, { assignment: { title: a.title, course_id: a.course_id, content_version: a.content_version }, pupil_alias: member.pupil_alias, progress });
    }
    const who = await manager(req, db);
    if (action === 'list') {
      let q = db.from('pupil_course_assignments').select(assignmentFields).order('created_at', { ascending: false }).limit(100);
      if (who.role !== 'admin') q = q.eq('teacher_id', who.id);
      return sendJson(res, 200, { assignments: checked(await q) });
    }
    if (action === 'create') {
      const courseId = body.course_id || defaultCourse.id;
      const course = Object.hasOwn(courses, courseId) ? courses[courseId] : null;
      if (!course) fail(400, 'Unknown course.');
      const group = checked(await db.from('class_groups').select('id,teacher_id,school_id,name,is_active').eq('id', body.class_group_id).eq('is_active', true).maybeSingle());
      if (!group || (who.role !== 'admin' && (group.teacher_id !== who.id || group.school_id !== who.school_id))) fail(403, 'Choose one of your active classes.');
      if (group.school_id) await enabledSchool(db, group.school_id);
      const a = checked(await db.from('pupil_course_assignments').insert({ teacher_id: who.id, school_id: group.school_id, class_group_id: group.id,
        course_id: course.id, content_version: course.version, title: `${course.chapter} · ${group.name}`, join_code: crypto.randomBytes(7).toString('hex').toUpperCase() }).select(assignmentFields).single());
      return sendJson(res, 200, { assignment: a });
    }
    const a = await ownedAssignment(db, who, body.assignment_id);
    if (action === 'close') {
      checked(await db.from('pupil_course_assignments').update({ is_active: false }).eq('id', a.id));
      return sendJson(res, 200, { ok: true });
    }
    if (action === 'review') {
      const course = resolveCourse(a);
      if (!course) fail(400, 'This course version is unavailable.');
      const update = teacherUpdate(body, course);
      if (course.math) {
        const current = checked(await db.from('pupil_course_progress').select('practice_seed').eq('assignment_id', a.id).eq('pupil_member_id', body.pupil_member_id).eq('activity_id', body.activity_id).maybeSingle());
        if (!validSeed(body.practice_seed ?? null) || (current?.practice_seed ?? null) !== (body.practice_seed ?? null)) fail(409, 'The pupil changed practice sets. Refresh before reviewing.');
        update.reviewed_practice_seed = current?.practice_seed ?? null;
      }
      const member = checked(await db.from('class_group_members').select('id').eq('group_id', a.class_group_id).eq('id', body.pupil_member_id).eq('is_active', true).maybeSingle());
      if (!member) fail(404, 'Pupil not found in this class.');
      checked(await db.from('pupil_course_progress').upsert({ ...update, reviewed_by: who.id, assignment_id: a.id, pupil_member_id: member.id, activity_id: body.activity_id }, { onConflict: 'assignment_id,pupil_member_id,activity_id' }));
      return sendJson(res, 200, { ok: true });
    }
    if (action === 'report') {
      const members = checked(await db.from('class_group_members').select('id,pupil_alias').eq('group_id', a.class_group_id).eq('is_active', true).order('pupil_alias'));
      const progress = checked(await db.from('pupil_course_progress').select(progressFields).eq('assignment_id', a.id));
      return sendJson(res, 200, { assignment: a, members, progress });
    }
    return sendJson(res, 400, { error: 'Unknown course action.' });
  } catch (e) {
    const schemaMissing = ['42P01', '42703', 'PGRST204', 'PGRST205'].includes(e.code);
    const message = schemaMissing ? 'The pupil course database updates have not been installed. Preview is available; class assignments cannot be saved yet.' : e.status ? e.message : 'The course could not be saved or loaded. Please try again or contact your teacher.';
    return sendJson(res, schemaMissing ? 503 : e.status || 500, { error: message });
  }
}
module.exports = handler;
