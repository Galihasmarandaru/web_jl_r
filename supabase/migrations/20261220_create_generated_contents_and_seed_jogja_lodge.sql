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
  E'Attach di Nano Banana 2.1 & Google Flow (Ingredients to Video):\n• Gambar 1 (Wajib · Area Kasur & Lemari Deluxe): knowledge/jogja-lodge/room-references/deluxe/deluxe-wide-bed-wardrobe-desk-fridge.jpg\n• Gambar 2 (Wajib · Area Sofa Biru & Partisi TV Deluxe): knowledge/jogja-lodge/room-references/deluxe/deluxe-living-sofa-blue-partition-tv.jpg\n• Gambar 3 (Opsional · Close Area Kasur & Headboard Deluxe): knowledge/jogja-lodge/room-references/deluxe/deluxe-bed-headboard-curtain.jpg',
  '“Healing ke Bukit Pengilon itu sebulan sekali. Tempat pulang kamu itu tiap malam.” (Ref. Kelola Ide Konten #22)',
  $sb1$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

REFERENSI RUANG KAMAR DELUXE (WAJIB AKURAT SESUAI FOTO LAMPIRAN)
- Adegan masuk kamar & area meja kerja (Baris 2 Panel 3–4) WAJIB mengikuti tata letak persis "Gambar 1 (deluxe-wide-bed-wardrobe-desk-fridge.jpg)": lantai marmer putih, lemari tinggi pintu geser abu-abu + cermin penuh + rak terbuka, meja kerja built-in ber-spotlight hangat, kabinet kulkas AQUA hitam & microwave Samsung, serta partisi kisi kayu walnut + TV layar datar.
- Adegan bersantai di sofa (Baris 3 Panel 6) WAJIB mengikuti "Gambar 2 (deluxe-living-sofa-blue-partition-tv.jpg)": sofa 2-dudukan beludru biru navy di bawah unit AC putih dengan partisi kisi kayu walnut di depannya.
- Adegan istirahat di kasur (Baris 3 Panel 7) WAJIB mengikuti "Gambar 3 (deluxe-bed-headboard-curtain.jpg)": kasur besar sprei abu-abu, headboard panel vertikal 2 warna (abu-abu list emas & kayu walnut), nakas berlaci kiri-kanan, dan gorden cokelat tua tinggi.
Pertahankan seluruh proporsi & furnitur persis foto lampiran; ubah tampilannya saja menjadi sketsa pensil hitam-putih.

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
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Bella, perempuan Indonesia berusia 24 tahun, pekerja muda dengan wajah oval ramah, rambut hitam sebahu rapi, mengenakan kardigan rajut tipis warna krem di atas kaus polos putih, celana kain rapi warna khaki, tas selempang kecil, dan jam tangan tipis.

ISI 7 PANEL (3 BARIS)
BARIS 1 (2 PANEL · 00:00–00:10)
Panel 1. Header: "01 | Scene 1". Gambar: Bella berdiri menghadap panorama perbukitan hijau Bukit Pengilon dan laut Jogja sambil memegang tali tas selempang kecil, wajah menoleh sedikit dengan senyum tenang menikmati angin; teks atas "Healing ke Bukit Pengilon itu sebulan sekali.", latar padang rumput dan garis pantai. Baris teknis: "Shot: WS | Sudut: Sedikit Rendah". Caption: "Scene 1 – Liburan ke alam Jogja memang seru, tapi cuma sebulan sekali."

Panel 2. Header: "02 | Scene 2". Gambar: Bella berjalan agak lesu di trotoar sore menjelang pulang sambil memegangi tali tas selempang di bahunya, ekspresi lelah menatap ke depan; teks atas "Tapi tempat pulang kamu itu tiap malam.", latar jalanan kota Jogja. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 2 – Padahal setelah seharian beraktivitas, kamu pulang ke kamar tiap malam."

