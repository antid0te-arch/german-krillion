# Brummo 🏎️

Brummo (früher „Vollgas“): das tägliche Quiz für seltene Antworten. Jeden Tag 7 Fragen: Richtig ist gut, **selten ist besser**.
Je weniger Leute deine Antwort geben würden, desto höher die Stufe und desto mehr Gas gibst du.

- **Deutschland-Modus** (startet auf Deutsch): 172 Kategorien, Autobahn von Hamburg nach München.
- **Europa-Modus** (startet auf Englisch): 141 Kategorien rund um Europa, im Hintergrund fährt man durch 7 von 17 Hauptstädten.
- **Endlos-Modus** (startet auf Deutsch): alle 313 Fragen gemischt, 6 pro Runde, beliebig oft. Eine Frage kommt erst wieder, wenn alle anderen dran waren (rund 50 Runden), und pro Runde kommt jedes Thema nur einmal.
- Fünf Stufen: Gewöhnlich, Selten, Sehr selten, Episch, Legendär. Sprache jederzeit DE/EN.
- Jeder Modus einmal am Tag, neue Fragen um 0:00 Uhr (deutsche Zeit). Der Spielstand bleibt beim Neuladen erhalten.
- Keine Dopplungen: Eine Frage kommt nie an zwei Tagen hintereinander. Ähnliche Themen (z. B. Süßes, Fußball, Film, Musik) kommen nie am selben Tag und nie an zwei Tagen hintereinander, auch nicht verteilt auf Deutschland und Europa. Die Gruppen stehen in `TOPICS` in `src/app.js`.
- Zusätzlich rund 60.000 seltene Antworten aus Wikidata, Wikipedia und Wiktionary für 137 Fragen (Flüsse, Berge, Kennzeichen, Sportler, Filme, alle Wort- und Reimfragen …), siehe `tools/wiki/`. Sie zählen als episch oder legendär, verdrängen aber nie eine Antwort aus der eigenen Liste.
- Erkennt halb geschriebene Antworten („Gelsenk“ → Gelsenkirchen), Tippfehler und fehlende Umlaute.
- Himmel nach Tageszeit (Tag, Dämmerung, Nacht), Konfetti bei epischen und legendären Antworten.
- Winterkulisse vom 15. November bis Ende Februar: Schneefall, verschneite Landschaft, Tannen, Schneemänner, Lichterketten und Weihnachtsbäume.
- Garage (Knopf direkt auf der Startseite und in den Einstellungen): Mit den insgesamt gefahrenen km schaltet man neue Autos frei (Käfer ab 300 km, Trabi 1.000, Bulli 2.500, Flitzer 5.000, Streifenwagen 8.000, Goldener Flitzer 15.000).
- Leise Soundeffekte (selbst erzeugt, keine Musik): Motor passend zum Tempo, Rauschen bei richtigen Antworten (je seltener, desto kräftiger), Blitzer-Klick bei Legendär, Stummschalter oben rechts.

## Design

Retro-Roadtrip-Stil: Karten im Papier-Look (`--card` #F7EBD4), Text `--ink` #142638, Aktionen `--red` #D65340, Gold `--gold` #F2BE60, Sekundär `--navy` #243E50, Ecken 16–24 px, Schrift Baloo 2 + Nunito. Alle Farben und Formen stehen als Tokens oben in `src/style.css`. Die Landschaft (Canvas in `src/app.js`, `Scene`) hat mehrere Parallax-Ebenen und ändert sich mit der Strecke: flacher Norden mit Windrädern, Wälder und Burgen in der Mitte, Alpen im Süden. Seltenheit: Gewöhnlich grau, Selten grün, Sehr selten blau, Episch violett, Legendär gold, jeweils mit eigenen Partikeln.

## Aufbau

| Datei | Zweck |
|---|---|
| `src/` | Quelltext: `app.js` (Logik), `style.css`, `body.html`, `data-*.js` (Fragen) |
| `build.py` | baut aus `src/` die fertigen Seiten: `python3 build.py` |
| `index.html` | öffentliche Webseite (GitHub Pages) |
| `vollgas.html` | Version für die Claude-Seite |
| `config.js` | Einstellungen der Webseite (Adresse im Teilen-Text) |
| `worker/hub.js` | Spiel-Server: prüft Antworten, misst die Zeit, führt die Rangliste (Durable Object mit SQLite) |
| `worker/engine.js` | von `build.py` erzeugt: Fragen, Antworten und Erkennung, nur auf dem Server |
| `supabase/abschalten.sql` | sperrt die alte Supabase-Rangliste (wird nicht mehr gebraucht) |
| `impressum.html`, `datenschutz.html` | **Vorlagen**, vor dem Veröffentlichen ausfüllen |

Neue Fragen: in einer der `src/data-*.js`-Dateien eintragen (zuletzt `src/data-n3-*.js`), englische Texte in `src/data-n3-en.js` bzw. `DE_N3_EN`, Themengruppe in `TOPICS` in `src/app.js`,
Format `"Antwort|Alias|Alias:geschätzte Prozent"`, dann `python3 build.py`.

## Veröffentlichen

1. **Cloudflare Worker:** `wrangler.jsonc` beschreibt alles: Webseite aus `dist/`, Spiel-Server (Durable Object `Hub`
   mit eigener SQLite-Datenbank), KI-Schiedsrichter (Workers AI) und Zugriffsbegrenzung. Vorher `python3 build.py` laufen lassen.
   Optional in Cloudflare unter *Settings → Variables and Secrets* ein Geheimnis `ADMIN_TOKEN` anlegen:
   Damit lassen sich alle abgegebenen Antworten über `/api/admin/log` abrufen, um die Listen zu verbessern.
   **Als App installieren:** Die Webseite ist eine installierbare Web-App (Manifest, Symbole).
2. **Repo privat halten:** Alle Antworten stehen im Quellcode. Ist das Repo öffentlich, kann sie jeder nachlesen.
3. **Rechtliches:** Für eine öffentliche Seite in Deutschland `impressum.html` und `datenschutz.html`
   mit echten Angaben ausfüllen und am besten prüfen lassen.

Die Seltenheitswerte sind Schätzungen.
