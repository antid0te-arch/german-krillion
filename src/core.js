/* Nur auf dem Server: Fragen mit Antworten, Erkennung, Tagesauswahl. Gelangt nie in den Browser. */
const DE_N3 = [].concat(DE_N3_1, DE_N3_2, DE_N3_3, DE_N3_4, DE_N3_5, DE_N3_6, DE_N3_7);
const EU_N3 = [].concat(EU_N3_1, EU_N3_2, EU_N3_3, EU_N3_4, EU_N3_5);
const DE_N4 = [].concat(DE_N4_1, DE_N4_2), EU_N4 = [].concat(typeof EU_N4_1 !== "undefined" ? EU_N4_1 : [], typeof EU_N4_2 !== "undefined" ? EU_N4_2 : [], typeof EU_N4_3 !== "undefined" ? EU_N4_3 : [], typeof EU_N4_4 !== "undefined" ? EU_N4_4 : []);
const ALL_RAW = RAW.concat(typeof RAW_NEU !== "undefined" ? RAW_NEU : [], DE_K.map(q => [q[0], q[1], q[2], q[3]]), DE_N2.map(q => [q[0], q[1], q[2], q[3]]), DE_N3.map(q => [q[0], q[1], q[2], q[3]]), DE_N4.map(q => [q[0], q[1], q[2], q[3]]));
const ALL_EU = EU_Q.concat(EU_K, EU_N2, EU_N3, EU_N4).map(q => [q[0], q[1], q[2], q[3]]);
const EU_EN = Object.fromEntries(EU_Q.concat(EU_K, DE_K, EU_N2).map(q => [q[0], {text: q[4], cat: q[5]}]).concat(Object.entries(Object.assign({}, DE_N2_EN, DE_N3_EN, EU_N2_EN, EU_N3_EN, DE_N4_1_EN, DE_N4_2_EN, typeof EU_N4_EN !== "undefined" ? EU_N4_EN : {})).map(([id, v]) => [id, {text: v[0], cat: v[1]}])));
/* Fragen, die erst ab einem bestimmten Rotationstag in die Tagesfragen kommen (damit bereits gespielte Tage gleich bleiben) */
const NEW_FROM = Object.fromEntries(DE_N2.concat(EU_N2).map(q => [q[0], 1]).concat(DE_N3.concat(EU_N3).map(q => [q[0], 2])).concat(DE_N4.concat(EU_N4).map(q => [q[0], 7])));
const RETIRED = ["amt", "wiesn", "jugend", "firmen", "erfind", "kompon", "dichter",
  // reine Erdkunde-Fragen: nicht im Krillion-Stil
  "staedte", "landeshst", "laender", "kennz", "nachbarn", "hamburg", "berlin", "bayern", "nrw", "ostsee", "ringbahn", "flüsse", "inseln", "berge", "namen", "parteien",
  "eu-hauptstadt", "eu-eu", "eu-euro", "eu-binnen", "eu-millionen", "eu-meer", "eu-fluss", "eu-berg", "eu-insel", "eu-essen"];

