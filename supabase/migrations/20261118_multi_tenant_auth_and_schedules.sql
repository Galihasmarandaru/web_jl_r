-- ==============================================================================
-- Migration: Multi-Tenant Auth Users, Brand Profiles, & Isolated Content Schedules
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

create extension if not exists pgcrypto;

-- ------------------------------------------------------------------------------
-- 1. Seed & Update 3 Brand Accounts in auth.users & auth.identities
-- ------------------------------------------------------------------------------
do $$
declare
  v_jl_id uuid;
  v_bella_id uuid := 'b1111111-2222-4333-8444-555555555501';
  v_br_id uuid := 'b2222222-3333-4444-8555-666666666602';
begin
  -- 1A. Update or insert Jogja Lodge user (admin@jogjalodge.local)
  select id into v_jl_id from auth.users where email = 'admin@jogjalodge.local' limit 1;

  if v_jl_id is null then
    v_jl_id := '28f758b5-2bb3-4c69-8de6-070f7f42f281';
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      email_change_confirm_status, is_sso_user, is_anonymous
    ) values (
      v_jl_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@jogjalodge.local', extensions.crypt('admin123', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "tenant_slug": "jogja-lodge"}'::jsonb,
      '{"email_verified": true, "username": "jogjalodge", "brand_name": "Jogja Lodge Kost"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0, false, false
    );
  else
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"tenant_slug": "jogja-lodge"}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"username": "jogjalodge", "brand_name": "Jogja Lodge Kost"}'::jsonb,
        updated_at = now()
    where id = v_jl_id;
  end if;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_jl_id, v_jl_id, v_jl_id::text,
    jsonb_build_object('sub', v_jl_id::text, 'email', 'admin@jogjalodge.local', 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now()
  ) on conflict (provider_id, provider) do nothing;

  -- 1B. Upsert Bella Rhema Agnesia user (admin@bellasocial.local / admin123)
  select id into v_bella_id from auth.users where email = 'admin@bellasocial.local' limit 1;
  if v_bella_id is null then
    v_bella_id := 'b1111111-2222-4333-8444-555555555501';
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      email_change_confirm_status, is_sso_user, is_anonymous
    ) values (
      v_bella_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@bellasocial.local', extensions.crypt('admin123', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "tenant_slug": "bella-rhema-agnesia"}'::jsonb,
      '{"email_verified": true, "username": "bella", "brand_name": "Bella Rhema Agnesia"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0, false, false
    );
  else
    update auth.users
    set encrypted_password = extensions.crypt('admin123', extensions.gen_salt('bf')),
        raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"tenant_slug": "bella-rhema-agnesia"}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"username": "bella", "brand_name": "Bella Rhema Agnesia"}'::jsonb,
        updated_at = now()
    where id = v_bella_id;
  end if;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_bella_id, v_bella_id, v_bella_id::text,
    jsonb_build_object('sub', v_bella_id::text, 'email', 'admin@bellasocial.local', 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now()
  ) on conflict (provider_id, provider) do nothing;

  -- 1C. Upsert Bingkai Rasa user (admin@bingkairasa.local / admin123)
  select id into v_br_id from auth.users where email = 'admin@bingkairasa.local' limit 1;
  if v_br_id is null then
    v_br_id := 'b2222222-3333-4444-8555-666666666602';
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      email_change_confirm_status, is_sso_user, is_anonymous
    ) values (
      v_br_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@bingkairasa.local', extensions.crypt('admin123', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "tenant_slug": "bingkai-rasa"}'::jsonb,
      '{"email_verified": true, "username": "bingkairasa", "brand_name": "Bingkai Rasa"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0, false, false
    );
  else
    update auth.users
    set encrypted_password = extensions.crypt('admin123', extensions.gen_salt('bf')),
        raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"tenant_slug": "bingkai-rasa"}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"username": "bingkairasa", "brand_name": "Bingkai Rasa"}'::jsonb,
        updated_at = now()
    where id = v_br_id;
  end if;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_br_id, v_br_id, v_br_id::text,
    jsonb_build_object('sub', v_br_id::text, 'email', 'admin@bingkairasa.local', 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now()
  ) on conflict (provider_id, provider) do nothing;
end $$;

