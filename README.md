# Vollgas 🏎️

Das tägliche Quiz für seltene Antworten. Jeden Tag 7 Fragen: Richtig ist gut, **selten ist besser**.
Je weniger Leute deine Antwort geben würden, desto höher die Stufe und desto mehr Gas gibst du.

- **Deutschland-Modus** (startet auf Deutsch): 48 Kategorien, Autobahn von Hamburg nach München.
- **Europa-Modus** (startet auf Englisch): 7 Fragen aus 7 von 17 Ländern, im Hintergrund die jeweilige Hauptstadt mit Wahrzeichen.
- Fünf Stufen: Gewöhnlich, Selten, Sehr selten, Episch, Legendär. Sprache jederzeit DE/EN.
- Erkennt halb geschriebene Antworten („Gelsenk“ → Gelsenkirchen), Tippfehler und fehlende Umlaute.
- Himmel nach Tageszeit (Tag, Dämmerung, Nacht), Konfetti bei epischen und legendären Antworten.

## Aufbau

| Datei | Zweck |
|---|---|
| `src/` | Quelltext: `app.js` (Logik), `style.css`, `body.html`, `data-*.js` (Fragen) |
| `build.py` | baut aus `src/` die fertigen Seiten: `python3 build.py` |
| `index.html` | öffentliche Webseite (GitHub Pages) |
| `vollgas.html` | Version für die Claude-Seite |
| `config.js` | Einstellungen der Webseite (Supabase-Rangliste, Adresse) |
| `supabase/setup.sql` | Datenbank für die öffentliche Rangliste |
| `impressum.html`, `datenschutz.html` | **Vorlagen**, vor dem Veröffentlichen ausfüllen |

Neue Fragen: in `src/data-de-neu.js` (Deutschland) oder `src/data-eu-neu.js` (Europa) eintragen,
Format `"Antwort|Alias|Alias:geschätzte Prozent"`, dann `python3 build.py`.

## Veröffentlichen

1. **Webseite (GitHub Pages):** Den Branch in `main` mergen. Dann im Repo unter
   *Settings → Pages → Build and deployment* „Deploy from a branch“, Branch `main`, Ordner `/ (root)` wählen.
   Nach ein bis zwei Minuten läuft das Spiel unter `https://<benutzername>.github.io/german-krillion/`.
   Bei einem kostenlosen GitHub-Konto muss das Repo dafür öffentlich sein.
2. **Öffentliche Rangliste (optional):** Kostenloses Projekt auf supabase.com anlegen, im *SQL Editor*
   den Inhalt von `supabase/setup.sql` ausführen, dann in `config.js` die Projekt-URL und den
   „anon public“-Schlüssel eintragen. Ohne das zeigt die Rangliste nur die eigenen Fahrten auf dem Gerät.
3. **Rechtliches:** Für eine öffentliche Seite in Deutschland `impressum.html` und `datenschutz.html`
   mit echten Angaben ausfüllen und am besten prüfen lassen.

Die Seltenheitswerte sind Schätzungen.