const CAT_EN = {"Städte":"Cities","Politik & Länder":"Politics & states","Autobahn":"Autobahn","Landschaft":"Landscape","Reisen":"Travel","Essen":"Food","Trinken":"Drinks","Feiertage":"Holidays","Fußball":"Football","Kultur":"Culture","Musik":"Music","Spieleabend":"Game night","Technik":"Technology","Sprache":"Language","Leute":"People","Amtsstube":"Bureaucracy","Fernsehen":"TV","Sport":"Sport","Wirtschaft":"Business","Natur":"Nature"};
const Q_EN = {
  staedte:"Name a German city with over 100,000 inhabitants.", landeshst:"Name a German state capital.", laender:"Name a German federal state.",
  kanzler:"Name a German chancellor.", autos:"Name a German car brand (past or present).", "flüsse":"Name a river in Germany.",
  inseln:"Name a German island.", berge:"Name a mountain in Germany.", sehens:"Name a sight or landmark in Germany.",
  wurst:"Name a German sausage.", gerichte:"Name a typical German dish.", bier:"Name a German beer brand.",
  suess:"Name a German sweet or candy brand.", weihn:"Name a German Christmas treat.",
  vereine:"Name a club that has played in the Bundesliga.", kompon:"Name a German composer.", bands:"Name a German band.",
  grimm:"Name a character from the Brothers Grimm fairy tales.", spiele:"Name a board or card game from Germany.",
  woerter:"Name a German word that is also used in English.", namen:"Name one of the 100 most common German surnames.",
  kennz:"Name a German licence plate code (e.g. HH).", nachbarn:"Name a country that borders Germany.", parteien:"Name a party that sits or sat in the Bundestag.",
  brot:"Name a German type of bread or bread roll.", kaese:"Name a cheese from Germany.", tv:"Name a German TV show or series.",
  sport:"Name a German athlete.", brauch:"Name a German holiday or tradition.",
  dichter:"Name a German-language writer.", wald:"Name an animal that lives in German forests.",
  wm2014:"Name a player from Germany's 2014 World Cup winning squad.", praes:"Name a German Federal President.",
  hamburg:"Name a district of Hamburg.", berlin:"Name a Berlin borough or neighbourhood.", ringbahn:"Name a station on Berlin's Ringbahn.",
  bayern:"Name a town or city in Bavaria.", nrw:"Name a town or city in North Rhine-Westphalia.", ostsee:"Name a place on Germany's Baltic coast.",
  rammstein:"Name a Rammstein song.", ritter:"Name a Ritter Sport flavour.", haribo:"Name a Haribo product.",
  tatort:"Name a city or region where a 'Tatort' episode is set.", dax:"Name a company that is or was in the DAX.",
  bierreim:"Name a German word that rhymes with „Bier“.", schnee:"Name a German word that starts with „Schnee“.",
  doener:"Name something that goes in or on a döner kebab.", karneval:"Name a word from German carnival."
};
const EXTRA_ALIASES = {
  staedte: {"München":"Munich","Köln":"Cologne","Nürnberg":"Nuremberg","Hannover":"Hanover","Braunschweig":"Brunswick"},
  landeshst: {"München":"Munich","Hannover":"Hanover"},
  laender: {"Bayern":"Bavaria","Sachsen":"Saxony","Hessen":"Hesse","Niedersachsen":"Lower Saxony","Thüringen":"Thuringia","Nordrhein-Westfalen":"North Rhine-Westphalia","Rheinland-Pfalz":"Rhineland-Palatinate","Sachsen-Anhalt":"Saxony-Anhalt","Mecklenburg-Vorpommern":"Mecklenburg-Western Pomerania"},
  nachbarn: {"Frankreich":"France","Österreich":"Austria","Schweiz":"Switzerland","Polen":"Poland","Niederlande":"Netherlands|The Netherlands","Dänemark":"Denmark","Belgien":"Belgium","Tschechien":"Czech Republic|Czechia","Luxemburg":"Luxembourg"},
  "flüsse": {"Donau":"Danube","Rhein":"Rhine","Mosel":"Moselle"},
  sehens: {"Kölner Dom":"Cologne Cathedral","Brandenburger Tor":"Brandenburg Gate","Berliner Mauer":"Berlin Wall"},
  gerichte: {"Brezel":"Pretzel","Knödel":"Dumplings","Kartoffelsalat":"Potato salad","Schweinshaxe":"Pork knuckle","Kartoffelpuffer":"Potato pancakes"},
  vereine: {"Bayern München":"Bayern Munich"},
  bayern: {"München":"Munich","Nürnberg":"Nuremberg"}, nrw: {"Köln":"Cologne"},
  "fr-stadt": {"Straßburg":"Strasbourg","Dünkirchen":"Dunkirk"},
  "fr-essen": {"Escargots":"Snails","Froschschenkel":"Frog legs|Frogs legs","Zwiebelsuppe":"Onion soup|French onion soup"},
  "it-stadt": {"Rom":"Rome","Mailand":"Milan","Venedig":"Venice","Neapel":"Naples","Florenz":"Florence","Genua":"Genoa","Syrakus":"Syracuse"},
  "it-essen": {"Gelato":"Ice cream"}, "it-fussball": {"Inter Mailand":"Inter Milan","AS Rom":"AS Roma"},
  "es-essen": {"Serranoschinken":"Ham|Serrano ham"},
  "pt-stadt": {"Lissabon":"Lisbon"}, "pt-essen": {"Sardinen":"Sardines","Bacalhau":"Cod|Salt cod","Portwein":"Port wine"},
  "pt-fussball": {"Sporting Lissabon":"Sporting Lisbon|Sporting CP"},
  "nl-stadt": {"Den Haag":"The Hague|Hague"}, "nl-essen": {"Pommes":"Fries|French fries","Hering":"Herring","Pannenkoeken":"Pancakes","Drop":"Liquorice|Licorice"},
  "at-stadt": {"Wien":"Vienna"}, "at-essen": {"Apfelstrudel":"Apple strudel","Gulasch":"Goulash","Knödel":"Dumplings"},
  "ch-stadt": {"Genf":"Geneva","Luzern":"Lucerne"}, "ch-essen": {"Käsefondue":"Cheese fondue","Schweizer Schokolade":"Swiss chocolate"},
  "be-stadt": {"Brüssel":"Brussels","Brügge":"Bruges","Antwerpen":"Antwerp","Gent":"Ghent","Ostende":"Ostend"},
  "be-essen": {"Pommes":"Fries|French fries|Chips","Waffeln":"Waffles","Pralinen":"Chocolate|Pralines","Muscheln":"Mussels"},
  "be-fussball": {"FC Brügge":"Club Brugge|Bruges","Standard Lüttich":"Standard Liege"},
  "gr-stadt": {"Athen":"Athens","Korfu":"Corfu","Rhodos":"Rhodes","Korinth":"Corinth","Piräus":"Piraeus"},
  "gr-essen": {"Bauernsalat":"Greek salad","Oliven":"Olives"}, "gr-fussball": {"Olympiakos Piräus":"Olympiacos","AEK Athen":"AEK Athens"},
  "pl-stadt": {"Warschau":"Warsaw","Krakau":"Krakow|Cracow"}, "pl-essen": {"Pierogi":"Dumplings","Wodka":"Vodka"},
  "pl-fussball": {"Legia Warschau":"Legia Warsaw","Lech Posen":"Lech Poznan","Wisła Krakau":"Wisla Krakow"},
  "cz-essen": {"Knödel":"Dumplings","Gulasch":"Goulash","Pilsner":"Beer|Pilsner Urquell"},
  "dk-essen": {"Plundergebäck":"Danish|Pastry","Frikadeller":"Meatballs","Kanelsnegl":"Cinnamon roll|Cinnamon bun"},
  "se-essen": {"Köttbullar":"Meatballs|Swedish meatballs","Zimtschnecke":"Cinnamon bun|Cinnamon roll","Knäckebrot":"Crispbread"},
  "hu-essen": {"Gulasch":"Goulash","Paprikahuhn":"Chicken paprikash"},
  "ie-essen": {"Irish Stew":"Stew","Whiskey":"Whisky"}
};
const countryOfQ = {};
const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
const cName = (c, lang) => lang === "en" ? (c.short || c.en).replace(/^the /, "") : c.de;
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 99;
  let prev = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return 99;
    prev = cur;
  }
  return prev[b.length];
}
const QUESTIONS = ALL_RAW.concat(ALL_EU).map(([id, text, cat, list0]) => {
  const list = typeof EXTRA !== "undefined" && EXTRA[id] ? list0 + "," + EXTRA[id] : list0;
  const seen = new Set();
  const answers = [];
  list.split(",").forEach(entry => {
    const i = entry.lastIndexOf(":");
    const names = entry.slice(0, i).split("|").map(s => s.trim()).filter(Boolean);
    if (!names.length || seen.has(names[0])) return;
    seen.add(names[0]);
    const keys = new Set();
    names.forEach(n => { keys.add(norm(n)); keys.add(norm2(n)); });
    const words = new Set();
    names.forEach(n => n.split(/[\s\-/]+/).forEach(w => { const k = norm(w); if (k.length >= 5) words.add(k); }));
    answers.push({ name: names[0], keys: Array.from(keys).filter(Boolean), words: Array.from(words), p: parseFloat(entry.slice(i + 1)) });
  });
  return { id, text, cat, answers };
});
/* Europa-Fragen: deutsche Antworten zählen auch. Antworten der passenden Deutschland-Frage werden übernommen
   (etwas seltener gewertet, weil im Europa-Vergleich mehr Auswahl besteht). */
