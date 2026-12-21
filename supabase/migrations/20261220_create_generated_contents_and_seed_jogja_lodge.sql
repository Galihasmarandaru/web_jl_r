-- ==============================================================================
-- Migration: Create public.generated_contents Table, Register 'master_jogjalodge'
--            Account (Admin123!), Lock 'generate-content' Exclusively to Master,
--            Extend Shared Tenant RLS, & Seed 2 Starter Content Packs
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, app_metadata JWT RLS, PG Table Design
-- ==============================================================================

begin;

create extension if not exists pgcrypto;

-- 1. Create public.generated_contents table
create table if not exists public.generated_contents (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null
    references public.brand_profiles(slug) on delete cascade,
  title text not null
    check (length(trim(title)) > 0),
  room_category text not null default 'Deluxe'
    check (room_category in ('Standard', 'Deluxe', 'VIP', 'Campuran')),
  platform text not null default 'IG Reels / TikTok'
    check (length(trim(platform)) > 0),
  estimated_duration text not null default '≤ 30 detik',
  production_status text not null default 'Siap Rekam'
    check (production_status in ('Draft', 'Siap Rekam', 'Sudah Dipost')),
  narrator text not null default 'Bella',
  row_layout text not null default '2 + 2 + 2',
  room_reference_guide text not null default '',
  hook_summary text not null default '',
  storyboard_prompt text not null
    check (length(trim(storyboard_prompt)) > 0),
  row1_video_prompt text not null default '',
  row2_video_prompt text not null default '',
  row3_video_prompt text not null default '',
  voiceover_script text not null
    check (length(trim(voiceover_script)) > 0),
  caption text not null default '',
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_generated_contents_tenant_updated
  on public.generated_contents (tenant_slug, updated_at desc, created_at desc);

create index if not exists idx_generated_contents_tenant_room
  on public.generated_contents (tenant_slug, room_category);

create index if not exists idx_generated_contents_tenant_status
  on public.generated_contents (tenant_slug, production_status);

alter table public.generated_contents enable row level security;

-- 2. RLS on public.generated_contents: MASTER ONLY (server-controlled app_metadata)
drop policy if exists "Tenant user can select own generated_contents" on public.generated_contents;
create policy "Tenant user can select own generated_contents"
  on public.generated_contents
  for select
  to authenticated
  using (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = generated_contents.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

drop policy if exists "Tenant user can insert own generated_contents" on public.generated_contents;
create policy "Tenant user can insert own generated_contents"
  on public.generated_contents
  for insert
  to authenticated
  with check (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = generated_contents.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

drop policy if exists "Tenant user can update own generated_contents" on public.generated_contents;
create policy "Tenant user can update own generated_contents"
  on public.generated_contents
  for update
  to authenticated
  using (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = generated_contents.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  )
  with check (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = generated_contents.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

drop policy if exists "Tenant user can delete own generated_contents" on public.generated_contents;
create policy "Tenant user can delete own generated_contents"
  on public.generated_contents
  for delete
  to authenticated
  using (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = generated_contents.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

grant select, insert, update, delete on table public.generated_contents to authenticated;

drop trigger if exists trg_generated_contents_updated_at on public.generated_contents;
create trigger trg_generated_contents_updated_at
  before update on public.generated_contents
  for each row execute function public.set_updated_at();

-- 3. Register 'master_jogjalodge' (Admin123!) & ensure 'jogjalodge' stays standard
do $$
declare
  v_master_id uuid;
  v_regular_id uuid;
begin
  -- 3A. Create or update master_jogjalodge (master_jogjalodge@jogjalodge.local / Admin123!)
  select id into v_master_id
  from auth.users
  where email = 'master_jogjalodge@jogjalodge.local'
  limit 1;

  if v_master_id is null then
    v_master_id := 'a1111111-2222-4333-8444-555555555599';
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, email_change,
      email_change_token_new, recovery_token, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token,
      email_change_confirm_status, is_sso_user, is_anonymous
    ) values (
      v_master_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'master_jogjalodge@jogjalodge.local', extensions.crypt('Admin123!', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "tenant_slug": "jogja-lodge", "account_role": "master", "extra_features": ["generate-content"]}'::jsonb,
      '{"email_verified": true, "username": "master_jogjalodge", "brand_name": "Jogja Lodge Kost"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0, false, false
    );
  else
    update auth.users
    set encrypted_password = extensions.crypt('Admin123!', extensions.gen_salt('bf')),
        raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
          || '{"provider": "email", "providers": ["email"], "tenant_slug": "jogja-lodge", "account_role": "master", "extra_features": ["generate-content"]}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
          || '{"email_verified": true, "username": "master_jogjalodge", "brand_name": "Jogja Lodge Kost"}'::jsonb,
        updated_at = now()
    where id = v_master_id;
  end if;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    v_master_id, v_master_id, v_master_id::text,
    jsonb_build_object(
      'sub', v_master_id::text,
      'email', 'master_jogjalodge@jogjalodge.local',
      'email_verified', true,
      'phone_verified', false
    ),
    'email', now(), now(), now()
  ) on conflict (provider_id, provider) do update set
    identity_data = excluded.identity_data,
    updated_at = now();

  -- 3B. Ensure regular 'jogjalodge' account has standard role & NO generate-content
  select user_id into v_regular_id
  from public.brand_profiles
  where slug = 'jogja-lodge'
  limit 1;

  if v_regular_id is not null then
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
          || '{"tenant_slug": "jogja-lodge", "account_role": "standard", "extra_features": []}'::jsonb,
        updated_at = now()
    where id = v_regular_id;
  end if;
end $$;

-- Ensure 'generate-content' is NOT in default brand_profiles.enabled_features for 'jogja-lodge'
update public.brand_profiles
set enabled_features = array_remove(enabled_features, 'generate-content'),
    updated_at = now()
where slug = 'jogja-lodge';

-- 4. Allow master account to access all shared tables of its own tenant ('jogja-lodge')
-- 4A. public.brand_profiles (SELECT)
drop policy if exists "Authenticated user can select own brand_profile" on public.brand_profiles;
create policy "Authenticated user can select own brand_profile"
  on public.brand_profiles
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (
      ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = slug
      and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
    )
  );

-- 4B. public.content_schedules
drop policy if exists "Tenant user can select own content_schedules" on public.content_schedules;
create policy "Tenant user can select own content_schedules"
  on public.content_schedules for select to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can insert own content_schedules" on public.content_schedules;
create policy "Tenant user can insert own content_schedules"
  on public.content_schedules for insert to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can update own content_schedules" on public.content_schedules;
create policy "Tenant user can update own content_schedules"
  on public.content_schedules for update to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can delete own content_schedules" on public.content_schedules;
create policy "Tenant user can delete own content_schedules"
  on public.content_schedules for delete to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_schedules.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

-- 4C. public.content_ideas
drop policy if exists "Tenant user can select own content_ideas" on public.content_ideas;
create policy "Tenant user can select own content_ideas"
  on public.content_ideas for select to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_ideas.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can insert own content_ideas" on public.content_ideas;
create policy "Tenant user can insert own content_ideas"
  on public.content_ideas for insert to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_ideas.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can update own content_ideas" on public.content_ideas;
create policy "Tenant user can update own content_ideas"
  on public.content_ideas for update to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_ideas.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_ideas.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can delete own content_ideas" on public.content_ideas;
create policy "Tenant user can delete own content_ideas"
  on public.content_ideas for delete to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = content_ideas.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

-- 4D. public.threads_copywritings
drop policy if exists "Tenant user can select own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can select own threads_copywritings"
  on public.threads_copywritings for select to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can insert own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can insert own threads_copywritings"
  on public.threads_copywritings for insert to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can update own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can update own threads_copywritings"
  on public.threads_copywritings for update to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can delete own threads_copywritings" on public.threads_copywritings;
create policy "Tenant user can delete own threads_copywritings"
  on public.threads_copywritings for delete to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = threads_copywritings.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

-- 4E. public.cs_reply_scripts
drop policy if exists "Tenant user can select own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can select own cs_reply_scripts"
  on public.cs_reply_scripts for select to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can insert own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can insert own cs_reply_scripts"
  on public.cs_reply_scripts for insert to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can update own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can update own cs_reply_scripts"
  on public.cs_reply_scripts for update to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

drop policy if exists "Tenant user can delete own cs_reply_scripts" on public.cs_reply_scripts;
create policy "Tenant user can delete own cs_reply_scripts"
  on public.cs_reply_scripts for delete to authenticated
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = cs_reply_scripts.tenant_slug
        and (
          bp.user_id = (select auth.uid())
          or (
            ((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = bp.slug
            and ((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master'
          )
        )
    )
  );

-- ==============================================================================
-- Seed / Refresh 2 Paket Contoh Awal Siap Pakai (Idempotent Upsert by Title)
-- Format: Direct Photo Edit per Scene (Nano Banana 3 · vertical-9x16/) ->
--         Google Flow (Frames to Video · Static Tripod Camera)
-- ==============================================================================

delete from public.generated_contents
where tenant_slug = 'jogja-lodge'
  and title in (
    'Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting',
    'Sewa Apartemen vs Kost Eksklusif Jogja — Mana Lebih Masuk Akal?'
  );

insert into public.generated_contents (
  tenant_slug,
  title,
  room_category,
  platform,
  estimated_duration,
  production_status,
  narrator,
  row_layout,
  room_reference_guide,
  hook_summary,
  storyboard_prompt,
  row1_video_prompt,
  row2_video_prompt,
  row3_video_prompt,
  voiceover_script,
  caption,
  internal_notes
)
values
(
  'jogja-lodge',
  'Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting',
  'Deluxe',
  'IG Reels / TikTok',
  '± 28 detik',
  'Siap Rekam',
  'Bella',
  '2 + 3 + 2',
  E'Gunakan 1 FOTO VERTIKAL 9:16 per kali generate di Nano Banana 3 (Direct Photo Edit — TANPA grid multi-panel):\n• Scene 3 & 4 → knowledge/jogja-lodge/room-references/deluxe/vertical-9x16/deluxe-wide-bed-wardrobe-desk-fridge-9x16.jpg\n• Scene 5 & 6 → knowledge/jogja-lodge/room-references/deluxe/vertical-9x16/deluxe-living-sofa-blue-partition-tv-9x16.jpg\n• Scene 7 → knowledge/jogja-lodge/room-references/deluxe/vertical-9x16/deluxe-bed-headboard-curtain-9x16.jpg\nTip Konsistensi Wajah: Setelah Scene 1 jadi, kamu bisa ikut attach foto Bella dari Scene 1 bersama 1 foto kamar 9:16 saat mengedit Scene 3–7.',
  '“Healing ke Bukit Pengilon itu sebulan sekali. Tempat pulang kamu itu tiap malam.” (Ref. Kelola Ide Konten #22)',
  $sb1$=== SCENE 1 | Row 1 (00:00-00:05) ===
ATTACH_FILE: (Tanpa foto kamar — Outdoor Bukit Pengilon Jogja)
PROMPT:
Vertical 9:16 candid photorealistic photograph, bright natural late-afternoon sunlight at Bukit Pengilon green coastal hilltop in Yogyakarta overlooking the ocean. Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, a small crossbody bag, and a slim wristwatch, stands looking gently over the scenic green hills and blue sea with a peaceful smile. Clean natural photography, 35mm lens, no text, no watermark.

=== SCENE 2 | Row 1 (00:05-00:10) ===
ATTACH_FILE: (Opsional — Attach hasil Scene 1 sebagai referensi wajah Bella saja)
PROMPT:
Vertical 9:16 candid photorealistic medium shot in soft early-evening city light on a Yogyakarta sidewalk. The exact same 24-year-old Indonesian woman Bella (same face, neat shoulder-length straight black hair, lightweight cream knit cardigan over plain white t-shirt, khaki trousers, small crossbody bag, slim wristwatch) walks homeward looking slightly tired after a long day, holding her bag strap. Natural realistic street photography, no text, no watermark.

=== SCENE 3 | Row 2 (00:10-00:13) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-wide-bed-wardrobe-desk-fridge-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, lighting, bedding, mirror wardrobe, built-in desk, black fridge, microwave, and every single object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert Bella (24-year-old Indonesian woman, shoulder-length straight black hair, cream knit cardigan over white t-shirt, khaki trousers, small crossbody bag) standing naturally in the open space beside the built-in desk, setting her small bag onto the desk with a relieved smile, matching the warm desk spotlight and realistic room shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 4 | Row 2 (00:13-00:16) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-wide-bed-wardrobe-desk-fridge-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, lighting, bedding, mirror wardrobe, built-in desk, black fridge, microwave, and every single object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same woman Bella (same face, shoulder-length black hair, cream cardigan over white t-shirt, khaki trousers) standing naturally right in front of the black mini-fridge, gently opening the fridge door to reach for a cold drink with a relaxed smile, matching real room lighting and cast shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 5 | Row 2 (00:16-00:20) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-living-sofa-blue-partition-tv-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, white walls, AC unit, glossy white marble floor, royal-blue velvet sofa, wooden slatted partition, TV, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same woman Bella (same face, shoulder-length black hair, cream cardigan over white t-shirt, khaki trousers) sitting down naturally on the left cushion of the royal-blue sofa holding a warm ceramic mug, matching the real room lighting and natural shadows on the velvet sofa cushions. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 6 | Row 3 (00:20-00:25) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-living-sofa-blue-partition-tv-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, white walls, AC unit, glossy white marble floor, royal-blue velvet sofa, wooden slatted partition, TV, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same woman Bella (same face, shoulder-length black hair, cream cardigan over white t-shirt, khaki trousers) leaning back comfortably and relaxed in the center of the royal-blue sofa with a calm contented smile, resting one hand on a warm mug, matching real room lighting and natural cushion shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 7 | Row 3 (00:25-00:30) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-bed-headboard-curtain-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, grey bedding, pillows, two-tone vertical headboard, nightstand, wall outlet, and lighting in their exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same woman Bella (same face, shoulder-length black hair, cream cardigan over white t-shirt, khaki trousers) seated comfortably on the edge of the bed looking warmly toward the camera with a genuine relaxed smile, keeping open wall/headboard space above her head clean for text overlay added later. Match exact room lighting and soft shadows on the bedding. Vertical 9:16 photograph, no text, no watermark.$sb1$,
  $v1_r1$Mode: Google Flow (Frames to Video — attach Nano Banana 3 Scene 1 keyframe as Start Frame for Clip 1A [5s], and Scene 2 keyframe as Start Frame for Clip 1B [5s]).

- Clip 1A (00:00–00:05 · Start Frame = Scene 1): Static tripod camera on Bukit Pengilon hilltop; breeze moves Bella's hair and grass gently as she turns her head slightly with a peaceful smile overlooking the sea.
- Clip 1B (00:05–00:10 · Start Frame = Scene 2): Steady eye-level shot; Bella walks slowly forward along the city sidewalk looking mildly tired after work, holding her crossbody bag strap.

Duration: 5 seconds each (total 10s). Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, exact wardrobe consistency, no morphing.$v1_r1$,
  $v1_r2$Mode: Google Flow (Frames to Video — attach Nano Banana 3 Scene 3 keyframe as Start Frame & Scene 4 keyframe as End Frame for Clip 2A [6s], then Scene 5 keyframe as Start Frame for Clip 2B [4s]).

ABSOLUTE STATIC CAMERA & PIXEL-LOCKED ROOM (ZERO LAYOUT SHIFT):
100% locked-off static tripod camera identical to the attached Start/End Frames. Keep the entire room, walls, glossy marble floor, bedding, wardrobe, built-in desk, black fridge, microwave, royal-blue sofa, AC, and wooden TV partition completely frozen and motionless.
STRICTLY FORBIDDEN: no camera pan, no tilt, no zoom, no dolly, no glide, no orbit, no reframing, no morphing room objects. ONLY Bella moves naturally inside the fixed room.

- Clip 2A (00:10–00:16 · Start = Scene 3, End = Scene 4): Bella gently places her crossbody bag on the built-in desk, exhales with relief, then steps calmly over to the black mini-fridge and opens it to take out a chilled drink.
- Clip 2B (00:16–00:20 · Start = Scene 5): Bella settles comfortably onto the royal-blue velvet sofa holding her warm mug, relaxing her shoulders with a gentle smile.

Duration: 10 seconds total. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human motion.$v1_r2$,
  $v1_r3$Mode: Google Flow (Frames to Video — attach Nano Banana 3 Scene 6 keyframe as Start Frame for Clip 3A [5s], and Scene 7 keyframe as Start Frame for Clip 3B [5s]).

ABSOLUTE STATIC CAMERA & PIXEL-LOCKED ROOM (ZERO LAYOUT SHIFT):
100% locked-off static tripod camera identical to the attached Start Frames. Keep the entire room, walls, marble floor, royal-blue sofa, wooden partition, grey bed, two-tone headboard, and lighting completely frozen and motionless.
STRICTLY FORBIDDEN: no camera pan, no tilt, no zoom, no dolly, no glide, no orbit, no reframing, no morphing room objects. ONLY Bella moves naturally with subtle realistic motion.

- Clip 3A (00:20–00:25 · Start = Scene 6): Bella leans back peacefully on the royal-blue sofa, takes a small relaxed sip from her warm mug, and exhales comfortably while looking ahead.
- Clip 3B (00:25–00:30 · Start = Scene 7): Seated on the edge of the grey bed, Bella rests her hand softly on the blanket and smiles warmly and welcomingly toward the camera with subtle natural breathing and blinking.

Duration: 5 seconds each (total 10s). Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human motion.$v1_r3$,
  $vo1$[00:00–00:10 · Row 1 / Scene 1–2]
Healing ke Bukit Pengilon itu sebulan sekali. Tapi kamar tempat kamu pulang dan melepas lelah, itu kamu temui setiap malam.

[00:10–00:20 · Row 2 / Scene 3–5]
Di Kamar Deluxe Jogja Lodge, begitu masuk langsung tenang. Kamar luas ber-AC, ada meja kerja, kulkas, microwave, sampai sofa empuk buat santai.

[00:20–00:30 · Row 3 / Scene 6–7]
Biar tiap malam pulang rasanya kayak staycation. Tag temanmu yang lagi cari kost, atau klik link bio buat janjian survei minggu ini!$vo1$,
  $cap1$Liburan atau healing ke alam Jogja mungkin cuma sebulan sekali, tapi kamar tempat kamu pulang dan istirahat itu kamu temui setiap malam. Jadi wajar banget kalau pilih tempat tinggal yang bikin tiap pulang berasa tenang.

Tag temanmu yang lagi cari kost nyaman di Jogja, atau klik link bio buat janjian survey minggu ini!

Jogja Lodge - a Place to call home

#JogjaLodge #TinggalDiJogja #KostNyamanJogja #KostEksklusifJogja #KostRasaHotel #InfoKostJogja #KostSleman #ExploreJogja$cap1$,
  E'Referensi Kelola Ide Konten: ID #22 ("Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting").\nAlur Akurasi 99%: Direct Photo Edit per Scene di Nano Banana 3 (pakai foto vertical-9x16/ 2250×4000 px) → Google Flow Frames to Video (Start Frame / Start+End Frame) dengan kamera tripod statis.\nOutfit Terkunci: Kardigan rajut krem + kaus putih polos + celana kain khaki + tas selempang kecil.'
),
(
  'jogja-lodge',
  'Sewa Apartemen vs Kost Eksklusif Jogja — Mana Lebih Masuk Akal?',
  'Campuran',
  'IG Reels / TikTok',
  '± 30 detik',
  'Siap Rekam',
  'Raka',
  '2 + 3 + 2',
  E'Gunakan 1 FOTO VERTIKAL 9:16 per kali generate di Nano Banana 3 (Direct Photo Edit — TANPA grid multi-panel):\n• Scene 3 (Standard) → knowledge/jogja-lodge/room-references/standard/vertical-9x16/standard-wide-bed-tv-fridge-9x16.jpg\n• Scene 4 & 6 (Deluxe) → knowledge/jogja-lodge/room-references/deluxe/vertical-9x16/deluxe-living-sofa-blue-partition-tv-9x16.jpg\n• Scene 5 (VIP Dapur) → knowledge/jogja-lodge/room-references/vip/vertical-9x16/vip-kitchenette-9x16.jpg\n• Scene 7 (VIP Penutup) → knowledge/jogja-lodge/room-references/vip/vertical-9x16/vip-desk-mirror-9x16.jpg',
  '“Sama-sama nyaman & modern, tapi biaya IPL, listrik, dan ribetnya beda jauh →” (Ref. Kelola Ide Konten #29)',
  $sb2$=== SCENE 1 | Row 1 (00:00-00:05) ===
ATTACH_FILE: (Tanpa foto kamar — Meja Kerja Minimalis)
PROMPT:
Vertical 9:16 clean photorealistic medium shot in bright natural daylight. Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, and a wristwatch, sits at a tidy minimalist desk holding a calculator beside an open laptop and printed rental sheets, looking thoughtfully toward the camera. Clean natural photography, no text, no watermark.

=== SCENE 2 | Row 1 (00:05-00:10) ===
ATTACH_FILE: (Opsional — Attach hasil Scene 1 sebagai referensi wajah Raka saja)
PROMPT:
Vertical 9:16 candid photorealistic medium-wide shot inside a crowded modern apartment elevator lobby. The exact same 25-year-old Indonesian man Raka (same face, neat short black hair, light-blue short-sleeve button-up shirt, dark grey chinos, wristwatch, compact dark backpack) stands waiting patiently while checking his wristwatch with a mildly tired expression. Clean realistic indoor photography, no text, no watermark.

=== SCENE 3 | Row 2 (00:10-00:13) ===
ATTACH_FILE: standard/vertical-9x16/standard-wide-bed-tv-fridge-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, glossy white marble floor, curtain, bedding, light-oak wood TV panel, black fridge, microwave, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert Raka (25-year-old Indonesian man, neat short black hair, plain light-blue short-sleeve button-up shirt, dark grey chinos, wristwatch) standing naturally on the open white marble floor space between the bed and fridge cabinet, nodding with an approving relaxed smile, matching real room lighting and floor contact shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 4 | Row 2 (00:13-00:17) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-living-sofa-blue-partition-tv-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, AC unit, glossy white marble floor, royal-blue velvet sofa, wooden slatted TV partition, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same man Raka (same face, short black hair, light-blue short-sleeve button-up shirt, dark grey chinos, wristwatch) sitting comfortably on the royal-blue velvet sofa with an open laptop on his lap, looking relaxed and focused, matching exact room lighting and soft cushion shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 5 | Row 2 (00:17-00:20) ===
ATTACH_FILE: vip/vertical-9x16/vip-kitchenette-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, marble floor, foreground grey sofa edge, walnut and grey kitchen cabinets, black fridge, microwave, black granite counter, stainless sink, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same man Raka (same face, short black hair, light-blue short-sleeve button-up shirt, dark grey chinos, wristwatch) standing naturally inside the kitchenette space behind the black granite counter, preparing a warm cup of coffee with a satisfied smile, matching real room lighting and soft shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 6 | Row 3 (00:20-00:25) ===
ATTACH_FILE: deluxe/vertical-9x16/deluxe-living-sofa-blue-partition-tv-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, AC unit, glossy white marble floor, royal-blue velvet sofa, wooden slatted TV partition, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same man Raka (same face, short black hair, light-blue short-sleeve button-up shirt, dark grey chinos, wristwatch) seated comfortably on the royal-blue velvet sofa closing a small notebook in his hands and smiling confidently toward the camera, matching exact room lighting and natural sofa shadows. Vertical 9:16 photograph, no text, no watermark.

=== SCENE 7 | Row 3 (00:25-00:30) ===
ATTACH_FILE: vip/vertical-9x16/vip-desk-mirror-9x16.jpg
PROMPT:
EDIT THIS EXACT ATTACHED 9:16 PHOTO ONLY. Preserve 100% of the original image pixels, framing, camera angle, perspective, walls, glossy white marble floor, frosted glass door, built-in walnut desk with spotlight, cabinets, and every object in its exact original position — do NOT regenerate, crop, zoom, rotate, mirror, add, remove, or alter anything in the room. ONLY composite/insert the exact same man Raka (same face, short black hair, light-blue short-sleeve button-up shirt, dark grey chinos, wristwatch) standing comfortably on the open glossy marble floor near the built-in desk, gesturing welcomingly with one open hand while smiling warmly toward the camera, leaving clean upper wall space for post-production text overlay. Match exact room lighting and floor reflections/shadows. Vertical 9:16 photograph, no text, no watermark.$sb2$,
  $v2_r1$Mode: Google Flow (Frames to Video — attach Nano Banana 3 Scene 1 keyframe as Start Frame for Clip 1A [5s], and Scene 2 keyframe as Start Frame for Clip 1B [5s]).

- Clip 1A (00:00–00:05 · Start = Scene 1): Static camera; Raka taps a calculator lightly beside his laptop and raises an eyebrow thoughtfully toward the camera.
- Clip 1B (00:05–00:10 · Start = Scene 2): Static camera; Raka glances down at his wristwatch and exhales mildly while waiting outside the crowded elevator lobby.

Duration: 5 seconds each (total 10s). Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, exact wardrobe consistency, no morphing.$v2_r1$,
  $v2_r2$Mode: Google Flow (Frames to Video — generate 3 short static clips from each exact room category keyframe: Clip 2A [3.5s, Start = Scene 3 Standard], Clip 2B [3.5s, Start = Scene 4 Deluxe], Clip 2C [3s, Start = Scene 5 VIP]).

ABSOLUTE STATIC CAMERA & PIXEL-LOCKED ROOMS (ZERO LAYOUT SHIFT):
Every clip uses a 100% locked-off static tripod camera identical to its attached Start Frame. Keep 100% of the room architecture, walls, marble floor, and every piece of furniture completely frozen and motionless.
STRICTLY FORBIDDEN: no camera pan, no tilt, no zoom, no dolly, no glide, no orbit, no reframing, no morphing room objects. ONLY Raka moves naturally inside each fixed room.

- Clip 2A (00:10–00:13.5 · Start = Scene 3 Standard): Raka looks around the Standard Room approvingly with a subtle nod while standing calmly on the marble floor.
- Clip 2B (00:13.5–00:17 · Start = Scene 4 Deluxe): Seated on the royal-blue velvet sofa, Raka types smoothly on his laptop and smiles comfortably.
- Clip 2C (00:17–00:20 · Start = Scene 5 VIP): Standing inside the VIP private kitchenette, Raka gently pours hot coffee into a mug on the black granite counter with a pleased smile.

Duration: 10 seconds total across 3 room clips. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human motion.$v2_r2$,
  $v2_r3$Mode: Google Flow (Frames to Video — attach Nano Banana 3 Scene 6 keyframe as Start Frame for Clip 3A [5s], and Scene 7 keyframe as Start Frame for Clip 3B [5s]).

ABSOLUTE STATIC CAMERA & PIXEL-LOCKED ROOM (ZERO LAYOUT SHIFT):
100% locked-off static tripod camera identical to each attached Start Frame. Keep the entire room, walls, marble floor, royal-blue sofa, built-in desk, frosted door, and lighting completely frozen and motionless.
STRICTLY FORBIDDEN: no camera pan, no tilt, no zoom, no dolly, no glide, no orbit, no reframing, no morphing room objects. ONLY Raka moves naturally.

- Clip 3A (00:20–00:25 · Start = Scene 6 Deluxe): Seated on the royal-blue sofa, Raka smoothly closes his small notebook and nods confidently toward the camera.
- Clip 3B (00:25–00:30 · Start = Scene 7 VIP): Standing on the open marble floor in the VIP Room, Raka gestures welcomingly with an open palm and smiles warmly toward the camera.

Duration: 5 seconds each (total 10s). Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human motion.$v2_r3$,
  $vo2$[00:00–00:10 · Row 1 / Scene 1–2]
Sewa apartemen di Jogja memang kelihatan modern, tapi biaya IPL, perawatan, sampai antre lift tiap hari ternyata lumayan kerasa.

[00:10–00:20 · Row 2 / Scene 3–5]
Di Jogja Lodge Kost semua kamar sudah lengkap TV, kulkas, dan microwave — dari Standard yang ringkas, Deluxe ber-sofa, sampai VIP lengkap dapur pribadi.

[00:20–00:30 · Row 3 / Scene 6–7]
Nyaman setara apartemen, tapi lebih praktis tanpa ribet biaya tambahan. Simpan dulu, lalu klik link WA di bio buat cek slot bulan ini!$vo2$,
  $cap2$Lagi galau antara sewa apartemen atau pilih kost eksklusif di Jogja? Sama-sama nyaman dan modern, tapi soal biaya tambahan seperti IPL, maintenance, dan fleksibilitas sewa ternyata bedanya lumayan terasa. Di Jogja Lodge Kost tersedia pilihan kamar Standard, Deluxe, hingga VIP lengkap dapur pribadi.

Simpan video ini buat bahan pertimbangan, lalu klik link WA di bio kalau mau tanya slot unit Standard, Deluxe, & VIP yang ready bulan ini!

Jogja Lodge - a Place to call home

#JogjaLodge #ApartemenVsKost #KostEksklusifJogja #HunianJogja #KostFullFurnishedJogja #InfoKostJogja #KostSleman #PekerjaJogja$cap2$,
  E'Referensi Kelola Ide Konten: ID #29 ("Carousel: Sewa Apartemen vs Kost Eksklusif Jogja — Mana Lebih Masuk Akal?").\nAlur Akurasi 99%: Direct Photo Edit per Scene di Nano Banana 3 (pakai foto vertical-9x16/ Standard, Deluxe, VIP) → Google Flow Frames to Video (1 Start Frame per kategori kamar, kamera tripod statis).\nOutfit Terkunci: Kemeja kasual biru muda polos + celana chino abu-abu tua + jam tangan.'
);

commit;
