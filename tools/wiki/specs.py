# Woher die Antwortlisten kommen. Jede Frage: Liste von Quellen.
#   ("wd", WHERE, min. Sprachversionen, Optionen) | ("cat", Sprache, Kategorie, Tiefe) | ("links", Sprache, Seite[, Taxon])
#   ("names", Typen, Filter, min., [nur in Deutschland gebräuchlich]) | ("plates",)
# Optionen: desc = Kurzbeschreibung (de oder en) muss passen, nat = Nationalität in der Beschreibung, neg = darf nicht passen,
#           geo = liegt in Europa, de = deutscher Name nötig (Standard für Deutschland-Fragen), drop = Name darf nicht passen
from wd import EUROPE, GERMANY, values
EU = values("c", EUROPE)
DE = values("c", GERMANY)
def inst(*t): return "VALUES ?t { %s } ?item wdt:P31 ?t ." % " ".join("wd:" + x for x in t)
def instsub(*t): return "VALUES ?t { %s } { ?item wdt:P31 ?t } UNION { ?item wdt:P279 ?t } ." % " ".join("wd:" + x for x in t)
def occ(*o): return "VALUES ?o { %s } ?item wdt:P106 ?o ." % " ".join("wd:" + x for x in o)
def from_(ids, prop="P495"): return values("c", ids) + f" ?item wdt:{prop} ?c ."
def only(ids): return " FILTER NOT EXISTS { ?item wdt:P495 ?o . FILTER(?o NOT IN (%s)) }" % ", ".join("wd:" + i for i in ids)
CHAR = " FILTER EXISTS { ?item wdt:P31/wdt:P279* wd:Q95074 }"
FOOD = " FILTER EXISTS { { ?item wdt:P31/wdt:P279* wd:Q2095 } UNION { ?item wdt:P279+ wd:Q2095 } }"
def origin_de(): return "VALUES ?c { wd:Q183 } { ?item wdt:P495 ?c } UNION { ?item wdt:P17 ?c } ."
def origin_eu(): return EU + " { ?item wdt:P495 ?c } UNION { ?item wdt:P17 ?c } ."
EAST = "Q36 Q159 Q212 Q184 Q213 Q214 Q28 Q218 Q219 Q217 Q37 Q211 Q191 Q403 Q224 Q225 Q236 Q221 Q215 Q15180".split()

NAT_DE = r"deutsch|german"
NONEU = (r"us-amerikan|american|kanadi|canadian|brasilian|brazilian|argentin|mexikan|mexican|australi|japani|japanese|chines|südkorean|korean|"
         r"indisch|indian|uruguay|kolumbian|colombian|chilen|chilean|nigerian|südafrikan|south african|neuseeländ|new zealand|"
         r"liberian|kamerun|cameroon|ivori|ghana|senegal|marokk|moroccan|algeri|tunesi|tunisian|ägypt|egypt|kongo|congo|angola|kenia|kenyan|äthiop|ethiop|"
         r"guine|malisch|malian|togo|benin|gabun|gabon|sambi|zambia|simbabw|zimbabw|sudan|venezol|peruan|peruvian|ecuador|paraguay|bolivi|costa-rican|costa rican|"
         r"costa-ricanisch|jamaika|jamaica|haiti|kuban|cuban|iranisch|iranian|irakisch|iraqi|syrisch|syrian|libanes|lebanese|israel|saudi|katar|qatar|vietnam|"
         r"thailänd|thai\b|philippin|filipino|indonesi|malaysi|pakistan|bangladesch|bangladesh|afghan|vereinigten staaten|united states|lateinamerik|südamerik")
def P(desc, nat=None, neg=None):   # Deutschland-Personen
    return {"desc": desc, "nat": nat, "neg": neg}
def PE(desc, neg=None):            # Europa-Personen: keine Leute aus Übersee
    return {"desc": desc, "neg": NONEU + ("|" + neg if neg else "")}

SPORTS = (r"sportler|spieler|läufer|fahrer|schwimmer|boxer|turner|athlet|springer|ringer|fechter|ruderer|kanut|schütze|reiter|golfer|"
          r"torhüter|biathlet|rodler|bob|segler|sprinter|werfer|trainer|schach|player|athlete|footballer|cyclist|racer|skier|swimmer|chess|"
          r"jockey|judoka|kämpfer|fighter|skater|eisläufer|zehnkämpfer")