BARIS 2 (3 PANEL · 00:10–00:20 · RUJUK GAMBAR 1 DELUXE)
Panel 3. Header: "03 | Scene 3". Gambar: Dilihat dari belakang bahu Bella yang berdiri di pintu masuk kamar, satu tangannya membuka pintu menuju Kamar Deluxe Jogja Lodge Kost persis seperti Gambar 1 (tampak partisi kisi kayu walnut + TV, kabinet kulkas hitam & microwave, meja kerja ber-spotlight, dan lantai marmer putih bersih). Baris teknis: "Shot: OTS | Sudut: Sejajar Mata". Caption: "Scene 3 – Begitu pintu terbuka, suasana kamar Deluxe langsung tenang dan sejuk."

Panel 4. Header: "04 | Scene 4". Gambar: Bella melangkah masuk Kamar Deluxe (persis Gambar 1), menaruh tas selempang kecilnya di meja kerja built-in di bawah lampu spotlight hangat sambil tersenyum lega menatap ruangan luas dengan lemari geser cermin penuh, kulkas pribadi, dan microwave. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 4 – Kamar luas, bersih, ber-AC, lengkap kulkas & microwave sendiri."

Panel 5. Header: "05 | Scene 5". Gambar: Tangan kanan Bella merasakan aliran air hangat beruap halus dari pancuran kamar mandi dalam yang bersih berdinding keramik rapi dengan unit pemanas air terpasang terang di dinding. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Mandi air hangat bikin badan segar dan pikiran kembali ringan."

BARIS 3 (2 PANEL · 00:20–00:30 · RUJUK GAMBAR 2 & GAMBAR 3 DELUXE)
Panel 6. Header: "06 | Scene 6". Gambar: Bella duduk rileks bersandar di sofa 2-dudukan beludru biru navy di bawah AC (persis Gambar 2) sambil memegang cangkir minum hangat menatap layar TV di partisi kisi kayu walnut dengan ekspresi sangat tenang. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 6 – Bersantai di sofa empuk bikin tiap pulang terasa seperti liburan."

Panel 7. Header: "07 | Scene 7". Gambar: Bella duduk santai di tepi kasur besar sprei abu-abu dengan headboard panel vertikal 2 warna dan gorden cokelat tua tinggi (persis Gambar 3) sambil tersenyum ramah ke kamera; grafik ringkas di atas bertuliskan judul "Pilih Kost yang Bikin Betah Pulang!", daftar centang "Kamar Standard, Deluxe & VIP", "AC, Air Hangat, TV, Kulkas & Microwave", "Aman CCTV & 5 Menit Pakuwon Mall", tombol "Janjian Survei Minggu Ini!", serta "WA 0821-3667-7730" dan "@jogjalodge". Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 7 – Tag temanmu yang cari kost nyaman, atau klik bio buat survei!"

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama dan tata letak Kamar Deluxe sesuai Gambar 1, 2, dan 3 harus konsisten.$sb1$,
  $v1_r1$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, a small crossbody bag, and a slim wristwatch.

Mode: Google Flow (Ingredients to Video — attach Row 1 storyboard slice).
Convert Row 1 into a realistic, clean vertical 9:16 live-action video sequence (total 9–10 seconds):
- Shot 1 (00:00–00:05): Wide slightly low-angle cinematic shot of Bella standing on the breezy green coastal hilltop of Bukit Pengilon Yogyakarta overlooking the blue ocean, holding her crossbody bag strap, turning gently with a peaceful smile in crisp natural daylight, slow smooth push-in.
- Shot 2 (00:05–00:10): Smooth match-cut to medium close-up eye-level tracking shot of Bella walking along a Yogyakarta city sidewalk after work, shoulders slightly tired, holding her bag strap while looking forward in soft late-afternoon light.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, realistic skin texture, smooth 35mm cinema motion, exact wardrobe consistency, no morphing.$v1_r1$,
  $v1_r2$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, a small crossbody bag, and a slim wristwatch.

