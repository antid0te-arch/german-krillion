# Vollgas-Werbung (TikTok, 9:16)

Stil: übertriebene Spielzeug-Werbung aus den 90ern. Schreiender Ansager, Schnitt alle ein bis zwei Sekunden,
Blitze, Wackeln, Schriften, die reinknallen, und ein Videokassetten-Look. Keine fremden Marken, Szenen oder Jingles.

## Bauen

```bash
python3 build.py                  # Spiel bauen (index.html)
node werbung/capture.js           # Spielszenen Bild für Bild aufnehmen (werbung/clips/)
python3 werbung/compose.py werbung/video_raw.mp4   # Schnitt + Effekte, schreibt auch timeline.json
python3 werbung/audio.py          # Musik + Soundeffekte (audio.wav, music.wav, fx.wav)
ffmpeg -i werbung/video_raw.mp4 -i werbung/audio.wav -map 0:v -map 1:a -c:v libx264 -crf 23 -c:a aac -b:a 192k -shortest werbung/vollgas-werbung.mp4
```

Die Aufnahme läuft mit kontrollierter Zeit (`page.clock` + angehaltene CSS-Animationen). Damit ist jedes Bild scharf und ruckelfrei.
`index.html?hq` zeichnet die Landschaft in voller Auflösung.

## Ablauf und Sprechertext (ElevenLabs)

Jede Zeile als **eigene Datei** erzeugen und benennen wie in der ersten Spalte, z. B. `01.mp3`.
Dann lege ich jede Zeile genau auf ihren Schnitt.
Empfehlung: Modell **Eleven v3** (versteht Regieanweisungen in eckigen Klammern),
Stimme aus der Voice Library mit den Suchbegriffen „announcer“, „hype“, „trailer“ oder „sports commentator“, die Deutsch kann.
Stability auf **Creative** bzw. niedrig, damit es richtig übertrieben klingt.

| Datei | Zeit | Bild | Text für ElevenLabs |
|---|---|---|---|
| 01 | 0,0–2,0 s | Kombi groß, „7 FRAGEN. KEINE GNADE!“ | `[shouting] SIEBEN FRAGEN! [dramatic pause] KEINE GNADE!` |
| 02 | 2,0–3,0 s | Totale, „30 SEKUNDEN!“ | `[shouting] DREISSIG SEKUNDEN!` |
| 03 | 3,0–6,0 s | Tippen, „LANGWEILIG!“ | `[mocking] Normale Antworten? [shouting] LAAANGWEILIG!` |
| 04 | 6,0–7,3 s | Selten (grün) | `[excited] SELTEN!` |
| 05 | 7,3–8,5 s | Sehr selten (blau) | `[more excited] SEHR SELTEN!!` |
| 06 | 8,5–10,0 s | Episch (violett) | `[screaming] EEEPISCH!!!` |
| 07 | 10,0–11,0 s | dunkle Pause, „UND DANN …“ | `[whispers] Und dann …` |
| 08 | 11,0–15,2 s | Blitzer-Foto, Zeitlupe, „300 KM/H!!!“ | `[screaming, very long] LEEEGEEENDÄÄÄR!!! [shouting] Geblitzt mit DREIHUNDERT!` |
| 09 | 15,2–18,0 s | km zählen hoch, „748 KM!!!“ | `[shouting] SIEBENHUNDERTACHTUNDVIERZIG KILOMETER!` |
| 10 | 18,0–20,6 s | Garage | `[excited] Fahr Kilometer! Schalte Autos frei!` |
| 11 | 20,6–22,8 s | „JEDEN TAG NEUE FRAGEN!“ | `[shouting] Jeden Tag! Neue! Fragen!` |
| 12 | 22,8–25,5 s | Logo | `[shouting, epic] VOLLGAS! [excited] Das Quiz, bei dem SELTEN gewinnt! Link in Bio!` |
| 13 | 25,5–27,2 s | Kleingedrucktes | `[fast, quiet, mumbling] Seltenheitswerte geschätzt, Batterien nicht enthalten.` |

Aktuell liegt die komplette Aufnahme (Stimme „Frederick – Epic and Deep“) als eine Datei in `werbung/stimme/voice.mp3`.
`ablauf_v2.py` schneidet sie an den Sprechpausen in die Zeilen, legt jede auf ihre Szene (leicht beschleunigt) und gibt den Schnittlängen vor.
`audio.py` mischt die Stimme rein und macht die Musik leiser, solange gesprochen wird.
