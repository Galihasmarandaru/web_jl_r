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
-- Seed 2 Paket Contoh Awal Siap Pakai (Idempotent) untuk 'jogja-lodge'
-- Mengacu pada Kelola Ide Konten (#22 & #29) & 10 Foto Asli room-references/
-- ==============================================================================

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
select
  'jogja-lodge',
  'Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting',
  'Deluxe',
  'IG Reels / TikTok',
  '± 28 detik',
  'Siap Rekam',
  'Bella',
  '2 + 3 + 2',
  E'Attach di Nano Banana 3 & Google Flow (Frames/Ingredients to Video):\n• Gambar 1 (Wajib · Area Kasur & Lemari Deluxe): knowledge/jogja-lodge/room-references/deluxe/deluxe-wide-bed-wardrobe-desk-fridge.jpg\n• Gambar 2 (Wajib · Area Sofa Biru & Partisi TV Deluxe): knowledge/jogja-lodge/room-references/deluxe/deluxe-living-sofa-blue-partition-tv.jpg\n• Gambar 3 (Opsional · Close Area Kasur & Headboard Deluxe): knowledge/jogja-lodge/room-references/deluxe/deluxe-bed-headboard-curtain.jpg',
  '“Healing ke Bukit Pengilon itu sebulan sekali. Tempat pulang kamu itu tiap malam.” (Ref. Kelola Ide Konten #22)',
  $sb1$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

REFERENSI RUANG KAMAR DELUXE (KUNCI LAYOUT STATIS MUTLAK — ZERO LAYOUT SHIFT)
- ATURAN MUTLAK: Posisi tata letak ruangan, perspektif kamera, framing, dinding, lantai marmer putih, dan seluruh furnitur WAJIB 100% IDENTIK & TIDAK BERUBAH SAMA SEKALI dari foto lampiran. DILARANG memutar sudut kamera, zoom/pan, membalik kiri-kanan, memindah, menambah, atau menghapus benda apa pun. HANYA POSISI, POSE, DAN GESTUR BELLA YANG BERUBAH di dalam ruangan statis tersebut.
- Panel 3 & Panel 4 WAJIB mengunci 100% framing & layout persis "Gambar 1 (deluxe-wide-bed-wardrobe-desk-fridge.jpg)": lemari pintu geser abu-abu + cermin penuh + rak terbuka, meja kerja built-in ber-spotlight hangat, kabinet kulkas AQUA hitam & microwave Samsung, kasur di kiri bawah, serta partisi kisi kayu walnut + TV di kanan.
- Panel 5 & Panel 6 WAJIB mengunci 100% framing & layout persis "Gambar 2 (deluxe-living-sofa-blue-partition-tv.jpg)": sofa 2-dudukan beludru biru navy di bawah AC putih, partisi kisi kayu walnut + TV di kanan, dan kabinet kayu walnut di kiri.
- Panel 7 WAJIB mengunci 100% framing & layout persis "Gambar 3 (deluxe-bed-headboard-curtain.jpg)": kasur besar sprei abu-abu, headboard panel vertikal 2 warna (abu-abu list emas & kayu walnut), nakas berlaci kiri-kanan, dan gorden cokelat tua tinggi di kiri.
Pertahankan 100% tampilan foto asli berwarna tajam (fotorealistik, warna dinding, lantai marmer, kayu walnut, sofa biru, pencahayaan asli); JANGAN diubah menjadi sketsa hitam-putih.

TATA LETAK LEMBAR (3 BARIS FLEKSIBEL: 2 + 3 + 2 = 7 PANEL)
1. Bagian paling atas: judul besar "Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menunjukkan bahwa kenyamanan kamar Deluxe tempat pulang setiap malam di Jogja Lodge Kost jauh lebih penting daripada liburan sesekali"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (Reels / TikTok / Shorts)"
 - "Tone & Nuansa": "Hangat, Tenang, Reflektif, Lega"
3. Di bawahnya: 3 baris panel bertumpuk rapi dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1 (00:00–00:10): berisi 2 panel bersisian (Panel 1–2).
 - Baris 2 (00:10–00:20): berisi 3 panel bersisian (Panel 3–5).
 - Baris 3 (00:20–00:30): berisi 2 panel bersisian (Panel 6–7).
Setiap panel terdiri dari: header di atas, gambar fotorealistik berwarna tajam di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Bella, perempuan Indonesia berusia 24 tahun, pekerja muda dengan wajah oval ramah, rambut hitam sebahu rapi, mengenakan kardigan rajut tipis warna krem di atas kaus polos putih, celana kain rapi warna khaki, tas selempang kecil, dan jam tangan tipis.

ISI 7 PANEL (3 BARIS)
BARIS 1 (2 PANEL · 00:00–00:10)
Panel 1. Header: "01 | Scene 1". Gambar: Bella berdiri menghadap panorama perbukitan hijau Bukit Pengilon dan laut Jogja sambil memegang tali tas selempang kecil, wajah menoleh sedikit dengan senyum tenang menikmati angin; teks atas "Healing ke Bukit Pengilon itu sebulan sekali.", latar padang rumput dan garis pantai. Baris teknis: "Shot: WS | Sudut: Sedikit Rendah". Caption: "Scene 1 – Liburan ke alam Jogja memang seru, tapi cuma sebulan sekali."

Panel 2. Header: "02 | Scene 2". Gambar: Bella berjalan agak lesu di trotoar sore menjelang pulang sambil memegangi tali tas selempang di bahunya, ekspresi lelah menatap ke depan; teks atas "Tapi tempat pulang kamu itu tiap malam.", latar jalanan kota Jogja. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 2 – Padahal setelah seharian beraktivitas, kamu pulang ke kamar tiap malam."

BARIS 2 (3 PANEL · 00:10–00:20 · KAMERA & LAYOUT STATIS PERSIS GAMBAR 1 & GAMBAR 2)
Panel 3. Header: "03 | Scene 3". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 1 (deluxe-wide-bed-wardrobe-desk-fridge.jpg) tanpa satu pun furnitur bergeser; HANYA posisi Bella yang tampak baru melangkah masuk dari dekat pintu di bagian belakang kanan menuju meja kerja built-in sambil tersenyum lega. Baris teknis: "Shot: Statis Persis Foto (Gambar 1) | Sudut: Tetap Persis Foto". Caption: "Scene 3 – Begitu masuk Kamar Deluxe, suasana langsung tenang dan sejuk."

Panel 4. Header: "04 | Scene 4". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 1 (identik dengan Panel 3, tidak ada perubahan posisi meja/lemari/TV/kasur); HANYA posisi Bella yang kini berdiri di depan meja kerja built-in dan kabinet kulkas-microwave, meletakkan tas selempang kecilnya di meja sambil meraih botol minum dingin dari kulkas hitam. Baris teknis: "Shot: Statis Persis Foto (Gambar 1) | Sudut: Tetap Persis Foto". Caption: "Scene 4 – Kamar luas, bersih, ber-AC, lengkap kulkas & microwave sendiri."

Panel 5. Header: "05 | Scene 5". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 2 (deluxe-living-sofa-blue-partition-tv.jpg) tanpa sofa, AC, atau partisi kisi TV bergeser; HANYA posisi Bella yang berjalan menghampiri dan mulai duduk di sofa 2-dudukan beludru biru navy sambil memegang cangkir minum hangat. Baris teknis: "Shot: Statis Persis Foto (Gambar 2) | Sudut: Tetap Persis Foto". Caption: "Scene 5 – Pulang capek langsung bisa duduk tenang di area sofa empuk."

BARIS 3 (2 PANEL · 00:20–00:30 · KAMERA & LAYOUT STATIS PERSIS GAMBAR 2 & GAMBAR 3)
Panel 6. Header: "06 | Scene 6". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 2 (identik dengan Panel 5, tidak ada benda bergeser); HANYA pose Bella yang kini bersandar rileks di sofa beludru biru navy menikmati suasana tenang menatap TV di partisi kisi kayu walnut dengan senyum lega. Baris teknis: "Shot: Statis Persis Foto (Gambar 2) | Sudut: Tetap Persis Foto". Caption: "Scene 6 – Bersantai di kamar nyaman bikin tiap pulang berasa staycation."

Panel 7. Header: "07 | Scene 7". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 3 (deluxe-bed-headboard-curtain.jpg) tanpa kasur, headboard 2 warna, nakas, atau gorden bergeser; HANYA posisi Bella yang duduk santai di tepi kasur sprei abu-abu sambil tersenyum ramah ke kamera; grafik ringkas di atas bertuliskan judul "Pilih Kost yang Bikin Betah Pulang!", daftar centang "Kamar Standard, Deluxe & VIP", "AC, Air Hangat, TV, Kulkas & Microwave", "Aman CCTV & 5 Menit Pakuwon Mall", tombol "Janjian Survei Minggu Ini!", serta "WA 0821-3667-7730" dan "@jogjalodge". Baris teknis: "Shot: Statis Persis Foto (Gambar 3) | Sudut: Tetap Persis Foto". Caption: "Scene 7 – Tag temanmu yang cari kost nyaman, atau klik bio buat survei!"

GAYA VISUAL (NANO BANANA 3 — FOTOREALISTIK BERWARNA)
Seluruh panel di dalam lembar storyboard berupa foto realistis berwarna tajam (clean natural photography, pencahayaan terang alami persis foto kamar lampiran — BUKAN sketsa pensil hitam-putih) dengan bingkai lembar putih bersih dan teks hitam tegas agar potongan panel dapat langsung dipakai di Google Flow. Tokoh utama konsisten dan seluruh posisi layout ruangan pada panel kamar WAJIB 100% statis persis foto referensi (hanya posisi orang yang berubah).$sb1$,
  $v1_r1$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, a small crossbody bag, and a slim wristwatch.

Mode: Google Flow (Ingredients to Video — attach Row 1 storyboard slice).
Convert Row 1 into a realistic, clean vertical 9:16 live-action video sequence (total 9–10 seconds):
- Shot 1 (00:00–00:05): Static wide shot of Bella standing on the breezy green coastal hilltop of Bukit Pengilon Yogyakarta overlooking the blue ocean, holding her crossbody bag strap and turning her head gently with a peaceful smile in crisp natural daylight.
- Shot 2 (00:05–00:10): Smooth cut to medium close-up shot of Bella walking along a Yogyakarta city sidewalk after work, shoulders slightly tired, holding her bag strap while looking forward in soft late-afternoon light.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, realistic skin texture, exact wardrobe consistency, no morphing.$v1_r1$,
  $v1_r2$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, a small crossbody bag, and a slim wristwatch.

ABSOLUTE STATIC ROOM & CAMERA LOCK (CRITICAL — ZERO LAYOUT SHIFT):
Locked-off static tripod camera matching the EXACT framing, perspective, focal length, and composition of the attached real room photo (`deluxe-wide-bed-wardrobe-desk-fridge.jpg`). The entire room layout, cream-white walls, glossy white marble floor, grey-sheeted bed in the foreground left, tall grey sliding-door mirror wardrobe with open shelves, built-in desk with warm under-cabinet spotlight, dark walnut cabinet housing the black AQUA mini-fridge and Samsung microwave, and dark walnut vertical slatted wooden TV partition with floating grey shelf MUST remain 100% pixel-faithful, stationary, and completely unchanged throughout the entire 10-second clip.
STRICTLY FORBIDDEN: no camera pan, no camera tilt, no zoom, no dolly, no glide, no tracking, no orbit, no angle shift, no reframing, no mirroring/flipping, no moving/resizing/adding/removing furniture, no morphing room geometry.
ONLY Bella moves naturally inside the fixed room space.

Mode: Google Flow (Ingredients to Video — attach `deluxe-wide-bed-wardrobe-desk-fridge.jpg` + Row 2 storyboard slice).
Action inside the 100% STATIC room frame (total 10 seconds):
- 00:00–00:04: Keeping the camera completely frozen on the exact `deluxe-wide-bed-wardrobe-desk-fridge.jpg` framing, Bella walks in calmly from the rear doorway area into the room looking relieved.
- 00:04–00:07: Bella steps to the built-in desk under the warm spotlight, places her small crossbody bag gently on the desk surface, and exhales comfortably.
- 00:07–00:10: Bella turns slightly to the adjacent black AQUA mini-fridge, opens it smoothly to take out a chilled drink bottle, and closes the fridge door with a relaxed smile while the entire room stays 100% motionless.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human subject motion, bright clean realistic lighting, no morphing.$v1_r2$,
  $v1_r3$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, and a slim wristwatch.

ABSOLUTE STATIC ROOM & CAMERA LOCK (CRITICAL — ZERO LAYOUT SHIFT):
Every shot uses a 100% locked-off static tripod camera matching the EXACT framing, perspective, focal length, and composition of its attached real Deluxe Room photo. ZERO room layout changes; ONLY Bella moves inside the frozen room framing.
- Shot 1 (00:00–00:05) MUST lock 100% onto `deluxe-living-sofa-blue-partition-tv.jpg`: royal-blue velvet 2-seater sofa under the white wall-mounted AC, glossy white marble floor, dark walnut cabinet on left, and dark walnut vertical slatted wooden TV partition on right remain 100% motionless and unchanged.
- Shot 2 (00:05–00:10) MUST lock 100% onto `deluxe-bed-headboard-curtain.jpg`: grey-sheeted large bed, tall two-tone vertical panel headboard (light-grey with gold trim + dark walnut sides), dual nightstands with power outlets, and tall dark-brown curtain on left remain 100% motionless and unchanged.
STRICTLY FORBIDDEN: no camera pan, no camera tilt, no zoom, no dolly, no glide, no orbit, no angle shift, no reframing, no mirroring/flipping, no moving/resizing/adding/removing furniture, no morphing room geometry.

Mode: Google Flow (Ingredients to Video — attach `deluxe-living-sofa-blue-partition-tv.jpg` + `deluxe-bed-headboard-curtain.jpg` + Row 3 storyboard slice).
Action of ONLY the human subject inside the 2 fixed static frames (total 9–10 seconds):
- Shot 1 (00:00–00:05 · Fixed `deluxe-living-sofa-blue-partition-tv.jpg` frame): Bella walks calmly into frame, sits down and leans back comfortably onto the exact royal-blue velvet sofa holding a warm ceramic mug with a peaceful relieved smile.
- Shot 2 (00:05–00:10 · Fixed `deluxe-bed-headboard-curtain.jpg` frame): Bella sits comfortably on the edge of the exact grey-sheeted bed, rests her hand gently on the blanket, and looks warmly toward the camera with a genuine relaxed smile (keeping clean space at the top for post-production text overlay).

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human subject motion, bright natural welcoming lighting, no morphing.$v1_r3$,
  $vo1$[00:00–00:10 · Row 1 / Panel 1–2]
Healing ke Bukit Pengilon itu sebulan sekali. Tapi kamar tempat kamu pulang dan melepas lelah, itu kamu temui setiap malam.

[00:10–00:20 · Row 2 / Panel 3–5]
Di Kamar Deluxe Jogja Lodge, begitu masuk langsung tenang. Kamar luas ber-AC, ada meja kerja, kulkas, microwave, sampai sofa empuk buat santai.

[00:20–00:30 · Row 3 / Panel 6–7]
Biar tiap malam pulang rasanya kayak staycation. Tag temanmu yang lagi cari kost, atau klik link bio buat janjian survei minggu ini!$vo1$,
  $cap1$Liburan atau healing ke alam Jogja mungkin cuma sebulan sekali, tapi kamar tempat kamu pulang dan istirahat itu kamu temui setiap malam. Jadi wajar banget kalau pilih tempat tinggal yang bikin tiap pulang berasa tenang.

Tag temanmu yang lagi cari kost nyaman di Jogja, atau klik link bio buat janjian survey minggu ini!

Jogja Lodge - a Place to call home

#JogjaLodge #TinggalDiJogja #KostNyamanJogja #KostEksklusifJogja #KostRasaHotel #InfoKostJogja #KostSleman #ExploreJogja$cap1$,
  E'Referensi Kelola Ide Konten: ID #22 ("Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting").\nSusunan Baris: 2 + 3 + 2 (total 7 panel, sinkron 3 clip Google Flow × ≤10 dtk).\nFoto Asli Terpakai: deluxe-wide-bed-wardrobe-desk-fridge.jpg, deluxe-living-sofa-blue-partition-tv.jpg, deluxe-bed-headboard-curtain.jpg.\nOutfit Terkunci: Kardigan rajut krem + kaus putih polos + celana kain khaki + tas selempang kecil.'
where not exists (
  select 1 from public.generated_contents
  where tenant_slug = 'jogja-lodge'
    and title = 'Healing ke Jogja vs Pulang ke Kamar: Kenapa Ini Lebih Penting'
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
select
  'jogja-lodge',
  'Sewa Apartemen vs Kost Eksklusif Jogja — Mana Lebih Masuk Akal?',
  'Campuran',
  'IG Reels / TikTok',
  '± 30 detik',
  'Siap Rekam',
  'Raka',
  '2 + 3 + 2',
  E'Attach di Nano Banana 3 & Google Flow (Frames/Ingredients to Video):\n• Gambar 1 (Kamar Standard · Row 2 Shot 1): knowledge/jogja-lodge/room-references/standard/standard-wide-bed-tv-fridge.jpg\n• Gambar 2 (Kamar Deluxe · Row 2 Shot 2 & Row 3): knowledge/jogja-lodge/room-references/deluxe/deluxe-living-sofa-blue-partition-tv.jpg\n• Gambar 3 (Kamar VIP Dapur Pribadi · Row 2 Shot 3): knowledge/jogja-lodge/room-references/vip/vip-kitchenette-fridge-desk-entrance.jpg\n• Gambar 4 (Opsional · Area Tidur VIP untuk penutup): knowledge/jogja-lodge/room-references/vip/vip-bed-headboard-charcoal-led.jpg',
  '“Sama-sama nyaman & modern, tapi biaya IPL, listrik, dan ribetnya beda jauh →” (Ref. Kelola Ide Konten #29)',
  $sb2$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

REFERENSI 3 KATEGORI KAMAR ASLI (KUNCI LAYOUT STATIS MUTLAK — ZERO LAYOUT SHIFT)
- ATURAN MUTLAK: Posisi tata letak ruangan, perspektif kamera, framing, dinding, lantai marmer putih, dan seluruh furnitur WAJIB 100% IDENTIK & TIDAK BERUBAH SAMA SEKALI dari foto lampiran. DILARANG memutar sudut kamera, zoom/pan, membalik kiri-kanan, memindah, menambah, atau menghapus benda apa pun. HANYA POSISI, POSE, DAN GESTUR RAKA YANG BERUBAH di dalam ruangan statis tersebut.
- Panel 3 WAJIB mengunci 100% framing & layout persis "Gambar 1 (standard-wide-bed-tv-fridge.jpg)": Kamar Standard studio kompak bernuansa kayu oak muda, kasur sprei abu-abu di kiri, gorden cokelat tua di belakang, meja kerja + kursi kayu, TV dinding + kabinet kulkas AQUA hitam & microwave Samsung di kanan, lantai marmer putih.
- Panel 4 & Panel 6 WAJIB mengunci 100% framing & layout persis "Gambar 2 (deluxe-living-sofa-blue-partition-tv.jpg)": Kamar Deluxe bernuansa kayu walnut dengan sofa 2-dudukan beludru biru navy di bawah AC dan partisi kisi-kisi kayu walnut + TV layar datar.
- Panel 5 & Panel 7 WAJIB mengunci 100% framing & layout persis "Gambar 3 (vip-kitchenette-fridge-desk-entrance.jpg)": Kamar VIP dengan dapur pribadi lengkap di kiri (kitchen set kayu walnut + pintu abu-abu, meja granit hitam, wastafel stainless, kulkas & microwave), partisi cermin bevel kotak-kotak ber-LED strip vertikal di tengah, dan meja kerja built-in ber-spotlight di kanan.
Pertahankan 100% tampilan foto asli berwarna tajam (fotorealistik, warna dinding, lantai marmer, kayu walnut, sofa biru, pencahayaan asli); JANGAN diubah menjadi sketsa hitam-putih.

TATA LETAK LEMBAR (3 BARIS FLEKSIBEL: 2 + 3 + 2 = 7 PANEL)
1. Bagian paling atas: judul besar "Sewa Apartemen vs Kost Eksklusif Jogja: Mana Lebih Masuk Akal?".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Membandingkan biaya IPL & perawatan apartemen melawan 3 pilihan kamar siap huni Standard, Deluxe, dan VIP di Jogja Lodge Kost"
 - "Durasi Video": "± 30 detik"
 - "Format": "Vertikal 9:16 (Reels / TikTok / Shorts)"
 - "Tone & Nuansa": "Tegas, Realistis, Informatif, Lega"
3. Di bawahnya: 3 baris panel bertumpuk rapi dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1 (00:00–00:10): berisi 2 panel bersisian (Panel 1–2).
 - Baris 2 (00:10–00:20): berisi 3 panel bersisian (Panel 3–5 — 3 kategori: Standard, Deluxe, VIP).
 - Baris 3 (00:20–00:30): berisi 2 panel bersisian (Panel 6–7).
Setiap panel terdiri dari: header di atas, gambar fotorealistik berwarna tajam di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Raka, pria Indonesia berusia 25 tahun, pekerja muda dengan wajah ramah bersih, rambut hitam pendek tersisir rapi, mengenakan kemeja kasual lengan pendek biru muda polos, celana chino abu-abu tua, jam tangan, dan tas ransel ringkas.

ISI 7 PANEL (3 BARIS)
BARIS 1 (2 PANEL · 00:00–00:10)
Panel 1. Header: "01 | Scene 1". Gambar: Raka duduk di meja kerja memegang kalkulator dan menatap kamera dengan ekspresi berpikir serius; di layar laptop depan tampak rincian biaya apartemen vs kost, teks atas "Apartemen vs kost eksklusif: cek biaya IPL-nya!", latar ruang kerja rapi. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 1 – Sama-sama modern, tapi biaya IPL & perawatan apartemen lumayan."

Panel 2. Header: "02 | Scene 2". Gambar: Layar terbelah dua; sisi kiri Raka berdiri menyandang tas ransel menunggu di depan pintu lift ramai sambil melirik jam tangan dengan wajah lelah, sisi kanan Raka berjalan santai menyusuri koridor Jogja Lodge Kost yang terang, bersih, dan ber-CCTV. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Tanpa antre lift lama, akses keluar masuk kamar jauh lebih praktis."

BARIS 2 (3 PANEL · 00:10–00:20 · KAMERA & LAYOUT STATIS PERSIS GAMBAR 1, 2, 3)
Panel 3. Header: "03 | Scene 3". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 1 (standard-wide-bed-tv-fridge.jpg) tanpa satu pun furnitur bergeser; HANYA posisi Raka yang berdiri santai di lantai marmer putih antara kasur oak muda dan kabinet TV-kulkas sambil mengangguk puas; label atas "Kamar Standard: Kompak & Lengkap". Baris teknis: "Shot: Statis Persis Foto (Gambar 1) | Sudut: Tetap Persis Foto". Caption: "Scene 3 – Kamar Standard sudah lengkap TV, kulkas, dan microwave sendiri."

Panel 4. Header: "04 | Scene 4". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 2 (deluxe-living-sofa-blue-partition-tv.jpg) tanpa sofa biru, AC, atau partisi kisi TV bergeser; HANYA posisi Raka yang duduk nyaman di sofa 2-dudukan beludru biru navy sambil memangku laptop menghadap partisi kisi TV; label atas "Kamar Deluxe: Ada Sofa & Lebih Luas". Baris teknis: "Shot: Statis Persis Foto (Gambar 2) | Sudut: Tetap Persis Foto". Caption: "Scene 4 – Kamar Deluxe lebih lega dengan area sofa santai dan partisi TV."

Panel 5. Header: "05 | Scene 5". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 3 (vip-kitchenette-fridge-desk-entrance.jpg) tanpa kitchen set, cermin LED, atau meja kerja bergeser; HANYA posisi Raka yang berdiri di depan meja granit hitam dapur pribadi sisi kiri sambil menyeduh kopi hangat; label atas "Kamar VIP: Dapur Pribadi". Baris teknis: "Shot: Statis Persis Foto (Gambar 3) | Sudut: Tetap Persis Foto". Caption: "Scene 5 – Mau rasa studio apartemen? Kamar VIP lengkap dapur pribadi."

BARIS 3 (2 PANEL · 00:20–00:30 · KAMERA & LAYOUT STATIS PERSIS GAMBAR 2 & GAMBAR 3)
Panel 6. Header: "06 | Scene 6". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 2 (identik dengan Panel 4, tidak ada benda bergeser); HANYA pose Raka yang kini duduk tegak santai di sofa biru navy menutup buku catatan kecil dengan senyum mantap ke kamera; kotak perbandingan ringkas di atas bertuliskan "Apartemen: IPL & Kontrak Ribet" dan "Jogja Lodge: Praktis & Jelas". Baris teknis: "Shot: Statis Persis Foto (Gambar 2) | Sudut: Tetap Persis Foto". Caption: "Scene 6 – Nyaman setara apartemen, tapi lebih praktis dan ramah di hitungan."

Panel 7. Header: "07 | Scene 7". Gambar: Latar ruangan & sudut kamera 100% statis persis Gambar 3 (identik dengan Panel 5, tidak ada benda bergeser); HANYA posisi Raka yang kini berdiri di area lantai marmer tengah dekat cermin LED dan meja kerja sambil tersenyum ramah mengarahkan tangan terbuka ke penonton; grafik atas bertuliskan judul "Pilih Kategori Kamarmu!", daftar centang "Kamar Standard, Deluxe & VIP", "Tanpa Ribet Biaya IPL", "TV, AC, Kulkas, Microwave & Air Hangat", "5 Menit ke Pakuwon Mall", tombol "Tanya Unit Tersedia!", serta "WA 0821-3667-7730" dan "@jogjalodge". Baris teknis: "Shot: Statis Persis Foto (Gambar 3) | Sudut: Tetap Persis Foto". Caption: "Scene 7 – Simpan tabel ini, lalu klik link WA di bio buat cek slot!"

GAYA VISUAL (NANO BANANA 3 — FOTOREALISTIK BERWARNA)
Seluruh panel di dalam lembar storyboard berupa foto realistis berwarna tajam (clean natural photography, pencahayaan terang alami persis foto kamar lampiran — BUKAN sketsa pensil hitam-putih) dengan bingkai lembar putih bersih dan teks hitam tegas agar potongan panel dapat langsung dipakai di Google Flow. Tokoh utama konsisten dan seluruh posisi layout ruangan pada panel kamar WAJIB 100% statis persis foto referensi (hanya posisi orang yang berubah).$sb2$,
  $v2_r1$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, a wristwatch, and a compact dark backpack.

Mode: Google Flow (Ingredients to Video — attach Row 1 storyboard slice).
Convert Row 1 into a crisp, bright, realistic vertical 9:16 live-action video sequence (total 10 seconds):
- Shot 1 (00:00–00:05): Static medium close-up shot of Raka seated at a bright minimalist desk holding a calculator and looking thoughtfully toward the camera beside an open laptop and printed rental cost sheets in clean daylight.
- Shot 2 (00:05–00:10): Smooth cut from Raka checking his wristwatch tiredly outside a crowded apartment elevator lobby into a steady wide shot of Raka walking calmly down a bright, spotless modern corridor with ceiling CCTV.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, bright clean realistic lighting, exact wardrobe consistency, no morphing.$v2_r1$,
  $v2_r2$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, and a wristwatch.

ABSOLUTE STATIC ROOM & CAMERA LOCK (CRITICAL — ZERO LAYOUT SHIFT):
Each shot uses a 100% locked-off static tripod camera matching the EXACT framing, perspective, focal length, and composition of its attached real Jogja Lodge Kost room photo. The room background, walls, marble floor, and every single piece of furniture MUST remain 100% pixel-faithful, stationary, and unchanged — ONLY Raka moves naturally inside each fixed room frame.
- Shot 1 (00:00–00:03) MUST lock 100% onto `standard-wide-bed-tv-fridge.jpg` (STANDARD ROOM): light-oak bed & TV panel, grey bedding, tall dark-brown curtain, glossy white marble floor, black AQUA fridge & Samsung microwave in light-oak cabinet, NO sofa — 100% stationary.
- Shot 2 (00:03–00:07) MUST lock 100% onto `deluxe-living-sofa-blue-partition-tv.jpg` (DELUXE ROOM): royal-blue velvet 2-seater sofa under white AC, dark walnut vertical slatted wooden TV partition with floating grey shelf, glossy white marble floor — 100% stationary.
- Shot 3 (00:07–00:10) MUST lock 100% onto `vip-kitchenette-fridge-desk-entrance.jpg` (VIP ROOM): private kitchenette with walnut cabinets & light-grey upper doors, black granite counter, stainless sink, black fridge & microwave, adjacent beveled mirror-grid partition with warm vertical LED strip, and right-side built-in desk — 100% stationary.
STRICTLY FORBIDDEN: no camera pan, no camera tilt, no zoom, no dolly, no glide, no tracking, no orbit, no angle shift, no reframing, no mirroring/flipping, no moving/resizing/adding/removing furniture, no blending features across room categories, no morphing room geometry.

Mode: Google Flow (Ingredients to Video — attach `standard-wide-bed-tv-fridge.jpg`, `deluxe-living-sofa-blue-partition-tv.jpg`, & `vip-kitchenette-fridge-desk-entrance.jpg` + Row 2 storyboard slice).
Action of ONLY Raka inside the 3 fixed static room frames (total 10 seconds):
- Shot 1 (00:00–00:03 · Fixed `standard-wide-bed-tv-fridge.jpg` frame): Raka steps into the center floor space beside the light-oak bed and fridge/TV cabinet, looking around approvingly with a subtle nod while the room stays 100% frozen.
- Shot 2 (00:03–00:07 · Fixed `deluxe-living-sofa-blue-partition-tv.jpg` frame): Raka sits comfortably on the royal-blue velvet sofa, opens his laptop on his lap, and begins typing calmly while the room stays 100% frozen.
- Shot 3 (00:07–00:10 · Fixed `vip-kitchenette-fridge-desk-entrance.jpg` frame): Raka stands at the left private kitchenette counter, pours hot coffee into a ceramic mug on the black granite countertop, and smiles contentedly while the room stays 100% frozen.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human subject motion, bright clean lighting, no morphing.$v2_r2$,
  $v2_r3$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, and a wristwatch.

ABSOLUTE STATIC ROOM & CAMERA LOCK (CRITICAL — ZERO LAYOUT SHIFT):
Every shot uses a 100% locked-off static tripod camera matching the EXACT framing, perspective, focal length, and composition of its attached real room photo. ZERO room layout changes; ONLY Raka moves inside the frozen room framing.
- Shot 1 (00:00–00:05) MUST lock 100% onto `deluxe-living-sofa-blue-partition-tv.jpg` (DELUXE ROOM royal-blue velvet sofa & walnut slatted TV partition — 100% stationary).
- Shot 2 (00:05–00:10) MUST lock 100% onto `vip-kitchenette-fridge-desk-entrance.jpg` (VIP ROOM marble floor, built-in desk with spotlight, LED mirror-grid partition, & private kitchenette — 100% stationary).
STRICTLY FORBIDDEN: no camera pan, no camera tilt, no zoom, no dolly, no glide, no orbit, no angle shift, no reframing, no mirroring/flipping, no moving/resizing/adding/removing furniture, no morphing room geometry.

Mode: Google Flow (Ingredients to Video — attach `deluxe-living-sofa-blue-partition-tv.jpg` + `vip-kitchenette-fridge-desk-entrance.jpg` + Row 3 storyboard slice).
Action of ONLY Raka inside the 2 fixed static frames (total 10 seconds):
- Shot 1 (00:00–00:05 · Fixed `deluxe-living-sofa-blue-partition-tv.jpg` frame): Raka sits relaxed on the exact royal-blue velvet sofa, closes a small notebook in his hands, and smiles confidently toward the camera while the room stays 100% motionless.
- Shot 2 (00:05–00:10 · Fixed `vip-kitchenette-fridge-desk-entrance.jpg` frame): Raka stands warmly on the open marble floor between the LED mirror partition and built-in desk, gesturing welcomingly toward the viewer with clean headroom at the top for post-production CTA text overlay while the room stays 100% motionless.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, ZERO camera movement, ZERO room layout change, ONLY human subject motion, bright clean lighting, no morphing.$v2_r3$,
  $vo2$[00:00–00:10 · Row 1 / Panel 1–2]
Sewa apartemen di Jogja memang kelihatan modern, tapi biaya IPL, perawatan, sampai antre lift tiap hari ternyata lumayan kerasa.

[00:10–00:20 · Row 2 / Panel 3–5]
Di Jogja Lodge Kost semua kamar sudah lengkap TV, kulkas, dan microwave — dari Standard yang ringkas, Deluxe ber-sofa, sampai VIP lengkap dapur pribadi.

[00:20–00:30 · Row 3 / Panel 6–7]
Nyaman setara apartemen, tapi lebih praktis tanpa ribet biaya tambahan. Simpan dulu, lalu klik link WA di bio buat cek slot bulan ini!$vo2$,
  $cap2$Lagi galau antara sewa apartemen atau pilih kost eksklusif di Jogja? Sama-sama nyaman dan modern, tapi soal biaya tambahan seperti IPL, maintenance, dan fleksibilitas sewa ternyata bedanya lumayan terasa. Di Jogja Lodge Kost tersedia pilihan kamar Standard, Deluxe, hingga VIP lengkap dapur pribadi.

Simpan video ini buat bahan pertimbangan, lalu klik link WA di bio kalau mau tanya slot unit Standard, Deluxe, & VIP yang ready bulan ini!

Jogja Lodge - a Place to call home

#JogjaLodge #ApartemenVsKost #KostEksklusifJogja #HunianJogja #KostFullFurnishedJogja #InfoKostJogja #KostSleman #PekerjaJogja$cap2$,
  E'Referensi Kelola Ide Konten: ID #29 ("Carousel: Sewa Apartemen vs Kost Eksklusif Jogja — Mana Lebih Masuk Akal?").\nSusunan Baris: 2 + 3 + 2 (Row 2 memamerkan 3 kategori kamar asli: Standard → Deluxe → VIP).\nFoto Asli Terpakai: standard-wide-bed-tv-fridge.jpg, deluxe-living-sofa-blue-partition-tv.jpg, vip-kitchenette-fridge-desk-entrance.jpg.\nTip Google Flow: Jika ingin akurasi ruang 100% di Row 2, pecah menjadi 3 clip pendek (3 detik × 3) memakai 1 foto asli per kategori kamar.'
where not exists (
  select 1 from public.generated_contents
  where tenant_slug = 'jogja-lodge'
    and title = 'Sewa Apartemen vs Kost Eksklusif Jogja — Mana Lebih Masuk Akal?'
);

commit;
