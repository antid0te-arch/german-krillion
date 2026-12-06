-- Brummo braucht Supabase nicht mehr: Fahrten, Namen und Antworten liegen jetzt auf dem eigenen Spiel-Server (Cloudflare).
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen. Danach kann niemand mehr über den öffentlichen Schlüssel
-- lesen oder schreiben. Die alten Daten bleiben im Dashboard sichtbar.
drop policy if exists "runs lesen" on public.runs;
drop policy if exists "runs eintragen" on public.runs;
drop policy if exists "antworten eintragen" on public.antworten;
revoke all on public.runs from anon, authenticated;
revoke all on public.antworten from anon, authenticated;
