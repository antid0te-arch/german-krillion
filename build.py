#!/usr/bin/env python3
"""Baut aus src/:
   worker/engine.js – Spiel-Logik mit allen Antworten, nur für den Server (Cloudflare Worker)
   index.html, dist/ – Webseite ohne Antworten; sie fragt für jede Antwort den Server"""
import pathlib, subprocess
# Impressum und Datenschutz erst veröffentlichen, wenn echte Angaben drinstehen (dann auf True setzen)
LEGAL_READY = False
R = pathlib.Path(__file__).parent
src = lambda n: (R / "src" / n).read_text(encoding="utf8")
style, body = src("style.css"), src("body.html")
import re as _re
data = "\n".join(src(n) for n in [n for n in ["data-de.js", "data-de-neu.js", "data-de-krillion.js", "data-europa.js", "data-eu-krillion.js", "data-de-neu2.js", "data-eu-neu2.js", "data-n3-de1.js", "data-n3-de2.js", "data-n3-de3.js", "data-n3-de4.js", "data-n3-de5.js", "data-n3-de6.js", "data-n3-de7.js", "data-n3-eu1.js", "data-n3-eu2.js", "data-n3-eu3.js", "data-n3-eu4.js", "data-n3-eu5.js", "data-n3-en.js", "data-n4-de1.js", "data-n4-de2.js", "data-n4-eu1.js", "data-n4-eu2.js", "data-n4-eu3.js", "data-n4-eu4.js", "data-extra.js", "data-wiki.js"] if (R / "src" / n).exists()])
data = _re.sub(r',[^,"]*\? :\.0', '', data)  # Notizen wie "Snickers? :.0" entfernen
data = _re.sub(r'(?<=")[^,"]*\? :\.0,', '', data)  # dieselben Notizen am Anfang einer Liste
app = src("shared.js") + "\n" + src("app.js")
core = src("shared.js") + "\n" + src("core.js")
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Caveat:wght@700&family=Overpass:wght@400;600;800&display=swap">'
# Webseite: Schriften selbst ausliefern (keine Verbindung zu Google, DSGVO)
LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"
def face(fam, file, w):
    return "".join(f"@font-face{{font-family:'{fam}';font-style:normal;font-display:swap;font-weight:{w};src:url(fonts/{file}-{sub}-{w}-normal.woff2) format('woff2');unicode-range:{rng}}}\n"
                   for sub, rng in (("latin-ext", LATIN_EXT), ("latin", LATIN)))
LOCAL_FONTS = ("<style>\n" + "".join(face("Overpass", "overpass", w) for w in ("400", "600", "800"))
               + face("Bagel Fat One", "bagel-fat-one", "400") + face("Caveat", "caveat", "700") + "</style>")
def scripts(extra=""):
    return extra + "<script>\n" + app + "</script>\n"
# Die Claude-Fassung (vollgas.html) gibt es nicht mehr: Das Spiel braucht jetzt den Server, und Antworten sollen nie im Browser liegen.
_old = R / "vollgas.html"
if _old.exists(): _old.unlink()
page = ('<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">\n'
        '<title>Brummo – das Quiz für seltene Antworten</title>\n'
        '<meta name="description" content="Tägliches Quiz: Je seltener deine richtige Antwort, desto mehr Gas gibst du. Deutschland- und Europa-Modus.">\n'
        '<meta name="theme-color" content="#243E50">\n<link rel="manifest" href="manifest.webmanifest">\n'
        '<link rel="icon" href="icon.svg" type="image/svg+xml">\n<link rel="icon" href="icons/icon-192.png" sizes="192x192">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Brummo">\n'
        '<meta property="og:title" content="Brummo – das Quiz für seltene Antworten">\n'
        '<meta property="og:description" content="Je seltener deine richtige Antwort, desto mehr Gas gibst du.">\n'
        '<link rel="canonical" href="https://brummo.de/">\n<meta property="og:url" content="https://brummo.de/">\n<meta property="og:type" content="website">\n'
        '<meta property="og:image" content="https://brummo.de/icons/icon-512.png">\n<meta property="og:locale" content="de_DE">\n'
        '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Brummo","url":"https://brummo.de/",'
        '"applicationCategory":"GameApplication","operatingSystem":"Web","inLanguage":["de","en"],"isAccessibleForFree":true,'
        '"description":"Tägliches Quiz für seltene Antworten: Je seltener deine richtige Antwort, desto mehr Gas gibst du.",'
        '"offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"}}</script>\n'
        + "__CSP__\n" + LOCAL_FONTS + "\n<style>\n" + style + "</style>\n</head>\n<body>\n" + body + "\n"
        + scripts('<script src="config.js"></script>\n') + "</body>\n</html>\n")
