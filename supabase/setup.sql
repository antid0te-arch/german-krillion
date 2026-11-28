-- Öffentliche Rangliste für Vollgas. Im Supabase-Dashboard unter "SQL Editor" einmal ausführen.
create table if not exists public.runs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_id text not null check (char_length(player_id) between 8 and 64),
  name text not null check (char_length(name) between 1 and 24),
  day text not null check (day ~ '^(eu-)?\d{4}-\d{2}-\d{2}$'),
  km integer not null check (km between 0 and 770),
  detail jsonb check (octet_length(detail::text) < 6000),
  unique (player_id, day)
);
alter table public.runs enable row level security;
-- Jeder darf lesen und neue Fahrten eintragen, niemand darf ändern oder löschen.
create policy "runs lesen" on public.runs for select using (true);
create policy "runs eintragen" on public.runs for insert with check (true);
create index if not exists runs_day_km on public.runs (day, km desc);