Room Accuracy Lock (CRITICAL): Strictly match the attached REAL DELUXE ROOM photo (`deluxe-wide-bed-wardrobe-desk-fridge.jpg`) — preserve the exact white glossy marble floor, dark walnut vertical slatted wooden TV partition with floating grey shelf, built-in wardrobe with grey sliding doors and full-length mirror, built-in vanity/study desk with warm under-cabinet spotlight, walnut cabinet housing the black AQUA mini-fridge and Samsung microwave, and cream-white walls. Do NOT redesign or invent furniture.

Mode: Google Flow (Ingredients to Video — attach `deluxe-wide-bed-wardrobe-desk-fridge.jpg` + Row 2 storyboard slice).
Create a 3-shot realistic vertical 9:16 live-action sequence (total 10 seconds):
- Shot 1 (00:00–00:03): Over-the-shoulder shot as Bella pushes open the door revealing the exact attached Deluxe Room interior with glossy marble floors, walnut slatted TV partition, and warm spotlight over the built-in desk.
- Shot 2 (00:03–00:07): Wide eye-level shot inside the exact attached Deluxe Room; Bella steps in, places her crossbody bag on the built-in desk beside the black fridge and microwave cabinet, exhaling with a relieved smile in the cool air-conditioned room.
- Shot 3 (00:07–00:10): Clean close-up slightly high-angle shot of Bella's right hand gently testing warm steaming water flowing from a modern shower inside a bright tiled en-suite bathroom.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, 100% faithful to `deluxe-wide-bed-wardrobe-desk-fridge.jpg`, bright clean realistic lighting, smooth camera movement, no morphing.$v1_r2$,
  $v1_r3$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Bella, a 24-year-old Indonesian young woman with a friendly oval face, neat shoulder-length straight black hair, wearing a lightweight cream knit cardigan over a plain white t-shirt, neat khaki trousers, and a slim wristwatch.

Room Accuracy Lock (CRITICAL): Strictly match the two attached REAL DELUXE ROOM photos:
- Shot 1 MUST match `deluxe-living-sofa-blue-partition-tv.jpg`: royal-blue velvet 2-seater sofa beneath the white wall-mounted AC unit, glossy white marble floor, and dark walnut vertical slatted wooden TV partition in front.
- Shot 2 MUST match `deluxe-bed-headboard-curtain.jpg`: grey-sheeted large bed with tall two-tone vertical panel headboard (light-grey panels with thin gold trim flanked by dark walnut wood), dual bedside nightstands, and tall dark-brown curtains.

Mode: Google Flow (Ingredients to Video — attach `deluxe-living-sofa-blue-partition-tv.jpg` + `deluxe-bed-headboard-curtain.jpg` + Row 3 storyboard slice).
Create a calm 2-shot realistic vertical 9:16 closing sequence (total 9–10 seconds):
- Shot 1 (00:00–00:05): Medium eye-level slow glide shot of Bella relaxing comfortably on the exact royal-blue velvet sofa under the AC inside the Deluxe Room, holding a warm ceramic mug with a peaceful relieved smile.
- Shot 2 (00:05–00:10): Medium close-up eye-level shot of Bella seated comfortably on the edge of the grey-sheeted bed against the exact two-tone headboard and dark-brown curtains, smiling warmly toward the camera with clean headroom at the top for text overlay added in editing.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, strictly faithful to both attached Deluxe Room photos, bright natural welcoming lighting, smooth subtle motion, no morphing.$v1_r3$,
  $vo1$[00:00–00:10 · Row 1 / Panel 1–2]
Healing ke Bukit Pengilon itu sebulan sekali. Tapi kamar tempat kamu pulang dan melepas lelah, itu kamu temui setiap malam.

[00:10–00:20 · Row 2 / Panel 3–5]
Di Kamar Deluxe Jogja Lodge, begitu pintu dibuka langsung tenang. Ada kulkas, microwave, meja kerja, AC sejuk, sampai mandi air hangat.

