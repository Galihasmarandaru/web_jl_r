-- ==============================================================================
-- Migration: Update Jogja Lodge Credentials (jogjalodge / admin123!)
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, Password Hashing via pgcrypto, Session Revocation
-- ==============================================================================

begin;

do $$
declare
  v_jl_id uuid;
begin
  select user_id into v_jl_id
  from public.brand_profiles
  where slug = 'jogja-lodge'
  limit 1;

  if v_jl_id is null then
    select id into v_jl_id
    from auth.users
    where email in ('admin@jogjalodge.local', 'jogjalodge@jogjalodge.local')
    limit 1;
  end if;

  if v_jl_id is null then
    raise exception 'User Jogja Lodge tidak ditemukan di auth.users / public.brand_profiles.';
  end if;

  -- 1. Update email, password (admin123!), dan metadata username pada auth.users
  update auth.users
  set email = 'jogjalodge@jogjalodge.local',
      encrypted_password = extensions.crypt('admin123!', extensions.gen_salt('bf')),
      raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
        || '{"provider": "email", "providers": ["email"], "tenant_slug": "jogja-lodge"}'::jsonb,
      raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
        || '{"email_verified": true, "username": "jogjalodge", "brand_name": "Jogja Lodge Kost"}'::jsonb,
      updated_at = now()
  where id = v_jl_id;

  -- 2. Sinkronkan email pada auth.identities
  update auth.identities
  set identity_data = jsonb_build_object(
        'sub', v_jl_id::text,
        'email', 'jogjalodge@jogjalodge.local',
        'email_verified', true,
        'phone_verified', false
      ),
      updated_at = now()
  where user_id = v_jl_id
    and provider = 'email';

  -- 3. Pastikan username di public.brand_profiles adalah 'jogjalodge'
  update public.brand_profiles
  set username = 'jogjalodge',
      updated_at = now()
  where slug = 'jogja-lodge';

  -- 4. Cabut sesi lama agar kredensial baru langsung berlaku
  delete from auth.sessions where user_id = v_jl_id;
end $$;

commit;
