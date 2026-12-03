-- ==============================================================================
-- Migration: Register mbakb & bella-galih Profiles in auth.users & brand_profiles
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Purpose: Allow public.content_ideas (and other tenant-scoped tables) to accept
--          tenant_slug = 'mbakb' and 'bella-galih' with full RLS isolation.
-- ==============================================================================

begin;

create extension if not exists pgcrypto;

-- 1. Expand slug CHECK constraint on public.brand_profiles to support 5 profiles
alter table public.brand_profiles
  drop constraint if exists brand_profiles_slug_check;

alter table public.brand_profiles
  add constraint brand_profiles_slug_check
  check (slug in (
    'jogja-lodge',
    'bella-rhema-agnesia',
    'bingkai-rasa',
    'mbakb',
    'bella-galih'
  ));

-- 2. Seed auth.users & auth.identities for mbakb and bella-galih
do $$
declare
  v_mbakb_id uuid;
  v_bg_id uuid;
begin
  -- 2A. Mbakb (admin@mbakb.local / admin123)
  select id into v_mbakb_id from auth.users where email = 'admin@mbakb.local' limit 1;
  if v_mbakb_id is null then
    v_mbakb_id := 'b3333333-4444-4555-8666-777777777703';
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      email_change_confirm_status, is_sso_user, is_anonymous
    ) values (
      v_mbakb_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@mbakb.local', extensions.crypt('admin123', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "tenant_slug": "mbakb"}'::jsonb,
      '{"email_verified": true, "username": "mbakb", "brand_name": "Mbakb"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0, false, false
    );
  else
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"tenant_slug": "mbakb"}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"username": "mbakb", "brand_name": "Mbakb"}'::jsonb,
        updated_at = now()
    where id = v_mbakb_id;
  end if;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_mbakb_id, v_mbakb_id, v_mbakb_id::text,
    jsonb_build_object('sub', v_mbakb_id::text, 'email', 'admin@mbakb.local', 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now()
  ) on conflict (provider_id, provider) do nothing;

  -- 2B. Bella & Galih (admin@bellagalih.local / admin123)
  select id into v_bg_id from auth.users where email = 'admin@bellagalih.local' limit 1;
  if v_bg_id is null then
    v_bg_id := 'b4444444-5555-4666-8777-888888888804';
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      email_change_confirm_status, is_sso_user, is_anonymous
    ) values (
      v_bg_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@bellagalih.local', extensions.crypt('admin123', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "tenant_slug": "bella-galih"}'::jsonb,
      '{"email_verified": true, "username": "bellagalih", "brand_name": "Bella & Galih"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0, false, false
    );
  else
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"tenant_slug": "bella-galih"}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"username": "bellagalih", "brand_name": "Bella & Galih"}'::jsonb,
        updated_at = now()
    where id = v_bg_id;
  end if;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_bg_id, v_bg_id, v_bg_id::text,
    jsonb_build_object('sub', v_bg_id::text, 'email', 'admin@bellagalih.local', 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now()
  ) on conflict (provider_id, provider) do nothing;
end $$;

-- 3. Upsert public.brand_profiles for mbakb and bella-galih
insert into public.brand_profiles (
  slug, user_id, username, name, short_name, badge,
  instagram_handle, tiktok_handle, enabled_features, palette, updated_at
)
select
  'mbakb',
  id,
  'mbakb',
  'Mbakb',
  'MBAKB',
  'Kreator Olahraga & Pelari',
  '@mbakb',
  '@mbakb',
  array['report', 'schedule'],
  '[{"name":"Obsidian","hex":"#18181b","role":"Kontras Utama"},{"name":"Emerald Run","hex":"#059669","role":"Primary Brand"}]'::jsonb,
  now()
from auth.users where email = 'admin@mbakb.local'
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
  'bella-galih',
  id,
  'bellagalih',
  'Bella & Galih',
  'BELLA & GALIH',
  'Pasangan Positif & Kebaikan Tuhan',
  '@bellagalih',
  '@bellagalih',
  array['report', 'schedule'],
  '[{"name":"Warm Linen","hex":"#f5f0e6","role":"Surface / Latar"},{"name":"Warm Espresso","hex":"#4a3728","role":"Primary Brand"}]'::jsonb,
  now()
from auth.users where email = 'admin@bellagalih.local'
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

commit;
