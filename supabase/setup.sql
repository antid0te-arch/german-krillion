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
drop policy if exists "runs lesen" on public.runs;
drop policy if exists "runs eintragen" on public.runs;
create policy "runs lesen" on public.runs for select using (true);
-- Nur Fahrten von heute oder gestern (Zeitzonen-Puffer), keine nachträglich erfundenen Tage
create policy "runs eintragen" on public.runs for insert with check (
  to_date(right(day, 10), 'YYYY-MM-DD') between (now() at time zone 'Europe/Berlin')::date - 1 and (now() at time zone 'Europe/Berlin')::date + 1
);
create index if not exists runs_day_km on public.runs (day, km desc);

-- Alle abgegebenen Antworten (Tagesfahrten und Endlos-Modus, mit Fehlversuchen),
-- damit fehlende Antworten nachgetragen und die Prozentwerte angepasst werden können.
create table if not exists public.antworten (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_id text not null check (char_length(player_id) between 8 and 64),
  day text not null check (day ~ '^(eu-)?\d{4}-\d{2}-\d{2}$'),
  modus text not null check (modus in ('de', 'eu', 'inf')),
  frage text not null check (char_length(frage) <= 40),
  eingabe text check (char_length(eingabe) <= 60),
  erkannt text check (char_length(erkannt) <= 80),
  km integer check (km between 0 and 200),
  versuche jsonb check (octet_length(versuche::text) < 600),
  zeit_um boolean not null default false
);
alter table public.antworten enable row level security;
drop policy if exists "antworten lesen" on public.antworten;
drop policy if exists "antworten eintragen" on public.antworten;
-- Antworten sind NICHT öffentlich lesbar (Datenschutz): nur im Supabase-Dashboard bzw. mit dem service_role-Schlüssel.
-- Eintragen nur für Fahrten von heute oder gestern.
create policy "antworten eintragen" on public.antworten for insert with check (
  modus = 'inf' or to_date(right(day, 10), 'YYYY-MM-DD') between (now() at time zone 'Europe/Berlin')::date - 1 and (now() at time zone 'Europe/Berlin')::date + 1
);
create index if not exists antworten_frage on public.antworten (frage);