const EU_DE_MERGE = {"eu-wurst": ["wurst"], "eu-brot": ["brot"], "eu-saengerin": ["saengerin"], "eu-brettspiel": ["spiele"], "eu-markt": ["markt"],
  "eu-bier": ["bier"], "eu-politiker": ["kanzler", "praes"], "eu-rapper": ["rapper"], "eu-zeitung": ["zeitung"], "eu-komiker": ["comedian"],
  "eu-verein": ["vereine"], "eu-schauspiel": ["schauspiel"], "eu-musik": ["bands"],
  "eu-serie": ["tv"], "eu-film": ["film"], "eu-spiel": ["spiel"], "eu-auto": ["autos"], "eu-tech": ["geraete"], "eu-schnaps": ["dschnaps"],
  "eu-wein": ["wein"], "eu-limo": ["limo"], "eu-xmasfood": ["weihn"], "eu-dessert": ["kuchen"], "eu-fussballer": ["wm2014"], "eu-trainer": ["btrainer"],
  "eu-kaese": ["kaese"], "eu-suess": ["suess"], "eu-lebensmittel": ["suess"], "eu-comic": ["kinderbuch"], "eu-cocktail": ["cocktail"]};
(function mergeGerman() {
  const by = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
  Object.entries(EU_DE_MERGE).forEach(([eu, des]) => {
    const q = by[eu]; if (!q) return;
    const have = new Set(q.answers.flatMap(a => a.keys));
    des.forEach(de => (by[de] ? by[de].answers : []).forEach(a => {
      if (a.keys.some(k => have.has(k))) return;
      q.answers.push(Object.assign({}, a, { p: Math.round(a.p * 0.6 * 100) / 100 }));
      a.keys.forEach(k => have.add(k));
    }));
  });
})();
const QBYID = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
Object.keys(EXTRA_ALIASES).forEach(id => {
  const q = QBYID[id]; if (!q) return;
  Object.keys(EXTRA_ALIASES[id]).forEach(name => {
    const a = q.answers.find(x => x.name === name || x.name.startsWith(name));
    if (a) EXTRA_ALIASES[id][name].split("|").forEach(al => a.keys.push(norm(al)));
  });
});
const DE_IDS = ALL_RAW.map(r => r[0]).filter(id => !RETIRED.includes(id));
function qText(q, lang) {
  if (EU_EN[q.id]) return lang === "en" ? EU_EN[q.id].text : q.text;
  const cc = countryOfQ[q.id];
  if (cc) {
    const c = CBY[cc], type = q.id.split("-")[1];
    if (lang === "en") return {stadt: "Name a city or town in " + c.en + ".", essen: "Name a dish, food or drink from " + c.en + ".", fussball: "Name a football club from " + c.en + "."}[type];
    return {stadt: "Nenne eine Stadt " + c.inDe + ".", essen: "Nenne ein Essen oder Getränk " + c.ausDe + ".", fussball: "Nenne einen Fußballverein " + c.ausDe + "."}[type];
  }
  return lang === "en" ? (Q_EN[q.id] || q.text) : q.text;
}
function qCat(q, lang) {
  if (EU_EN[q.id]) return lang === "en" ? EU_EN[q.id].cat : q.cat;
  const cc = countryOfQ[q.id];
  if (cc) return capFirst(cName(CBY[cc], lang));
  return lang === "en" ? (CAT_EN[q.cat] || q.cat) : q.cat;
}
/* Seltene Zusatzantworten aus Wikidata/Wikipedia (src/data-wiki.js): erst beim ersten Bedarf einlesen.
   Sie ergänzen nur, was noch fehlt, und verdrängen nie eine Antwort aus der eigenen Liste. */
