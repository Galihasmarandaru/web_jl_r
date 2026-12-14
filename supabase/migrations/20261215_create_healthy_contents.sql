-- ==============================================================================
-- Migration: Create public.healthy_contents Table & Enable 'healthy-content'
--            exclusively for 'mbakb'
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

create table if not exists public.healthy_contents (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null
    references public.brand_profiles(slug) on delete cascade,
  title text not null
    check (length(trim(title)) > 0),
  platform text not null default 'TikTok / Reels'
    check (length(trim(platform)) > 0),
  estimated_duration text not null default '≤ 30 detik',
  audience_state text not null default '',
  core_value text not null default '',
  story_status text not null default 'Konsep'
    check (story_status in ('Konsep', 'Pengalaman Terkonfirmasi')),
  production_status text not null default 'Draft'
    check (production_status in ('Draft', 'Siap Rekam', 'Sudah Dipost')),
  narrator text not null default 'Bella',
  health_reference text not null default '',
  internal_notes text not null default '',
  storyboard_prompt text not null
    check (length(trim(storyboard_prompt)) > 0),
  row1_animation_prompt text not null default '',
  row2_animation_prompt text not null default '',
  row3_animation_prompt text not null default '',
  voiceover_script text not null
    check (length(trim(voiceover_script)) > 0),
  caption text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_healthy_contents_tenant_updated
  on public.healthy_contents (tenant_slug, updated_at desc, created_at desc);

create index if not exists idx_healthy_contents_tenant_status
  on public.healthy_contents (tenant_slug, production_status);

alter table public.healthy_contents enable row level security;

drop policy if exists "Tenant user can select own healthy_contents" on public.healthy_contents;
create policy "Tenant user can select own healthy_contents"
  on public.healthy_contents
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = healthy_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own healthy_contents" on public.healthy_contents;
create policy "Tenant user can insert own healthy_contents"
  on public.healthy_contents
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = healthy_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own healthy_contents" on public.healthy_contents;
create policy "Tenant user can update own healthy_contents"
  on public.healthy_contents
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = healthy_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = healthy_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own healthy_contents" on public.healthy_contents;
create policy "Tenant user can delete own healthy_contents"
  on public.healthy_contents
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = healthy_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.healthy_contents to authenticated;

drop trigger if exists trg_healthy_contents_updated_at on public.healthy_contents;
create trigger trg_healthy_contents_updated_at
  before update on public.healthy_contents
  for each row execute function public.set_updated_at();

-- Enable 'healthy-content' exclusively for 'mbakb'
update public.brand_profiles
set enabled_features = case
      when not ('healthy-content' = any(enabled_features))
        then array_append(enabled_features, 'healthy-content')
      else enabled_features
    end,
    updated_at = now()
where slug = 'mbakb';

commit;
