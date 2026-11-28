#!/usr/bin/env python3
"""Baut aus src/ zwei Versionen:
   vollgas.html  – für die Claude-Seite (Artifact, Rangliste über Claude)
   index.html    – öffentliche Webseite (GitHub Pages; Rangliste über Supabase, wenn config.js ausgefüllt ist)"""
import pathlib
R = pathlib.Path(__file__).parent
src = lambda n: (R / "src" / n).read_text(encoding="utf8")
style, body = src("style.css"), src("body.html")
data = "\n".join(src(n) for n in ["data-de.js", "data-de-neu.js", "data-eu.js", "data-eu-neu.js"])
app = src("app.js")
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@600;800&family=Barlow:wght@400;500;600&display=swap">'
def scripts(extra=""):
    return extra + "<script>\n" + data + "\n</script>\n<script>\n" + app + "</script>\n"
artifact = ('<title>Vollgas</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + FONTS +
            "\n<style>\n" + style + "</style>\n" + body + "\n" + scripts())
(R / "vollgas.html").write_text(artifact, encoding="utf8")
page = ('<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<title>Vollgas – das Quiz für seltene Antworten</title>\n'
        '<meta name="description" content="Tägliches Quiz: Je seltener deine richtige Antwort, desto mehr Gas gibst du. Deutschland- und Europa-Modus.">\n'
        '<meta name="theme-color" content="#16181a">\n<link rel="manifest" href="manifest.webmanifest">\n'
        '<link rel="icon" href="icon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="icon.svg">\n'
        '<meta property="og:title" content="Vollgas – das Quiz für seltene Antworten">\n'
        '<meta property="og:description" content="Je seltener deine richtige Antwort, desto mehr Gas gibst du.">\n'
        + FONTS + "\n<style>\n" + style + "</style>\n</head>\n<body>\n" + body + "\n"
        + scripts('<script src="config.js"></script>\n') + "</body>\n</html>\n")
(R / "index.html").write_text(page, encoding="utf8")
print("gebaut: vollgas.html, index.html")
