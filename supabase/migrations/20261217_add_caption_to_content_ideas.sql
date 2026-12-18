-- ==============================================================================
-- Migration: Add caption column to public.content_ideas
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Purpose: Menyimpan caption siap salin (termasuk semboyan & hashtag) per ide
-- ==============================================================================

begin;

alter table public.content_ideas
  add column if not exists caption text not null default '';

comment on column public.content_ideas.caption is
  'Caption siap posting untuk Instagram/TikTok (termasuk semboyan brand dan hashtag bila relevan).';

commit;