function addWiki(q) {
  if (q.wikiDone) return; q.wikiDone = true;
  const raw = typeof WIKI !== "undefined" && WIKI[q.id]; if (!raw) return;
  const have = new Set(q.answers.flatMap(a => a.keys));
  raw.split(",").forEach(entry => {
    const i = entry.lastIndexOf(":"); if (i < 1) return;
    const names = entry.slice(0, i).split("|").map(x => x.trim()).filter(Boolean);
    if (!names.length) return;
    const keys = new Set(); names.forEach(nm => { keys.add(norm(nm)); keys.add(norm2(nm)); }); keys.delete("");
    if (!keys.size || [...keys].some(k => have.has(k))) return;
    const parts = names[0].split(/[\s\-/]+/), last = norm(parts[parts.length - 1]);
    const words = parts.length > 1 && last.length >= 5 ? [last] : [];
    keys.forEach(k => have.add(k));
    // Seltenheit: in tools/wiki/gen.py aus der Bekanntheit geschätzt (Zahl der Wikipedia-Sprachversionen)
    q.answers.push({ name: names[0], keys: [...keys], words, p: parseFloat(entry.slice(i + 1)) || 0.2, wiki: true });
  });
}
/* Häufige Vornamen: Ein bloßer Vorname soll nicht über einen gleichlautenden Nachnamen als Nischenantwort zählen */
let _first = null;
function firstNames() {
  if (_first) return _first;
  _first = new Set(("thomas michael peter andreas stefan klaus hans daniel martin christian alexander markus jan tobias florian sebastian " +
    "matthias frank juergen uwe wolfgang werner dieter manfred guenter horst karl heinz paul max felix lukas leon jonas tim tom david simon " +
    "anna maria julia laura sarah lisa lena katharina andrea sabine petra monika susanne claudia nicole stefanie christina melanie sandra " +
    "eva emma mia hannah sophie marie lea johanna elena nina jana kim robert richard walter kurt otto ernst friedrich wilhelm georg johann " +
    "joseph josef franz ludwig heinrich hermann jacob jakob philipp oliver patrick kevin marco mario luca george james john william henry " +
    "charles louis pierre jean carlos jose antonio francesco giovanni ivan sergei").split(" "));
  ["vornamek", "jungenname", "maedchenname"].forEach(id => (QBYID[id] ? QBYID[id].answers : []).forEach(a => { if (!a.wiki) a.keys.forEach(k => _first.add(k)); }));
  return _first;
}
/* Wörter aus dem Fragetext (z. B. „König“, „Weihnachts“): allein eingegeben sind sie keine Antwort */
function qWordSet(q) {
  if (!q._qw) { q._qw = new Set(); [q.text, (EU_EN[q.id] || {}).text || "", Q_EN[q.id] || ""].join(" ").split(/[\s„“"',.:;!?()\-/]+/).forEach(w => { const k = norm(w); if (k.length >= 4) { q._qw.add(k); if (k.endsWith("e")) q._qw.add(k.slice(0, -1)); } }); }
  return q._qw;
}
/* Erkennung: exakt → ganzes Wort → Anfang (halb geschrieben) → Tippfehler. Bei Mehrdeutigkeit gewinnt die häufigere Antwort. */
/* Bei Reim- und Wortfragen zählt das Grundwort selbst nicht (sonst wäre „Bier“ per Tippfehler-Toleranz „hier“) */
const BASE_WORD = {bierreim: "bier", hausreim: "haus", herzreim: "herz", schnee: "schnee", bundes: "bundes", autowort: "auto", hauswort: "haus",
  kinderwort: "kinder", weihnwort: "weihnachts", fusswort: "fuss", handwort: "hand", sonnenwort: "sonnen", schulwort: "schul", bahnwort: "bahn",
  hausende: "haus", mannende: "mann", zeugende: "zeug", lingende: "ling", kaesewort: "kaese"};
function match(q, input) {
  addWiki(q);
  const n = norm(input), n2 = norm2(input);
  if (!n) return null;
  if (BASE_WORD[q.id] && (n === BASE_WORD[q.id] || n2 === BASE_WORD[q.id])) return null;
  // bei Gleichstand gewinnt die eigene Liste, dann die häufigere Antwort
  const best = list => list.length ? list.sort((a, b) => (!!a.wiki - !!b.wiki) || b.p - a.p)[0] : null;
  let hit = q.answers.filter(a => a.keys.includes(n) || a.keys.includes(n2));
  if (hit.length) return best(hit);
  const qWords = qWordSet(q);
  if (n.length >= 4 && !qWords.has(n)) {
    // erst die eigene Liste (ganzes Wort, dann halb geschrieben), danach Nachnamen/Kernwörter der Zusatzliste
    hit = q.answers.filter(a => !a.wiki && a.words.includes(n));
    if (hit.length) return best(hit);
    hit = q.answers.filter(a => !a.wiki && a.keys.some(k => k.length > n.length && k.startsWith(n) && n.length >= Math.max(4, Math.ceil(k.length * .45))));
    if (hit.length) return best(hit);
    if (!firstNames().has(n)) {
      hit = q.answers.filter(a => a.wiki && a.words.includes(n));
      if (hit.length) return best(hit);
    }
  }
  if (n.length < 4 || qWords.has(n)) return null;
  const allowedOwn = k => k.length >= 13 ? 3 : k.length >= 8 ? 2 : 1;
  let found = [], bestD = 99;
  for (const a of q.answers) for (const k of a.keys.concat(a.words)) {
    if (k.length < 4) continue;
    const lim = a.wiki ? (k.length >= 10 ? 1 : 0) : allowedOwn(k);
    if (!lim) continue;
    const d = Math.min(lev(n, k, lim), lev(n2, k, lim));
    if (d <= lim) { if (d < bestD) { bestD = d; found = [a]; } else if (d === bestD && !found.includes(a)) found.push(a); }
  }
  return best(found);
}

const EU_IDS = ALL_EU.map(q => q[0]).filter(id => !RETIRED.includes(id));
/* Tagesfragen ohne Wiederholung: Jeden Tag kommen die 7 Fragen dran, die am längsten nicht gefragt wurden.
   So kommt keine Frage zwei Tage hintereinander, und jede erst wieder, wenn der ganze Katalog durch ist. */
const ROT_START = "2026-11-29";
const dayNo = d => Math.round((Date.parse(d + "T00:00:00Z") - Date.parse(ROT_START + "T00:00:00Z")) / 864e5);
// Was vor der Umstellung schon dran war (alte Auslosung), damit es nicht direkt wiederkommt
// chronologisch, älteste zuerst: 28.11., 29.11. (alte Auslosung), 29.11. (erste Rotation)
const HISTORY = {
  de: [["bands","landeshst","staedte","woerter","kompon","haribo","doener"], ["bierreim","berlin","kompon","vereine","berge","grimm","laender"], ["schnee","autos","sehens","suess","gerichte","praes","hamburg"]],
  eu: [["eu-insel","eu-berg","eu-millionen","eu-f1","eu-mode","eu-cl","eu-essen"], ["eu-f1","eu-cl","eu-hauptstadt","eu-auto","eu-eu","eu-esc","eu-mode"], ["eu-fluss","eu-euro","eu-vulkan","eu-bauwerk","eu-kreuz","eu-tier","eu-sprache"]]
};
/* Themengruppen: Fragen mit ähnlichem Thema (auch zwischen Deutschland und Europa) kommen nie am selben Tag
   und nie an zwei Tagen hintereinander. Eine Frage kann in mehreren Gruppen sein. */
const TOPICS = [
  ["suess", "ritter", "haribo", "eu-suess", "eu-lebensmittel", "knabber"],
  ["kuchen", "weihn", "eu-dessert", "baeckerei"],
  ["weihn", "wmarkt", "eu-geschenk", "kinderlied", "eu-xmasfood", "eu-xmasfilm", "weihnwort"],
  ["brauch", "karneval", "silvester", "eu-fest", "ostern", "kostuem"],
  ["autos", "eu-auto", "eu-automodell", "autoteil", "fahrschule", "eu-motorrad"],
  ["eu-f1", "eu-f1fahrer", "eu-moto"],
  ["vereine", "wm2014", "btrainer", "eu-cl", "eu-fussballer", "eu-verein", "fussballwort", "fcb", "bvb", "stadion", "eu-torwart", "eu-trainer", "eu-stadion", "eu-spitzname", "eu-liga"],
  ["sport", "eu-tennis", "eu-f1fahrer", "sportart", "wintersport", "eu-tour", "eu-winter", "eu-darts", "eu-ballsport", "eu-boxer", "eu-athlet", "eu-sporterfind", "eu-sportevent", "eu-moto"],
  ["film", "eu-film", "schauspiel", "eu-schauspiel", "eu-bond", "eu-xmasfilm"],
  ["tv", "eu-serie", "sender", "moderator", "comedian", "youtuber", "quizshow", "reality", "eu-tvformat", "eu-kinderserie", "eu-komiker", "eu-detektiv"],
  ["spiel", "eu-spiel", "eu-gamefigur"],
  ["spiele", "kigeb", "karten", "eu-brettspiel", "spielzeug", "eu-spielzeug"],
  ["kohl", "eu-kohl", "gerichte", "kartoffel", "eu-kartoffel", "suppe", "eu-suppe", "mensa", "schnitzel"],
  ["kaese", "eu-kaese", "milch"],
  ["bier", "biersorte", "eu-schnaps", "limo", "cocktail", "eu-cocktail", "dschnaps", "wein", "eu-wein", "eu-bier", "eu-limo"],
  ["kaffee", "eu-kaffee", "tee"],
  ["bands", "rammstein", "rapper", "schlager", "eu-musik", "eu-escsong", "eu-esc", "kinderlied", "saengerin", "helene", "ndw", "partyhit", "eu-saengerin", "eu-ukband", "eu-beatles", "eu-abba", "eu-queen", "eu-dj", "eu-rapper", "eu-sommerhit", "eu-musical"],
  ["blaskapelle", "eu-instrument"],
  ["koenig", "eu-royal", "eu-kaiser", "mittelalter"],
  ["kanzler", "praes", "eu-politiker"],
  ["bibel", "eu-papst", "eu-heilige"],
  ["kinderbuch", "eu-comic", "grimm", "bibi", "hoerspiel", "eu-lindgren", "eu-asterix", "eu-schluempfe"],
  ["grimm", "eu-andersen", "eu-disney", "eu-fabelwesen", "eu-mythos"],
  ["eu-hp", "eu-hdr", "eu-zauberer", "eu-boese", "eu-bond"],
  ["kleidmarke", "eu-mode", "eu-luxus", "eu-sportmarke", "eu-uhr", "kleidung", "eu-tracht", "eu-kosmetik"],
  ["geraete", "eu-tech", "dax"],
  ["markt", "kette", "eu-markt"],
  ["wald", "vogel", "eu-tier", "eu-hund", "bauernhof", "insekt", "zoo", "haustier", "dino", "eu-wildtier", "eu-pferd"],
  ["schnee", "bundes", "autowort", "hauswort", "bahnwort", "woerter", "kinderwort", "weihnwort", "hausende", "fusswort", "handwort", "sonnenwort", "mannende", "zeugende", "kaesewort", "hausreim", "herzreim", "esszett", "schulwort", "lingende", "bierreim", "eu-anglizismus", "eu-franzwort", "eu-itwort"],
  ["vornamek", "maedchenname", "jungenname", "tiername", "kosename"],
  ["fach", "federmappe"],
  ["wurst", "grill", "broetchen", "eu-wurst"],
  ["brot", "eu-brot", "baeckerei", "broetchen"],
  ["sehens", "eu-bauwerk", "eu-museum", "eu-gemaelde"],
  ["kirmes", "eu-park", "zirkus"],
  ["dialekt", "eu-sprache", "eu-hallo"],
  ["bayerisch", "eu-skandi", "eu-nl", "eu-it", "eu-fr", "eu-uk", "eu-alpen", "eu-es"],
  ["eu-franz", "eu-tapas", "eu-griech", "eu-brit", "eu-ital", "eu-ost", "eu-pizza", "pizza", "eu-pasta", "eu-streetfood", "doener", "eu-fruehstueck", "eu-salat", "eu-sosse", "sosse"],
  ["herbst", "winter", "wetter"],
  ["strand", "camping", "freibad", "koffer"],
  ["moebel", "kueche", "bad", "keller", "haushalt", "kuehlschrank", "eu-ikea", "werkzeug", "flohmarkt"],
  ["farbe", "rot", "gelb"],
  ["koerper", "hausmittel", "gefuehl"],
  ["weltall", "eu-wissenschaft"],
  ["eu-entdecker", "eu-schiff"],
  ["zeitung", "eu-zeitung", "sender"],
  ["gemuese", "obst", "gruen"],
  ["fisch", "eu-seafood"],
  ["tanz", "eu-tanz"],
  ["db", "eu-bahn", "verkehr"],
  ["eu-model", "eu-koch"],
  // ab 06.12.2026 neu dazugekommen
  ["eu-griechenland", "eu-polen", "eu-portugal", "eu-irland", "eu-tschechien", "eu-belgien", "eu-kroatien", "eu-ungarn", "eu-schottland", "eu-island"],
  ["eu-paris", "eu-rom", "eu-london", "eu-barcelona", "eu-wien", "eu-prag", "eu-amsterdam", "eu-venedig", "eu-athen", "eu-strasse"],
  ["eu-portugiesisch", "eu-polnisch", "eu-oesterreich", "eu-schweiz-essen", "eu-skandi-essen", "eu-balkan"],
  ["eu-markenland", "eu-markenit", "eu-markeuk", "eu-markees", "eu-markeskandi", "eu-markech", "marke"],
  ["eu-frvorname", "eu-itvorname", "eu-nachname"],
  ["eu-frsong", "eu-itsong", "eu-boyband", "deutschsong", "popstar"],
  ["eu-insel-urlaub", "eu-kuestenort", "eu-skigebiet", "eu-kreuzfahrt", "eu-souvenir"],
  ["eu-buch", "eu-autor", "eu-shakespeare"],
  ["eu-antike", "eu-roemer", "eu-sage"],
  ["eu-maler", "eu-komponist", "eu-oper"],
  ["eu-burg", "eu-kirche", "eu-statue", "burg"],
  ["eu-got", "eu-doctor", "eu-mrbean"],
  ["achtziger", "neunziger", "ddr"],
  ["wuestentier", "afrikatier", "reptil"],
  ["bahnhof", "flughafen", "eu-bahnhof"],
  ["sommer", "fruehling"],
  ["feuerwehr", "polizei"]
];
const TOPIC_OF = {};
TOPICS.forEach((g, i) => g.forEach(id => (TOPIC_OF[id] = TOPIC_OF[id] || []).push(i)));
const topicsOf = id => TOPIC_OF[id] || ["solo:" + id];
const MIN_GAP = {de: 14, eu: 12}; // bis 03.12.2026: eine Frage kommt frühestens nach so vielen Tagen wieder
/* Ab 06.12.2026 gilt hart: Eine Frage, die in Deutschland ODER Europa dran war, kommt 30 Tage lang in keinem der beiden Modi wieder.
   Verwandte Fragen (z. B. „deutsche Biermarke“ und „Biermarke aus Europa“) zählen als dieselbe Frage. Diese Regel wird nie gelockert. */
const GAP_RULE_FROM = 7, HARD_GAP = 30;   // Tag 7 = 06.12.2026
const TOPIC_RULE_FROM = 2; // ab 01.12.2026 (die Tage davor wurden schon gespielt und bleiben unverändert)
const rotCache = {};
/* Fragenfamilien: Europa-Frage und ihre deutsche Entsprechung (EU_DE_MERGE) gelten als eine Frage */
/* zusätzlich: sehr ähnliche Fragen, die nur für die 30-Tage-Regel als eine Frage zählen (Antworten werden nicht geteilt) */
const FAMILY_ONLY = {"eu-hund": ["hunderasse"], "eu-wissenschaft": ["eu-entdeckung"], "eu-hauptstadt": ["eu-weltstadt"], "eu-gemaelde": ["eu-maler"], "eu-fest": ["eu-tracht-fest"]};
let _fam = null;
function famOf(id) {
  if (!_fam) {
    _fam = {};
    Object.entries(EU_DE_MERGE).concat(Object.entries(FAMILY_ONLY)).forEach(([eu, des]) => des.forEach(de => {
      const a = _fam[eu] || eu, b = _fam[de] || de, root = a < b ? a : b;
      Object.keys(_fam).forEach(k => { if (_fam[k] === a || _fam[k] === b) _fam[k] = root; });
      _fam[eu] = root; _fam[de] = root;
    }));
  }
  return _fam[id] || id;
}
function rotationBoth(date) {
  if (rotCache[date]) return rotCache[date];
  const ids = {de: DE_IDS, eu: EU_IDS}, last = {de: {}, eu: {}};
  ["de", "eu"].forEach(m => { ids[m].forEach(id => { last[m][id] = -1e9; }); HISTORY[m].forEach((day, i) => day.forEach(id => { if (id in last[m]) last[m][id] = i - HISTORY[m].length; })); });
  const n = Math.max(0, dayNo(date));
  const famLast = {};
  ["de", "eu"].forEach(m => ids[m].forEach(id => { const f = famOf(id); famLast[f] = Math.max(famLast[f] ?? -1e9, last[m][id]); }));
  let pick = {de: [], eu: []}, prevTopics = new Set();
  for (let d = 0; d <= n; d++) {
    const used = new Set(), today = {de: [], eu: []}, orders = {}, famToday = new Set();
    ["de", "eu"].forEach(m => {
      const rand = seeded("vollgas-rot-" + m + "-" + d);
      orders[m] = ids[m].map(id => [id, last[m][id], rand(), m]).filter(x => (NEW_FROM[x[0]] || 0) <= d).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    });
    if (d < TOPIC_RULE_FROM) ["de", "eu"].forEach(m => { today[m] = orders[m].slice(0, 7).map(x => x[0]); });
    else {
      // beide Modi gemeinsam: wer am längsten nicht dran war, kommt zuerst, egal aus welchem Modus
      // ab der 30-Tage-Regel zieht Europa zuerst (kleinerer Fragenpool), damit Deutschland ihm keine gemeinsamen Themen wegnimmt
      const all = d >= GAP_RULE_FROM ? orders.eu.concat(orders.de) : orders.de.concat(orders.eu).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
      for (const level of [2, 1, 0]) { // 2: alle Regeln, 1: ohne Mindestabstand, 0: Notfall (nur gleiches Thema am selben Tag verboten)
        for (const [id, , , m] of all) {
          if (today[m].length >= 7 || today[m].includes(id)) continue;
          const tp = topicsOf(id);
          if (tp.some(t => used.has(t))) continue;
          if (level >= 1 && tp.some(t => prevTopics.has(t))) continue;
          if (d >= GAP_RULE_FROM) { if (d - famLast[famOf(id)] < HARD_GAP || famToday.has(famOf(id))) continue; }
          else if (level >= 2 && d - last[m][id] < MIN_GAP[m]) continue;
          today[m].push(id); tp.forEach(t => used.add(t)); famToday.add(famOf(id));
        }
        if (today.de.length >= 7 && today.eu.length >= 7) break;
      }
    }
    ["de", "eu"].forEach(m => today[m].forEach(id => { last[m][id] = d; famLast[famOf(id)] = d; }));
    pick = today;
    prevTopics = new Set(today.de.concat(today.eu).flatMap(topicsOf));
  }
  const res = {de: shuffle(pick.de, seeded("vollgas-order-de-" + date)), eu: shuffle(pick.eu, seeded("vollgas-order-eu-" + date))};
  rotCache[date] = res;
  return res;
}
function rotation(ids, mode, date) { return rotationBoth(date)[mode]; }
const pickDe = rand => ({ qids: shuffle(DE_IDS, rand).slice(0, 7), places: null });
function pickEu(rand) {
  const cs = shuffle(COUNTRIES, rand).slice(0, 7);
  return { qids: shuffle(EU_IDS, rand).slice(0, 7), places: cs.map(c => c.code) };
}

/* ---------- Server-Helfer ---------- */
const dayKeyOf = (mode, date) => mode === "eu" ? "eu-" + date : date;
function dailyOf(mode, date) {
  const qids = rotationBoth(date)[mode];
  return { qids, places: mode === "eu" ? shuffle(COUNTRIES, seeded("vollgas-eu-places-" + date)).slice(0, 7).map(c => c.code) : null };
}
/* Endlos-Modus: Stapel liegt beim Spieler auf dem Server. Die heutigen Tagesfragen kommen dort nie dran. */
const INF_N = 6;
function drawInf(deck0, last0, exclude) {
  const pool = DE_IDS.concat(EU_IDS).filter(id => !exclude.has(id));
  let deck = (deck0 || []).filter(id => pool.includes(id));
  if (deck.length < INF_N) {
    const last = last0 || [];
    const fresh = shuffle(pool.filter(id => !deck.includes(id)), Math.random);
    fresh.sort((a, b) => (last.includes(a) ? 1 : 0) - (last.includes(b) ? 1 : 0));
    deck = deck.concat(fresh);
  }
  const qids = [], used = new Set();
  for (const id of deck) { if (qids.length >= INF_N) break; const tp = topicsOf(id); if (tp.some(t => used.has(t))) continue; qids.push(id); tp.forEach(t => used.add(t)); }
  for (const id of deck) { if (qids.length >= INF_N) break; if (!qids.includes(id)) qids.push(id); }
  const cs = shuffle(COUNTRIES.filter(c => c.code !== "de"), Math.random);
  return { qids, places: qids.map((id, i) => id.startsWith("eu-") ? cs[i % cs.length].code : null), deck: deck.filter(id => !qids.includes(id)) };
}
/* Was der Browser über eine Frage erfährt: nur Text und Kategorie, keine Antworten */
const publicQ = id => { const q = QBYID[id]; return { id, de: { text: qText(q, "de"), cat: qCat(q, "de") }, en: { text: qText(q, "en"), cat: qCat(q, "en") } }; };
const topAnswer = id => { const q = QBYID[id]; return q.answers.filter(a => !a.wiki).sort((x, y) => y.p - x.p)[0] || q.answers[0]; };