SPECS = {
  # ---------- Deutschland ----------
  "autos": [("wd", inst("Q786820") + DE + " ?item wdt:P17 ?c .", 1, {"desc": r"auto|fahrzeug|wagen|car\b|cars|vehicle|motor", "nat": NAT_DE})],
  "flüsse": [("wd", "?item wdt:P31 wd:Q4022 ; wdt:P17 wd:Q183 .", 3)],
  "inseln": [("wd", "?item wdt:P31 wd:Q23442 ; wdt:P17 wd:Q183 .", 1)],
  "berge": [("wd", inst("Q8502", "Q54050") + " ?item wdt:P17 wd:Q183 .", 2, {"neg": r"burg\b|castle|ruine|ruin"})],
  "kompon": [("wd", occ("Q36834") + DE + " ?item wdt:P27 ?c .", 6, P(r"komponist|composer", NAT_DE))],
  "bands": [("wd", inst("Q215380", "Q5741069") + " ?item wdt:P495 wd:Q183 .", 3)],
  "sport": [("wd", "?item wdt:P1532 wd:Q183 ; wdt:P31 wd:Q5 .", 18, P(SPORTS, NAT_DE))],
  "dichter": [("wd", occ("Q36180", "Q49757", "Q6625963", "Q214917") + values("c", GERMANY + ["Q40", "Q39"]) + " ?item wdt:P27 ?c .", 15,
               P(r"schriftsteller|dichter|autor|lyriker|dramatiker|erzähler|writer|poet|novelist|author|playwright", r"deutsch|österreich|schweiz|german|austrian|swiss"))],
  "hamburg": [("cat", "de", "Stadtteil von Hamburg", 0)],
  "berlin": [("cat", "de", "Ortsteil von Berlin", 0), ("cat", "de", "Bezirk von Berlin", 0)],
  "bayern": [("wd", "?item wdt:P31 wd:Q42744322 ; wdt:P131+ wd:Q980 .", 0)],
  "nrw": [("wd", "?item wdt:P31 wd:Q42744322 ; wdt:P131+ wd:Q1198 .", 0)],
  "rammstein": [("wd", inst("Q134556", "Q7366") + " ?item wdt:P175 wd:Q25177 .", 0, {"drop": r"/|'98"})],
  "film": [("wd", "?item wdt:P31 wd:Q11424 . " + DE + " ?item wdt:P495 ?c ." + only(GERMANY), 10)],
  "spiel": [("wd", "?item wdt:P31 wd:Q7889 ; wdt:P495 wd:Q183 ." + only(GERMANY), 2)],
  "rapper": [("wd", occ("Q2252262") + DE + " ?item wdt:P27 ?c .", 2, P(r"rapper|hip-hop|hip hop", NAT_DE))],
  "schlager": [("wd", occ("Q73802176") + DE + " ?item wdt:P27 ?c .", 1, P(r"schlager|sänger|singer|interpret", NAT_DE)),
               ("wd", "?item wdt:P136 wd:Q959583 ; wdt:P31 wd:Q5 . " + DE + " ?item wdt:P27 ?c .", 2, P(r"schlager|sänger|singer|interpret", NAT_DE))],
  "saengerin": [("wd", occ("Q177220") + " ?item wdt:P21 wd:Q6581072 . " + DE + " ?item wdt:P27 ?c .", 6, P(r"sängerin|singer|musikerin|rapperin", NAT_DE))],
  "moderator": [("wd", occ("Q947873") + DE + " ?item wdt:P27 ?c .", 3, P(r"moderator|presenter|host|fernsehjournalist|entertainer", NAT_DE))],
  "comedian": [("wd", occ("Q245068") + DE + " ?item wdt:P27 ?c .", 2, P(r"komiker|comedian|kabarettist|humorist|satiriker|comedy", NAT_DE))],
  "youtuber": [("wd", occ("Q17125263") + " ?item wdt:P27 wd:Q183 .", 1, P(r"youtuber|webvideo|streamer|influencer|let.s player|podcaster", NAT_DE))],
  "schauspiel": [("wd", occ("Q33999", "Q10800557", "Q10798782", "Q2259451") + DE + " ?item wdt:P27 ?c .", 12, P(r"schauspieler|actor|actress", NAT_DE))],
  "zeitung": [("wd", inst("Q11032", "Q41298", "Q1110794") + origin_de(), 2)],
  "sender": [("wd", inst("Q1616075", "Q2001305") + " ?item wdt:P17 wd:Q183 .", 1, {"desc": r"sender|fernseh|kanal|channel|television|\btv\b|rundfunk|programm"})],
  "firmen": [("wd", inst("Q4830453", "Q6881511", "Q891723") + " ?item wdt:P17 wd:Q183 .", 12,
              {"desc": r"unternehmen|hersteller|konzern|company|firma|gesellschaft|verlag|bank|versicherung|kette|händler|brauerei|manufacturer|corporation|retailer|fluggesellschaft|airline|reederei|discounter|publisher",
               "neg": r"automobil|car manufacturer|automaker|autobauer|fußball|football"})],
  "fcb": [("wd", "?item p:P54/ps:P54 wd:Q15789 .", 1, {"desc": r"fußball|football|soccer"})],
  "bvb": [("wd", "?item p:P54/ps:P54 wd:Q41420 .", 1, {"desc": r"fußball|football|soccer"})],
  "btrainer": [("wd", "?club wdt:P118 wd:Q82595 . ?club p:P286/ps:P286 ?item .", 1, {"desc": r"fußball|football|trainer|coach|manager"}),
               ("wd", "?club wdt:P118 wd:Q82595 . ?item wdt:P6087 ?club .", 1, {"desc": r"fußball|football|trainer|coach|manager"})],
  "vogel": [("links", "de", "Liste der Vögel Deutschlands", "Q5113")],
  "tanz": [("wd", instsub("Q11639"), 5), ("wd", "?item wdt:P31 wd:Q201022 .", 3)],
  "sportart": [("wd", instsub("Q349", "Q31629"), 8)],
  "farbe": [("wd", "?item wdt:P31 wd:Q1075 .", 3)],
  "vornamek": [("names", "Q11879590 Q12308941 Q3409032", lambda n: n.startswith("K"), 0, True)],
  "jungenname": [("names", "Q12308941", lambda n: n.startswith("M"), 0, True)],
  "maedchenname": [("names", "Q11879590", lambda n: n.endswith("a"), 5)],
  "weltall": [("wd", "VALUES ?p { wd:Q2 wd:Q111 wd:Q193 wd:Q332 wd:Q324 wd:Q319 wd:Q339 } ?item wdt:P397 ?p .", 3),
              ("wd", inst("Q8928", "Q2199", "Q634"), 8), ("wd", "?item wdt:P31 wd:Q523 .", 25)],
  "dialekt": [("wd", "?item wdt:P31 wd:Q33384 ; wdt:P17 wd:Q183 .", 1)],
  "kennz": [("plates",)],
  "gerichte": [("wd", "?item wdt:P2012 wd:Q47629 ." + FOOD, 1)],
  "kuchen": [("wd", instsub("Q13276", "Q182940", "Q13360264") + " { ?item wdt:P495 wd:Q183 } UNION { ?item wdt:P2012 wd:Q47629 } .", 1)],
  "bier": [("wd", inst("Q15075508", "Q131734") + " ?item wdt:P17 wd:Q183 .", 1, {"desc": r"brauerei|bier|brewery|beer|brau"})],
  "biersorte": [("wd", "?item wdt:P31 wd:Q1998962 .", 2)],
  "edelstein": [("wd", instsub("Q83437"), 4), ("wd", "?item wdt:P31 wd:Q7946 .", 25)],
  # ---------- Wortfragen (Wiktionary) ----------
  "schnee": [("wikt", "anfang", "Schnee")], "bundes": [("wikt", "anfang", "Bundes")], "autowort": [("wikt", "anfang", "Auto")],
  "hauswort": [("wikt", "anfang", "Haus")], "kinderwort": [("wikt", "anfang", "Kinder")], "weihnwort": [("wikt", "anfang", "Weihnachts")],
  "fusswort": [("wikt", "anfang", "Fuß")], "handwort": [("wikt", "anfang", "Hand")], "sonnenwort": [("wikt", "anfang", "Sonnen")],
  "schulwort": [("wikt", "anfang", "Schul")],
  "bahnwort": [("wikt", "ende", "bahn")], "hausende": [("wikt", "ende", "haus")], "mannende": [("wikt", "ende", "mann")],
  "zeugende": [("wikt", "ende", "zeug")], "lingende": [("wikt", "ende", "ling")],
  "kaesewort": [("wikt", "enthält", "käse")], "esszett": [("wikt", "enthält", "ß")],
  "bierreim": [("wikt", "reim", "iːɐ̯")], "hausreim": [("wikt", "reim", "aʊ̯s")], "herzreim": [("wikt", "reim", "ɛʁt͡s")],
  # ---------- Europa ----------
  "eu-fluss": [("wd", "?item wdt:P31 wd:Q4022 . " + EU + " ?item wdt:P17 ?c .", 10, {"geo": True})],
  "eu-berg": [("wd", inst("Q8502", "Q46831") + EU + " ?item wdt:P17 ?c .", 8, {"geo": True})],
  "eu-insel": [("wd", "?item wdt:P31 wd:Q23442 . " + EU + " ?item wdt:P17 ?c .", 8, {"geo": True})],
  "eu-vulkan": [("wd", inst("Q8072", "Q169358", "Q212057", "Q190869", "Q1197120") + EU + " ?item wdt:P17 ?c .", 2, {"geo": True})],
  "eu-grenzfluss": [("wd", "?item wdt:P31 wd:Q4022 . " + values("c", EUROPE) + values("d", EUROPE) + " ?item wdt:P17 ?c, ?d . FILTER(?c != ?d)", 3, {"geo": True})],
  "eu-auto": [("wd", inst("Q786820") + EU + " ?item wdt:P17 ?c .", 2, {"desc": r"auto|fahrzeug|car\b|cars|vehicle|motor|lkw|truck", "neg": NONEU + r"|flugzeug|aircraft"})],
  "eu-motorrad": [("wd", inst("Q15081030") + EU + " ?item wdt:P17 ?c .", 1, {"desc": r"motorrad|motorcycle|moped|roller|scooter|zweirad"})],
  "eu-airline": [("wd", inst("Q46970") + EU + " ?item wdt:P17 ?c .", 2)],
  "eu-mode": [("wd", inst("Q1618899") + EU + " ?item wdt:P17 ?c .", 3)],
  "eu-markt": [("wd", inst("Q18043413") + EU + " ?item wdt:P17 ?c .", 1)],
  "eu-bier": [("wd", inst("Q15075508", "Q131734") + EU + " ?item wdt:P17 ?c .", 3)],
  "eu-zeitung": [("wd", "?item wdt:P31 wd:Q11032 . " + origin_eu(), 6, {"desc": r"zeitung|newspaper|blatt|daily"})],
  "eu-tennis": [("wd", occ("Q10833314") + EU + " ?item wdt:P27 ?c .", 15, PE(r"tennis"))],
  "eu-fussballer": [("wd", occ("Q937857") + EU + " ?item wdt:P27 ?c .", 40, PE(r"fußball|football|soccer"))],
  "eu-torwart": [("wd", "?item wdt:P413 wd:Q201330 . " + EU + " ?item wdt:P27 ?c .", 12, PE(r"torhüter|torwart|goalkeeper|keeper"))],
  "eu-trainer": [("wd", occ("Q628099") + EU + " ?item wdt:P27 ?c .", 20, PE(r"trainer|coach|manager"))],
  "eu-f1fahrer": [("wd", occ("Q10841764") + EU + " ?item wdt:P27 ?c .", 3, PE(r"rennfahrer|racing driver|formel|formula"))],
  "eu-tour": [("wd", occ("Q2309784") + EU + " ?item wdt:P27 ?c .", 15, PE(r"radrennfahrer|radsportler|cyclist|radfahrer|bahnrad"))],
  "eu-winter": [("wd", occ("Q4144610", "Q16029547", "Q13382603", "Q13382608", "Q13219587", "Q10866633") + EU + " ?item wdt:P27 ?c .", 15,
                 PE(r"ski|biathlet|eiskunst|eisschnell|langläufer|rodler|bobfahrer|snowboard|curling|skater|biathlete|kombinierer"))],
  "eu-darts": [("wd", occ("Q18574233", "Q17165321") + EU + " ?item wdt:P27 ?c .", 3, PE(r"dart|snooker"))],
  "eu-ballsport": [("wd", occ("Q3665646", "Q12840545", "Q11774891") + EU + " ?item wdt:P27 ?c .", 20, PE(r"basketball|handball|eishockey|ice hockey"))],
  "eu-boxer": [("wd", occ("Q11338576", "Q11607585") + EU + " ?item wdt:P27 ?c .", 12,
                PE(r"boxer|kampfsport|mma|mixed martial|kickbox|karate|judoka|fighter|ringer|wrestler|taekwondo"))],
  "eu-athlet": [("wd", occ("Q11513337", "Q10843402") + EU + " ?item wdt:P27 ?c .", 25,
                 PE(r"leichtathlet|läufer|sprinter|springer|werfer|schwimmer|athlet|swimmer|runner|hurdler|decathlete|zehnkämpfer|siebenkämpfer|geher|marathon"))],
  "eu-moto": [("wd", occ("Q3014296", "Q10842936", "Q378622") + EU + " ?item wdt:P27 ?c . FILTER NOT EXISTS { ?item wdt:P106 wd:Q10841764 }", 15,
               PE(r"rallye|motorrad|rennfahrer|racing|rally|motorcycle|motorsport"))],
  "eu-kaiser": [("wd", "?item wdt:P39 wd:Q842606 .", 1)],
  "eu-papst": [("wd", "?item wdt:P39 wd:Q19546 .", 1)],
  "eu-heilige": [("wd", "?item wdt:P411 wd:Q43115 .", 25)],
  "eu-mythos": [("wd", "VALUES ?u { wd:Q34726 wd:Q122173 wd:Q128285 } ?item wdt:P1080 ?u ." + CHAR, 3), ("wd", inst("Q22989102", "Q11688446"), 2)],
  "eu-hp": [("wd", "?item wdt:P1080 wd:Q5410773 ." + CHAR, 1)],
  "eu-hdr": [("wd", "VALUES ?u { wd:Q79734 wd:Q142330074 } ?item wdt:P1080 ?u ." + CHAR, 2), ("wd", "VALUES ?w { wd:Q15228 wd:Q74287 } ?item wdt:P1441 ?w ." + CHAR, 1)],
  "eu-schluempfe": [("wd", "{ ?item wdt:P1080 wd:Q11221 } UNION { ?item wdt:P1441 wd:Q11221 } ." + CHAR, 1)],
  "eu-lindgren": [("wd", "?item wdt:P170 wd:Q55767 ." + CHAR, 1)],
  "eu-andersen": [("wd", "?item wdt:P50 wd:Q5673 . FILTER EXISTS { ?item wdt:P31/wdt:P279* wd:Q7725634 }", 2, {"drop": r"bibliogra|fairy tales of|märchen von"})],
  "eu-beatles": [("wd", inst("Q134556", "Q7366") + " ?item wdt:P175 wd:Q1299 .", 0, {"drop": r"/|christmas|medley|record"})],
  "eu-abba": [("wd", inst("Q134556", "Q7366") + " ?item wdt:P175 wd:Q18233 .", 0, {"drop": r"/|\bb/w\b"})],
  "eu-queen": [("wd", inst("Q134556", "Q7366") + " ?item wdt:P175 wd:Q15862 .", 0, {"drop": r"/"})],
  "eu-escsong": [("wd", "?item wdt:P31 wd:Q63481999 .", 0)],
  "eu-hund": [("wd", "?item wdt:P31 wd:Q39367 . " + EU + " ?item wdt:P495 ?c .", 2)],
  "eu-pferd": [("wd", "?item wdt:P31 wd:Q1160573 . " + EU + " ?item wdt:P495 ?c .", 2)],
  "eu-pasta": [("wd", instsub("Q178") + " ?item wdt:P495 wd:Q38 .", 1)],
  "eu-kaese": [("wd", instsub("Q10943") + EU + " ?item wdt:P495 ?c .", 3)],
  "eu-wurst": [("wd", instsub("Q131419") + EU + " ?item wdt:P495 ?c .", 2)],
  "eu-wein": [("wd", "?item wdt:P31 wd:Q958314 . " + EU + " ?item wdt:P495 ?c .", 2)],
  "eu-park": [("wd", inst("Q194195", "Q2416723") + EU + " ?item wdt:P17 ?c .", 3, {"geo": True})],
  "eu-museum": [("wd", inst("Q33506", "Q207694") + EU + " ?item wdt:P17 ?c .", 30, {"desc": r"museum|galerie|gallery|pinakothek"})],
  "eu-stadion": [("wd", inst("Q483110", "Q1076486") + EU + " ?item wdt:P17 ?c .", 15,
                  {"desc": r"stadion|stadium|fußball|football", "neg": r"halle\b|hall\b|amphitheat|eishalle|indoor"})],
  "eu-sprache": [("wd", "?item wdt:P31 wd:Q34770 . " + EU + " ?item wdt:P17 ?c .", 10)],
  "eu-gemaelde": [("wd", "?item wdt:P31 wd:Q3305213 ; wdt:P170 ?a . " + EU + " ?a wdt:P27 ?c .", 15)],
  "eu-essen": [("wd", instsub("Q746549") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 5)],
  "eu-franz": [("wd", instsub("Q746549") + " ?item wdt:P495 wd:Q142 ." + only(["Q142"]), 2)],
  "eu-ital": [("wd", instsub("Q746549") + " ?item wdt:P495 wd:Q38 ." + only(["Q38"]), 2)],
  "eu-tapas": [("wd", instsub("Q746549") + " ?item wdt:P495 wd:Q29 ." + only(["Q29"]), 2)],
  "eu-ost": [("wd", instsub("Q746549") + from_(EAST) + only(EAST), 3)],
  "eu-suppe": [("wd", instsub("Q41415") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 2)],
  "eu-salat": [("wd", instsub("Q9266") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 1)],
  "eu-sosse": [("wd", instsub("Q178359") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 2)],
  "eu-brot": [("wd", instsub("Q7802") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 2)],
  "eu-dessert": [("wd", instsub("Q182940", "Q13276", "Q13360264") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 3)],
  "eu-cocktail": [("wd", instsub("Q134768") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 2)],
  "eu-schnaps": [("wd", instsub("Q178780", "Q56139", "Q1815494") + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 2)],
  "eu-film": [("wd", "?item wdt:P31 wd:Q11424 . " + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 25)],
  "eu-serie": [("wd", "?item wdt:P31 wd:Q5398426 . " + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 10)],
  "eu-spiel": [("wd", "?item wdt:P31 wd:Q7889 . " + EU + " ?item wdt:P495 ?c ." + only(EUROPE), 10)],
  "eu-musik": [("wd", occ("Q177220", "Q639669", "Q488205", "Q36834") + EU + " ?item wdt:P27 ?c .", 45,
                PE(r"musiker|sänger|komponist|rapper|\bdj\b|songwriter|pianist|gitarrist|dirigent|geiger|cellist|singer|composer|musician|conductor|violinist|guitarist|organist")),
               ("wd", inst("Q215380", "Q5741069") + EU + " ?item wdt:P495 ?c .", 15)],
  "eu-saengerin": [("wd", occ("Q177220") + " ?item wdt:P21 wd:Q6581072 . " + EU + " ?item wdt:P27 ?c .", 25, PE(r"sängerin|singer|sopran|vocalist"))],
  "eu-rapper": [("wd", occ("Q2252262") + EU + " ?item wdt:P27 ?c .", 5, PE(r"rapper|hip-hop|hip hop|grime"))],
  "eu-dj": [("wd", occ("Q130857") + EU + " ?item wdt:P27 ?c .", 5, PE(r"\bdj\b|disc|produzent|producer|elektro|electronic|techno|house"))],
  "eu-schauspiel": [("wd", occ("Q33999", "Q10800557", "Q10798782") + EU + " ?item wdt:P27 ?c .", 40, PE(r"schauspieler|actor|actress"))],
  "eu-komiker": [("wd", occ("Q245068") + EU + " ?item wdt:P27 ?c .", 8, PE(r"komiker|comedian|kabarettist|humorist|satiriker|comedy"))],
  "eu-model": [("wd", occ("Q3357567", "Q4610556") + EU + " ?item wdt:P27 ?c .", 15, PE(r"model|mannequin"))],
  "eu-koch": [("wd", occ("Q3499072", "Q156839") + EU + " ?item wdt:P27 ?c .", 5, PE(r"\bkoch\b|köchin|\bchef\b|gastronom|\bcook\b|restaurateur|küchenchef"))],
  "eu-wissenschaft": [("wd", occ("Q901", "Q169470", "Q593644", "Q170790", "Q864503", "Q11063") + EU + " ?item wdt:P27 ?c .", 40,
                       PE(r"physiker|chemiker|mathematiker|biolog|astronom|wissenschaftler|naturforscher|mediziner|physicist|chemist|mathematician|biologist|astronomer|scientist|genetiker|ökonom|economist|informatiker"))],
  "eu-entdecker": [("wd", occ("Q11900058") + EU + " ?item wdt:P27 ?c .", 5,
                    PE(r"entdecker|seefahrer|forschungsreisend|navigator|abenteurer|polarforscher|explorer|seafarer|adventurer|konquistador|conquistador|weltumsegler"))],
  "eu-politiker": [("wd", occ("Q82955") + EU + " ?item wdt:P27 ?c .", 60, PE(r"politiker|politician|staatsmann|statesman|präsident|premierminister|minister|kanzler"))],
  "eu-waehrung": [("wd", "?item wdt:P31 wd:Q8142 . " + EU + " ?item wdt:P17 ?c .", 3)],
}