[00:20–00:30 · Row 3 / Panel 6–7]
Bisa santai di sofa empuk, lalu tidur pulas kayak staycation tiap malam. Tag temanmu atau klik link bio buat janjian survei minggu ini!$vo1$,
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
  E'Attach di Nano Banana 2.1 & Google Flow (Ingredients to Video):\n• Gambar 1 (Kamar Standard · Row 2 Shot 1): knowledge/jogja-lodge/room-references/standard/standard-wide-bed-tv-fridge.jpg\n• Gambar 2 (Kamar Deluxe · Row 2 Shot 2 & Row 3): knowledge/jogja-lodge/room-references/deluxe/deluxe-living-sofa-blue-partition-tv.jpg\n• Gambar 3 (Kamar VIP Dapur Pribadi · Row 2 Shot 3): knowledge/jogja-lodge/room-references/vip/vip-kitchenette-fridge-desk-entrance.jpg\n• Gambar 4 (Opsional · Area Tidur VIP untuk penutup): knowledge/jogja-lodge/room-references/vip/vip-bed-headboard-charcoal-led.jpg',
  '“Sama-sama nyaman & modern, tapi biaya IPL, listrik, dan ribetnya beda jauh →” (Ref. Kelola Ide Konten #29)',
  $sb2$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

REFERENSI 3 KATEGORI KAMAR ASLI (WAJIB AKURAT SESUAI FOTO LAMPIRAN)
- Panel 3 WAJIB mengikuti tata letak asli "Gambar 1 (standard-wide-bed-tv-fridge.jpg)": Kamar Standard studio kompak bernuansa kayu oak muda, kasur sprei abu-abu, gorden cokelat tua, meja kerja + kursi kayu, TV dinding + kabinet kulkas AQUA hitam & microwave Samsung, lantai marmer putih.
- Panel 4 & Panel 6 WAJIB mengikuti tata letak asli "Gambar 2 (deluxe-living-sofa-blue-partition-tv.jpg)": Kamar Deluxe bernuansa kayu walnut dengan sofa 2-dudukan beludru biru navy di bawah AC dan partisi kisi-kisi kayu walnut + TV layar datar.
- Panel 5 & Panel 7 WAJIB mengikuti tata letak asli "Gambar 3 (vip-kitchenette-fridge-desk-entrance.jpg)": Kamar VIP dengan dapur pribadi lengkap (kitchen set kayu walnut + pintu abu-abu, meja granit hitam, wastafel stainless, kulkas & microwave), partisi cermin bevel kotak-kotak ber-LED strip vertikal, dan meja kerja built-in ber-spotlight.
Pertahankan seluruh tata letak & furnitur persis masing-masing foto lampiran; ubah tampilannya saja menjadi sketsa pensil hitam-putih.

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
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Raka, pria Indonesia berusia 25 tahun, pekerja muda dengan wajah ramah bersih, rambut hitam pendek tersisir rapi, mengenakan kemeja kasual lengan pendek biru muda polos, celana chino abu-abu tua, jam tangan, dan tas ransel ringkas.

ISI 7 PANEL (3 BARIS)
BARIS 1 (2 PANEL · 00:00–00:10)
Panel 1. Header: "01 | Scene 1". Gambar: Raka duduk di meja kerja memegang kalkulator dan menatap kamera dengan ekspresi berpikir serius; di layar laptop depan tampak rincian biaya apartemen vs kost, teks atas "Apartemen vs kost eksklusif: cek biaya IPL-nya!", latar ruang kerja rapi. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 1 – Sama-sama modern, tapi biaya IPL & perawatan apartemen lumayan."

Panel 2. Header: "02 | Scene 2". Gambar: Layar terbelah dua; sisi kiri Raka berdiri menyandang tas ransel menunggu di depan pintu lift ramai sambil melirik jam tangan dengan wajah lelah, sisi kanan Raka berjalan santai menyusuri koridor Jogja Lodge Kost yang terang, bersih, dan ber-CCTV. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Tanpa antre lift lama, akses keluar masuk kamar jauh lebih praktis."

