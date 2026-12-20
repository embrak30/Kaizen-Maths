-- Separate, opt-in discovery reporting. Run after the base schema.
-- No direct browser access to rows. Only aggregate counts are returned to admins.
begin;

create table if not exists public.free_tool_visits (
  id uuid primary key,
  visitor uuid not null,
  tool_slug text not null,
  opened_at timestamptz not null default now(),
  interacted boolean not null default false
);
create index if not exists free_tool_visits_visitor_time
  on public.free_tool_visits(visitor, opened_at);
create index if not exists free_tool_visits_time on public.free_tool_visits(opened_at);

-- Account ID is used solely to deduplicate a verified new trial. Reports never
-- return that ID or associate it with the browser's tool activity.
create table if not exists public.free_tool_trial_conversions (
  account_id uuid primary key references auth.users(id) on delete cascade,
  recorded_at timestamptz not null default now()
);

alter table public.free_tool_visits enable row level security;
alter table public.free_tool_trial_conversions enable row level security;
revoke all on public.free_tool_visits, public.free_tool_trial_conversions from public, anon, authenticated;

create or replace function public.record_free_tool_visit(p_visitor uuid, p_visit uuid, p_tool text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if auth.uid() is not null or p_visitor is null or p_visit is null or p_tool is null
     or p_tool not in (
       'substitution','fractions-practice','pythagoras-theorem','averages-range',
       'classroom-displays','dynamic-classroom-displays','concept-explainer','anchor-charts',
       'bar-models','area-models','build-add-take-away','number-web',
       'elementary-starter-board','elementary-maths-playground','advanced-angle-challenges'
     )
     or exists(select 1 from public.tool_access where tool_slug=p_tool and required_access<>'free') then
    return false;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('discovery:' || p_visitor::text,0));
  if (select count(*) from public.free_tool_visits
      where visitor=p_visitor and opened_at>=now()-interval '1 hour')>=60 then
    return false;
  end if;
  insert into public.free_tool_visits(id,visitor,tool_slug)
    values(p_visit,p_visitor,p_tool) on conflict(id) do nothing;
  return exists(select 1 from public.free_tool_visits where id=p_visit and visitor=p_visitor and tool_slug=p_tool);
end;
$$;

create or replace function public.record_free_tool_interaction(p_visitor uuid, p_visit uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if auth.uid() is not null then return false; end if;
  update public.free_tool_visits set interacted=true
    where id=p_visit and visitor=p_visitor and not interacted and opened_at>=now()-interval '2 hours';
  return found;
end;
$$;

create or replace function public.record_free_tool_trial(p_visitor uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or p_visitor is null then return false; end if;
  if not exists(
    select 1 from public.profiles p join auth.users u on u.id=p.id
    where p.id=actor and p.role='trial' and p.trial_ends_at>now()
      and p.created_at>=now()-interval '1 hour'
      and u.created_at>=now()-interval '1 hour'
  ) then return false; end if;
  insert into public.free_tool_trial_conversions(account_id) values(actor)
    on conflict(account_id) do nothing;
  return found;
end;
$$;

create or replace function public.admin_free_tool_discovery()
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required' using errcode='42501';
  end if;
  with recent as (
    select visitor,tool_slug,interacted,opened_at
      from public.free_tool_visits where opened_at>=now()-interval '30 days'
  ), repeat_browsers as (
    select visitor from recent group by visitor
      having count(distinct (opened_at at time zone 'UTC')::date)>1
  ), by_tool as (
    select tool_slug as slug,count(*) as visits,count(*) filter(where interacted) as engaged
      from recent group by tool_slug
  )
  select jsonb_build_object(
    'visits',count(*),'engaged',count(*) filter(where interacted),
    'browsers',count(distinct visitor),
    'returning',(select count(*) from repeat_browsers),
    'trials',(select count(*) from public.free_tool_trial_conversions where recorded_at>=now()-interval '30 days'),
    'tools',coalesce((select jsonb_agg(to_jsonb(by_tool) order by visits desc,slug) from by_tool),'[]'::jsonb)
  ) into result from recent;
  return result;
end;
$$;

create or replace function public.purge_free_tool_discovery()
returns void language plpgsql security definer set search_path=public,pg_temp as $$
begin
  delete from public.free_tool_visits where opened_at<now()-interval '30 days';
  delete from public.free_tool_trial_conversions where recorded_at<now()-interval '30 days';
end;
$$;

revoke all on function public.record_free_tool_visit(uuid,uuid,text),
  public.record_free_tool_interaction(uuid,uuid),public.record_free_tool_trial(uuid),
  public.admin_free_tool_discovery(),public.purge_free_tool_discovery() from public,anon,authenticated;
grant execute on function public.record_free_tool_visit(uuid,uuid,text),
  public.record_free_tool_interaction(uuid,uuid) to anon;
grant execute on function public.record_free_tool_trial(uuid),
  public.admin_free_tool_discovery() to authenticated;

create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('kaizen-free-tool-discovery-retention','25 3 * * *','select public.purge_free_tool_discovery()');
commit;
