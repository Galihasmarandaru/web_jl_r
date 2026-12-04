-- ==============================================================================
-- Migration: Create public.threads_copywritings Table & Enable 'threads-copywriting'
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

create table if not exists public.threads_copywritings (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null
    references public.brand_profiles(slug) on delete cascade,
  title text not null
    check (length(trim(title)) > 0),
  category text not null default 'Umum'
    check (length(trim(category)) > 0),
  status text not null default 'Draft'
    check (status in ('Draft', 'Siap Post', 'Sudah Dipost')),
  posts jsonb not null default '[]'::jsonb
    check (jsonb_typeof(posts) = 'array' and jsonb_array_length(posts) > 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_threads_copywritings_tenant_updated
  on public.threads_copywritings (tenant_slug, updated_at desc, created_at desc);

create index if not exists idx_threads_copywritings_tenant_status
  on public.threads_copywritings (tenant_slug, status);

alter table public.threads_copywritings enable row level security;

drop policy if exists "Tenant user can select own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can select own threads_copywritings"
  on public.threads_copywritings
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can insert own threads_copywritings"
  on public.threads_copywritings
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can update own threads_copywritings"
  on public.threads_copywritings
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can delete own threads_copywritings"
  on public.threads_copywritings
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.threads_copywritings to authenticated;

drop trigger if exists trg_threads_copywritings_updated_at on public.threads_copywritings;
create trigger trg_threads_copywritings_updated_at
  before update on public.threads_copywritings
  for each row execute function public.set_updated_at();

-- Enable 'threads-copywriting' for all brand profiles
update public.brand_profiles
set enabled_features = case
      when not ('threads-copywriting' = any(enabled_features))
        then array_append(enabled_features, 'threads-copywriting')
      else enabled_features
    end,
    updated_at = now();

commit;
