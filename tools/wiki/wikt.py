# Deutsche Wortlisten aus de.wiktionary.org (langsam abgefragt, Wiktionary drosselt stark)
import json, os, re, time, urllib.request, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "cache")
UA = "VollgasQuiz/1.0 (word lists for a quiz game; https://github.com/antid0te-arch/german-krillion)"
API = "https://de.wiktionary.org/w/api.php?"

def get(params):
    url = API + urllib.parse.urlencode({**params, "format": "json", "formatversion": "2"})
    path = os.path.join(CACHE, "wikt_" + str(abs(hash(url)) % 10**12) + "_" + str(len(url)) + ".json")
    if os.path.exists(path): return json.load(open(path, encoding="utf8"))
    for i in range(8):
        time.sleep(1.3)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                txt = r.read().decode()
            if "too many requests" in txt.lower()[:300]: raise RuntimeError("429")
            out = json.loads(txt); json.dump(out, open(path, "w", encoding="utf8")); return out
        except Exception as e:
            time.sleep(15 * (i + 1))
    raise RuntimeError("Wiktionary nicht erreichbar: " + url[:100])

def category(cat):
    out, cont = [], {}
    while True:
        r = get({"action": "query", "list": "categorymembers", "cmtitle": "Kategorie:" + cat, "cmlimit": "500", "cmnamespace": "0", **cont})
        out += [m["title"] for m in r["query"]["categorymembers"]]
        if "continue" in r: cont = {"cmcontinue": r["continue"]["cmcontinue"]}
        else: return out

_WORDS = None
def words():
    """Alle deutschen Substantive, Adjektive und Verben (einzelne Wörter)"""
    global _WORDS
    if _WORDS is None:
        path = os.path.join(CACHE, "wikt_words.json")
        if os.path.exists(path): _WORDS = json.load(open(path, encoding="utf8"))
        else:
            ws = set()
            for c in ("Substantiv (Deutsch)", "Adjektiv (Deutsch)", "Verb (Deutsch)"):
                ws |= {t for t in category(c) if re.fullmatch(r"[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß\-]+", t)}
            _WORDS = sorted(ws); json.dump(_WORDS, open(path, "w", encoding="utf8"))
    return _WORDS

def rhymes(ending):
    """Wörter von den Reimseiten (Namensraum 106, z. B. 'Reim:Deutsch:-iːɐ̯')"""
    out = []
    r = get({"action": "query", "list": "allpages", "apnamespace": "106", "apprefix": "Deutsch:-" + ending, "aplimit": "50"})
    for p in r["query"]["allpages"]:
        if p["title"] != "Reim:Deutsch:-" + ending: continue   # nur genau diese Reimendung, nicht längere
        cont = {}
        while True:
            l = get({"action": "query", "prop": "links", "titles": p["title"], "plnamespace": "0", "pllimit": "500", **cont})
            for pg in l["query"]["pages"]: out += [x["title"] for x in pg.get("links", [])]
            if "continue" in l: cont = {"plcontinue": l["continue"]["plcontinue"]}
            else: break
    return out, [p["title"] for p in r["query"]["allpages"]]
