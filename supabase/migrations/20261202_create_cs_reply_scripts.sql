-- ==============================================================================
-- Migration: Create public.cs_reply_scripts Table & Enable 'cs-scripts' for jogja-lodge
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

create table if not exists public.cs_reply_scripts (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null
    references public.brand_profiles(slug) on delete cascade,
  template_key text,
  category text not null check (length(trim(category)) > 0),
  title text not null check (length(trim(title)) > 0),
  body text not null check (length(trim(body)) > 0),
  sort_order integer not null default 100,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cs_reply_scripts_tenant_template_key unique (tenant_slug, template_key)
);

create index if not exists idx_cs_reply_scripts_tenant_sort
  on public.cs_reply_scripts (tenant_slug, sort_order asc, created_at asc);

alter table public.cs_reply_scripts enable row level security;

drop policy if exists "Tenant user can select own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can select own cs_reply_scripts"
  on public.cs_reply_scripts
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can insert own cs_reply_scripts"
  on public.cs_reply_scripts
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can update own cs_reply_scripts"
  on public.cs_reply_scripts
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can delete own cs_reply_scripts"
  on public.cs_reply_scripts
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.cs_reply_scripts to authenticated;

drop trigger if exists trg_cs_reply_scripts_updated_at on public.cs_reply_scripts;
create trigger trg_cs_reply_scripts_updated_at
  before update on public.cs_reply_scripts
  for each row execute function public.set_updated_at();

-- Enable 'cs-scripts' exclusively for jogja-lodge
update public.brand_profiles
set enabled_features = case
      when not ('cs-scripts' = any(enabled_features))
        then array_append(enabled_features, 'cs-scripts')
      else enabled_features
    end,
    updated_at = now()
where slug = 'jogja-lodge';

commit;
