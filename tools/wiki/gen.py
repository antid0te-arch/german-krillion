# Holt für viele Fragen vollständige Antwortlisten aus Wikidata/Wikipedia und schreibt src/data-wiki.js.
#   python3 tools/wiki/gen.py            alle Fragen
#   python3 tools/wiki/gen.py flüsse ...  nur diese (Rest bleibt wie er ist)
import json, os, re, sys, random, unicodedata, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wd import labeled, entities, category, links, sparql, _get
from specs import SPECS
def inst_names(ids): return "VALUES ?t { %s } ?item wdt:P31 ?t ." % " ".join("wd:" + x for x in ids.split())

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "src", "data-wiki.js")
EXIST = json.load(open(os.path.join(HERE, "existing.json"), encoding="utf8"))
CAP = 2500
WORD_CAP = 3000

def norm(s):
    s = str(s).lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss"), ("ł", "l"), ("ø", "o"), ("æ", "ae"), ("œ", "oe"), ("å", "a")): s = s.replace(a, b)
    s = "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))
    s = re.sub(r"^(der|die|das|den|dem|ein|eine|the|a|an)\s+", "", s)
    return re.sub(r"[^a-z0-9]", "", s)
def norm2(s): return norm(str(s).translate(str.maketrans("äöüÄÖÜ", "aouAOU")))

BAD = re.compile(r"^(Q\d+|Liste |Kategorie|List of|Category:)|[:|]")
def clean(n, people=False):
    if not n: return None
    n = re.sub(r"\s*\([^)]*\)\s*$", "", n).strip()       # "Neustadt (Hamburg)" -> "Neustadt"
    n = n.replace(",", " ").replace("  ", " ").strip()
    if BAD.search(n) or len(n) > 45 or len(norm(n)) < 2: return None
    if re.fullmatch(r"[\d\s.\-/]+", n): return None
    return n

def from_items(items, people=False, filt=None):
    out = []
    for d in items:
        if filt and not filt(d): continue
        main = clean(d.get("de")) or clean(d.get("en"))
        if not main: continue
        names = [main]
        for j, x in enumerate([d.get("en"), d.get("de")] + d.get("alias_de", [])[:3] + d.get("alias_en", [])[:2]):
            c = clean(x)
            if not c or c in names or len(norm(c)) < 3: continue
            if j >= 2 and not (c[0].isupper() or c[0].isdigit()) or j >= 2 and len(norm(c)) < 4: continue   # Aliasse: keine Kleinschreib-Fragmente
            if j >= 2 and " " in main and " " not in c and "-" not in c: continue                       # kein einzelner Vorname als Alias
            names.append(c)
        out.append({"names": names[:6], "sl": d.get("sl", 0)})
    return out

def titles_to_items(lang, titles):
    """Wikipedia-Titel -> Wikidata-Objekte mit Namen, Aliassen und Aussagen"""
    out = []
    for i in range(0, len(titles), 50):
        r = _get("https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode(
            {"action": "wbgetentities", "sites": lang + "wiki", "titles": "|".join(titles[i:i + 50]), "props": "labels|aliases|claims|sitelinks",
             "languages": "de|en", "sitefilter": "dewiki|enwiki", "format": "json"}))
        for k, e in r.get("entities", {}).items():
            if k.startswith("-") or "missing" in e: continue
            out.append({"id": k, "de": e.get("labels", {}).get("de", {}).get("value"), "en": e.get("labels", {}).get("en", {}).get("value"),
                        "alias_de": [a["value"] for a in e.get("aliases", {}).get("de", [])], "alias_en": [a["value"] for a in e.get("aliases", {}).get("en", [])],
                        "sl": len(e.get("sitelinks", {})), "claims": set(e.get("claims", {}).keys()),
                        "title": e.get("sitelinks", {}).get(lang + "wiki", {}).get("title")})
    return out

