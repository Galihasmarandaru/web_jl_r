-- ==============================================================================
-- Migration: Create Proposals Table for Split-View Proposal Generator
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Table: public.proposals
-- ==============================================================================

begin;

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  template_key text not null default 'client-offer',
  recipient_name text not null default '',
  recipient_role text not null default '',
  proposal_date date not null default current_date,
  valid_until date null,
  opening_letter text not null default '',
  highlights_json jsonb not null default '[]'::jsonb,
  packages_json jsonb not null default '[]'::jsonb,
  deliverables text not null default '',
  terms text not null default '',
  closing_cta text not null default '',
  status text not null default 'Draft'
    check (status in ('Draft', 'Terkirim', 'Disetujui', 'Arsip')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint proposals_valid_until_check check (
    valid_until is null or valid_until >= proposal_date
  )
);

create index if not exists idx_proposals_tenant_updated
  on public.proposals (tenant_slug, updated_at desc);

alter table public.proposals enable row level security;

drop policy if exists "Tenant user can select own proposals" on public.proposals;
create policy "Tenant user can select own proposals"
  on public.proposals for select to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = proposals.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can insert own proposals" on public.proposals;
create policy "Tenant user can insert own proposals"
  on public.proposals for insert to authenticated
  with check (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = proposals.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can update own proposals" on public.proposals;
create policy "Tenant user can update own proposals"
  on public.proposals for update to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = proposals.tenant_slug and bp.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = proposals.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can delete own proposals" on public.proposals;
create policy "Tenant user can delete own proposals"
  on public.proposals for delete to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = proposals.tenant_slug and bp.user_id = (select auth.uid())
  ));

grant select, insert, update, delete on table public.proposals to authenticated;

drop trigger if exists trg_proposals_updated_at on public.proposals;
create trigger trg_proposals_updated_at
  before update on public.proposals
  for each row execute function public.set_updated_at();

update public.brand_profiles
set enabled_features = array[
      'report',
      'schedule',
      'work-schedule',
      'client-brief',
      'pricing-calculator',
      'partners-creators',
      'field-playbook',
      'assets-inventory',
      'proposal-generator'
    ],
    updated_at = now()
where slug = 'bingkai-rasa';

commit;
