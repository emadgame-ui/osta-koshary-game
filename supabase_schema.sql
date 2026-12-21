-- Run this SQL once in your Supabase SQL Editor to enable live multi-device Cloud Accounts, Friend IDs, and Cloud Save:
create table if not exists public.osta_accounts (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  friend_id text unique not null,
  save_data jsonb default '{}'::jsonb,
  friends jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

alter table public.osta_accounts enable row level security;

create policy "Allow public game access" on public.osta_accounts
  for all
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant all on table public.osta_accounts to anon, authenticated;
