-- ==============================================================================
-- Migration: Create 5 Operational Support Tables & Enable All 4 Support Features
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Tables: client_briefs, pricing_packages, b2b_partners, talent_creators, field_playbook_items
-- ==============================================================================

begin;

-- ------------------------------------------------------------------------------
-- 1. public.client_briefs (Brief Klien, Rundown, Referensi Lagu, Checklist Momen, Fast Transfer & Revisi)
-- ------------------------------------------------------------------------------
create table if not exists public.client_briefs (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  client_name text not null check (length(trim(client_name)) > 0),
  service_type text not null,
  event_date date not null,
  location text not null default '',
  rundown_notes text not null default '',
  song_reference text not null default '',
  video_reference text not null default '',
  vip_list text not null default '',
  tradition_type text not null default 'Umum',
  moment_checklist jsonb not null default '[]'::jsonb,
  fast_transfer_method text not null default 'Google Drive',
  fast_transfer_status text not null default 'Belum'
    check (fast_transfer_status in ('Belum', 'Proses', 'Terkirim')),
  revision_count integer not null default 0 check (revision_count >= 0),
  max_revisions integer not null default 2 check (max_revisions >= 1),
  status text not null default 'Briefing'
    check (status in ('Briefing', 'Siap Eksekusi', 'Proses Edit', 'Selesai')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_briefs_tenant_event_date
  on public.client_briefs (tenant_slug, event_date desc);

alter table public.client_briefs enable row level security;

drop policy if exists "Tenant user can select own client_briefs" on public.client_briefs;
create policy "Tenant user can select own client_briefs"
  on public.client_briefs for select to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = client_briefs.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can insert own client_briefs" on public.client_briefs;
create policy "Tenant user can insert own client_briefs"
  on public.client_briefs for insert to authenticated
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = client_briefs.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can update own client_briefs" on public.client_briefs;
create policy "Tenant user can update own client_briefs"
  on public.client_briefs for update to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = client_briefs.tenant_slug and bp.user_id = (select auth.uid())))
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = client_briefs.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can delete own client_briefs" on public.client_briefs;
create policy "Tenant user can delete own client_briefs"
  on public.client_briefs for delete to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = client_briefs.tenant_slug and bp.user_id = (select auth.uid())));

grant select, insert, update, delete on table public.client_briefs to authenticated;

-- ------------------------------------------------------------------------------
-- 2. public.pricing_packages (Kalkulator HPP, Floor Price & Paket Harga)
-- ------------------------------------------------------------------------------
create table if not exists public.pricing_packages (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  package_name text not null check (length(trim(package_name)) > 0),
  service_type text not null,
  duration_hours numeric(6,2) not null default 6 check (duration_hours > 0),
  crew_count integer not null default 3 check (crew_count >= 1),
  device_rent_cost bigint not null default 175000 check (device_rent_cost >= 0),
  transport_cost bigint not null default 50000 check (transport_cost >= 0),
  crew_fee_total bigint not null default 450000 check (crew_fee_total >= 0),
  editing_cost bigint not null default 150000 check (editing_cost >= 0),
  gift_cost bigint not null default 35000 check (gift_cost >= 0),
  margin_pct numeric(5,2) not null default 30 check (margin_pct >= 0),
  floor_price bigint not null default 0 check (floor_price >= 0),
  recommended_price bigint not null default 0 check (recommended_price >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pricing_packages_tenant_created
  on public.pricing_packages (tenant_slug, created_at desc);

alter table public.pricing_packages enable row level security;

drop policy if exists "Tenant user can select own pricing_packages" on public.pricing_packages;
create policy "Tenant user can select own pricing_packages"
  on public.pricing_packages for select to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = pricing_packages.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can insert own pricing_packages" on public.pricing_packages;
create policy "Tenant user can insert own pricing_packages"
  on public.pricing_packages for insert to authenticated
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = pricing_packages.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can update own pricing_packages" on public.pricing_packages;
create policy "Tenant user can update own pricing_packages"
  on public.pricing_packages for update to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = pricing_packages.tenant_slug and bp.user_id = (select auth.uid())))
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = pricing_packages.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can delete own pricing_packages" on public.pricing_packages;
create policy "Tenant user can delete own pricing_packages"
  on public.pricing_packages for delete to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = pricing_packages.tenant_slug and bp.user_id = (select auth.uid())));

grant select, insert, update, delete on table public.pricing_packages to authenticated;

