-- ==============================================================================
-- Migration: Create content_schedules Table with Row Level Security (RLS)
-- Project: White-Label Social Media Portal
-- Best Practices: Supabase Postgres Guidelines
-- ==============================================================================

-- 1. Create table
create table if not exists public.content_schedules (
  id uuid primary key default gen_random_uuid(),
  publish_date date not null unique,
  idea_id integer,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 2. Create index on publish_date for optimized lookup
create index if not exists idx_content_schedules_publish_date 
  on public.content_schedules (publish_date);

-- 3. Enable Row Level Security (RLS)
alter table public.content_schedules enable row level security;

-- 4. Policies for authenticated users (logged in admin)
drop policy if exists "Authenticated users can select content_schedules" on public.content_schedules;
create policy "Authenticated users can select content_schedules"
  on public.content_schedules
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can insert content_schedules" on public.content_schedules;
create policy "Authenticated users can insert content_schedules"
  on public.content_schedules
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update content_schedules" on public.content_schedules;
create policy "Authenticated users can update content_schedules"
  on public.content_schedules
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete content_schedules" on public.content_schedules;
create policy "Authenticated users can delete content_schedules"
  on public.content_schedules
  for delete
  to authenticated
  using (true);

-- 5. Grant access permissions to authenticated role
grant select, insert, update, delete on table public.content_schedules to authenticated;
