# Hilfsfunktionen: Wikidata-SPARQL und Wikipedia-API mit Zwischenspeicher
import json, os, re, time, hashlib, urllib.request, urllib.parse
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cache")
os.makedirs(CACHE, exist_ok=True)
UA = "VollgasQuiz/1.0 (answer lists for a quiz game; https://github.com/antid0te-arch/german-krillion)"

def _get(url, data=None, accept="application/json", tries=4):
    key = hashlib.sha1((url + (data or "")).encode()).hexdigest()
    path = os.path.join(CACHE, key + ".json")
    if os.path.exists(path):
        return json.load(open(path, encoding="utf8"))
    for i in range(tries + 3):
        time.sleep(0.4)
        try:
            req = urllib.request.Request(url, data=data.encode() if data else None,
                                         headers={"User-Agent": UA, "Accept": accept,
                                                  **({"Content-Type": "application/x-www-form-urlencoded"} if data else {})})
            with urllib.request.urlopen(req, timeout=90) as r:
                out = json.loads(r.read().decode())
            json.dump(out, open(path, "w", encoding="utf8"))
            return out
        except Exception as e:
            err = e
            ra = getattr(e, "headers", None) and e.headers.get("Retry-After")
            time.sleep(int(ra) + 1 if ra and ra.isdigit() else (20 if "429" in str(e) else 4) * (i + 1))
    raise RuntimeError(f"{url[:120]}: {err}")

def sparql(q):
    return _get("https://query.wikidata.org/sparql?format=json&query=" + urllib.parse.quote(q),
                accept="application/sparql-results+json")["results"]["bindings"]

def entities(ids, langs=("de", "en")):
    """Namen und Aliasse über die Wikidata-API (schneller als Labels per SPARQL)"""
    out = {}
    ids = list(dict.fromkeys(ids))
    for i in range(0, len(ids), 50):
        r = _get("https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode(
            {"action": "wbgetentities", "ids": "|".join(ids[i:i + 50]), "props": "labels|aliases|sitelinks",
             "languages": "|".join(langs), "sitefilter": "dewiki|enwiki", "format": "json"}))
        for k, e in r.get("entities", {}).items():
            out[k] = {"labels": {l: v["value"] for l, v in e.get("labels", {}).items()},
                      "aliases": {l: [a["value"] for a in v] for l, v in e.get("aliases", {}).items()},
                      "wiki": {l: v["title"] for l, v in e.get("sitelinks", {}).items()}}
    return out

def wp(lang, **params):
    params.setdefault("format", "json"); params.setdefault("formatversion", "2")
    return _get(f"https://{lang}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params))

def category(lang, cat, depth=0, ns=0):
    """Seitentitel einer Kategorie (optional mit Unterkategorien)"""
    out, seen, todo = [], set(), [(cat, 0)]
    while todo:
        c, d = todo.pop()
        if c in seen: continue
        seen.add(c); cont = {}
        while True:
            r = wp(lang, action="query", list="categorymembers", cmtitle="Kategorie:" + c if lang == "de" else "Category:" + c,
                   cmlimit="500", cmtype="page|subcat", **cont)
            for m in r["query"]["categorymembers"]:
                if m["ns"] == 14 and d < depth: todo.append((m["title"].split(":", 1)[1], d + 1))
                elif m["ns"] == ns: out.append(m["title"])
            if "continue" in r: cont = {"cmcontinue": r["continue"]["cmcontinue"]}
            else: break
    return out

def links(lang, page):
    """Alle Artikel-Links einer Wikipedia-Seite"""
    out, cont = [], {}
    while True:
        r = wp(lang, action="query", prop="links", titles=page, plnamespace="0", pllimit="500", **cont)
        for p in r["query"]["pages"]:
            out += [l["title"] for l in p.get("links", [])]
        if "continue" in r: cont = {"plcontinue": r["continue"]["plcontinue"]}
        else: break
    return out

EUROPE = ("Q183 Q142 Q38 Q29 Q145 Q27 Q55 Q31 Q32 Q39 Q40 Q45 Q35 Q34 Q20 Q33 Q189 Q36 Q213 Q214 Q28 Q215 Q224 Q225 Q403 Q236 "
          "Q221 Q222 Q41 Q219 Q218 Q217 Q212 Q184 Q159 Q37 Q211 Q191 Q233 Q229 Q235 Q347 Q228 Q238 Q237 Q1246 "
          "Q15180 Q83286 Q33946 Q713750 Q16957 Q7318 Q43287 Q41304 Q172579 Q28513 Q161885 Q174193 Q27306 Q2277 Q11772 Q70972 "
          "Q22 Q21 Q25 Q26 Q131964 Q12548 Q34266 Q153136 Q207272 Q156199").split()
GERMANY = "Q183 Q713750 Q16957 Q7318 Q43287 Q41304 Q27306 Q12548 Q151624".split()
def values(var, ids): return "VALUES ?%s { %s }" % (var, " ".join("wd:" + i for i in ids))

def labeled(where, min_sl=0, extra_vars="", limit=None):
    """?item aus einer Abfrage, dazu deutscher/englischer Name, Aliasse und Anzahl der Sprachversionen"""
    q = f"SELECT DISTINCT ?item ?sl {extra_vars} WHERE {{ {where} ?item wikibase:sitelinks ?sl . FILTER(?sl >= {min_sl}) }}" + (f" LIMIT {limit}" if limit else "")
    rows = sparql(q)
    items = {}
    for r in rows:
        it = r["item"]["value"].rsplit("/", 1)[1]
        d = items.setdefault(it, {"id": it, "sl": int(r["sl"]["value"])})
        for k in r:
            if k not in ("item", "sl"): d.setdefault(k, r[k]["value"])
    ents = entities(list(items))
    for it, d in items.items():
        e = ents.get(it, {"labels": {}, "aliases": {}, "wiki": {}})
        d["de"] = e["labels"].get("de"); d["en"] = e["labels"].get("en")
        d["alias_de"] = e["aliases"].get("de", []); d["alias_en"] = e["aliases"].get("en", [])
        d["wiki"] = e["wiki"]
    return list(items.values())
