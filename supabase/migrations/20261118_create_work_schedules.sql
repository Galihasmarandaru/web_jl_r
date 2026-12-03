-- ==============================================================================
-- Migration: Create public.work_schedules Table & Enable work-schedule for Bingkai Rasa
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

-- 1. Create public.work_schedules table (supports multiple activities & PICs per date)
create table if not exists public.work_schedules (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  work_date date not null,
  activity text not null check (length(trim(activity)) > 0),
  pic text not null check (length(trim(pic)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Composite index for tenant + date range queries and chronological sorting
create index if not exists idx_work_schedules_tenant_work_date
  on public.work_schedules (tenant_slug, work_date, created_at);

-- 3. Enable Row Level Security (RLS)
alter table public.work_schedules enable row level security;

-- 4. Strict tenant-isolated RLS policies using (select auth.uid())
drop policy if exists "Tenant user can select own work_schedules" on public.work_schedules;
create policy "Tenant user can select own work_schedules"
  on public.work_schedules
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = work_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own work_schedules" on public.work_schedules;
create policy "Tenant user can insert own work_schedules"
  on public.work_schedules
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = work_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own work_schedules" on public.work_schedules;
create policy "Tenant user can update own work_schedules"
  on public.work_schedules
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = work_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = work_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own work_schedules" on public.work_schedules;
create policy "Tenant user can delete own work_schedules"
  on public.work_schedules
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = work_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.work_schedules to authenticated;

-- 5. Enable 'work-schedule' feature exclusively for bingkai-rasa in public.brand_profiles
update public.brand_profiles
set enabled_features = array['report', 'schedule', 'work-schedule'],
    updated_at = now()
where slug = 'bingkai-rasa';

update public.brand_profiles
set enabled_features = array['report', 'schedule'],
    updated_at = now()
where slug in ('jogja-lodge', 'bella-rhema-agnesia');

commit;
