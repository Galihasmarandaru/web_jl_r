-- ==============================================================================
-- Migration: Create public.spiritual_contents Table & Enable 'spiritual-content'
--            for 'bella-galih'
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

create table if not exists public.spiritual_contents (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null
    references public.brand_profiles(slug) on delete cascade,
  title text not null
    check (length(trim(title)) > 0),
  platform text not null default 'Facebook'
    check (length(trim(platform)) > 0),
  estimated_duration text not null default '≤ 30 detik',
  audience_state text not null default '',
  core_value text not null default '',
  story_status text not null default 'Konsep'
    check (story_status in ('Konsep', 'Pengalaman Terkonfirmasi')),
  production_status text not null default 'Draft'
    check (production_status in ('Draft', 'Siap Rekam', 'Sudah Dipost')),
  narrator text not null default 'Galih',
  bible_reference text not null default '',
  internal_notes text not null default '',
  storyboard_prompt text not null
    check (length(trim(storyboard_prompt)) > 0),
  row1_animation_prompt text not null default '',
  row2_animation_prompt text not null default '',
  row3_animation_prompt text not null default '',
  voiceover_script text not null
    check (length(trim(voiceover_script)) > 0),
  facebook_caption text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_spiritual_contents_tenant_updated
  on public.spiritual_contents (tenant_slug, updated_at desc, created_at desc);

create index if not exists idx_spiritual_contents_tenant_status
  on public.spiritual_contents (tenant_slug, production_status);

alter table public.spiritual_contents enable row level security;

drop policy if exists "Tenant user can select own spiritual_contents" on public.spiritual_contents;
create policy "Tenant user can select own spiritual_contents"
  on public.spiritual_contents
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = spiritual_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own spiritual_contents" on public.spiritual_contents;
create policy "Tenant user can insert own spiritual_contents"
  on public.spiritual_contents
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = spiritual_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own spiritual_contents" on public.spiritual_contents;
create policy "Tenant user can update own spiritual_contents"
  on public.spiritual_contents
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = spiritual_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = spiritual_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own spiritual_contents" on public.spiritual_contents;
create policy "Tenant user can delete own spiritual_contents"
  on public.spiritual_contents
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = spiritual_contents.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.spiritual_contents to authenticated;

drop trigger if exists trg_spiritual_contents_updated_at on public.spiritual_contents;
create trigger trg_spiritual_contents_updated_at
  before update on public.spiritual_contents
  for each row execute function public.set_updated_at();

-- Enable 'spiritual-content' exclusively for 'bella-galih'
update public.brand_profiles
set enabled_features = case
      when not ('spiritual-content' = any(enabled_features))
        then array_append(enabled_features, 'spiritual-content')
      else enabled_features
    end,
    updated_at = now()
where slug = 'bella-galih';

commit;
