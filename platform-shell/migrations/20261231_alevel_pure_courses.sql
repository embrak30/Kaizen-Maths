-- Complete paper-first course setup: Angles pilot + A-level Algebra module.
-- Run this file in Supabase SQL Editor. No earlier course migration is required.
-- Existing pupil-module schools/classes/rosters must already be installed.
-- Creates missing course tables and upgrades existing ones without deleting records.
begin;
do $$
declare dependency text;
begin
  foreach dependency in array array['auth.users','public.schools','public.class_groups','public.class_group_members'] loop
    if to_regclass(dependency) is null then
      raise exception 'Missing prerequisite table: %. Install the existing school/pupil-module schema before running course setup.', dependency;
    end if;
  end loop;
end;
$$;
create table if not exists public.pupil_course_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  class_group_id uuid not null references public.class_groups(id) on delete cascade,
  course_id text not null check (course_id in ('angles-core-pilot','alevel-algebra-foundations')),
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
  activity_id text not null check (activity_id in ('learn','guided','page-7','page-8','page-9','page-10','indices','surds','exact-exam')),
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

-- Upgrade installations that already have the original Angles-only constraints.
alter table public.pupil_course_assignments drop constraint if exists pupil_course_assignments_course_id_check;
alter table public.pupil_course_assignments add constraint pupil_course_assignments_course_id_check
 check(course_id in ('angles-core-pilot','alevel-algebra-foundations'));
alter table public.pupil_course_progress drop constraint if exists pupil_course_progress_activity_id_check;
alter table public.pupil_course_progress add constraint pupil_course_progress_activity_id_check
 check(activity_id in ('learn','guided','page-7','page-8','page-9','page-10','indices','surds','exact-exam'));
alter table public.pupil_course_progress add column if not exists practice_seed integer check(practice_seed >= 0);
alter table public.pupil_course_progress add column if not exists reviewed_practice_seed integer check(reviewed_practice_seed >= 0);
-- Retain API-only access. The API validates activity membership against assignment course/version.
alter table public.pupil_course_assignments enable row level security;
alter table public.pupil_course_progress enable row level security;
revoke all on public.pupil_course_assignments, public.pupil_course_progress from public, anon, authenticated;
commit;