-- ------------------------------------------------------------------------------
-- 3. public.b2b_partners (Database Mitra WO, Vendor, Hotel, Agen Tur)
-- ------------------------------------------------------------------------------
create table if not exists public.b2b_partners (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  partner_name text not null check (length(trim(partner_name)) > 0),
  category text not null,
  contact_person text not null default '',
  phone text not null default '',
  proposal_status text not null default 'Belum Dikirim'
    check (proposal_status in ('Belum Dikirim', 'Proposal Terkirim', 'Follow Up', 'Mitra Aktif')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_b2b_partners_tenant_created
  on public.b2b_partners (tenant_slug, created_at desc);

alter table public.b2b_partners enable row level security;

drop policy if exists "Tenant user can select own b2b_partners" on public.b2b_partners;
create policy "Tenant user can select own b2b_partners"
  on public.b2b_partners for select to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = b2b_partners.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can insert own b2b_partners" on public.b2b_partners;
create policy "Tenant user can insert own b2b_partners"
  on public.b2b_partners for insert to authenticated
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = b2b_partners.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can update own b2b_partners" on public.b2b_partners;
create policy "Tenant user can update own b2b_partners"
  on public.b2b_partners for update to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = b2b_partners.tenant_slug and bp.user_id = (select auth.uid())))
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = b2b_partners.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can delete own b2b_partners" on public.b2b_partners;
create policy "Tenant user can delete own b2b_partners"
  on public.b2b_partners for delete to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = b2b_partners.tenant_slug and bp.user_id = (select auth.uid())));

grant select, insert, update, delete on table public.b2b_partners to authenticated;

-- ------------------------------------------------------------------------------
-- 4. public.talent_creators (Talent Pool Kreator & Kesiapan Perangkat)
-- ------------------------------------------------------------------------------
create table if not exists public.talent_creators (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  creator_name text not null check (length(trim(creator_name)) > 0),
  role text not null default 'Lead Content Creator',
  phone text not null default '',
  gear_owned text not null default '',
  quality_standard_passed boolean not null default false,
  status text not null default 'Aktif'
    check (status in ('Aktif', 'Cadangan', 'Onboarding')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_talent_creators_tenant_created
  on public.talent_creators (tenant_slug, created_at desc);

alter table public.talent_creators enable row level security;

drop policy if exists "Tenant user can select own talent_creators" on public.talent_creators;
create policy "Tenant user can select own talent_creators"
  on public.talent_creators for select to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = talent_creators.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can insert own talent_creators" on public.talent_creators;
create policy "Tenant user can insert own talent_creators"
  on public.talent_creators for insert to authenticated
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = talent_creators.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can update own talent_creators" on public.talent_creators;
create policy "Tenant user can update own talent_creators"
  on public.talent_creators for update to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = talent_creators.tenant_slug and bp.user_id = (select auth.uid())))
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = talent_creators.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can delete own talent_creators" on public.talent_creators;
create policy "Tenant user can delete own talent_creators"
  on public.talent_creators for delete to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = talent_creators.tenant_slug and bp.user_id = (select auth.uid())));

grant select, insert, update, delete on table public.talent_creators to authenticated;

-- ------------------------------------------------------------------------------
-- 5. public.field_playbook_items (Panduan Lapangan, SOP Adat & Spot Tersembunyi)
-- ------------------------------------------------------------------------------
create table if not exists public.field_playbook_items (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  category text not null,
  title text not null check (length(trim(title)) > 0),
  content text not null check (length(trim(content)) > 0),
  tags text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_field_playbook_items_tenant_created
  on public.field_playbook_items (tenant_slug, created_at desc);

alter table public.field_playbook_items enable row level security;

drop policy if exists "Tenant user can select own field_playbook_items" on public.field_playbook_items;
create policy "Tenant user can select own field_playbook_items"
  on public.field_playbook_items for select to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = field_playbook_items.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can insert own field_playbook_items" on public.field_playbook_items;
create policy "Tenant user can insert own field_playbook_items"
  on public.field_playbook_items for insert to authenticated
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = field_playbook_items.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can update own field_playbook_items" on public.field_playbook_items;
create policy "Tenant user can update own field_playbook_items"
  on public.field_playbook_items for update to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = field_playbook_items.tenant_slug and bp.user_id = (select auth.uid())))
  with check (exists (select 1 from public.brand_profiles bp where bp.slug = field_playbook_items.tenant_slug and bp.user_id = (select auth.uid())));

drop policy if exists "Tenant user can delete own field_playbook_items" on public.field_playbook_items;
create policy "Tenant user can delete own field_playbook_items"
  on public.field_playbook_items for delete to authenticated
  using (exists (select 1 from public.brand_profiles bp where bp.slug = field_playbook_items.tenant_slug and bp.user_id = (select auth.uid())));

grant select, insert, update, delete on table public.field_playbook_items to authenticated;

-- ------------------------------------------------------------------------------
-- 6. Update bingkai-rasa brand_profiles enabled_features & badge
-- ------------------------------------------------------------------------------
update public.brand_profiles
set badge = 'On-the-Spot Content Creator',
    enabled_features = array[
      'report',
      'schedule',
      'work-schedule',
      'client-brief',
      'pricing-calculator',
      'partners-creators',
      'field-playbook'
    ],
    updated_at = now()
where slug = 'bingkai-rasa';

commit;