BARIS 2 (3 PANEL · 00:10–00:20 · RUJUK GAMBAR 1 STANDARD, GAMBAR 2 DELUXE, GAMBAR 3 VIP)
Panel 3. Header: "03 | Scene 3". Gambar: Raka berdiri santai di dalam Kamar Standard (persis Gambar 1: dipan & backdrop TV kayu oak muda, kulkas hitam + microwave, gorden cokelat tua, meja kerja) sambil mengangguk puas; label atas "Kamar Standard: Kompak & Lengkap". Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 3 – Kamar Standard sudah lengkap TV, kulkas, dan microwave sendiri."

Panel 4. Header: "04 | Scene 4". Gambar: Raka duduk nyaman di sofa 2-dudukan beludru biru navy di bawah AC dalam Kamar Deluxe (persis Gambar 2) sambil memangku laptop menghadap partisi kisi kayu walnut + TV; label atas "Kamar Deluxe: Ada Sofa & Lebih Luas". Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Kamar Deluxe lebih lega dengan area sofa santai dan partisi TV."

Panel 5. Header: "05 | Scene 5". Gambar: Raka berdiri di area dapur pribadi Kamar VIP (persis Gambar 3: kitchen set kayu walnut + pintu abu-abu, meja granit hitam, wastafel, kulkas & microwave, partisi cermin kotak-kotak ber-LED) sambil menyeduh kopi hangat; label atas "Kamar VIP: Dapur Pribadi". Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 5 – Mau rasa studio apartemen? Kamar VIP lengkap dapur pribadi."

BARIS 3 (2 PANEL · 00:20–00:30 · RUJUK GAMBAR 2 & GAMBAR 3)
Panel 6. Header: "06 | Scene 6". Gambar: Raka duduk santai di sofa biru navy Kamar Deluxe (persis Gambar 2) sambil menutup buku catatan dengan senyum mantap; kotak perbandingan ringkas di sampingnya bertuliskan "Apartemen: IPL & Kontrak Ribet" dan "Jogja Lodge: Praktis & Jelas". Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 6 – Nyaman setara apartemen, tapi lebih praktis dan ramah di hitungan."

Panel 7. Header: "07 | Scene 7". Gambar: Raka berdiri tersenyum ramah di ruang VIP yang luas dekat meja kerja & dapur pribadi (persis Gambar 3) sambil mengarahkan tangan terbuka ke penonton; grafik atas bertuliskan judul "Pilih Kategori Kamarmu!", daftar centang "Kamar Standard, Deluxe & VIP", "Tanpa Ribet Biaya IPL", "TV, AC, Kulkas, Microwave & Air Hangat", "5 Menit ke Pakuwon Mall", tombol "Tanya Unit Tersedia!", serta "WA 0821-3667-7730" dan "@jogjalodge". Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 7 – Simpan tabel ini, lalu klik link WA di bio buat cek slot!"

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama serta tata letak 3 kategori kamar sesuai Gambar 1, 2, dan 3 harus konsisten.$sb2$,
  $v2_r1$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, a wristwatch, and a compact dark backpack.

Mode: Google Flow (Ingredients to Video — attach Row 1 storyboard slice).
Convert Row 1 into a crisp, bright, realistic vertical 9:16 live-action video sequence (total 10 seconds):
- Shot 1 (00:00–00:05): Medium close-up eye-level shot of Raka seated at a bright minimalist desk holding a calculator and looking thoughtfully toward the camera beside an open laptop and printed rental cost sheets in clean daylight.
- Shot 2 (00:05–00:10): Smooth transition from Raka checking his wristwatch tiredly outside a crowded apartment elevator lobby into a brisk, relaxed wide shot of Raka walking effortlessly down a bright, spotless modern corridor with ceiling CCTV.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, bright clean realistic lighting, smooth cinema camera movement, exact wardrobe consistency, no morphing.$v2_r1$,
  $v2_r2$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, and a wristwatch.

