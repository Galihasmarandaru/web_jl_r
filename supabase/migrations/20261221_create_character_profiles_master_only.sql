-- ==============================================================================
-- Migration: Create public.character_profiles Table (Master-Only RLS) &
--            Seed 2 Starter Locked Characters (Wanita & Pria) for 'jogja-lodge'
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, app_metadata JWT RLS, PG Table Design
-- ==============================================================================

begin;

create table if not exists public.character_profiles (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null
    references public.brand_profiles(slug) on delete cascade,
  name text not null
    check (length(trim(name)) > 0),
  gender text not null default 'Wanita'
    check (gender in ('Wanita', 'Pria')),
  age_label text not null default '24 tahun',
  height_label text not null default '163 cm',
  face_description text not null default '',
  hair_description text not null default '',
  body_preset text not null default 'Proporsional',
  body_description text not null default '',
  dresscode_preset text not null default 'Smart Casual Kost',
  dresscode_description text not null default '',
  head_8angle_prompt text not null
    check (length(trim(head_8angle_prompt)) > 0),
  body_dresscode_prompt text not null
    check (length(trim(body_dresscode_prompt)) > 0),
  character_lock_snippet text not null default '',
  is_locked_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_character_profiles_tenant_updated
  on public.character_profiles (tenant_slug, is_locked_default desc, updated_at desc);

create index if not exists idx_character_profiles_tenant_gender
  on public.character_profiles (tenant_slug, gender);

alter table public.character_profiles enable row level security;

-- RLS STRICTLY MASTER ONLY (matches public.generated_contents security model)
drop policy if exists "Master user can select own character_profiles" on public.character_profiles;
create policy "Master user can select own character_profiles"
  on public.character_profiles
  for select
  to authenticated
  using (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = character_profiles.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

drop policy if exists "Master user can insert own character_profiles" on public.character_profiles;
create policy "Master user can insert own character_profiles"
  on public.character_profiles
  for insert
  to authenticated
  with check (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = character_profiles.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

drop policy if exists "Master user can update own character_profiles" on public.character_profiles;
create policy "Master user can update own character_profiles"
  on public.character_profiles
  for update
  to authenticated
  using (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = character_profiles.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  )
  with check (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = character_profiles.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

drop policy if exists "Master user can delete own character_profiles" on public.character_profiles;
create policy "Master user can delete own character_profiles"
  on public.character_profiles
  for delete
  to authenticated
  using (
    (((select auth.jwt()) -> 'app_metadata' ->> 'tenant_slug') = character_profiles.tenant_slug)
    and (((select auth.jwt()) -> 'app_metadata' ->> 'account_role') = 'master')
  );

grant select, insert, update, delete on table public.character_profiles to authenticated;

drop trigger if exists trg_character_profiles_updated_at on public.character_profiles;
create trigger trg_character_profiles_updated_at
  before update on public.character_profiles
  for each row execute function public.set_updated_at();

-- ==============================================================================
-- Seed / Refresh 2 Starter Character Profiles (Idempotent) for 'jogja-lodge'
-- ==============================================================================

delete from public.character_profiles
where tenant_slug = 'jogja-lodge'
  and name in ('Bella — Smart Casual Krim', 'Raka — Smart Casual Biru Muda');

insert into public.character_profiles (
  tenant_slug,
  name,
  gender,
  age_label,
  height_label,
  face_description,
  hair_description,
  body_preset,
  body_description,
  dresscode_preset,
  dresscode_description,
  head_8angle_prompt,
  body_dresscode_prompt,
  character_lock_snippet,
  is_locked_default
)
select
  'jogja-lodge',
  'Bella — Smart Casual Krim',
  'Wanita',
  '24 tahun',
  '163 cm',
  '24-year-old Indonesian young woman with a friendly oval face, natural clear warm-beige skin, soft dark-brown eyes, subtle natural makeup, calm approachable expression',
  'neat shoulder-length straight natural black hair with soft middle-side parting, smooth healthy texture falling cleanly around shoulders and back of neck',
  'Proporsional',
  'slim-proportional balanced feminine build, height around 163 cm, natural relaxed upright posture',
  'Smart Casual Kost',
  'lightweight cream knit cardigan worn open over a clean plain white crew-neck cotton t-shirt, neat high-waisted khaki tailored trousers, small tan leather crossbody bag, slim gold wristwatch, and clean white minimalist sneakers',
  $h1$Create ONE ultra-sharp photorealistic 8-angle head-and-hair turnaround character reference sheet (horizontal 16:9 layout, clean 4 columns x 2 rows grid, 8 equal frames) on a plain light neutral studio grey background with soft even studio lighting.

CHARACTER IDENTITY (100% IDENTICAL ACROSS ALL 8 FRAMES):
24-year-old Indonesian young woman with a friendly oval face, natural clear warm-beige skin, soft dark-brown eyes, subtle natural makeup, calm approachable expression.
Hair condition (must stay 100% consistent in length, parting, volume, and silhouette from every angle): neat shoulder-length straight natural black hair with soft middle-side parting, smooth healthy texture falling cleanly around shoulders and back of neck.
Wearing only a simple plain white crew-neck top visible at the collarbone so the neck and hair silhouette remain completely unobstructed.

EXACT 8 COMPASS ANGLES (360-DEGREE FULL HEAD & HAIR COVERAGE — NO DUPLICATE ANGLES):
Top Row — Row 1 (turning clockwise toward the RIGHT edge of the frame, left to right):
1. Row 1, Col 1 — Front View (0°): Looking straight at the camera, both ears equally visible.
2. Row 1, Col 2 — Front-Right 3/4 View (45°): Head turned 45° toward the RIGHT edge of the frame (nose pointing RIGHT, RIGHT ear clearly visible, left ear mostly hidden).
3. Row 1, Col 3 — Right Side Profile (90°): Pure side profile facing strictly toward the RIGHT edge of the frame (nose pointing RIGHT, ONLY RIGHT ear visible).
4. Row 1, Col 4 — Rear-Right 3/4 View (135°): Head turned away toward the RIGHT edge of the frame (back of head dominant, jawline/cheek receding toward the RIGHT edge, ONLY RIGHT ear visible, left ear completely hidden).

Bottom Row — Row 2 (continuing around the back toward the LEFT edge of the frame, left to right):
5. Row 2, Col 1 — Exact Back View (180°): Full dead-center rear view of the head, crown, and back hairline, both ears barely visible symmetrically, ZERO face visible.
6. Row 2, Col 2 — Rear-Left 3/4 View (225°): STRICTLY the horizontal mirror opposite of Row 1 Col 4! Head turned away toward the LEFT edge of the frame (back-left of head dominant, jawline/cheek receding toward the LEFT edge, ONLY the LEFT ear visible, RIGHT ear completely hidden — DO NOT face right and DO NOT duplicate Row 1 Col 4).
7. Row 2, Col 3 — Left Side Profile (270°): Pure side profile facing strictly toward the LEFT edge of the frame (nose pointing LEFT, ONLY LEFT ear visible).
8. Row 2, Col 4 — Front-Left 3/4 View (315°): Head turned 45° toward the LEFT edge of the frame (nose pointing LEFT, LEFT ear clearly visible, right ear mostly hidden).

STYLE & CONSISTENCY RULES:
Photorealistic 85mm studio portrait photography, consistent camera distance, identical head scale, identical lighting and skin tone across all 8 views, neutral relaxed expression, crisp hair strands, every single one of the 8 frames MUST show a distinct unique angle (strictly verify Row 2 Col 2 faces LEFT showing the LEFT ear, opposite of Row 1 Col 4), no text labels, no watermarks, no extra props.$h1$,
  $b1$Using the attached 8-angle head-and-hair turnaround image as the STRICT facial and hair identity reference, create ONE ultra-sharp photorealistic full-body 3-view character proportion and outfit reference sheet (horizontal 16:9 layout, 3 equal vertical panels side by side: Front View, Side Profile View, Back View) on a plain light neutral studio grey background with soft even studio lighting.

IDENTITY LOCK:
Keep the EXACT same face, skin tone, and neat shoulder-length straight natural black hair from the attached 8-angle head reference sheet without any alteration.

BODY BUILD & POSTURE:
24-year-old Indonesian young woman, slim-proportional balanced feminine build, height around 163 cm, natural relaxed upright posture, head-to-toe full body visible with feet planted naturally on the studio floor.

EXACT DRESSCODE & OUTFIT (IDENTICAL ACROSS ALL 3 VIEWS):
Lightweight cream knit cardigan worn open over a clean plain white crew-neck cotton t-shirt, neat high-waisted khaki tailored trousers, small tan leather crossbody bag, slim gold wristwatch, and clean white minimalist sneakers.

STYLE & CONSISTENCY RULES:
Photorealistic studio catalog photography, natural true-to-life fabric folds and proportions, consistent height and clothing details across Front, Side, and Back views, no text, no watermark, no background clutter.$b1$,
  'Bella, a 24-year-old Indonesian young woman with a friendly oval face, natural clear warm-beige skin, neat shoulder-length straight natural black hair, slim-proportional build (~163 cm), wearing a lightweight cream knit cardigan over a plain white cotton t-shirt, neat high-waisted khaki tailored trousers, small tan leather crossbody bag, slim gold wristwatch, and clean white minimalist sneakers.',
  true
where not exists (
  select 1 from public.character_profiles
  where tenant_slug = 'jogja-lodge'
    and name = 'Bella — Smart Casual Krim'
);

insert into public.character_profiles (
  tenant_slug,
  name,
  gender,
  age_label,
  height_label,
  face_description,
  hair_description,
  body_preset,
  body_description,
  dresscode_preset,
  dresscode_description,
  head_8angle_prompt,
  body_dresscode_prompt,
  character_lock_snippet,
  is_locked_default
)
select
  'jogja-lodge',
  'Raka — Smart Casual Biru Muda',
  'Pria',
  '25 tahun',
  '174 cm',
  '25-year-old Indonesian young professional man with a clean friendly oval-square face, natural warm-tan clear skin, neatly groomed eyebrows, clean-shaven jaw, calm confident approachable expression',
  'neat short tapered black hair with clean side parting, lightly textured top, tidy tapered sides and nape',
  'Proporsional',
  'lean-proportional balanced masculine build, height around 174 cm, natural confident upright posture',
  'Smart Casual Kost',
  'crisp plain light-blue short-sleeve casual button-up cotton shirt worn untucked neatly, tailored dark-grey chino trousers, classic silver-strap wristwatch, compact dark minimalist backpack (optional), and clean white leather sneakers',
  $h2$Create ONE ultra-sharp photorealistic 8-angle head-and-hair turnaround character reference sheet (horizontal 16:9 layout, clean 4 columns x 2 rows grid, 8 equal frames) on a plain light neutral studio grey background with soft even studio lighting.

CHARACTER IDENTITY (100% IDENTICAL ACROSS ALL 8 FRAMES):
25-year-old Indonesian young professional man with a clean friendly oval-square face, natural warm-tan clear skin, neatly groomed eyebrows, clean-shaven jaw, calm confident approachable expression.
Hair condition (must stay 100% consistent in length, parting, fade/taper, and silhouette from every angle): neat short tapered black hair with clean side parting, lightly textured top, tidy tapered sides and nape.
Wearing only a simple plain white crew-neck top visible at the collarbone so the neck and hairline remain completely unobstructed.

EXACT 8 COMPASS ANGLES (360-DEGREE FULL HEAD & HAIR COVERAGE — NO DUPLICATE ANGLES):
Top Row — Row 1 (turning clockwise toward the RIGHT edge of the frame, left to right):
1. Row 1, Col 1 — Front View (0°): Looking straight at the camera, both ears equally visible.
2. Row 1, Col 2 — Front-Right 3/4 View (45°): Head turned 45° toward the RIGHT edge of the frame (nose pointing RIGHT, RIGHT ear clearly visible, left ear mostly hidden).
3. Row 1, Col 3 — Right Side Profile (90°): Pure side profile facing strictly toward the RIGHT edge of the frame (nose pointing RIGHT, ONLY RIGHT ear visible).
4. Row 1, Col 4 — Rear-Right 3/4 View (135°): Head turned away toward the RIGHT edge of the frame (back of head dominant, jawline/cheek receding toward the RIGHT edge, ONLY RIGHT ear visible, left ear completely hidden).

Bottom Row — Row 2 (continuing around the back toward the LEFT edge of the frame, left to right):
5. Row 2, Col 1 — Exact Back View (180°): Full dead-center rear view of the head, crown, and back hairline, both ears barely visible symmetrically, ZERO face visible.
6. Row 2, Col 2 — Rear-Left 3/4 View (225°): STRICTLY the horizontal mirror opposite of Row 1 Col 4! Head turned away toward the LEFT edge of the frame (back-left of head dominant, jawline/cheek receding toward the LEFT edge, ONLY the LEFT ear visible, RIGHT ear completely hidden — DO NOT face right and DO NOT duplicate Row 1 Col 4).
7. Row 2, Col 3 — Left Side Profile (270°): Pure side profile facing strictly toward the LEFT edge of the frame (nose pointing LEFT, ONLY LEFT ear visible).
8. Row 2, Col 4 — Front-Left 3/4 View (315°): Head turned 45° toward the LEFT edge of the frame (nose pointing LEFT, LEFT ear clearly visible, right ear mostly hidden).

STYLE & CONSISTENCY RULES:
Photorealistic 85mm studio portrait photography, consistent camera distance, identical head scale, identical lighting and skin tone across all 8 views, neutral relaxed expression, crisp hair texture, every single one of the 8 frames MUST show a distinct unique angle (strictly verify Row 2 Col 2 faces LEFT showing the LEFT ear, opposite of Row 1 Col 4), no text labels, no watermarks, no extra props.$h2$,
  $b2$Using the attached 8-angle head-and-hair turnaround image as the STRICT facial and hair identity reference, create ONE ultra-sharp photorealistic full-body 3-view character proportion and outfit reference sheet (horizontal 16:9 layout, 3 equal vertical panels side by side: Front View, Side Profile View, Back View) on a plain light neutral studio grey background with soft even studio lighting.

IDENTITY LOCK:
Keep the EXACT same face, skin tone, and neat short tapered black hair from the attached 8-angle head reference sheet without any alteration.

BODY BUILD & POSTURE:
25-year-old Indonesian young professional man, lean-proportional balanced masculine build, height around 174 cm, natural confident upright posture, head-to-toe full body visible with feet planted naturally on the studio floor.

EXACT DRESSCODE & OUTFIT (IDENTICAL ACROSS ALL 3 VIEWS):
Crisp plain light-blue short-sleeve casual button-up cotton shirt worn untucked neatly, tailored dark-grey chino trousers, classic silver-strap wristwatch, and clean white leather sneakers.

STYLE & CONSISTENCY RULES:
Photorealistic studio catalog photography, natural true-to-life fabric folds and proportions, consistent height and clothing details across Front, Side, and Back views, no text, no watermark, no background clutter.$b2$,
  'Raka, a 25-year-old Indonesian young professional man with a clean friendly face, neat short tapered black hair, lean-proportional build (~174 cm), wearing a crisp plain light-blue short-sleeve casual button-up cotton shirt, tailored dark-grey chino trousers, classic silver-strap wristwatch, and clean white leather sneakers.',
  false
where not exists (
  select 1 from public.character_profiles
  where tenant_slug = 'jogja-lodge'
    and name = 'Raka — Smart Casual Biru Muda'
);

commit;
