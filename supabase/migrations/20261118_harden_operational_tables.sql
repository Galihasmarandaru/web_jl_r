-- ==============================================================================
-- Migration: Harden Operational Tables (updated_at triggers, revision check, rundown_url)
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- ==============================================================================

begin;

-- 1. Add rundown_url & revision_count <= max_revisions constraint on client_briefs
alter table public.client_briefs
  add column if not exists rundown_url text not null default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'client_briefs_revision_within_max'
  ) then
    alter table public.client_briefs
      add constraint client_briefs_revision_within_max
      check (revision_count <= max_revisions);
  end if;
end $$;

-- 2. Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Attach BEFORE UPDATE triggers across all operational tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'brand_profiles',
    'content_schedules',
    'work_schedules',
    'client_briefs',
    'pricing_packages',
    'b2b_partners',
    'talent_creators',
    'field_playbook_items'
  ]
  loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl
    );
  end loop;
end $$;

commit;
