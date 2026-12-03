-- ==============================================================================
-- Migration: Upgrade public.content_ideas for Full Manageable Ideas (Base Override, Soft Delete, Target Month)
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Best Practices: Supabase Auth, RLS Ownership Predicate, PG Table Design
-- ==============================================================================

begin;

alter table public.content_ideas
  add column if not exists base_idea_id integer,
  add column if not exists target_month text not null default '',
  add column if not exists is_deleted boolean not null default false;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'content_ideas_tenant_base_idea_key'
  ) then
    alter table public.content_ideas
      add constraint content_ideas_tenant_base_idea_key
      unique (tenant_slug, base_idea_id);
  end if;
end $$;

create index if not exists idx_content_ideas_tenant_month
  on public.content_ideas (tenant_slug, target_month);

commit;
