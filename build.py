#!/usr/bin/env python3
"""Baut aus src/ zwei Versionen:
   vollgas.html  – für die Claude-Seite (Artifact, Rangliste über Claude)
   index.html    – öffentliche Webseite (GitHub Pages; Rangliste über Supabase, wenn config.js ausgefüllt ist)"""
import pathlib
R = pathlib.Path(__file__).parent
src = lambda n: (R / "src" / n).read_text(encoding="utf8")
style, body = src("style.css"), src("body.html")
import re as _re
data = "\n".join(src(n) for n in ["data-de.js", "data-de-neu.js", "data-de-krillion.js", "data-europa.js", "data-eu-krillion.js", "data-de-neu2.js", "data-eu-neu2.js", "data-n3-de1.js", "data-n3-de2.js", "data-n3-de3.js", "data-n3-de4.js", "data-n3-de5.js", "data-n3-de6.js", "data-n3-de7.js", "data-n3-eu1.js", "data-n3-eu2.js", "data-n3-eu3.js", "data-n3-eu4.js", "data-n3-eu5.js", "data-n3-en.js", "data-extra.js", "data-wiki.js"])
data = _re.sub(r',[^,"]*\? :\.0', '', data)  # Notizen wie "Snickers? :.0" entfernen
data = _re.sub(r'(?<=")[^,"]*\? :\.0,', '', data)  # dieselben Notizen am Anfang einer Liste
app = src("app.js")
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@500;600;700;800&display=swap">'
def scripts(extra=""):
    return extra + "<script>\n" + data + "\n</script>\n<script>\n" + app + "</script>\n"
artifact = ('<title>Vollgas</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + FONTS +
            "\n<style>\n" + style + "</style>\n" + body + "\n" + scripts())
(R / "vollgas.html").write_text(artifact, encoding="utf8")
page = ('<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">\n'
        '<title>Vollgas – das Quiz für seltene Antworten</title>\n'
        '<meta name="description" content="Tägliches Quiz: Je seltener deine richtige Antwort, desto mehr Gas gibst du. Deutschland- und Europa-Modus.">\n'
        '<meta name="theme-color" content="#243E50">\n<link rel="manifest" href="manifest.webmanifest">\n'
        '<link rel="icon" href="icon.svg" type="image/svg+xml">\n<link rel="icon" href="icons/icon-192.png" sizes="192x192">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Vollgas">\n'
        '<meta property="og:title" content="Vollgas – das Quiz für seltene Antworten">\n'
        '<meta property="og:description" content="Je seltener deine richtige Antwort, desto mehr Gas gibst du.">\n'
        + FONTS + "\n<style>\n" + style + "</style>\n</head>\n<body>\n" + body + "\n"
        + scripts('<script src="config.js"></script>\n') + "</body>\n</html>\n")
(R / "index.html").write_text(page, encoding="utf8")
import hashlib
sw = (R / "sw.js").read_text(encoding="utf8")
import re
sw = re.sub(r'const VERSION = "vollgas-[^"]*";', 'const VERSION = "vollgas-' + hashlib.sha1(page.encode()).hexdigest()[:10] + '";', sw)
(R / "sw.js").write_text(sw, encoding="utf8")
print("gebaut: vollgas.html, index.html, sw.js")