def run_source(qid, src):
    kind = src[0]
    if kind == "wd":
        opts = src[3] if len(src) > 3 else {}
        need_de = opts.get("de", not qid.startswith("eu-"))
        def ok(d):
            desc = d.get("desc", "")
            if need_de and not d.get("de"): return False
            if opts.get("desc") and not re.search(opts["desc"], desc): return False
            if opts.get("nat") and not re.search(opts["nat"], desc): return False
            if opts.get("neg") and re.search(opts["neg"], desc): return False
            if opts.get("drop") and re.search(opts["drop"], (d.get("de") or "") + " " + (d.get("en") or ""), re.I): return False
            if opts.get("geo"):
                m = re.search(r"(?i)point\(([-\d.]+) ([-\d.]+)\)", d.get("co") or "")
                if not m: return False
                lon, lat = float(m.group(1)), float(m.group(2))
                if not (34 <= lat <= 72 and -32 <= lon <= 60): return False
            return True
        return from_items(labeled(src[1], src[2]), filt=ok)
    if kind == "cat":
        titles = category(src[1], src[2], src[3])
        items = titles_to_items(src[1], titles)
        res = from_items(items)
        for r in res:  # "Hamburg-Altstadt" -> auch "Altstadt"
            for pre in ("Hamburg-", "Berlin-"):
                for n in list(r["names"]):
                    if n.startswith(pre) and len(n) > len(pre) + 2: r["names"].append(n[len(pre):])
        return res
    if kind == "links":
        titles = links(src[1], src[2])
        items = titles_to_items(src[1], titles)
        ok = None
        if len(src) > 3:   # nur Taxa unterhalb einer Gruppe, z. B. Vögel (Q5113), und nur mit deutschem Namen
            ok = {r["item"]["value"].rsplit("/", 1)[1] for r in sparql(f"SELECT ?item WHERE {{ ?item wdt:P171+ wd:{src[3]} . }}")}
        return from_items(items, filt=lambda d: "P105" in d["claims"] and (ok is None or (d["id"] in ok and d.get("de"))))
    if kind == "names":   # Vornamen: alle holen, Buchstabenfilter hier (schneller als in der Abfrage)
        where = inst_names(src[1])
        if len(src) > 4 and src[4]:   # nur Namen, die mindestens 5 Menschen mit deutscher Staatsangehörigkeit tragen
            where = ("{ SELECT ?item WHERE { " + where + " ?pers wdt:P735 ?item . ?pers wdt:P27 wd:Q183 . } GROUP BY ?item HAVING (COUNT(DISTINCT ?pers) >= 5) }")
        items = labeled(where, src[3])
        return [e for e in from_items(items) if src[2](e["names"][0]) and " " not in e["names"][0]]
    if kind == "wikt":   # Wortfragen aus Wiktionary: ("wikt", Art, Text)
        import wikt
        how, part = src[1], src[2]
        low = part.lower()
        if how == "reim":
            ws, _ = wikt.rhymes(part)
            lem = set(wikt.words())   # nur Grundformen: keine gebeugten Formen, keine Namen
            base = {"iːɐ̯": "bier", "aʊ̯s": "haus", "ɛʁt͡s": "herz"}.get(part, "")
            ws = [w for w in ws if w in lem and len(w) > 2 and w.lower() != base]
        else:
            ws = wikt.words()
            if how == "anfang": ws = [w for w in ws if w.lower().startswith(low) and len(w) > len(part) + 1]
            elif how == "ende": ws = [w for w in ws if w.lower().endswith(low) and len(w) > len(part) + 1]
            elif how == "enthält": ws = [w for w in ws if low in w.lower() and w.lower() != low]
            if part == "ß":   # alte Rechtschreibung raus: gibt es das Wort auch mit „ss“, ist es meist die alte Schreibung (naß -> nass)
                allw = set(wikt.words()); ws = [w for w in ws if w.replace("ß", "ss") not in allw]
        ws = sorted(set(ws), key=lambda w: (len(w), w))[:WORD_CAP]
        return [{"names": [w], "sl": 0} for w in ws]
    if kind == "plates":
        rows = sparql("SELECT DISTINCT ?code WHERE { ?item wdt:P395 ?code . ?item wdt:P17 wd:Q183 . }")
        codes = sorted({r["code"]["value"].strip() for r in rows})
        return [{"names": [c], "sl": 0} for c in codes if re.fullmatch(r"[A-ZÄÖÜ]{1,3}", c)]
    raise ValueError(kind)

def build(qid):
    have = set(EXIST.get(qid, {}).get("keys", []))
    entries = []
    for src in SPECS[qid]:
        try:
            entries += run_source(qid, src)
        except Exception as e:
            print("  FEHLER", qid, src[:2], str(e)[:200]); return None
    entries.sort(key=lambda e: -e["sl"])
    seen, out = set(), []
    for e in entries:
        keys = {k for n in e["names"] for k in (norm(n), norm2(n)) if k}
        if not keys or keys & have or norm(e["names"][0]) in seen: continue
        seen.add(norm(e["names"][0])); out.append(e)
        if len(out) >= (10000 if SPECS[qid][0][0] == "wikt" else CAP): break
    for e in out: e["p"] = estimate(qid, e)
    return out

def estimate(qid, e):
    """Geschätzter Anteil (in %) der Leute, die diese Antwort nennen würden.
       Personen, Orte, Werke …: nach Bekanntheit = Zahl der Wikipedia-Sprachversionen.
       Wörter (Wiktionary): kurze Wörter sind geläufiger als lange Zusammensetzungen."""
    sl = e.get("sl", 0)
    if sl: return round(min(2.0, max(0.02, 0.04 * sl ** 0.85)), 3)
    if SPECS[qid][0][0] == "wikt":
        n = len(e["names"][0])
        return .6 if n <= 7 else .3 if n <= 10 else .15 if n <= 13 else .07
    return .2

def fmt(entries): return ",".join("|".join(e["names"]) + ":" + str(e["p"]) for e in entries)

if __name__ == "__main__":
    ids = sys.argv[1:] or list(SPECS)
    data = {}
    if os.path.exists(OUT):
        txt = open(OUT, encoding="utf8").read()
        data = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
    rev = []
    for qid in ids:
        print(qid, flush=True)
        res = build(qid)
        if res is None: continue
        data[qid] = fmt(res)
        smp = random.Random(1).sample(res, min(14, len(res)))
        rev.append(f"## {qid}: {EXIST.get(qid, {}).get('text')}  -> {len(res)} neu\n  top: " + "; ".join(e["names"][0] for e in res[:10]) +
                   "\n  zufall: " + "; ".join(" / ".join(e["names"][:2]) for e in smp))
    with open(OUT, "w", encoding="utf8") as f:
        f.write("// Automatisch erzeugt mit tools/wiki/gen.py aus Wikidata/Wikipedia (CC0 / CC BY-SA). Nicht von Hand ändern.\n")
        f.write("// Zusätzliche, seltene Antworten pro Frage; werden erst beim ersten Antworten auf die Frage eingelesen.\n")
        f.write("const WIKI = " + json.dumps(data, ensure_ascii=False, indent=0) + ";\n")
    open(os.path.join(HERE, "review.txt"), "a", encoding="utf8").write("\n".join(rev) + "\n")
    print("\n".join(rev))
