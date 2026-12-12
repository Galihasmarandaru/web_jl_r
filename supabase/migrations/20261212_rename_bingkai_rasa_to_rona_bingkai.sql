-- ==============================================================================
-- Migration: Rename Brand & Credentials 'Bingkai Rasa' -> 'Rona Bingkai'
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Scope:
--   1. Update auth.users & auth.identities (admin@bingkairasa.local -> admin@ronabingkai.local)
--   2. Add ON UPDATE CASCADE to all foreign keys referencing public.brand_profiles(slug)
--   3. Rename public.brand_profiles row ('bingkai-rasa' -> 'rona-bingkai') safely in-place
--   4. Update column defaults ('bingkai-rasa' -> 'rona-bingkai')
--   5. Replace 'Bingkai Rasa' / '@bingkairasa' text inside existing tenant records
-- ==============================================================================

begin;

-- ------------------------------------------------------------------------------
-- 1. Temporarily expand brand_profiles CHECK constraint to allow both slugs
-- ------------------------------------------------------------------------------
alter table public.brand_profiles
  drop constraint if exists brand_profiles_slug_check;

alter table public.brand_profiles
  add constraint brand_profiles_slug_check
  check (slug in (
    'jogja-lodge',
    'bella-rhema-agnesia',
    'bingkai-rasa',
    'rona-bingkai',
    'mbakb',
    'bella-galih'
  ));

-- ------------------------------------------------------------------------------
-- 2. Upgrade all FKs referencing public.brand_profiles(slug) to ON UPDATE CASCADE
--    so renaming slug atomically cascades to all child operational tables.
-- ------------------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select
      c.conname as constraint_name,
      n.nspname as schema_name,
      t.relname as table_name,
      a.attname as column_name
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    join pg_class rt on rt.oid = c.confrelid
    join pg_namespace rn on rn.oid = rt.relnamespace
    join pg_attribute a on a.attrelid = t.oid and a.attnum = c.conkey[1]
    where c.contype = 'f'
      and rn.nspname = 'public'
      and rt.relname = 'brand_profiles'
      and array_length(c.conkey, 1) = 1
      and a.attname = 'tenant_slug'
  loop
    execute format(
      'alter table %I.%I drop constraint %I',
      r.schema_name, r.table_name, r.constraint_name
    );
    execute format(
      'alter table %I.%I add constraint %I foreign key (%I) references public.brand_profiles(slug) on update cascade on delete cascade',
      r.schema_name, r.table_name, r.constraint_name, r.column_name
    );
  end loop;
end $$;

-- ------------------------------------------------------------------------------
-- 3. Update auth.users & auth.identities credentials (idempotent)
-- ------------------------------------------------------------------------------
do $$
declare
  v_uid uuid;
begin
  select id into v_uid
  from auth.users
  where email in ('admin@bingkairasa.local', 'admin@ronabingkai.local')
     or raw_app_meta_data->>'tenant_slug' in ('bingkai-rasa', 'rona-bingkai')
  order by created_at asc
  limit 1;

  if v_uid is not null then
    update auth.users
    set
      email = 'admin@ronabingkai.local',
      raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
        || '{"tenant_slug": "rona-bingkai"}'::jsonb,
      raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
        || '{"username": "ronabingkai", "brand_name": "Rona Bingkai"}'::jsonb,
      updated_at = now()
    where id = v_uid;

    update auth.identities
    set
      identity_data = coalesce(identity_data, '{}'::jsonb)
        || jsonb_build_object('email', 'admin@ronabingkai.local'),
      updated_at = now()
    where user_id = v_uid
      and provider = 'email';
  end if;
end $$;

-- ------------------------------------------------------------------------------
-- 4. Rename public.brand_profiles row (cascades tenant_slug to all child tables)
-- ------------------------------------------------------------------------------
update public.brand_profiles
set
  slug = 'rona-bingkai',
  username = 'ronabingkai',
  name = 'Rona Bingkai',
  short_name = 'RONA BINGKAI',
  instagram_handle = '@ronabingkai',
  tiktok_handle = '@ronabingkai',
  updated_at = now()
where slug in ('bingkai-rasa', 'rona-bingkai');

-- ------------------------------------------------------------------------------
-- 5. Tighten brand_profiles CHECK constraint to remove old slug
-- ------------------------------------------------------------------------------
alter table public.brand_profiles
  drop constraint if exists brand_profiles_slug_check;

alter table public.brand_profiles
  add constraint brand_profiles_slug_check
  check (slug in (
    'jogja-lodge',
    'bella-rhema-agnesia',
    'rona-bingkai',
    'mbakb',
    'bella-galih'
  ));

-- ------------------------------------------------------------------------------
-- 6. Update column defaults that previously referenced 'bingkai-rasa'
-- ------------------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select table_schema, table_name, column_name
    from information_schema.columns
    where table_schema = 'public'
      and column_name = 'tenant_slug'
      and column_default like '%bingkai-rasa%'
  loop
    execute format(
      'alter table %I.%I alter column %I set default %L',
      r.table_schema, r.table_name, r.column_name, 'rona-bingkai'
    );
  end loop;
end $$;

-- ------------------------------------------------------------------------------
-- 7. Replace brand name & handle inside existing tenant text records
-- ------------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.threads_copywritings') is not null then
    update public.threads_copywritings
    set
      title = replace(replace(replace(title, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      posts = replace(replace(replace(posts::text, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai')::jsonb,
      notes = replace(replace(replace(notes, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      updated_at = now()
    where tenant_slug = 'rona-bingkai';
  end if;

  if to_regclass('public.proposals') is not null then
    update public.proposals
    set
      title = replace(replace(replace(title, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      opening_letter = replace(replace(replace(opening_letter, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      highlights_json = replace(replace(replace(highlights_json::text, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai')::jsonb,
      packages_json = replace(replace(replace(packages_json::text, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai')::jsonb,
      deliverables = replace(replace(replace(deliverables, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      terms = replace(replace(replace(terms, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      closing_cta = replace(replace(replace(closing_cta, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      updated_at = now()
    where tenant_slug = 'rona-bingkai';
  end if;

  if to_regclass('public.tenant_diagrams') is not null then
    update public.tenant_diagrams
    set
      title = replace(replace(title, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'),
      elements = replace(replace(replace(elements::text, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai')::jsonb,
      updated_at = now()
    where tenant_slug = 'rona-bingkai';
  end if;

  if to_regclass('public.field_playbook_items') is not null then
    update public.field_playbook_items
    set
      title = replace(replace(title, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'),
      content = replace(replace(replace(content, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      updated_at = now()
    where tenant_slug = 'rona-bingkai';
  end if;

  if to_regclass('public.content_ideas') is not null then
    update public.content_ideas
    set
      title = replace(replace(replace(title, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      hook = replace(replace(replace(hook, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      alur = replace(replace(replace(alur, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      cta = replace(replace(replace(cta, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      dasar_report = replace(replace(replace(dasar_report, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      catatan = replace(replace(replace(catatan, 'BINGKAI RASA', 'RONA BINGKAI'), 'Bingkai Rasa', 'Rona Bingkai'), '@bingkairasa', '@ronabingkai'),
      updated_at = now()
    where tenant_slug = 'rona-bingkai';
  end if;
end $$;

commit;
