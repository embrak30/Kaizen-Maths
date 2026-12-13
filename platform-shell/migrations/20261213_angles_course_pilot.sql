-- Angles paper-first course pilot. Apply after the existing pupil-module schema.
-- No changes to existing tasks, rosters, or workbooks.
begin;
create table if not exists public.pupil_course_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  class_group_id uuid not null references public.class_groups(id) on delete cascade,
  course_id text not null check (course_id = 'angles-core-pilot'),
  content_version integer not null check (content_version = 1),
  title text not null,
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{14}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.pupil_course_progress (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.pupil_course_assignments(id) on delete cascade,
  pupil_member_id uuid not null references public.class_group_members(id) on delete cascade,
  activity_id text not null check (activity_id in ('learn','guided','page-7','page-8','page-9','page-10')),
  pupil_status text not null default 'not_started' check (pupil_status in ('not_started','in_progress','ready_for_check')),
  confidence text check (confidence in ('independent','reminder','help')),
  work_seen boolean not null default false,
  review_status text not null default 'not_checked' check (review_status in ('not_checked','checked','secure','more_practice','revisit_together')),
  feedback text not null default '' check (length(feedback) <= 1000),
  submitted_at timestamptz,
  pupil_updated_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (assignment_id,pupil_member_id,activity_id),
  check (review_status = 'not_checked' or work_seen)
);
create index if not exists pupil_course_assignment_teacher_idx on public.pupil_course_assignments(teacher_id);
create index if not exists pupil_course_assignment_group_idx on public.pupil_course_assignments(class_group_id);
alter table public.pupil_course_assignments enable row level security;
alter table public.pupil_course_progress enable row level security;
-- API-only access: all identity, ownership and roster checks run server-side.
-- No anonymous/authenticated direct-table policies; never put service-role keys in the browser.
revoke all on public.pupil_course_assignments, public.pupil_course_progress from public, anon, authenticated;
grant select, insert, update, delete on public.pupil_course_assignments, public.pupil_course_progress to service_role;
commit;
