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

PREFIXES = """PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX p: <http://www.wikidata.org/prop/>
PREFIX ps: <http://www.wikidata.org/prop/statement/>
PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
PREFIX schema: <http://schema.org/>
"""
def sparql(q):
    """Erst QLever (schnell), sonst der offizielle Wikidata-Endpunkt"""
    try:
        return _get("https://qlever.dev/api/wikidata?query=" + urllib.parse.quote(PREFIXES + q),
                    accept="application/sparql-results+json", tries=2)["results"]["bindings"]
    except Exception as e:
        raise RuntimeError("QLever: " + str(e)[:200])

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
    q = f"""SELECT ?item (MAX(?sl0) AS ?sl) (SAMPLE(?de0) AS ?de) (SAMPLE(?en0) AS ?en)
  (GROUP_CONCAT(DISTINCT ?ad; separator="|") AS ?ade) (GROUP_CONCAT(DISTINCT ?ae; separator="|") AS ?aen)
  (SAMPLE(?dd0) AS ?dd) (SAMPLE(?de1) AS ?den) (SAMPLE(?co0) AS ?co) WHERE {{
  {{ SELECT DISTINCT ?item WHERE {{ {where} }} }}
  ?item wikibase:sitelinks ?sl0 . FILTER(?sl0 >= {min_sl})
  OPTIONAL {{ ?item rdfs:label ?de0 FILTER(LANG(?de0) = "de") }}
  OPTIONAL {{ ?item rdfs:label ?en0 FILTER(LANG(?en0) = "en") }}
  OPTIONAL {{ ?item skos:altLabel ?ad FILTER(LANG(?ad) = "de") }}
  OPTIONAL {{ ?item skos:altLabel ?ae FILTER(LANG(?ae) = "en") }}
  OPTIONAL {{ ?item schema:description ?dd0 FILTER(LANG(?dd0) = "de") }}
  OPTIONAL {{ ?item schema:description ?de1 FILTER(LANG(?de1) = "en") }}
  OPTIONAL {{ ?item wdt:P625 ?co0 }}
}} GROUP BY ?item""" + (f" LIMIT {limit}" if limit else "")
    out = []
    for r in sparql(q):
        g = lambda k: r[k]["value"] if k in r and r[k]["value"] else None
        out.append({"id": r["item"]["value"].rsplit("/", 1)[1], "sl": int(float(g("sl") or 0)), "de": g("de"), "en": g("en"),
                    "alias_de": [x for x in (g("ade") or "").split("|") if x], "alias_en": [x for x in (g("aen") or "").split("|") if x],
                    "desc": ((g("dd") or "") + " | " + (g("den") or "")).lower(), "co": g("co")})
    return out
