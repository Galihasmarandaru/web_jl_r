-- ==============================================================================
-- Migration: Add 3 Row Animation Prompts (Row 1, Row 2, Row 3 — max 10s each)
--            to public.spiritual_contents
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Idempotent: aman dijalankan meskipun kolom sudah ada
-- ==============================================================================

begin;

alter table public.spiritual_contents
  add column if not exists row1_animation_prompt text not null default '',
  add column if not exists row2_animation_prompt text not null default '',
  add column if not exists row3_animation_prompt text not null default '';

alter table public.spiritual_contents
  alter column estimated_duration set default '≤ 30 detik';

commit;