# Content-Security-Policy: nur eigene Skripte (die beiden eingebetteten per Prüfsumme), Daten nur zur eigenen Seite und zu Supabase
import base64, hashlib as _h
_sha = lambda t: "'sha256-" + base64.b64encode(_h.sha256(t.encode("utf8")).digest()).decode() + "'"
CSP = ("default-src 'self'; script-src 'self' " + _sha("\n" + app) +
       "; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; "
       "manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")
page = page.replace("__CSP__", '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">\n<meta name="referrer" content="strict-origin-when-cross-origin">', 1)
(R / "index.html").write_text(page, encoding="utf8")
import hashlib
sw = (R / "sw.js").read_text(encoding="utf8")
import re
sw = re.sub(r'const VERSION = "vollgas-[^"]*";', 'const VERSION = "vollgas-' + hashlib.sha1(page.encode()).hexdigest()[:10] + '";', sw)
(R / "sw.js").write_text(sw, encoding="utf8")

# ---------- Spiel-Logik mit allen Antworten: nur für den Server (worker/engine.js), nie im Browser ----------
EXPORTS = ["QBYID", "match", "tierOf", "KM", "SECONDS", "ROUTE_MAX", "norm", "berlinParts", "roundOf", "dayKeyOf", "dailyOf", "drawInf", "publicQ", "topAnswer", "rotationBoth", "famOf", "COUNTRIES", "TIERS"]
(R / "worker").mkdir(exist_ok=True)
(R / "worker" / "engine.js").write_text("// Automatisch erzeugt von build.py aus src/data-*.js, src/shared.js und src/core.js. Nicht von Hand ändern.\n"
    + data + "\n" + core + "\nexport { " + ", ".join(EXPORTS) + " };\n", encoding="utf8")
q_old = R / "worker" / "questions.js"
if q_old.exists(): q_old.unlink()
# ---------- Veröffentlichung (Cloudflare Pages): bereinigte Fassung in dist/ ----------
# Nur die öffentlichen Dateien, Code ohne Kommentare und ohne Claude-Teil, Sicherheitsregeln als echte Header (_headers).
import shutil, tempfile, json as _json
D = R / "dist"
if D.exists(): shutil.rmtree(D)
D.mkdir()
web_app = app.replace("window.claude", "window.__h").replace('"claude"', '"h"').replace("window.__vollgas", "window.__q")
MIN = R / "tools" / "minify" / "minify.js"
def mini(code):
    if not (R / "tools" / "minify" / "node_modules" / "terser").exists(): return code
    with tempfile.TemporaryDirectory() as t:
        i, o = pathlib.Path(t) / "in.js", pathlib.Path(t) / "out.js"
        i.write_text(code, encoding="utf8")
        subprocess.run(["node", str(MIN), str(i), str(o)], check=True)
        return o.read_text(encoding="utf8")
a_min = mini(web_app)
csp = ("default-src 'self'; script-src 'self' " + _sha(a_min) +
       "; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; "
       "manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")
head = page[:page.index("__CSP__")] if "__CSP__" in page else None
web = (page.split('<meta http-equiv="Content-Security-Policy"')[0]
       + LOCAL_FONTS + "\n<style>\n" + style + "</style>\n</head>\n<body>\n" + body + "\n"
       + '<script src="config.js"></script>\n<script>' + a_min + "</script>\n</body>\n</html>\n")
if not LEGAL_READY:   # Links auf Impressum/Datenschutz ausblenden, solange die Seiten fehlen
    web = web.replace('<div class="legal" id="legal" hidden>', '<div class="legal" id="legal" hidden data-off="1">')
(D / "index.html").write_text(web, encoding="utf8")
for f in ["config.js", "manifest.webmanifest", "icon.svg", "robots.txt", "sitemap.xml"] + (["impressum.html", "datenschutz.html"] if LEGAL_READY else []):
    shutil.copy(R / f, D / f)
for d in ["icons", "fonts"]:
    shutil.copytree(R / d, D / d)
cfg = (D / "config.js").read_text(encoding="utf8")
(D / "config.js").write_text("\n".join(re.sub(r"\s+//.*$", "", l) for l in cfg.splitlines() if not l.strip().startswith("//")) + "\n", encoding="utf8")
sw_d = re.sub(r'const VERSION = "[^"]*";', 'const VERSION = "b-' + hashlib.sha1(web.encode()).hexdigest()[:10] + '";', sw)
(D / "sw.js").write_text(mini(sw_d), encoding="utf8")
(D / "_headers").write_text("""/*
  Content-Security-Policy: %s
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=31536000
/index.html
  Cache-Control: no-cache
/
  Cache-Control: no-cache
/sw.js
  Cache-Control: no-cache
/config.js
  Cache-Control: no-cache
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
""" % csp, encoding="utf8")
print("gebaut: worker/engine.js, index.html, sw.js, dist/ (" + str(round(sum(f.stat().st_size for f in D.rglob("*") if f.is_file()) / 1e6, 2)) + " MB)")