-- ------------------------------------------------------------------------------
-- 2. Create public.brand_profiles Table (3 Brand Profiles Linked to auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.brand_profiles (
  slug text primary key check (slug in ('jogja-lodge', 'bella-rhema-agnesia', 'bingkai-rasa')),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  username text not null unique,
  name text not null,
  short_name text not null,
  badge text not null,
  instagram_handle text not null,
  tiktok_handle text not null,
  enabled_features text[] not null default array['report', 'schedule'],
  palette jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_brand_profiles_user_id
  on public.brand_profiles (user_id);

alter table public.brand_profiles enable row level security;

drop policy if exists "Authenticated user can select own brand_profile" on public.brand_profiles;
create policy "Authenticated user can select own brand_profile"
  on public.brand_profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Authenticated user can update own brand_profile" on public.brand_profiles;
create policy "Authenticated user can update own brand_profile"
  on public.brand_profiles
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select, update on table public.brand_profiles to authenticated;

-- Seed the 3 brand profiles
insert into public.brand_profiles (
  slug, user_id, username, name, short_name, badge,
  instagram_handle, tiktok_handle, enabled_features, palette, updated_at
)
select
  'jogja-lodge',
  id,
  'jogjalodge',
  'Jogja Lodge Kost',
  'JOGJA LODGE KOST',
  'Eksklusif Campur',
  '@jogjalodge',
  '@jogjalodge',
  array['report', 'schedule'],
  '[{"name":"Hitam","hex":"#18181b","role":"Kontras Utama"},{"name":"Pink","hex":"#e11d48","role":"Primary Brand"}]'::jsonb,
  now()
from auth.users where email = 'admin@jogjalodge.local'
on conflict (slug) do update set
  user_id = excluded.user_id,
  username = excluded.username,
  name = excluded.name,
  short_name = excluded.short_name,
  badge = excluded.badge,
  instagram_handle = excluded.instagram_handle,
  tiktok_handle = excluded.tiktok_handle,
  enabled_features = excluded.enabled_features,
  palette = excluded.palette,
  updated_at = now();

insert into public.brand_profiles (
  slug, user_id, username, name, short_name, badge,
  instagram_handle, tiktok_handle, enabled_features, palette, updated_at
)
select
  'bella-rhema-agnesia',
  id,
  'bella',
  'Bella Rhema Agnesia',
  'BELLA RHEMA AGNESIA',
  'Influencer & Hotel Affiliate',
  '@bellarhemaagnesia',
  '@bellarhemaagnesia',
  array['report', 'schedule'],
  '[{"name":"Putih","hex":"#ffffff","role":"Surface / Latar"},{"name":"Hitam","hex":"#09090b","role":"Primary / Teks"}]'::jsonb,
  now()
from auth.users where email = 'admin@bellasocial.local'
on conflict (slug) do update set
  user_id = excluded.user_id,
  username = excluded.username,
  name = excluded.name,
  short_name = excluded.short_name,
  badge = excluded.badge,
  instagram_handle = excluded.instagram_handle,
  tiktok_handle = excluded.tiktok_handle,
  enabled_features = excluded.enabled_features,
  palette = excluded.palette,
  updated_at = now();

insert into public.brand_profiles (
  slug, user_id, username, name, short_name, badge,
  instagram_handle, tiktok_handle, enabled_features, palette, updated_at
)
select
  'bingkai-rasa',
  id,
  'bingkairasa',
  'Bingkai Rasa',
  'BINGKAI RASA',
  'Agensi Videografi',
  '@bingkairasa',
  '@bingkairasa',
  array['report', 'schedule'],
  '[{"name":"Warm Cream","hex":"#eae6d9","role":"Surface / Latar"},{"name":"Deep Burgundy","hex":"#6d2e35","role":"Primary Brand"},{"name":"Terracotta","hex":"#a8482c","role":"Aksen / Grafik"},{"name":"Warm Gold","hex":"#b8944a","role":"Badge / Highlight"}]'::jsonb,
  now()
from auth.users where email = 'admin@bingkairasa.local'
on conflict (slug) do update set
  user_id = excluded.user_id,
  username = excluded.username,
  name = excluded.name,
  short_name = excluded.short_name,
  badge = excluded.badge,
  instagram_handle = excluded.instagram_handle,
  tiktok_handle = excluded.tiktok_handle,
  enabled_features = excluded.enabled_features,
  palette = excluded.palette,
  updated_at = now();

-- ------------------------------------------------------------------------------
-- 3. Upgrade public.content_schedules for Multi-Tenant Isolation
-- ------------------------------------------------------------------------------
alter table public.content_schedules
  add column if not exists tenant_slug text not null default 'jogja-lodge'
  references public.brand_profiles(slug) on delete cascade;

alter table public.content_schedules
  drop constraint if exists content_schedules_publish_date_key;

drop index if exists public.idx_content_schedules_publish_date;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'content_schedules_tenant_publish_date_key'
  ) then
    alter table public.content_schedules
      add constraint content_schedules_tenant_publish_date_key
      unique (tenant_slug, publish_date);
  end if;
end $$;

create index if not exists idx_content_schedules_tenant_publish_date
  on public.content_schedules (tenant_slug, publish_date);

alter table public.content_schedules enable row level security;

-- Drop old non-isolated policies
drop policy if exists "Authenticated users can select content_schedules" on public.content_schedules;
drop policy if exists "Authenticated users can insert content_schedules" on public.content_schedules;
drop policy if exists "Authenticated users can update content_schedules" on public.content_schedules;
drop policy if exists "Authenticated users can delete content_schedules" on public.content_schedules;

-- Create strict tenant-isolated RLS policies (each user can only access their own brand's schedules)
drop policy if exists "Tenant user can select own content_schedules" on public.content_schedules;
create policy "Tenant user can select own content_schedules"
  on public.content_schedules
  for select
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can insert own content_schedules" on public.content_schedules;
create policy "Tenant user can insert own content_schedules"
  on public.content_schedules
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can update own content_schedules" on public.content_schedules;
create policy "Tenant user can update own content_schedules"
  on public.content_schedules
  for update
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

drop policy if exists "Tenant user can delete own content_schedules" on public.content_schedules;
create policy "Tenant user can delete own content_schedules"
  on public.content_schedules
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and bp.user_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on table public.content_schedules to authenticated;

commit;