Room Accuracy Lock (CRITICAL): Strictly match each shot to its attached REAL Jogja Lodge Kost room photo — do NOT blend features across categories:
- Shot 1 MUST match `standard-wide-bed-tv-fridge.jpg` (STANDARD ROOM): light-oak wood bed frame & TV panel, grey bedding, tall dark-brown curtain, glossy white marble floor, black AQUA mini-fridge & Samsung microwave in light-oak cabinet, NO sofa.
- Shot 2 MUST match `deluxe-living-sofa-blue-partition-tv.jpg` (DELUXE ROOM): royal-blue velvet 2-seater sofa under white wall-mounted AC, dark walnut vertical slatted wooden TV partition with floating grey shelf, glossy white marble floor.
- Shot 3 MUST match `vip-kitchenette-fridge-desk-entrance.jpg` (VIP ROOM): private kitchenette with dark walnut cabinets & light-grey upper doors, black granite counter, stainless sink, black AQUA fridge & Samsung microwave, adjacent beveled mirror-grid partition with warm vertical LED strip lighting.

Mode: Google Flow (Ingredients to Video — attach `standard-wide-bed-tv-fridge.jpg`, `deluxe-living-sofa-blue-partition-tv.jpg`, & `vip-kitchenette-fridge-desk-entrance.jpg` + Row 2 storyboard slice).
Create a 3-shot realistic room showcase vertical 9:16 sequence (total 10 seconds):
- Shot 1 (00:00–00:03): Wide eye-level gentle pan inside the exact attached STANDARD ROOM; Raka stands comfortably beside the light-oak bed and TV/fridge cabinet nodding approvingly in bright clean lighting.
- Shot 2 (00:03–00:07): Medium eye-level shot inside the exact attached DELUXE ROOM; Raka sits comfortably on the royal-blue velvet sofa with an open laptop in front of the dark walnut slatted TV partition.
- Shot 3 (00:07–00:10): Medium eye-level shot inside the exact attached VIP ROOM private kitchenette; Raka pours hot coffee on the black granite countertop beside the stainless sink, microwave, and glowing LED beveled-mirror partition with a satisfied smile.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, 100% faithful to each attached room photo's exact architecture and materials, bright clean lighting, smooth transitions, no morphing.$v2_r2$,
  $v2_r3$Character & Wardrobe Lock (identical across Row 1, Row 2, Row 3): Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short black hair, wearing a crisp plain light-blue short-sleeve casual button-up shirt, dark grey chino trousers, and a wristwatch.

Room Accuracy Lock (CRITICAL):
- Shot 1 MUST match `deluxe-living-sofa-blue-partition-tv.jpg` (DELUXE ROOM royal-blue sofa & walnut slatted partition).
- Shot 2 MUST match `vip-kitchenette-fridge-desk-entrance.jpg` (VIP ROOM spacious marble floor, built-in desk with spotlight, LED mirror-grid partition, & private kitchenette behind).

Mode: Google Flow (Ingredients to Video — attach `deluxe-living-sofa-blue-partition-tv.jpg` + `vip-kitchenette-fridge-desk-entrance.jpg` + Row 3 storyboard slice).
Create a confident 2-shot realistic vertical 9:16 closing sequence (total 10 seconds):
- Shot 1 (00:00–00:05): Medium close-up eye-level shot of Raka seated relaxed on the exact royal-blue velvet sofa in the Deluxe Room, closing a small notebook and smiling confidently toward the camera.
- Shot 2 (00:05–00:10): Wide eye-level shot of Raka standing warmly inside the exact VIP Room near the LED mirror partition and private kitchenette, gesturing welcomingly toward the viewer with clean headroom at the top for post-production CTA text overlay.

Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, strictly faithful to both attached room photos, bright clean lighting, smooth steady camera motion, no morphing.$v2_r3$,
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
