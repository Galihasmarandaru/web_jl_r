-- ==============================================================================
-- Migration: Create public.tenant_diagrams Table & Enable 'diagram' for bingkai-rasa
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

create table if not exists public.tenant_diagrams (
  tenant_slug text primary key
    references public.brand_profiles(slug) on delete cascade,
  title text not null default 'Diagram'
    check (length(trim(title)) > 0),
  elements jsonb not null default '[]'::jsonb
    check (jsonb_typeof(elements) = 'array'),
  viewport jsonb not null default '{"x":0,"y":0,"zoom":1}'::jsonb
    check (jsonb_typeof(viewport) = 'object'),
  prefs jsonb not null default '{"dark":false,"showGrid":true}'::jsonb
    check (jsonb_typeof(prefs) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tenant_diagrams enable row level security;

drop policy if exists "Tenant user can select own tenant_diagrams" on public.tenant_diagrams;
create policy "Tenant user can select own tenant_diagrams"
  on public.tenant_diagrams
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = tenant_diagrams.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own tenant_diagrams" on public.tenant_diagrams;
create policy "Tenant user can insert own tenant_diagrams"
  on public.tenant_diagrams
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = tenant_diagrams.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own tenant_diagrams" on public.tenant_diagrams;
create policy "Tenant user can update own tenant_diagrams"
  on public.tenant_diagrams
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = tenant_diagrams.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = tenant_diagrams.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own tenant_diagrams" on public.tenant_diagrams;
create policy "Tenant user can delete own tenant_diagrams"
  on public.tenant_diagrams
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = tenant_diagrams.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.tenant_diagrams to authenticated;

drop trigger if exists trg_tenant_diagrams_updated_at on public.tenant_diagrams;
create trigger trg_tenant_diagrams_updated_at
  before update on public.tenant_diagrams
  for each row execute function public.set_updated_at();

-- Enable 'diagram' exclusively for bingkai-rasa
update public.brand_profiles
set enabled_features = case
      when not ('diagram' = any(enabled_features))
        then array_append(enabled_features, 'diagram')
      else enabled_features
    end,
    updated_at = now()
where slug = 'bingkai-rasa';

commit;
