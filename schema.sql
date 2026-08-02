-- Re-create table if missing
create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  full_name text not null,
  phone text not null,
  parent_phone text not null,
  grade_level text not null,
  preferred_schedule text,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.bookings enable row level security;

-- Drop policy if it already exists to avoid conflicts
drop policy if exists "bookings_insert_public" on public.bookings;

-- Create insertion policy allowing both public (anonymous) and authenticated users to submit bookings
create policy "bookings_insert_public"
  on public.bookings for insert
  to anon, authenticated
  with check (true);