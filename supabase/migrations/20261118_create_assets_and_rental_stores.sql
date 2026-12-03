-- ==============================================================================
-- Migration: Create Asset Inventory & Rental Store Catalog Tables
-- Project: White-Label Social Media Portal (shdeumrzrcjywjqniyhh)
-- Tables: rental_stores, rental_store_items, tenant_assets
-- ==============================================================================

begin;

-- ------------------------------------------------------------------------------
-- 1. public.rental_stores (Database Toko Sewa)
-- ------------------------------------------------------------------------------
create table if not exists public.rental_stores (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  store_name text not null check (length(trim(store_name)) > 0),
  phone text not null default '',
  address text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_slug, store_name)
);

create index if not exists idx_rental_stores_tenant_name
  on public.rental_stores (tenant_slug, store_name);

alter table public.rental_stores enable row level security;

drop policy if exists "Tenant user can select own rental_stores" on public.rental_stores;
create policy "Tenant user can select own rental_stores"
  on public.rental_stores for select to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_stores.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can insert own rental_stores" on public.rental_stores;
create policy "Tenant user can insert own rental_stores"
  on public.rental_stores for insert to authenticated
  with check (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_stores.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can update own rental_stores" on public.rental_stores;
create policy "Tenant user can update own rental_stores"
  on public.rental_stores for update to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_stores.tenant_slug and bp.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_stores.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can delete own rental_stores" on public.rental_stores;
create policy "Tenant user can delete own rental_stores"
  on public.rental_stores for delete to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_stores.tenant_slug and bp.user_id = (select auth.uid())
  ));

grant select, insert, update, delete on table public.rental_stores to authenticated;

-- ------------------------------------------------------------------------------
-- 2. public.rental_store_items (Katalog Barang & Harga per Hari per Toko Sewa)
-- ------------------------------------------------------------------------------
create table if not exists public.rental_store_items (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  store_id uuid not null
    references public.rental_stores(id) on delete cascade,
  item_name text not null check (length(trim(item_name)) > 0),
  daily_price bigint not null default 0 check (daily_price >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, item_name)
);

create index if not exists idx_rental_store_items_tenant_store
  on public.rental_store_items (tenant_slug, store_id);

create index if not exists idx_rental_store_items_store_id
  on public.rental_store_items (store_id);

alter table public.rental_store_items enable row level security;

drop policy if exists "Tenant user can select own rental_store_items" on public.rental_store_items;
create policy "Tenant user can select own rental_store_items"
  on public.rental_store_items for select to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_store_items.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can insert own rental_store_items" on public.rental_store_items;
create policy "Tenant user can insert own rental_store_items"
  on public.rental_store_items for insert to authenticated
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = rental_store_items.tenant_slug and bp.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.rental_stores rs
      where rs.id = rental_store_items.store_id and rs.tenant_slug = rental_store_items.tenant_slug
    )
  );

drop policy if exists "Tenant user can update own rental_store_items" on public.rental_store_items;
create policy "Tenant user can update own rental_store_items"
  on public.rental_store_items for update to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_store_items.tenant_slug and bp.user_id = (select auth.uid())
  ))
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.slug = rental_store_items.tenant_slug and bp.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.rental_stores rs
      where rs.id = rental_store_items.store_id and rs.tenant_slug = rental_store_items.tenant_slug
    )
  );

drop policy if exists "Tenant user can delete own rental_store_items" on public.rental_store_items;
create policy "Tenant user can delete own rental_store_items"
  on public.rental_store_items for delete to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = rental_store_items.tenant_slug and bp.user_id = (select auth.uid())
  ));

grant select, insert, update, delete on table public.rental_store_items to authenticated;

-- ------------------------------------------------------------------------------
-- 3. public.tenant_assets (Aset Dimiliki & Sedang Disewa)
-- ------------------------------------------------------------------------------
create table if not exists public.tenant_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_slug text not null default 'bingkai-rasa'
    references public.brand_profiles(slug) on delete cascade,
  ownership_type text not null check (ownership_type in ('owned', 'rented')),
  asset_name text not null check (length(trim(asset_name)) > 0),
  category text not null default 'Peralatan',
  quantity integer not null default 1 check (quantity >= 1),
  asset_condition text not null default 'Baik'
    check (asset_condition in ('Baik', 'Perlu Perawatan', 'Rusak')),
  rental_store_id uuid null
    references public.rental_stores(id) on delete set null,
  rental_store_item_id uuid null
    references public.rental_store_items(id) on delete set null,
  store_name_snapshot text not null default '',
  daily_rental_price bigint not null default 0 check (daily_rental_price >= 0),
  rental_start_date date null,
  rental_end_date date null,
  rental_days integer not null default 1 check (rental_days >= 1),
  total_rental_cost bigint not null default 0 check (total_rental_cost >= 0),
  rental_status text not null default 'Sedang Disewa'
    check (rental_status in ('Sedang Disewa', 'Sudah Dikembalikan')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tenant_assets_rental_dates_valid check (
    rental_start_date is null or rental_end_date is null or rental_end_date >= rental_start_date
  )
);

create index if not exists idx_tenant_assets_tenant_ownership
  on public.tenant_assets (tenant_slug, ownership_type, created_at desc);

create index if not exists idx_tenant_assets_rental_store_id
  on public.tenant_assets (rental_store_id);

create index if not exists idx_tenant_assets_rental_store_item_id
  on public.tenant_assets (rental_store_item_id);

alter table public.tenant_assets enable row level security;

drop policy if exists "Tenant user can select own tenant_assets" on public.tenant_assets;
create policy "Tenant user can select own tenant_assets"
  on public.tenant_assets for select to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = tenant_assets.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can insert own tenant_assets" on public.tenant_assets;
create policy "Tenant user can insert own tenant_assets"
  on public.tenant_assets for insert to authenticated
  with check (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = tenant_assets.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can update own tenant_assets" on public.tenant_assets;
create policy "Tenant user can update own tenant_assets"
  on public.tenant_assets for update to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = tenant_assets.tenant_slug and bp.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = tenant_assets.tenant_slug and bp.user_id = (select auth.uid())
  ));

drop policy if exists "Tenant user can delete own tenant_assets" on public.tenant_assets;
create policy "Tenant user can delete own tenant_assets"
  on public.tenant_assets for delete to authenticated
  using (exists (
    select 1 from public.brand_profiles bp
    where bp.slug = tenant_assets.tenant_slug and bp.user_id = (select auth.uid())
  ));

grant select, insert, update, delete on table public.tenant_assets to authenticated;

-- ------------------------------------------------------------------------------
-- 4. Attach updated_at triggers
-- ------------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'rental_stores',
    'rental_store_items',
    'tenant_assets'
  ]
  loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl, tbl
    );
  end loop;
end $$;

-- ------------------------------------------------------------------------------
-- 5. Enable 'assets-inventory' exclusively for bingkai-rasa
-- ------------------------------------------------------------------------------
update public.brand_profiles
set enabled_features = array[
      'report',
      'schedule',
      'work-schedule',
      'client-brief',
      'pricing-calculator',
      'partners-creators',
      'field-playbook',
      'assets-inventory'
    ],
    updated_at = now()
where slug = 'bingkai-rasa';

commit;
