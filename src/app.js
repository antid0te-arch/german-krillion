(function () {
"use strict";
const CFG = (typeof window.VOLLGAS_CONFIG === "object" && window.VOLLGAS_CONFIG) || {};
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

/* ---------- Texte ---------- */
const I18N = {
de: {
  sub_de: "Deutschland", sub_eu: "Europa", sub_inf: "Endlos", modeInfTitle: "Endlos", modeInfSub: "Alle Fragen aus Deutschland und Europa gemischt. 6 Fragen pro Runde, so oft du willst, und jede Runde bringt neue Fragen.", modeInfLang: "Zählt nicht für die Tageswertung", infHead: "Fahren, bis der Tank leer ist.", infIntro: "Im Endlos-Modus gibt es keine Tagesgrenze. Jede Runde hat 6 Fragen aus allen Kategorien, und eine Frage kommt erst wieder, wenn du alle anderen gesehen hast.", again: "Nochmal fahren", record: "Dein Rekord im Endlos-Modus: {km} km", newRecord: "Neuer Rekord!", infLeft: "Noch {n} neue Fragen, bevor neu gemischt wird.", mInf: "Endlos", sub_none: "Das Quiz für seltene Antworten",
  chooseLabel: "Spielmodus", chooseHead: "Wohin geht die Fahrt?",
  chooseIntro: "Jeden Tag 7 Fragen. Richtig ist gut, selten ist besser: Je weniger Leute deine Antwort geben würden, desto mehr Gas gibst du.",
  modeDeTitle: "Deutschland", modeDeSub: "Über die Autobahn von Hamburg nach München. Fragen rund um Deutschland, jeden Tag andere.",
  modeDeLang: "Startet auf Deutsch", modeEuTitle: "Europa",
  modeEuSub: "Fragen rund um ganz Europa, und bei jeder Frage fährst du durch eine andere Hauptstadt: Paris, Rom, Lissabon, Prag …",
  modeEuLang: "Startet auf Englisch",
  howLabel: "So geht's",
  deHead: "Seltene Antworten geben Vollgas.",
  deIntro: "Mit 7 Antworten fährst du von Hamburg Richtung München. Pro Frage hast du 30 Sekunden und beliebig viele Versuche: Falsche Antworten kosten nichts, probier einfach die nächste. Halb geschrieben reicht oft: Wir erkennen auch Anfänge und kleine Tippfehler. Je seltener deine richtige Antwort, desto höher die Stufe. Falsche Antwort? Baustelle.",
  euHead: "Sieben Fragen, sieben Hauptstädte.",
  euIntro: "7 Fragen rund um Europa, von Hauptstädten bis zum Eurovision Song Contest. Bei jeder Frage fährst du durch eine andere Hauptstadt. Falsch geraten? Einfach weiter probieren, bis die Zeit um ist. Je seltener deine richtige Antwort, desto höher die Stufe und desto mehr Gas gibst du.",
  start: "Losfahren", myRun: "Meine Fahrt", practice: "Probefahrt", switchMode: "Modus wechseln",
  doneDe: "Heute bist du schon gefahren: {km} km, bis {c}.",
  doneEu: "Deine Tour für heute ist gefahren: {km} km.",
  startHint: "Jeder Modus geht einmal am Tag. Um 0:00 Uhr gibt es neue Fragen.", resume: "Weiterfahren", nextIn: "Neue Fragen in {t}", newDay: "Neue Fragen sind da!",
  todayRoute: "Heutige Route: ",
  checking: "Moment, die Antwort wird geprüft …", qOf: "Frage {n} von {m}", ph: "Deine Antwort …", go: "Gas geben", pass: "Passen", secs: "{n} s", settings: "Einstellungen", sound: "Ton", language: "Sprache", yourAnswer: "Deine Antwort:", roadtrip: "Dein Roadtrip", totalDist: "Gesamtdistanz", correctAns: "Richtig beantwortet", backSelect: "Zurück zur Auswahl", tagline: "Das Quiz für seltene Antworten", bonus: "Bonus-Strecke!", noBonus: "Kein Kilometer", ofPlayers: "{p} der Spieler", congrats: "Glückwunsch, du hast die Tour abgeschlossen!", hudQ: "Frage {n}/{m}",
  rarer: "Noch seltener wären gewesen", next: "Nächste Frage", arrive: "Ankommen",
  blitz: "Geblitzt! ", recog: " (erkannt aus „{x}“)", est: "Geschätzt nennen das etwa {p} der Spieler.",
  tryAgain: "„{x}“ steht nicht auf der Liste. Versuch’s nochmal!", already: "„{x}“ hast du schon probiert.", triedLbl: "Probiert: ",
  wrongHead: "Baustelle! „{x}“ steht nicht auf unserer Liste.", timeHead: "Zeit abgelaufen, Motor aus.", passHead: "Kurz auf den Rastplatz.",
  topWas: "Die häufigste Antwort wäre „{x}“ gewesen.", bWrong: "Baustelle", bTime: "Zeit um", bPass: "Rastplatz",
  noRarer: "Nichts. Seltener geht's nicht.",
  resLabel: "Deine Fahrt · Tag {n}", resPractice: "Probefahrt (zählt nicht)", ofKm: " von 770 km",
  reached: "Du bist bis {c} gekommen.", missing: " Bis {c} hätten noch {km} km gefehlt.", allWay: "Du bist bis München durchgefahren. Respekt.",
  euRes: "Du hattest {n} von 7 richtig.",
  thQ: "Frage", thA: "Deine Antwort", thR: "Stufe",
  copy: "Ergebnis kopieren", copied: "Kopiert. Ab damit in den Gruppenchat.", copySel: "Text markiert. Jetzt mit Strg+C oder lange drücken kopieren.",
  boardBtn: "Rangliste", garage: "Garage", garageHead: "Such dir dein Auto aus", garageKm: "Insgesamt gefahren: {km} km. Mit jeder Fahrt schaltest du neue Autos frei.", carFrom: "ab {km} km", carLeft: "noch {km} km", carActive: "Gewählt", carPick: "Wählen", unlocked: "Neues Auto freigeschaltet: {c}! Tippe hier für die Garage.", boardLabel: "Rangliste", boardHead: "Wer kam am weitesten?", close: "Schließen",
  tabDe: "Deutschland", tabEu: "Europa", tabAll: "Gesamt",
  emptyToday: "Heute ist hier noch niemand losgefahren. Fahr vor!", emptyAll: "Noch keine Fahrten.",
  untilC: " · bis {c}", countries: " · {n}/7 richtig", runs: " · {n} Fahrten", run1: " · 1 Fahrt",
  nickPh: "Dein Name", save: "Speichern", savedAs: "Gespeichert als „{x}“.", nickAs: "Du fährst als", nickChange: "ändern",
  readonly: "Du kannst zuschauen, aber nicht eintragen. Bitte die Person, die dir den Link geschickt hat, um Mitspiel-Rechte.",
  local: "Nur auf diesem Gerät: Hier siehst du deine eigenen Fahrten.",
  signin: "Melde dich an, um in der Rangliste mitzufahren. Spielen kannst du trotzdem.",
  loading: "Rangliste wird geladen …", unreach: "Die Rangliste ist gerade nicht erreichbar.",
  footer: "Die Seltenheitswerte sind geschätzt. Gezählt werden nur Antworten aus unserer Liste. Bitte nicht im echten Straßenverkehr nachmachen.",
  toCity: "noch {km} km bis {c}", goal: "Ziel erreicht: München",
  bau: "BAUSTELLE", bauSub: "Antwort ungültig", endHere: "Endstation für heute", goalSign: "Ziel erreicht!",
  pct: "{p} der Spieler", pctMin: "ab {a}", pctRange: "{a} bis {b}", pctMax: "unter {a}",
  sceneDe: "Animation: dein Auto fährt über die Autobahn Richtung München", sceneEu: "Animation: dein Auto fährt durch europäische Hauptstädte",
  betterThan: "besser als {p} % der Spieler heute", rankOf: "Platz {r} von {n}", allTimeRank: "Insgesamt {km} km: besser als {p} % aller Spieler (Platz {r} von {n})", allTimeSolo: "Insgesamt {km} km", fewPlayers: "Sobald heute noch andere gefahren sind, siehst du hier, wie viel Prozent du schlägst.", noShared: "Der Vergleich mit allen Spielern braucht die gemeinsame Rangliste.", best: "Bestwert heute!",
  share: "Teilen", copyText: "Text kopieren", yourAnswers: "Deine Antworten", shared: "Geteilt!", correctN: "{n} von {m} richtig", mDe: "Deutschland", mEu: "Europa", shareFail: "Teilen geht hier nicht, Text ist kopiert.",
  install: "App installieren", iosHead: "Brummo auf den Home-Bildschirm", iosStep1: "Tippe unten in Safari auf das Teilen-Symbol (Quadrat mit Pfeil nach oben).", iosStep2: "Wähle „Zum Home-Bildschirm“.", iosStep3: "Tippe auf „Hinzufügen“. Brummo startet dann wie eine App, ohne Browserleiste.", back: "Zurück", installed: "Installiert!",
  sign1: "A7 · Frage {n}", impressum: "Impressum", privacy: "Datenschutz", guest: "Gast"
},
en: {
  sub_de: "Germany", sub_eu: "Europe", sub_inf: "Endless", modeInfTitle: "Endless", modeInfSub: "All questions from Germany and Europe mixed. 6 questions per round, as often as you like, and every round brings new questions.", modeInfLang: "Doesn't count for the daily ranking", infHead: "Drive until the tank is empty.", infIntro: "Endless mode has no daily limit. Every round has 6 questions from all categories, and a question only comes back once you've seen all the others.", again: "Drive again", record: "Your endless record: {km} km", newRecord: "New record!", infLeft: "{n} new questions left before reshuffling.", mInf: "Endless", sub_none: "The quiz for rare answers",
  chooseLabel: "Game mode", chooseHead: "Where are you driving today?",
  chooseIntro: "7 questions a day. Right is good, rare is better: the fewer people would give your answer, the faster you go.",
  modeDeTitle: "Germany", modeDeSub: "On the Autobahn from Hamburg to Munich. Questions all about Germany.",
  modeDeLang: "Starts in German", modeEuTitle: "Europe",
  modeEuSub: "Questions about all of Europe, and with every question you drive through a different capital: Paris, Rome, Lisbon, Prague …",
  modeEuLang: "Starts in English",
  howLabel: "How it works",
  deHead: "Rare answers mean full throttle.",
  deIntro: "Drive from Hamburg towards Munich with 7 answers. You get 30 seconds per question and as many tries as you like: wrong answers cost nothing, just try the next one. Half a word is often enough: we recognise beginnings and small typos. The rarer your correct answer, the higher its rarity. Wrong answer? Roadworks.",
  euHead: "Seven questions, seven capitals.",
  euIntro: "7 questions about Europe, from capitals to the Eurovision Song Contest. With every question you drive through a different capital. Wrong guess? Keep trying until time runs out. The rarer your correct answer, the higher its rarity and the faster you go.",
  start: "Hit the road", myRun: "My run", practice: "Test drive", switchMode: "Switch mode",
  doneDe: "You already drove today: {km} km, as far as {c}.",
  doneEu: "You finished today's tour: {km} km.",
  startHint: "Each mode can be played once a day. New questions arrive at midnight (German time).", resume: "Continue", nextIn: "New questions in {t}", newDay: "New questions are here!",
  todayRoute: "Today's route: ",
  checking: "One moment, checking your answer …", qOf: "Question {n} of {m}", ph: "Your answer …", go: "Step on it", pass: "Pass", secs: "{n} s", settings: "Settings", sound: "Sound", language: "Language", yourAnswer: "Your answer:", roadtrip: "Your road trip", totalDist: "Total distance", correctAns: "Correct answers", backSelect: "Back to the selection", tagline: "The quiz for rare answers", bonus: "Bonus stretch!", noBonus: "No distance", ofPlayers: "{p} of players", congrats: "Congratulations, you finished the tour!", hudQ: "Q {n}/{m}",
  rarer: "Even rarer answers", next: "Next question", arrive: "Arrive",
  blitz: "Speed camera! ", recog: " (from “{x}”)", est: "Roughly {p} of players would say this.",
  tryAgain: "“{x}” isn't on the list. Try again!", already: "You already tried “{x}”.", triedLbl: "Tried: ",
  wrongHead: "Roadworks! “{x}” is not on our list.", timeHead: "Time's up, engine off.", passHead: "Quick stop at the rest area.",
  topWas: "The most common answer was “{x}”.", bWrong: "Roadworks", bTime: "Time's up", bPass: "Rest stop",
  noRarer: "Nothing. You can't get any rarer.",
  resLabel: "Your run · Day {n}", resPractice: "Test drive (doesn't count)", ofKm: " of 770 km",
  reached: "You made it to {c}.", missing: " {km} km short of {c}.", allWay: "You drove all the way to Munich. Respect.",
  euRes: "You got {n} of 7 right.",
  thQ: "Question", thA: "Your answer", thR: "Rarity",
  copy: "Copy result", copied: "Copied. Drop it in the group chat.", copySel: "Text selected. Copy it with Ctrl+C or a long press.",
  boardBtn: "Leaderboard", garage: "Garage", garageHead: "Pick your car", garageKm: "Total distance: {km} km. Every drive unlocks new cars.", carFrom: "from {km} km", carLeft: "{km} km to go", carActive: "Selected", carPick: "Select", unlocked: "New car unlocked: {c}! Tap here for the garage.", boardLabel: "Leaderboard", boardHead: "Who got the furthest?", close: "Close",
  tabDe: "Germany", tabEu: "Europe", tabAll: "All time",
  emptyToday: "Nobody has driven here today. Lead the way!", emptyAll: "No runs yet.",
  untilC: " · to {c}", countries: " · {n}/7 right", runs: " · {n} runs", run1: " · 1 run",
  nickPh: "Your name", save: "Save", savedAs: "Saved as “{x}”.", nickAs: "You drive as", nickChange: "change",
  readonly: "You can watch but not post scores. Ask whoever sent you the link for player access.",
  local: "This device only: you see your own runs here.",
  signin: "Sign in to join the leaderboard. You can still play.",
  loading: "Loading leaderboard …", unreach: "The leaderboard can't be reached right now.",
  footer: "Rarity values are estimates. Only answers on our list count. Please don't try this on real roads.",
  toCity: "{km} km to {c}", goal: "Destination: Munich",
  bau: "ROADWORKS", bauSub: "Answer not valid", endHere: "End of the road today", goalSign: "You made it!",
  pct: "{p} of players", pctMin: "{a} or more", pctRange: "{a} to {b}", pctMax: "under {a}",
  sceneDe: "Animation: your car drives along the Autobahn towards Munich", sceneEu: "Animation: your car drives through European capitals",
  betterThan: "better than {p} % of today's players", rankOf: "Rank {r} of {n}", allTimeRank: "All time {km} km: better than {p} % of all players (rank {r} of {n})", allTimeSolo: "All time {km} km", fewPlayers: "Once others have driven today, you'll see what percentage you beat.", noShared: "Comparing with all players needs the shared leaderboard.", best: "Best today!",
  share: "Share", copyText: "Copy text", yourAnswers: "Your answers", shared: "Shared!", correctN: "{n} of {m} right", mDe: "Germany", mEu: "Europe", shareFail: "Sharing isn't available here, text copied instead.",
  install: "Install app", iosHead: "Add Brummo to your home screen", iosStep1: "In Safari, tap the Share icon (square with an arrow pointing up).", iosStep2: "Choose “Add to Home Screen”.", iosStep3: "Tap “Add”. Brummo then opens like an app, without the browser bar.", back: "Back", installed: "Installed!",
  sign1: "A7 · Question {n}", impressum: "Legal notice", privacy: "Privacy", guest: "Guest"
}};
const TIER_NAMES = { de: ["Gewöhnlich","Selten","Sehr selten","Episch","Legendär"], en: ["Common","Rare","Very rare","Epic","Legendary"] };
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
const COUNTRIES = [
  {code:"de", de:"Deutschland", en:"Germany", cityDe:"Berlin", cityEn:"Berlin", flag:"🇩🇪", qs:["staedte","gerichte","vereine","berlin","sehens"]},
  {code:"fr", de:"Frankreich", en:"France", inDe:"in Frankreich", ausDe:"aus Frankreich", cityDe:"Paris", cityEn:"Paris", flag:"🇫🇷"},
  {code:"gb", de:"Großbritannien", en:"the United Kingdom", short:"UK", inDe:"in Großbritannien", ausDe:"aus Großbritannien", cityDe:"London", cityEn:"London", flag:"🇬🇧"},
  {code:"it", de:"Italien", en:"Italy", inDe:"in Italien", ausDe:"aus Italien", cityDe:"Rom", cityEn:"Rome", flag:"🇮🇹"},
  {code:"es", de:"Spanien", en:"Spain", inDe:"in Spanien", ausDe:"aus Spanien", cityDe:"Madrid", cityEn:"Madrid", flag:"🇪🇸"},
  {code:"pt", de:"Portugal", en:"Portugal", inDe:"in Portugal", ausDe:"aus Portugal", cityDe:"Lissabon", cityEn:"Lisbon", flag:"🇵🇹"},
  {code:"nl", de:"Niederlande", en:"the Netherlands", short:"Netherlands", inDe:"in den Niederlanden", ausDe:"aus den Niederlanden", cityDe:"Amsterdam", cityEn:"Amsterdam", flag:"🇳🇱"},
  {code:"at", de:"Österreich", en:"Austria", inDe:"in Österreich", ausDe:"aus Österreich", cityDe:"Wien", cityEn:"Vienna", flag:"🇦🇹"},
  {code:"ch", de:"Schweiz", en:"Switzerland", inDe:"in der Schweiz", ausDe:"aus der Schweiz", cityDe:"Bern", cityEn:"Bern", flag:"🇨🇭"},
  {code:"be", de:"Belgien", en:"Belgium", inDe:"in Belgien", ausDe:"aus Belgien", cityDe:"Brüssel", cityEn:"Brussels", flag:"🇧🇪"},
  {code:"gr", de:"Griechenland", en:"Greece", inDe:"in Griechenland", ausDe:"aus Griechenland", cityDe:"Athen", cityEn:"Athens", flag:"🇬🇷"},
  {code:"pl", de:"Polen", en:"Poland", inDe:"in Polen", ausDe:"aus Polen", cityDe:"Warschau", cityEn:"Warsaw", flag:"🇵🇱"},
  {code:"cz", de:"Tschechien", en:"Czechia", inDe:"in Tschechien", ausDe:"aus Tschechien", cityDe:"Prag", cityEn:"Prague", flag:"🇨🇿"},
  {code:"dk", de:"Dänemark", en:"Denmark", inDe:"in Dänemark", ausDe:"aus Dänemark", cityDe:"Kopenhagen", cityEn:"Copenhagen", flag:"🇩🇰"},
  {code:"se", de:"Schweden", en:"Sweden", inDe:"in Schweden", ausDe:"aus Schweden", cityDe:"Stockholm", cityEn:"Stockholm", flag:"🇸🇪"},
  {code:"hu", de:"Ungarn", en:"Hungary", inDe:"in Ungarn", ausDe:"aus Ungarn", cityDe:"Budapest", cityEn:"Budapest", flag:"🇭🇺"},
  {code:"ie", de:"Irland", en:"Ireland", inDe:"in Irland", ausDe:"aus Irland", cityDe:"Dublin", cityEn:"Dublin", flag:"🇮🇪"}
];
const CBY = Object.fromEntries(COUNTRIES.map(c => [c.code, c]));
const countryOfQ = {};

let lang = "de";
function t(key, vars) {
  let s = (I18N[lang] && I18N[lang][key]) || I18N.de[key] || key;
  if (vars) Object.keys(vars).forEach(k => { s = s.split("{" + k + "}").join(vars[k]); });
  return s;
}
const cName = c => lang === "en" ? (c.short || c.en).replace(/^the /, "") : c.de;
const cCity = c => lang === "en" ? c.cityEn : c.cityDe;
const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Stufen ---------- */
const TIERS = [
  {key:"common", min:8,   pts:10,  kmh:100, emoji:"⬜"},
  {key:"rare",   min:2,   pts:30,  kmh:150, emoji:"🟩"},
  {key:"vrare",  min:.5,  pts:55,  kmh:200, emoji:"🟦"},
  {key:"epic",   min:.15, pts:80,  kmh:250, emoji:"🟪"},
  {key:"legend", min:0,   pts:100, kmh:300, emoji:"🟨"}
];
TIERS.forEach((x, i) => { x.i = i; x.css = "var(--t-" + x.key + ")"; });
const TIER_RGB = {common: "#8A949C", rare: "#2FAE5B", vrare: "#2F7DE1", epic: "#8B4FD8", legend: "#F2BE60"};
const tierOf = p => TIERS.find(x => p >= x.min);
const tierByPts = pts => { let r = null; TIERS.forEach(x => { if (pts >= x.pts) r = x; }); return r; };
const tName = x => TIER_NAMES[lang][x.i];
const KM = pts => Math.round(pts * 1.1);
const SECONDS = 30;
const CITIES = [["Hamburg",0],["Hannover",150],["Göttingen",265],["Kassel",310],["Fulda",415],["Würzburg",515],["Nürnberg",620],["Ingolstadt",705],["München",770]];
const ROUTE_MAX = 770;
const cityLabel = n => lang === "en" ? ({"München":"Munich","Hannover":"Hanover","Nürnberg":"Nuremberg"}[n] || n) : n;
const lastCity = km => CITIES.filter(c => c[1] <= km).pop();
const nextCity = km => CITIES.find(c => c[1] > km);

/* ---------- Normalisierung & Abgleich ---------- */
function norm(s) {
  return String(s).toLowerCase()
    .replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss")
    .replace(/ł/g,"l").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/å/g,"a")
    .normalize("NFD").replace(/[̀-ͯ]/g,"")
    .replace(/^(der|die|das|den|dem|ein|eine|the|a|an)\s+/,"")
    .replace(/[^a-z0-9]/g,"");
}
// Variante ohne Umlaut-Auflösung, damit "Munchen" auch "München" trifft
function norm2(s) { return norm(String(s).replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u").replace(/Ä/g,"A").replace(/Ö/g,"O").replace(/Ü/g,"U")); }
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
function qText(q) {
  if (EU_EN[q.id]) return lang === "en" ? EU_EN[q.id].text : q.text;
  const cc = countryOfQ[q.id];
  if (cc) {
    const c = CBY[cc], type = q.id.split("-")[1];
    if (lang === "en") return {stadt: "Name a city or town in " + c.en + ".", essen: "Name a dish, food or drink from " + c.en + ".", fussball: "Name a football club from " + c.en + "."}[type];
    return {stadt: "Nenne eine Stadt " + c.inDe + ".", essen: "Nenne ein Essen oder Getränk " + c.ausDe + ".", fussball: "Nenne einen Fußballverein " + c.ausDe + "."}[type];
  }
  return lang === "en" ? (Q_EN[q.id] || q.text) : q.text;
}
function qCat(q) {
  if (EU_EN[q.id]) return lang === "en" ? EU_EN[q.id].cat : q.cat;
  const cc = countryOfQ[q.id];
  if (cc) return capFirst(cName(CBY[cc]));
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

/* ---------- Datum & Tagesauswahl ---------- */
function berlinParts(d = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false}).formatToParts(d);
  const g = k => (f.find(x => x.type === k) || {}).value;
  return { date: g("year") + "-" + g("month") + "-" + g("day"), hour: (+g("hour") % 24) + (+g("minute")) / 60 };
}
const TODAY = berlinParts().date;
const EU_KEY = "eu-" + TODAY;
const EPOCH = Date.UTC(2026, 10, 23);
const roundNo = Math.floor((Date.parse(TODAY + "T00:00:00Z") - EPOCH) / 864e5) + 1;
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
function shuffle(arr, rand) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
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
const DAILY = {
  de: { qids: rotation(DE_IDS, "de", TODAY), places: null },
  eu: { qids: rotation(EU_IDS, "eu", TODAY), places: shuffle(COUNTRIES, seeded("vollgas-eu-places-" + TODAY)).slice(0, 7).map(c => c.code) }
};

const LS_KEY = "vollgas-v2";
function lsGet() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { return {}; } }
function lsPatch(v) { try { localStorage.setItem(LS_KEY, JSON.stringify(Object.assign(lsGet(), v))); } catch (e) {} }
function playerId() {
  let id = lsGet().pid;
  if (!id) { id = (crypto && crypto.randomUUID) ? crypto.randomUUID() : "p" + Math.random().toString(36).slice(2) + Date.now().toString(36); lsPatch({pid: id}); }
  return id;
}

const $ = id => document.getElementById(id);
const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Szene (ganzer Bildschirm) ---------- */
const Scene = (function () {
  const cv = $("scene"); let ctx = cv.getContext("2d");
  let W = 800, H = 600, speed = 0, target = 60, scroll = 0, last = 0, blade = 0, frameNo = 0, shakeT = 0;
  let signs = [], cones = [], confetti = [], clouds = [], stars = [], birds = [], skids = [];
  let fxKind = null, fxT = 0, carAdv = 0, carAdvT = 0, vehicles = [], bridges = [], vehT = 3, bridgeT = 12;
  const FX_COL = {rare: "#2FAE5B", vrare: "#2F7DE1", epic: "#8B4FD8", legend: "#F2BE60", common: "#ffffff"};
  let cur = {code: null, x: 0}, prev = null;
  let P = {}, L = 1, D = 0, land = .45, landF = .45, acc = 0, lastSp = 0;
  const speedEl = $("speedNum"), speedBox = $("speedBox"), needle = $("needle"), arc = $("gaugeArc");
  let shownSp = -1;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, f) => { const x = hex(a), y = hex(b); return "rgb(" + x.map((v, i) => Math.round(v + (y[i] - v) * f)).join(",") + ")"; };
  const mixHex = (a, b, f) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, "0")).join(""); };
  const WINTER = (() => { const m = new Date().getMonth(), d = new Date().getDate(); return m === 11 || m === 0 || m === 1 || (m === 10 && d >= 15); })();
  let flakes = [];
  function daylight() {
    const h = berlinParts().hour;
    L = h < 5.5 ? 0 : h < 8 ? (h - 5.5) / 2.5 : h < 18 ? 1 : h < 20.5 ? 1 - (h - 18) / 2.5 : 0;
    D = Math.max(0, 1 - Math.abs(h - 19.2) / 1.5) + Math.max(0, 1 - Math.abs(h - 7) / 1.3);
    const top = mixHex("#0a1330", "#5FAEE0", L), bot0 = mixHex("#25325a", "#D6EEF7", L);
    P = {
      top: mixHex(top, "#3a3f86", Math.min(1, D) * .5), bottom: mixHex(bot0, "#f6a466", Math.min(1, D) * .75),
      hill2: mixHex("#1c2e27", "#A8CF84", L), hill: mixHex("#172a1f", "#86BC62", L), grass: mixHex("#142619", "#79B257", L),
      mount: mixHex("#26344d", "#94AFC6", L), forest: mixHex("#0f2418", "#3F7D4A", L), forest2: mixHex("#0c1d14", "#2F6640", L),
      city2: mixHex("#1a2340", "#a9b7c5", L), city: mixHex("#33415f", "#4c5c70", L), road: mixHex("#1f2327", "#5E676E", L),
      rail: mixHex("#555c63", "#E9E4D6", L), pave: mixHex("#2a2f34", "#b9bdb8", L), lane: "#F7EBD4",
      win: L < .5 ? "#f6d77e" : "rgba(255,255,255,.4)", sign: "#1d4f9c", night: 1 - L
    };
    if (WINTER) {
      const snow = mixHex("#3b4766", "#eef3f8", L), snow2 = mixHex("#2f3a57", "#dfe7ef", L);
      P.top = mixHex(P.top, "#9fb2c8", .35 * L); P.bottom = mixHex(P.bottom, "#e8eef4", .35 * L);
      P.hill2 = mixHex(snow2, "#c9d4de", .2); P.hill = snow2; P.grass = snow; P.snow = snow; P.mount = mixHex(P.mount, "#c3d2df", .3 * L);
      P.pave = mixHex(P.pave, snow, .45); P.city2 = mixHex(P.city2, "#c8d2dc", .25 * L);
    }
  }
  let lastDpr = 0;
  function resize() {
    const nw = Math.max(320, window.innerWidth), nh = Math.max(400, window.innerHeight);
    const typing = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    // Tastatur auf/zu ändert nur die Höhe: Bild nicht neu anlegen, sonst springt und ruckelt alles
    if (W && nw === W && typing) return;
    // Handys: höchstens 1,5-fache Auflösung, das spart viel Rechenzeit beim Zeichnen
    const dpr = Math.min(/[?&]hq\b/.test(location.search) ? 4 : nw < 1000 ? 1.5 : 2, window.devicePixelRatio || 1);
    if (nw === W && nh === H && dpr === lastDpr) return;
    W = nw; H = nh; lastDpr = dpr;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!stars.length) for (let i = 0; i < 90; i++) stars.push({x: Math.random(), y: Math.random() * .55, r: Math.random() * 1.3 + .3, tw: Math.random() * 6});
    if (WINTER && !flakes.length) for (let i = 0; i < (reduceMotion ? 50 : 160); i++) flakes.push({x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.4, v: 18 + Math.random() * 40, ph: Math.random() * 6});
    if (!clouds.length) for (let i = 0; i < 6; i++) clouds.push({x: Math.random() * W, y: 40 + Math.random() * H * .3, s: .6 + Math.random() * .9, v: 4 + Math.random() * 8});
  }
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = n => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); return ((n ^ (n >>> 16)) >>> 0); };
  const geo = () => { const roadH = Math.max(90, Math.min(H * .18, 270)), roadTop = H - roadH, s = Math.max(.7, Math.min(2.3, H / 650, W / 430)); return { roadTop, roadH, laneY: roadTop + roadH * .5, horizon: roadTop - Math.min(H * .2, 160), s }; };

  /* Autos der Garage: alle schauen nach rechts (Front bei x=118, Heck bei 0) */
  const ink = "#142638";
  function winPoly(pts, col) { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fillStyle = col || "#1d2a36"; ctx.fill(); }
  function stripes(eu, y0) { ctx.fillStyle = eu ? "#1f3f99" : ink; ctx.fillRect(0, y0, 118, 4); ctx.fillStyle = eu ? "#f2c200" : "#d0251c"; ctx.fillRect(0, y0 + 4, 118, 3); ctx.fillStyle = eu ? "#1f3f99" : "#f2b705"; ctx.fillRect(0, y0 + 7, 118, 2); }
  function lights(fx, fy, rx, ry) { ctx.fillStyle = P.night > .4 ? "#fff6c8" : "#ffe79a"; ctx.fillRect(fx, fy, 5, 4); ctx.fillStyle = "#d0251c"; ctx.fillRect(rx, ry, 3, 4); }
  function shapeClassic() { ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -28); ctx.quadraticCurveTo(1, -32, 8, -32); ctx.lineTo(22, -33); ctx.lineTo(34, -47); ctx.quadraticCurveTo(37, -50, 44, -50); ctx.lineTo(66, -50); ctx.quadraticCurveTo(72, -50, 76, -46); ctx.lineTo(90, -33); ctx.lineTo(110, -30); ctx.quadraticCurveTo(118, -29, 118, -22); ctx.lineTo(118, -12); ctx.closePath(); }
  function shapeSport() { ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -25); ctx.lineTo(10, -29); ctx.lineTo(32, -32); ctx.quadraticCurveTo(46, -44, 62, -44); ctx.lineTo(70, -44); ctx.quadraticCurveTo(80, -43, 94, -31); ctx.lineTo(116, -25); ctx.quadraticCurveTo(121, -21, 120, -12); ctx.closePath(); }
  const CAR_PAINT = {
    classic(eu) {
      // Dachträger mit Gepäck
      ctx.fillStyle = "#3a4048"; ctx.fillRect(16, -57, 66, 3.5); ctx.fillRect(22, -57, 3, 6); ctx.fillRect(74, -57, 3, 6);
      ctx.fillStyle = "#B8692E"; ctx.beginPath(); ctx.rect(24, -71, 28, 14); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#7a4220"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(31, -71); ctx.lineTo(31, -57); ctx.moveTo(45, -71); ctx.lineTo(45, -57); ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
      ctx.fillStyle = "#F2BE60"; ctx.beginPath(); ctx.rect(54, -67, 22, 10); ctx.fill(); ctx.stroke();
      // Karosserie
      ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(2, -45); ctx.quadraticCurveTo(2, -53, 10, -53); ctx.lineTo(74, -53); ctx.quadraticCurveTo(80, -53, 84, -47); ctx.lineTo(96, -32); ctx.lineTo(112, -29); ctx.quadraticCurveTo(119, -27, 119, -20); ctx.lineTo(119, -12); ctx.closePath();
      ctx.fillStyle = eu ? "#E7ECF2" : "#F2E3C2"; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = eu ? "#C9D3DF" : "#E1CC9F"; ctx.fillRect(0, -22, 122, 12);
      ctx.fillStyle = eu ? "#2C4C8C" : "#D65340"; ctx.fillRect(0, -27, 122, 3); ctx.fillStyle = "#F2BE60"; ctx.fillRect(0, -24, 122, 2); ctx.restore();
      ctx.stroke();
      // Fenster
      [[[8, -48], [30, -48], [30, -34], [8, -34]], [[34, -48], [57, -48], [57, -34], [34, -34]], [[61, -48], [77, -48], [89, -34], [61, -34]]].forEach(w => { winPoly(w, "#8FC1DD"); ctx.stroke(); });
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(66, -47); ctx.lineTo(71, -47); ctx.lineTo(64, -35); ctx.lineTo(61, -35); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -47); ctx.lineTo(16, -47); ctx.lineTo(10, -36); ctx.lineTo(8, -36); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(59, -33); ctx.lineTo(59, -15); ctx.moveTo(32, -33); ctx.lineTo(32, -15); ctx.stroke(); ctx.lineWidth = 2.5;
      ctx.fillStyle = "#3a4048"; ctx.fillRect(50, -30, 6, 2); ctx.fillRect(24, -30, 6, 2);
      // Stoßstangen, Lichter
      ctx.fillStyle = "#AEB6BD"; ctx.beginPath(); ctx.rect(108, -16, 13, 4.5); ctx.rect(-1, -16, 9, 4.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.night > .4 ? "#fff6c8" : "#FFE39A"; ctx.beginPath(); ctx.arc(114, -24, 3.6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#D65340"; ctx.beginPath(); ctx.rect(2, -33, 4, 7); ctx.fill(); ctx.stroke();
      return -71; },
    kaefer(eu) { ctx.beginPath(); ctx.moveTo(4, -12); ctx.quadraticCurveTo(-3, -26, 12, -34); ctx.bezierCurveTo(22, -56, 72, -58, 86, -36); ctx.quadraticCurveTo(104, -34, 114, -28); ctx.quadraticCurveTo(121, -24, 118, -12); ctx.closePath();
      ctx.fillStyle = eu ? "#4f8fd6" : "#e8c14a"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26, -36); ctx.quadraticCurveTo(36, -51, 54, -51); ctx.quadraticCurveTo(72, -51, 80, -37); ctx.closePath(); ctx.fillStyle = "#1d2a36"; ctx.fill();
      ctx.fillStyle = eu ? "#4f8fd6" : "#e8c14a"; ctx.fillRect(52, -52, 3, 16);
      ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.5; [24, 94].forEach(cx => { ctx.beginPath(); ctx.arc(cx, -12, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }); ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
      ctx.fillStyle = "#d9dde0"; ctx.fillRect(112, -16, 8, 3); ctx.fillRect(-1, -16, 8, 3);
      ctx.fillStyle = P.night > .4 ? "#fff6c8" : "#fff2c0"; ctx.beginPath(); ctx.ellipse(108, -30, 4, 3.5, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#d0251c"; ctx.fillRect(2, -30, 4, 5); return -55; },
    trabi(eu) { ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(2, -30); ctx.lineTo(14, -32); ctx.lineTo(24, -48); ctx.lineTo(76, -48); ctx.lineTo(90, -33); ctx.lineTo(116, -30); ctx.lineTo(116, -12); ctx.closePath();
      ctx.fillStyle = eu ? "#8fb3d9" : "#9cc3a4"; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f4f2ea"; ctx.beginPath(); ctx.moveTo(24, -48); ctx.lineTo(76, -48); ctx.lineTo(74, -45); ctx.lineTo(26, -45); ctx.closePath(); ctx.fill();
      winPoly([[19, -33], [28, -45], [72, -45], [84, -33]]); ctx.fillStyle = eu ? "#8fb3d9" : "#9cc3a4"; ctx.fillRect(50, -46, 3, 14);
      ctx.fillStyle = "#cfd3d6"; ctx.fillRect(0, -16, 6, 4); ctx.fillRect(112, -16, 6, 4); ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(52, -31); ctx.lineTo(52, -14); ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
      ctx.fillStyle = P.night > .4 ? "#fff6c8" : "#fff2c0"; ctx.beginPath(); ctx.arc(111, -25, 3.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#d0251c"; ctx.fillRect(3, -28, 4, 5); return -48; },
    bulli(eu) { ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(2, -54); ctx.quadraticCurveTo(2, -63, 12, -63); ctx.lineTo(100, -63); ctx.quadraticCurveTo(114, -63, 117, -46); ctx.lineTo(119, -12); ctx.closePath();
      ctx.fillStyle = "#f4f2ea"; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = eu ? "#2f63b8" : "#e9813a"; ctx.fillRect(0, -36, 125, 30); ctx.restore(); ctx.stroke();
      [[9, 26], [32, 49], [55, 72], [78, 94]].forEach(w => winPoly([[w[0], -56], [w[1], -56], [w[1], -44], [w[0], -44]]));
      winPoly([[100, -57], [110, -57], [114, -44], [100, -44]]);
      ctx.fillStyle = "#cfd3d6"; ctx.fillRect(0, -15, 6, 4); ctx.fillRect(114, -15, 7, 4);
      ctx.fillStyle = P.night > .4 ? "#fff6c8" : "#fff2c0"; ctx.beginPath(); ctx.arc(113, -28, 3.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#d0251c"; ctx.fillRect(3, -32, 4, 6); return -63; },
    flitzer(eu) { shapeSport(); ctx.fillStyle = eu ? "#2b5fd0" : "#d0251c"; ctx.fill(); ctx.stroke();
      winPoly([[38, -33], [50, -41], [70, -41], [86, -31]]);
      ctx.fillStyle = ink; ctx.fillRect(4, -36, 3, 7); ctx.fillRect(-2, -38, 18, 3.5);
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(4, -20, 112, 2.5);
      ctx.fillStyle = P.night > .4 ? "#fff6c8" : "#ffe79a"; ctx.beginPath(); ctx.moveTo(108, -26); ctx.lineTo(118, -23); ctx.lineTo(108, -22); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#d0251c"; ctx.fillRect(0, -25, 3, 4); return -44; },
    polizei(eu) { shapeClassic(); ctx.fillStyle = "#eef1f3"; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = "#1e5aa8"; ctx.fillRect(0, -27, 125, 9); ctx.fillStyle = "#1e5aa8"; ctx.fillRect(0, -50, 125, 3); ctx.restore(); ctx.stroke();
      winPoly([[27, -34], [37, -45], [44, -47], [66, -47], [73, -45], [85, -34]]); ctx.fillStyle = "#eef1f3"; ctx.fillRect(53, -48, 3, 15);
      ctx.fillStyle = "#fff"; ctx.font = "bold 7px sans-serif"; ctx.fillText(eu ? "POLICE" : "POLIZEI", 34, -20);
      const on = (frameNo >> 3) % 2; ctx.fillStyle = ink; ctx.fillRect(44, -54, 24, 4); ctx.fillStyle = on ? "#3d8bff" : "#173a7a"; ctx.fillRect(46, -57, 9, 4); ctx.fillStyle = on ? "#173a7a" : "#3d8bff"; ctx.fillRect(57, -57, 9, 4);
      if (on && !preview) { ctx.globalAlpha = .35; ctx.fillStyle = "#3d8bff"; ctx.beginPath(); ctx.arc(50, -55, 12, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      lights(113, -27, 0, -28); return -57; },
    gold(eu) { shapeSport(); const g = ctx.createLinearGradient(0, -44, 0, -12); g.addColorStop(0, "#fff1a8"); g.addColorStop(.45, "#ffc531"); g.addColorStop(1, "#b07a10"); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      winPoly([[38, -33], [50, -41], [70, -41], [86, -31]], "#2a2010");
      ctx.fillStyle = ink; ctx.fillRect(4, -36, 3, 7); ctx.fillRect(-2, -38, 18, 3.5);
      const sh = (frameNo * 2) % 220 - 50; ctx.save(); shapeSport(); ctx.clip(); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(sh, -50); ctx.lineTo(sh + 10, -50); ctx.lineTo(sh - 6, -8); ctx.lineTo(sh - 16, -8); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#fff6c8"; ctx.beginPath(); ctx.moveTo(108, -26); ctx.lineTo(118, -23); ctx.lineTo(108, -22); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#d0251c"; ctx.fillRect(0, -25, 3, 4); return -44; }
  };
  let carId = "classic", preview = false, prevEu = false;
  function paintBody(id, eu) {
    const roof = (CAR_PAINT[id] || CAR_PAINT.classic)(eu);
    if (WINTER) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(id === "bulli" ? 58 : id === "kaefer" ? 52 : 56, roof + 1, id === "bulli" ? 44 : 14, 3.5, 0, Math.PI, 0); ctx.fill(); }
  }
  function drawCar(x, y, s, wheelA) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const moving = speed > 1 && !reduceMotion && !preview;
    const bob = moving ? Math.sin(scroll / 9) * .9 + Math.max(0, Math.sin(scroll / 53)) * 1.1 : 0;
    const pitch = moving ? -Math.max(-.055, Math.min(.055, acc / 1400)) : 0;
    if (P.night > .4 && !preview) { // Scheinwerferkegel
      const g = ctx.createLinearGradient(118, -24, 330, -10); g.addColorStop(0, "rgba(255,240,180," + (.45 * P.night) + ")"); g.addColorStop(1, "rgba(255,240,180,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(116, -26 + bob); ctx.lineTo(330, -48); ctx.lineTo(330, 14); ctx.lineTo(116, -20 + bob); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(20,38,56,.28)"; ctx.beginPath(); ctx.ellipse(60, 1, 64, 5, 0, 0, 7); ctx.fill();
    ctx.lineJoin = "round"; ctx.lineWidth = 2.5; ctx.strokeStyle = ink;
    // Karosserie federt und nickt beim Beschleunigen/Bremsen
    ctx.save(); ctx.translate(0, bob); ctx.translate(60, -14); ctx.rotate(pitch); ctx.translate(-60, 14);
    paintBody(carId, preview ? prevEu : !!(S && S.mode === "eu"));
    ctx.restore();
    // Räder drehen sich, bleiben auf der Straße
    [24, 94].forEach(cx => {
      ctx.beginPath(); ctx.arc(cx, -11, 12, 0, 7); ctx.fillStyle = ink; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, -11, 6.5, 0, 7); ctx.fillStyle = "#F2E3C2"; ctx.fill();
      ctx.strokeStyle = "#5d6b74"; ctx.lineWidth = 1.8;
      for (let k = 0; k < 4; k++) { const a = wheelA + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx, -11); ctx.lineTo(cx + Math.cos(a) * 6, -11 + Math.sin(a) * 6); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(cx, -11, 2, 0, 7); ctx.fillStyle = ink; ctx.fill();
    });
    ctx.restore();
  }
  function drawVehicle(v, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (v.dir < 0 ? -1 : 1), s);
    const body = nightMix(v.col, .45), dark = "#16181a", glass = P.night > .4 ? "#4b5b70" : "#2a3a4c";
    ctx.lineWidth = 2; ctx.strokeStyle = dark; ctx.lineJoin = "round";
    if (v.type === "truck") {
      ctx.fillStyle = nightMix("#eceee8", .45); ctx.fillRect(0, -62, 150, 50); ctx.strokeRect(0, -62, 150, 50);
      ctx.fillStyle = nightMix(v.logo || "#c0392b", .45); ctx.fillRect(14, -48, 60, 8);
      ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(154, -12); ctx.lineTo(154, -52); ctx.lineTo(178, -52); ctx.lineTo(192, -34); ctx.lineTo(192, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = glass; ctx.fillRect(170, -48, 14, 13);
      [24, 52, 168].forEach(cx => { ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(cx, -10, 11, 0, 7); ctx.fill(); ctx.fillStyle = "#8a9096"; ctx.beginPath(); ctx.arc(cx, -10, 4, 0, 7); ctx.fill(); });
    } else if (v.type === "bus" || v.type === "tram") {
      const h = v.type === "bus" && v.deck ? 72 : 46, len = v.type === "tram" ? 170 : 140;
      ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, -12 - h, len, h, 8) : ctx.rect(0, -12 - h, len, h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.night > .4 ? "#f6d77e" : glass;
      const rows = v.type === "bus" && v.deck ? 2 : 1;
      for (let r = 0; r < rows; r++) for (let wx = 10; wx < len - 16; wx += 22) ctx.fillRect(wx, -12 - h + 8 + r * 32, 16, 14);
      if (v.type === "tram") { ctx.fillStyle = nightMix(v.band || "#ffffff", .45); ctx.fillRect(0, -26, len, 6); ctx.strokeStyle = "#555"; ctx.beginPath(); ctx.moveTo(len / 2 - 20, -12 - h); ctx.lineTo(len / 2, -12 - h - 16); ctx.lineTo(len / 2 + 20, -12 - h); ctx.stroke(); }
      [26, len - 26].forEach(cx => { ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(cx, -10, 10, 0, 7); ctx.fill(); });
    } else {
      ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -26); ctx.quadraticCurveTo(1, -30, 8, -30); ctx.lineTo(20, -31); ctx.lineTo(34, -44); ctx.lineTo(66, -44); ctx.lineTo(84, -32); ctx.lineTo(106, -30); ctx.quadraticCurveTo(114, -28, 114, -20); ctx.lineTo(114, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = glass; ctx.beginPath(); ctx.moveTo(37, -41); ctx.lineTo(64, -41); ctx.lineTo(78, -32); ctx.lineTo(27, -32); ctx.closePath(); ctx.fill();
      if (v.taxi) { ctx.fillStyle = "#f2c200"; ctx.fillRect(52, -50, 14, 6); }
      [24, 90].forEach(cx => { ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(cx, -10, 10, 0, 7); ctx.fill(); ctx.fillStyle = "#b8bec4"; ctx.beginPath(); ctx.arc(cx, -10, 4, 0, 7); ctx.fill(); });
      if (P.night > .4) { ctx.fillStyle = "#ff4a3a"; ctx.fillRect(0, -26, 3, 4); ctx.fillStyle = "#fff3c4"; ctx.fillRect(110, -26, 4, 4); }
    }
    ctx.restore();
  }
  function spawnVehicle(city) {
    const fast = speed > 110, code = cur.code;
    const cols = ["#c0392b", "#2c5d8a", "#e6b422", "#2f6f4e", "#d9d9d9", "#3d3d44", "#8e44ad", "#e67e22"];
    let v = {type: "car", col: cols[Math.floor(Math.random() * cols.length)], dir: 1};
    if (!city && Math.random() < .35) v = {type: "truck", col: ["#2c5d8a", "#c0392b", "#eceee8", "#3d3d44"][Math.floor(Math.random() * 4)], logo: ["#c0392b", "#f2b705", "#2c5d8a"][Math.floor(Math.random() * 3)], dir: 1};
    if (city) {
      const r = Math.random();
      if (code === "gb" && r < .45) v = {type: "bus", deck: 1, col: "#c8231b", dir: 1};
      else if ((code === "pt" || code === "hu") && r < .45) v = {type: "tram", col: "#f2c200", band: "#ffffff", dir: 1};
      else if ((code === "cz" || code === "at") && r < .4) v = {type: "tram", col: "#c8231b", band: "#f4efe0", dir: 1};
      else if (r < .25) v = {type: "bus", col: ["#2c5d8a", "#e6b422", "#3a7d44"][Math.floor(Math.random() * 3)], dir: 1};
      else if (r < .4) v = {type: "car", col: code === "gb" ? "#16181a" : "#f2c200", taxi: code !== "gb", dir: 1};
    }
    v.v = fast ? speed * (.55 + Math.random() * .2) : speed + 40 + Math.random() * 40;
    v.x = fast ? W + 40 : -260;
    vehicles.push(v);
  }
  function drawTurbine(x, base, h, a) {
    ctx.strokeStyle = P.night > .5 ? "rgba(190,200,215,.6)" : "rgba(240,242,244,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.stroke();
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) { const b = a + k * 2.094; ctx.beginPath(); ctx.moveTo(x, base - h); ctx.lineTo(x + Math.cos(b) * h * .55, base - h + Math.sin(b) * h * .55); ctx.stroke(); }
    if (P.night > .5 && Math.floor(blade * 2) % 2) { ctx.fillStyle = "#ff4a3a"; ctx.beginPath(); ctx.arc(x, base - h, 2, 0, 7); ctx.fill(); }
  }

  /* Wahrzeichen: lokale Einheiten, Ursprung = Mitte unten, y nach oben negativ */
  function R(x, y, w, h) { ctx.fillRect(x, y, w, h); }
  function tri(a, b, c, d, e, f) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); }
  function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function line(pts, w) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); }
  function arch(x, w, h, sky) { const f = ctx.fillStyle; ctx.fillStyle = sky; ctx.fillRect(x - w / 2, -h + w / 2, w, h - w / 2); ctx.beginPath(); ctx.arc(x, -h + w / 2, w / 2, Math.PI, 0); ctx.fill(); ctx.fillStyle = f; }
  function windows(x0, x1, y0, y1, stepX, stepY) { const f = ctx.fillStyle; ctx.fillStyle = P.win; for (let y = y0; y < y1; y += stepY) for (let x = x0; x < x1; x += stepX) if (P.night < .5 || hash(x * 13 + y * 7) % 3 !== 0) R(x, y, 3, 5); ctx.fillStyle = f; }
  const LM = {
    de(c, sky) {
      ctx.save(); ctx.scale(1.4, 1.4);
      R(-64, -6, 128, 6); for (let i = 0; i < 6; i++) R(-58 + i * 22, -48, 8, 42);
      R(-62, -58, 124, 10); R(-42, -66, 84, 8);
      ctx.fillStyle = nightMix("#4f8a6e", .6); R(-14, -72, 28, 6); tri(-14, -72, -8, -84, -2, -72); tri(2, -72, 8, -84, 14, -72); R(-2, -90, 4, 18); ctx.fillStyle = c;
      ctx.restore();
      ctx.fillStyle = nightMix("#b8c0c8", .6); R(125, -150, 7, 150); circ(128.5, -116, 13); R(127.5, -196, 2, 46); R(123, -134, 11, 4); ctx.fillStyle = "rgba(255,255,255,.35)"; circ(124, -120, 4); ctx.fillStyle = c;
      if (P.night > .4) { ctx.fillStyle = "#ff4a3a"; circ(128.5, -196, 2); }
    },
    fr(c, sky) {
      ctx.beginPath(); ctx.moveTo(-44, 0); ctx.quadraticCurveTo(-16, -58, -7, -150); ctx.lineTo(-3, -192); ctx.lineTo(3, -192); ctx.lineTo(7, -150);
      ctx.quadraticCurveTo(16, -58, 44, 0); ctx.lineTo(29, 0); ctx.quadraticCurveTo(0, -42, -29, 0); ctx.closePath(); ctx.fill();
      R(-27, -64, 54, 5); R(-14, -118, 28, 4); R(-1, -205, 2, 14);
      if (P.night > .4) { ctx.fillStyle = "rgba(255,215,120,.85)"; for (let i = 0; i < 26; i++) { const y = -10 - i * 7.2; const w = 40 * Math.pow(1 - i / 28, 1.6); if (hash(i + frameNo / 8 | 0) % 4 === 0) { circ(-w, y, 1.4); circ(w, y, 1.4); } } }
    },
    gb(c, sky) {
      R(-130, -42, 72, 42); for (let i = 0; i < 4; i++) R(-128 + i * 20, -56, 7, 14);
      R(-56, -128, 26, 128); tri(-58, -128, -43, -166, -28, -128); R(-44.5, -178, 3, 12);
      const f = ctx.fillStyle; ctx.fillStyle = P.night > .4 ? "#fff1b8" : "#f3e2a6"; circ(-43, -110, 8); ctx.fillStyle = "#3a3020"; R(-43.6, -116, 1.2, 6); R(-43, -110.6, 5, 1.2); ctx.fillStyle = f;
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(55, -66, 54, 0, 7); ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + blade * .05; line([55, -66, 55 + Math.cos(a) * 54, -66 + Math.sin(a) * 54], 1); }
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + blade * .05; circ(55 + Math.cos(a) * 54, -66 + Math.sin(a) * 54, 3); }
      line([55, -66, 33, 0], 4); line([55, -66, 77, 0], 4);
    },
    it(c, sky) {
      ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-100, -64); ctx.quadraticCurveTo(-10, -76, 52, -68); ctx.lineTo(66, -54); ctx.lineTo(80, -46); ctx.lineTo(100, -30); ctx.lineTo(100, 0); ctx.closePath(); ctx.fill();
      const archCol = P.night > .4 ? "#f2c879" : sky;
      for (let r = 0; r < 3; r++) for (let x = -92; x <= 92; x += 15) {
        const top = -14 - r * 19;
        if ((r === 2 && x > 44) || (r === 1 && x > 70) || (r === 0 && x > 92)) continue;
        ctx.save(); ctx.translate(0, top + 14); arch(x, 8, 14, archCol); ctx.restore();
      }
      R(-102, -66, 154, 3);
    },
    es(c, sky) {
      R(-78, -54, 156, 54); R(-34, -66, 68, 12); tri(-34, -66, 0, -84, 34, -66); R(-8, -92, 16, 8);
      [-38, 0, 38].forEach(x => arch(x, 20, 34, sky)); [-64, 64].forEach(x => arch(x, 12, 24, sky));
      R(-80, -58, 160, 4);
    },
    pt(c, sky) {
      ctx.fillStyle = "#c4432f"; ctx.strokeStyle = "#c4432f";
      R(-180, -34, 360, 5); R(-66, -116, 9, 116); R(57, -116, 9, 116); R(-66, -92, 9, 4); R(57, -92, 9, 4);
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-180, -36); ctx.quadraticCurveTo(-110, -60, -62, -114); ctx.moveTo(-62, -114); ctx.quadraticCurveTo(0, -38, 62, -114); ctx.moveTo(62, -114); ctx.quadraticCurveTo(110, -60, 180, -36); ctx.stroke();
      ctx.lineWidth = 1; for (let x = -54; x <= 54; x += 9) { const y = -76 - 38 * (x / 62) * (x / 62); line([x, y, x, -34], 1); }
      if (P.night > .4) { ctx.fillStyle = "#ffe08a"; for (let x = -170; x <= 170; x += 20) circ(x, -36, 1.6); }
      ctx.fillStyle = c;
    },
    nl(c, sky) {
      const hs = [62, 54, 72, 58, 68, 50];
      hs.forEach((h, i) => {
        const x = -130 + i * 23; R(x, -h, 21, h); R(x + 3, -h - 7, 15, 7); R(x + 6, -h - 13, 9, 6);
        const f = ctx.fillStyle; ctx.fillStyle = P.night > .4 ? P.win : sky; for (let r = 0; r < 3; r++) { R(x + 4, -h + 8 + r * 15, 4, 7); R(x + 13, -h + 8 + r * 15, 4, 7); } ctx.fillStyle = f;
      });
      ctx.beginPath(); ctx.moveTo(70, 0); ctx.lineTo(75, -58); ctx.lineTo(89, -58); ctx.lineTo(94, 0); ctx.closePath(); ctx.fill();
      tri(72, -58, 82, -70, 92, -58);
      ctx.strokeStyle = c; for (let i = 0; i < 4; i++) { const a = blade * .8 + i * Math.PI / 2; line([82, -62, 82 + Math.cos(a) * 44, -62 + Math.sin(a) * 44], 5); }
    },
    at(c, sky) {
      R(-120, -42, 62, 42); tri(-122, -42, -89, -66, -56, -42); R(-70, -86, 18, 86); tri(-72, -86, -61, -160, -50, -86);
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(55, -66, 48, 0, 7); ctx.stroke();
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + blade * .04; line([55, -66, 55 + Math.cos(a) * 48, -66 + Math.sin(a) * 48], 1); }
      for (let i = 0; i < 15; i++) { const a = i * 2 * Math.PI / 15 + blade * .04; ctx.fillStyle = P.night > .4 ? "#f6d77e" : "#c0392b"; R(55 + Math.cos(a) * 48 - 3, -66 + Math.sin(a) * 48, 6, 5); ctx.fillStyle = c; }
      line([55, -66, 30, 0], 4); line([55, -66, 80, 0], 4);
    },
    ch(c, sky) {
      ctx.globalAlpha = .55;
      ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-150, -72); ctx.lineTo(-120, -48); ctx.lineTo(-70, -110); ctx.lineTo(-30, -62); ctx.lineTo(10, -94); ctx.lineTo(60, -42); ctx.lineTo(115, -100); ctx.lineTo(175, 0); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = P.night > .5 ? "#9aa6bd" : "#f4f6f8";
      tri(-160, -57, -150, -72, -140, -57); tri(-82, -95, -70, -110, -57, -95); tri(1, -84, 10, -94, 19, -84); tri(104, -88, 115, -100, 126, -88);
      ctx.fillStyle = c; R(6, -84, 30, 84); tri(3, -84, 21, -114, 39, -84); arch(21, 14, 24, sky);
      const f = ctx.fillStyle; ctx.fillStyle = P.night > .4 ? "#fff1b8" : sky; circ(21, -66, 7); ctx.fillStyle = f;
    },
    be(c, sky) {
      const Pt = [[0,-160],[-52,-126],[52,-126],[0,-92],[-52,-58],[52,-58],[0,-26],[-24,-110],[24,-74]];
      ctx.strokeStyle = c;
      [[0,1],[0,2],[1,4],[2,5],[4,6],[5,6],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[7,3],[8,3]].forEach(([a, b]) => line([Pt[a][0], Pt[a][1], Pt[b][0], Pt[b][1]], 4));
      line([0, -26, -26, 0], 3); line([0, -26, 26, 0], 3); line([0, -26, 0, 0], 3);
      Pt.forEach(([x, y]) => circ(x, y, 12));
      const f = ctx.fillStyle; ctx.fillStyle = P.night > .4 ? "rgba(255,240,190,.8)" : "rgba(255,255,255,.35)"; Pt.forEach(([x, y], i) => { if (P.night < .4 || (i + (frameNo / 20 | 0)) % 3) circ(x - 4, y - 4, 3.5); }); ctx.fillStyle = f;
    },
    gr(c, sky) {
      ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(-170, 0); ctx.quadraticCurveTo(-125, -50, -72, -58); ctx.lineTo(88, -58); ctx.quadraticCurveTo(130, -48, 170, 0); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      if (P.night > .4) ctx.fillStyle = "#c9a35e";
      R(-58, -66, 116, 8); for (let i = 0; i < 8; i++) R(-54 + i * 14.6, -98, 6, 32); R(-60, -106, 120, 8); tri(-62, -106, 0, -122, 62, -106);
      ctx.fillStyle = c;
    },
    pl(c, sky) {
      R(-64, -38, 128, 38); R(-42, -78, 84, 40); R(-27, -116, 54, 38); R(-17, -144, 34, 28); R(-10, -162, 20, 18); tri(-8, -162, 0, -204, 8, -162);
      R(-62, -60, 14, 22); R(48, -60, 14, 22);
      windows(-20, 20, -110, -30, 9, 12);
    },
    cz(c, sky) { // Teynkirche + Karlsbrücke
      R(-150, -34, 170, 6); [-130, -90, -50, -10].forEach(x => arch(x, 26, 28, sky));
      ctx.fillStyle = c; R(-150, -34, 6, 34); R(14, -34, 6, 34);
      [[40, 0], [84, 0]].forEach(([x]) => { R(x, -120, 26, 120); tri(x - 4, -120, x + 13, -175, x + 30, -120); [-6, 30].forEach(dx => tri(x + dx, -120, x + dx + 3, -138, x + dx + 6, -120)); tri(x + 7, -150, x + 13, -184, x + 19, -150); ctx.fillStyle = "#e7b53a"; circ(x + 13, -186, 3); [-6, 30].forEach(dx => circ(x + dx + 3, -140, 1.8)); ctx.fillStyle = c; });
      R(60, -60, 30, 60); tri(56, -60, 75, -92, 94, -60);
      windows(44, 64, -110, -20, 9, 14); windows(88, 108, -110, -20, 9, 14);
    },
    dk(c, sky) { // Nyhavn + Kleine Meerjungfrau
      const cols = ["#d9573b", "#e8b23a", "#3c78b5", "#e07a3f", "#5a9a6a", "#c94a5a"];
      [58, 66, 52, 70, 60, 56].forEach((h, i) => {
        const x = -150 + i * 26; ctx.fillStyle = P.night > .5 ? mixHex(cols[i], "#1a2340", .6) : cols[i]; R(x, -h, 24, h); tri(x, -h, x + 12, -h - 14, x + 24, -h);
        const f = ctx.fillStyle; ctx.fillStyle = P.night > .4 ? P.win : "rgba(255,255,255,.75)"; for (let r = 0; r < 3; r++) { R(x + 4, -h + 8 + r * 15, 5, 7); R(x + 15, -h + 8 + r * 15, 5, 7); } ctx.fillStyle = f;
      });
      ctx.fillStyle = c; R(-20, -6, 4, 6); R(-12, -70, 3, 64); tri(-12, -70, -12, -40, 14, -46);
      ctx.beginPath(); ctx.ellipse(90, -6, 30, 10, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(82, -14); ctx.quadraticCurveTo(78, -30, 86, -38); ctx.quadraticCurveTo(92, -30, 96, -16); ctx.closePath(); ctx.fill(); circ(86, -42, 5);
      ctx.beginPath(); ctx.moveTo(94, -16); ctx.quadraticCurveTo(110, -12, 112, -20); ctx.lineTo(108, -14); ctx.fill();
    },
    se(c, sky) { // Stadshuset
      R(-130, -46, 150, 46); for (let x = -124; x < 16; x += 14) { const f = ctx.fillStyle; ctx.fillStyle = P.night > .4 ? P.win : sky; R(x, -36, 5, 10); ctx.fillStyle = f; }
      R(20, -150, 34, 150); R(16, -156, 42, 8); R(30, -176, 14, 20);
      ctx.fillStyle = "#e7b53a"; [[30, -186], [37, -192], [44, -186]].forEach(([x, y]) => { tri(x - 4, y + 6, x, y - 4, x + 4, y + 6); });
      ctx.fillStyle = c; windows(26, 50, -140, -60, 8, 14);
      ctx.globalAlpha = .45; R(-140, -8, 220, 8); ctx.globalAlpha = 1;
    },
    hu(c, sky) { // Parlament
      R(-150, -44, 300, 44); for (let x = -146; x < 150; x += 20) tri(x, -44, x + 4, -60, x + 8, -44);
      R(-30, -80, 60, 36); ctx.fillStyle = nightMix("#b83a2c", .6); ctx.beginPath(); ctx.ellipse(0, -80, 30, 34, 0, Math.PI, 0); ctx.fill(); R(-3, -130, 6, 20); tri(-4, -128, 0, -150, 4, -128); ctx.fillStyle = c;
      [-120, -70, 70, 120].forEach(x => { R(x - 6, -84, 12, 40); tri(x - 7, -84, x, -110, x + 7, -84); });
      windows(-140, 140, -36, -8, 10, 12);
      if (P.night > .3) { ctx.globalAlpha = .25; ctx.fillStyle = "#ffd27a"; R(-150, -6, 300, 6); ctx.globalAlpha = 1; }
    },
    ie(c, sky) { // Ha'penny Bridge + Spire
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-120, -10); ctx.quadraticCurveTo(-40, -58, 40, -10); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-120, -20); ctx.quadraticCurveTo(-40, -66, 40, -20); ctx.stroke();
      for (let x = -110; x <= 30; x += 12) { const tt = (x + 120) / 160; const y = -10 - 48 * 4 * tt * (1 - tt) * .5 - 24 * 4 * tt * (1 - tt) * .5; line([x, y, x, y - 8], 1.5); }
      if (P.night > .4) { ctx.fillStyle = "#ffe08a"; [-100, -60, -20, 20].forEach(x => circ(x, -50 + Math.abs(x + 40) * .35, 2.4)); }
      ctx.fillStyle = c; tri(96, 0, 100, -210, 104, 0);
      [-150, -134].forEach((x, i) => { R(x, -60 - i * 10, 14, 60 + i * 10); });
      R(120, -70, 40, 70); windows(124, 156, -62, -10, 9, 12);
    }
  };
  const STONE = {de:"#cdb48c", fr:"#7d5a40", gb:"#c9a764", it:"#d6ae78", es:"#dcc49a", pt:"#8f98a3", nl:"#8d5a42", at:"#a8a094", ch:"#b07a4a", be:"#c3ccd4", gr:"#f0ead9", pl:"#cbbd9f", cz:"#3e434b", dk:"#7d8794", se:"#a9573c", hu:"#ece3cf", ie:"#c7cdd3"};
  const CITY = {
    de: {c: ["#d9cbb5", "#c8b89c", "#b9a98e"], r: "#8a3b2a", t: "gable"},
    fr: {c: ["#efe6d2", "#e6dcc4", "#ddd1b6"], r: "#5d6b78", t: "mansard"},
    gb: {c: ["#a8553a", "#b8664a", "#9a4a33"], r: "#3d3d44", t: "flat"},
    it: {c: ["#d98c5f", "#e3b778", "#c7684a", "#e8c99a"], r: "#a2492f", t: "low"},
    es: {c: ["#efe0c0", "#e6cfa6", "#f3e9d2"], r: "#b8613f", t: "low"},
    pt: {c: ["#f2c94c", "#e57b5a", "#5aa3c8", "#f4efe6", "#e89aa8"], r: "#b8613f", t: "low"},
    nl: {c: ["#8d5a42", "#6e4636", "#a8735a", "#4f3a30"], r: "#3b2f2a", t: "step"},
    at: {c: ["#f0e2b8", "#e8d0a0", "#f4ead0"], r: "#5a6a5a", t: "mansard"},
    ch: {c: ["#e8dcc6", "#d9c2a0", "#f1e8d8"], r: "#7a3b2a", t: "steep"},
    be: {c: ["#b56a4a", "#c98a62", "#e4d3b8"], r: "#3b2f2a", t: "step"},
    gr: {c: ["#f6f4ee", "#eef2f5", "#e9ecef"], r: "#2f6fb5", t: "dome"},
    pl: {c: ["#e9c46a", "#e76f51", "#f4a261", "#cbd5c0"], r: "#7a3b2a", t: "gable"},
    cz: {c: ["#e9d8b4", "#f0c987", "#d8a07a"], r: "#a2492f", t: "steep"},
    dk: {c: ["#d9573b", "#e8b23a", "#3c78b5", "#e07a3f", "#5a9a6a"], r: "#3b2f2a", t: "gable"},
    se: {c: ["#c8553a", "#e2b35b", "#d98c5f", "#9c3d2e"], r: "#3b2f2a", t: "gable"},
    hu: {c: ["#e8dfcc", "#d9c7a8", "#efe7d8"], r: "#7a3b2a", t: "mansard"},
    ie: {c: ["#2f6f4e", "#c0392b", "#2c5d8a", "#e6b422", "#6b3d7a"], r: "#3d3d44", t: "flat"}
  };
  const RIVER = {fr: 1, gb: 1, pt: 1, hu: 1, cz: 1, nl: 1, de: 1, se: 1, dk: 1, ie: 1, pl: 1};
  const nightMix = (c, f) => mixHex(c, "#1a2340", P.night * (f == null ? .65 : f));
  function house(x, w, h, ground, col, roof, type) {
    ctx.fillStyle = col; ctx.fillRect(x, ground - h, w, h);
    ctx.fillStyle = roof;
    if (type === "gable" || type === "steep") { const rh = type === "steep" ? w * .7 : w * .45; ctx.beginPath(); ctx.moveTo(x - 2, ground - h); ctx.lineTo(x + w / 2, ground - h - rh); ctx.lineTo(x + w + 2, ground - h); ctx.fill(); }
    else if (type === "mansard") { ctx.beginPath(); ctx.moveTo(x - 1, ground - h); ctx.lineTo(x + 4, ground - h - w * .28); ctx.lineTo(x + w - 4, ground - h - w * .28); ctx.lineTo(x + w + 1, ground - h); ctx.fill(); }
    else if (type === "step") { const st = w / 5; for (let i = 0; i < 3; i++) ctx.fillRect(x + st * i, ground - h - st * (i + 1) * .9, w - st * i * 2, st * .9 + 1); ctx.fillStyle = col; }
    else if (type === "low") { ctx.beginPath(); ctx.moveTo(x - 2, ground - h); ctx.lineTo(x + w / 2, ground - h - w * .2); ctx.lineTo(x + w + 2, ground - h); ctx.fill(); }
    else if (type === "dome") { if (hash(Math.round(x * 7)) % 3 === 0) { ctx.beginPath(); ctx.arc(x + w / 2, ground - h, w * .32, Math.PI, 0); ctx.fill(); } }
    else ctx.fillRect(x - 1, ground - h - 3, w + 2, 3);
    if (WINTER) { ctx.fillStyle = P.snow; if (type === "gable" || type === "steep" || type === "low") { const rh = type === "steep" ? w * .7 : type === "low" ? w * .2 : w * .45; ctx.beginPath(); ctx.moveTo(x + w * .18, ground - h - rh * .64); ctx.lineTo(x + w / 2, ground - h - rh - 1); ctx.lineTo(x + w * .82, ground - h - rh * .64); ctx.fill(); } else ctx.fillRect(x - 1, ground - h - (type === "mansard" ? w * .28 : 3) - 2, w + 2, 3); }
    ctx.fillStyle = P.night > .4 ? "#f6d77e" : "rgba(30,40,55,.35)";
    for (let y = ground - h + 6; y < ground - 8; y += 10) for (let wx = x + 4; wx < x + w - 5; wx += 7) if (P.night < .4 || hash(Math.round(wx * 3 + y * 11)) % 3 !== 0) ctx.fillRect(wx, y, 3, 5);
  }
  const HMAX = {de:196, fr:205, gb:178, it:76, es:92, pt:116, nl:85, at:160, ch:114, be:172, gr:122, pl:204, cz:184, dk:84, se:192, hu:150, ie:210};
  function drawLandmark(code, x, base, k, mirror) {
    if (!code || !LM[code]) return;
    k = Math.min((base - 140) / HMAX[code], k * 1.8);
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, base); ctx.scale(k, mirror ? -k * .55 : k);
    const base0 = nightMix(STONE[code] || "#4c5c70", .7);
    const gr = ctx.createLinearGradient(0, -HMAX[code], 0, 0);
    gr.addColorStop(0, mixHex(base0, "#ffffff", (WINTER ? .45 : .22) * L)); gr.addColorStop(.6, base0); gr.addColorStop(1, mixHex(base0, "#000000", .28));
    ctx.fillStyle = gr; ctx.strokeStyle = gr; ctx.lineCap = "round";
    LM[code](gr, P.bottom);
    ctx.restore();
  }
  function cloud(x, y, s) {
    ctx.beginPath(); ctx.ellipse(x, y, 46 * s, 16 * s, 0, 0, 7); ctx.ellipse(x - 26 * s, y + 4 * s, 26 * s, 12 * s, 0, 0, 7); ctx.ellipse(x + 24 * s, y - 6 * s, 30 * s, 16 * s, 0, 0, 7); ctx.fill();
  }
  function draw(dt) {
    const g0 = geo(), { roadTop, laneY, horizon, s } = g0;
    const city = !!cur.code;
    const g = ctx.createLinearGradient(0, 0, 0, roadTop);
    g.addColorStop(0, P.top); g.addColorStop(1, P.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, roadTop + 2);
    if (P.night > .2) { stars.forEach(st => { ctx.globalAlpha = P.night * (.5 + .5 * Math.sin(blade * .7 + st.tw)); ctx.fillStyle = "#fff"; ctx.fillRect(st.x * W, st.y * H, st.r, st.r); }); ctx.globalAlpha = 1; }
    const sunY = H * (.12 + (1 - L) * .3);
    if (L > .1) { ctx.fillStyle = D > .3 ? "#ffcf7a" : "#ffe9a0"; ctx.globalAlpha = Math.min(1, L * 1.4); ctx.beginPath(); ctx.arc(W * .3, sunY, 26, 0, 7); ctx.fill(); ctx.globalAlpha = .18 * L; ctx.beginPath(); ctx.arc(W * .3, sunY, 46, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    if (P.night > .4) { ctx.fillStyle = "#f2efe2"; ctx.beginPath(); ctx.arc(W * .78, H * .14, 18, 0, 7); ctx.fill(); ctx.fillStyle = P.top; ctx.beginPath(); ctx.arc(W * .78 + 8, H * .14 - 5, 16, 0, 7); ctx.fill(); }
    ctx.fillStyle = P.night > .5 ? "rgba(200,210,230,.12)" : D > .4 ? "rgba(255,225,205,.75)" : "rgba(255,255,255,.85)";
    const cInk = P.night > .5 ? "rgba(200,210,230,.25)" : "rgba(20,38,56,.75)";
    clouds.forEach(c => { c.x -= (c.v + speed * .05) * dt; if (c.x < -150) { c.x = W + 150; c.y = 40 + Math.random() * H * .3; } cloud(c.x, c.y, c.s); ctx.strokeStyle = cInk; ctx.lineWidth = 2; ctx.stroke(); });
    if (L > .5 && !WINTER) { ctx.strokeStyle = "rgba(30,30,40,.55)"; ctx.lineWidth = 1.5; birds.forEach(b => { b.x += b.v * dt; const f = Math.sin(blade * 6 + b.p) * 4; ctx.beginPath(); ctx.moveTo(b.x - 6, b.y - f); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + 6, b.y - f); ctx.stroke(); }); birds = birds.filter(b => b.x < W + 20); if (!birds.length && Math.random() < .003) { const y = 60 + Math.random() * H * .2; for (let i = 0; i < 5; i++) birds.push({x: -20 - i * 16, y: y + (i % 2) * 10 + i * 3, v: 40 + Math.random() * 8, p: i}); } }
    if (!city) {
      // Landschaft im Illustrationsstil: Ebenen mit eigener Geschwindigkeit, je nach Strecke flach (Norden) bis alpin (Süden)
      const f = landF, ink = nightMix("#142638", .35), lw = Math.max(1.6, 1.9 * Math.min(1.4, s));
      const alps = Math.max(0, Math.min(1, (f - .55) / .35)), hills = Math.max(0, 1 - Math.abs(f - .5) / .38), north = Math.max(0, 1 - f / .32);
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      // 1) ferne Berge (fast unbewegt)
      const mH = H * (.05 + .19 * alps + .05 * hills) * (1 - north * .85), base = horizon + 6;
      if (mH > 8) {
        const step = (110 + 50 * alps) * s, off = mod(scroll * .02, step), b0 = Math.floor(scroll * .02 / step), peaks = [];
        for (let i = -1; i < W / step + 2; i++) { const hv = hash(b0 + i + 3); peaks.push([i * step - off + (hv % 37) * s, mH * (.55 + (hv % 100) / 200)]); }
        ctx.beginPath(); ctx.moveTo(-20, base);
        peaks.forEach(([px, ph], k) => { const pv = peaks[k - 1]; ctx.lineTo(px - step * .5, base - Math.min(ph, pv ? pv[1] : ph) * .32); ctx.lineTo(px, base - ph); });
        ctx.lineTo(W + 20, base); ctx.closePath();
        ctx.fillStyle = nightMix(P.mount); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
        ctx.fillStyle = nightMix(WINTER ? "#ffffff" : "#F4F7FA");
        peaks.forEach(([px, ph]) => { if (ph < H * .06) return; const c = ph * (WINTER ? .45 : .28), kx = c * (step * .5) / (.68 * ph);
          ctx.beginPath(); ctx.moveTo(px - kx, base - ph + c); ctx.lineTo(px, base - ph); ctx.lineTo(px + kx, base - ph + c); ctx.lineTo(px + kx * .35, base - ph + c * .72); ctx.lineTo(px, base - ph + c * 1.02); ctx.lineTo(px - kx * .45, base - ph + c * .7); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      }
      // 2) mittlere Hügel mit Wäldern
      const hb = horizon + 10, hAmp = (12 + 18 * hills + 8 * alps) * s;
      const hillY = x => { const u = x + scroll * .06; return hb - hAmp - 12 * s * Math.sin(u / (110 * s)) - 7 * s * Math.sin(u / (47 * s) + 1) * (1 - north * .6); };
      ctx.beginPath(); ctx.moveTo(-10, roadTop); for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, hillY(x)); ctx.lineTo(W + 10, roadTop); ctx.closePath();
      ctx.fillStyle = P.hill2; ctx.fill();
      ctx.beginPath(); for (let x = -10; x <= W + 10; x += 8) x === -10 ? ctx.moveTo(x, hillY(x)) : ctx.lineTo(x, hillY(x)); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      const fs2 = 30 * s, fo2 = mod(scroll * .06, fs2), fb2 = Math.floor(scroll * .06 / fs2), dens = .25 + .55 * hills + .4 * alps - .2 * north + (WINTER ? .3 : 0);
      for (let i = -1; i < W / fs2 + 2; i++) {
        const hv = hash(fb2 + i + 41); if ((hv % 100) / 100 > dens) continue;
        const x = i * fs2 - fo2, y = hillY(x) + 4 * s;
        for (let k = 0; k < 2 + hv % 2; k++) {
          const tx = x + k * 9 * s, ty = y + (k % 2) * 3 * s, r = (6 + (hv >> (k + 3)) % 4) * s;
          if (alps > .5 || WINTER) { ctx.fillStyle = WINTER ? nightMix("#2f5a3c") : P.forest2; ctx.beginPath(); ctx.moveTo(tx - r * .8, ty + r * .6); ctx.lineTo(tx, ty - r * 1.6); ctx.lineTo(tx + r * .8, ty + r * .6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * .7; ctx.stroke();
            if (WINTER) { ctx.fillStyle = P.snow; ctx.beginPath(); ctx.moveTo(tx - r * .35, ty - r * .6); ctx.lineTo(tx, ty - r * 1.6); ctx.lineTo(tx + r * .35, ty - r * .6); ctx.fill(); } }
          else { ctx.fillStyle = k % 2 ? P.forest : P.forest2; ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * .7; ctx.stroke(); }
        }
      }
      // 3) Dörfer mit Kirchturm, in der Mitte der Strecke ab und zu eine Burg
      const vs = 620 * Math.max(1, s * .8), vo = mod(scroll * .1, vs), vb = Math.floor((scroll * .1) / vs);
      for (let i = -1; i < W / vs + 2; i++) {
        const hv = hash(vb + i + 99); if (hv % 3 === 2) continue;
        const vx = i * vs - vo + 120 + hv % 260, gy = hillY(vx + 40 * s) + 8 * s;
        if (hills > .45 && hv % 5 === 0) { // Burg
          const bw = 46 * s, bh = 22 * s; ctx.fillStyle = nightMix("#C9B48E", .6); ctx.strokeStyle = ink; ctx.lineWidth = lw * .8;
          ctx.beginPath(); ctx.rect(vx, gy - bh, bw, bh); ctx.rect(vx - 6 * s, gy - bh - 14 * s, 12 * s, bh + 14 * s); ctx.rect(vx + bw - 6 * s, gy - bh - 20 * s, 13 * s, bh + 20 * s); ctx.fill(); ctx.stroke();
          ctx.fillStyle = nightMix("#B8402F", .6); [[vx, 12, 14], [vx + bw + .5 * s, 13, 20]].forEach(([tx, tw, th]) => { ctx.beginPath(); ctx.moveTo(tx - tw * .62 * s, gy - bh - th * s); ctx.lineTo(tx, gy - bh - th * s - 14 * s); ctx.lineTo(tx + tw * .62 * s, gy - bh - th * s); ctx.closePath(); ctx.fill(); ctx.stroke(); });
          for (let k = 0; k < 4; k++) { ctx.fillStyle = nightMix("#C9B48E", .6); ctx.fillRect(vx + 8 * s + k * 9 * s, gy - bh - 5 * s, 5 * s, 5 * s); }
          if (P.night > .4) { ctx.fillStyle = "#f6d77e"; ctx.fillRect(vx + 18 * s, gy - bh * .6, 4 * s, 5 * s); }
          continue;
        }
        for (let j = 0; j < 4; j++) { const hx = vx + j * 15 * s, hh = (9 + (hash(hv + j) % 5)) * s;
          ctx.fillStyle = nightMix("#F3E6CC", .7); ctx.strokeStyle = ink; ctx.lineWidth = lw * .7; ctx.beginPath(); ctx.rect(hx, gy - hh, 12 * s, hh); ctx.fill(); ctx.stroke();
          ctx.fillStyle = nightMix(j % 2 ? "#C2553F" : "#A8452F", .7); ctx.beginPath(); ctx.moveTo(hx - 2 * s, gy - hh); ctx.lineTo(hx + 6 * s, gy - hh - 7 * s); ctx.lineTo(hx + 14 * s, gy - hh); ctx.closePath(); ctx.fill(); ctx.stroke();
          if (WINTER) { ctx.fillStyle = P.snow; ctx.beginPath(); ctx.moveTo(hx + 1 * s, gy - hh - 3 * s); ctx.lineTo(hx + 6 * s, gy - hh - 7 * s); ctx.lineTo(hx + 11 * s, gy - hh - 3 * s); ctx.fill(); }
          ctx.fillStyle = P.night > .4 ? "#f6d77e" : nightMix("#5d7a93", .7); ctx.fillRect(hx + 4 * s, gy - hh + 3 * s, 3.5 * s, 3.5 * s); }
        const cx = vx + 64 * s; ctx.fillStyle = nightMix("#F3E6CC", .7); ctx.strokeStyle = ink; ctx.lineWidth = lw * .7;
        ctx.beginPath(); ctx.rect(cx, gy - 26 * s, 10 * s, 26 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = nightMix(alps > .4 ? "#5E7F6E" : "#3E5F73", .7); ctx.beginPath();
        if (alps > .4) { ctx.ellipse(cx + 5 * s, gy - 30 * s, 6 * s, 6 * s, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx + 5 * s, gy - 36 * s); ctx.lineTo(cx + 5 * s, gy - 42 * s); ctx.stroke(); }
        else { ctx.moveTo(cx - 2 * s, gy - 26 * s); ctx.lineTo(cx + 5 * s, gy - 44 * s); ctx.lineTo(cx + 12 * s, gy - 26 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      }
      // 4) Windräder im flachen Norden
      if (f < .5) {
        const span = 240;
        for (let i = -1; i < W / span + 2; i++) {
          const off = mod(scroll * .18, span), x = i * span - off + 60, idx = Math.floor((scroll * .18) / span) + i;
          if ((hash(idx + 5) % 100) / 100 > .25 + north * .75) continue;
          drawTurbine(x, horizon - 2, (40 + (mod(idx * 37, 3)) * 8) * s, blade + idx);
        }
      }
      // 5) vordere Hügelkante mit Feldern
      const nearY = x => { const u = x + scroll * .35; return horizon + 10 - (7 + 4 * hills) * s * Math.sin(u / (70 * s)) - 4 * s * Math.sin(u / (23 * s)); };
      ctx.beginPath(); ctx.moveTo(-10, roadTop); for (let x = -10; x <= W + 10; x += 8) ctx.lineTo(x, nearY(x)); ctx.lineTo(W + 10, roadTop); ctx.closePath();
      ctx.fillStyle = P.hill; ctx.fill();
      ctx.beginPath(); for (let x = -10; x <= W + 10; x += 8) x === -10 ? ctx.moveTo(x, nearY(x)) : ctx.lineTo(x, nearY(x)); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = P.grass; ctx.fillRect(0, horizon + 18, W, roadTop - horizon - 18);
      const fTop = horizon + 20, fH = (roadTop - horizon) * .3, fsz = 220, fo = mod(scroll * .5, fsz), fb = Math.floor((scroll * .5) / fsz);
      const FIELD = WINTER ? ["#eef3f8", "#e3eaf1", "#f4f7fa", "#d9e2ea", "#eaf0f5", "#e6edf3"] : north > .2 ? ["#F2C94C", "#9CCB6B", "#E9D27A", "#6FA650", "#F2C94C", "#A9D47C"] : alps > .3 ? ["#8CC56A", "#A4D27E", "#7DBB5E", "#B6DB8C"] : ["#E8C93A", "#86BC62", "#5F9145", "#B8A06A", "#93C16A", "#E8C93A"];
      for (let i = -1; i < W / fsz + 2; i++) {
        const hv = hash(fb + i + 7), fx = i * fsz - fo, col = nightMix(FIELD[hv % FIELD.length], .7);
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx, fTop + fH); ctx.lineTo(fx + 14, fTop); ctx.lineTo(fx + fsz + 14, fTop); ctx.lineTo(fx + fsz, fTop + fH); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(20,38,56,.22)"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = "rgba(20,38,56,.09)"; for (let l = 1; l < 4; l++) { const ly = fTop + fH * l / 4; ctx.beginPath(); ctx.moveTo(fx + 14 - 14 * l / 4, ly); ctx.lineTo(fx + fsz + 14 - 14 * l / 4, ly); ctx.stroke(); }
      }
      // 6) Bäume, Tannen und Schneemänner am Straßenrand
      for (let x = -mod(scroll * .7, 90); x < W; x += 90) {
        const hv = hash(Math.floor((scroll * .7 + x) / 90));
        if (hv % 3 === 0) {
          const gy = roadTop - 10 * s;
          if (WINTER || alps > .5) {
            ctx.fillStyle = WINTER ? mixHex("#0e2216", "#2f5a3c", L) : P.forest2; ctx.strokeStyle = ink; ctx.lineWidth = lw * .8;
            for (let k = 0; k < 3; k++) { const w = (16 - k * 4) * s, y = gy - k * 10 * s; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - 16 * s); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
            if (WINTER) { ctx.fillStyle = P.snow; for (let k = 0; k < 3; k++) { const w = (9 - k * 2.5) * s, y = gy - k * 10 * s - 9 * s; ctx.beginPath(); ctx.moveTo(x - w, y + 2 * s); ctx.lineTo(x, y - 7 * s); ctx.lineTo(x + w, y + 2 * s); ctx.fill(); } }
            ctx.fillStyle = mixHex("#2a1d14", "#6b4a32", L); ctx.fillRect(x - 2 * s, gy, 4 * s, 8 * s);
            if (WINTER && P.night > .4 && hv % 9 === 0) { const cols = ["#ff5a4e", "#ffd34d", "#5fd1ff", "#7dff8a"]; for (let k = 0; k < 7; k++) { if ((frameNo >> 4) % 2 === k % 2) continue; ctx.fillStyle = cols[k % 4]; ctx.beginPath(); ctx.arc(x + (k % 3 - 1) * 7 * s, gy - (k * 4) * s, 1.8 * s, 0, 7); ctx.fill(); } }
          } else {
            ctx.fillStyle = mixHex("#2a1d14", "#7a5537", L); ctx.strokeStyle = ink; ctx.lineWidth = lw * .8;
            ctx.beginPath(); ctx.rect(x - 2.5 * s, roadTop - 18 * s, 5 * s, 12 * s); ctx.fill(); ctx.stroke();
            ctx.fillStyle = hv % 2 ? P.forest : mixHex("#14301c", "#5C9A48", L);
            ctx.beginPath(); ctx.arc(x - 6 * s, roadTop - 22 * s, 9 * s, 0, 7); ctx.arc(x + 6 * s, roadTop - 23 * s, 9 * s, 0, 7); ctx.arc(x, roadTop - 31 * s, 11 * s, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(x - 6 * s, roadTop - 22 * s, 9 * s, Math.PI * .5, Math.PI * 1.35); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 6 * s, roadTop - 23 * s, 9 * s, -Math.PI * .35, Math.PI * .5); ctx.stroke(); ctx.beginPath(); ctx.arc(x, roadTop - 31 * s, 11 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
          }
        } else if (WINTER && hv % 23 === 1) {
          const gy = roadTop - 10 * s; ctx.fillStyle = mixHex("#c9d2dc", "#ffffff", L); ctx.strokeStyle = ink; ctx.lineWidth = lw * .7;
          [[9, 10], [24, 7], [35, 5]].forEach(([dy, r]) => { ctx.beginPath(); ctx.arc(x, gy - dy * s, r * s, 0, 7); ctx.fill(); ctx.stroke(); });
          ctx.fillStyle = "#142638"; ctx.fillRect(x - 5 * s, gy - 43 * s, 10 * s, 3 * s); ctx.fillRect(x - 3.5 * s, gy - 50 * s, 7 * s, 7 * s);
          ctx.fillStyle = "#E8862F"; ctx.beginPath(); ctx.moveTo(x, gy - 35 * s); ctx.lineTo(x + 7 * s, gy - 34 * s); ctx.lineTo(x, gy - 33 * s); ctx.fill();
          ctx.fillStyle = "#D65340"; ctx.fillRect(x - 6 * s, gy - 30 * s, 12 * s, 3 * s);
        }
      }
    } else {
      const ground = roadTop - 10, slot = 38, pal = CITY[cur.code] || CITY.de;
      const river = RIVER[cur.code], waterH = river ? Math.max(16, H * .045) : 0, lmBase = ground - waterH;
      const off = mod(scroll * .12, slot), base = Math.floor((scroll * .12) / slot);
      // ferne Skyline, leicht in den Farben der Stadt
      for (let i = -1; i < W / slot + 2; i++) {
        const hv = hash(base + i), h = (H * .08) + (hv % 1000) / 1000 * H * .15, x = i * slot - off;
        const col = mixHex(P.city2, nightMix(pal.c[hv % pal.c.length]), .38);
        ctx.fillStyle = col; ctx.fillRect(x, lmBase - h, slot - 3, h);
        if (WINTER) { ctx.fillStyle = mixHex(P.city2, P.snow, .7); ctx.fillRect(x, lmBase - h - 1, slot - 3, 2.5); }
        if (hv % 4 === 0) { ctx.fillStyle = mixHex(P.city2, nightMix(pal.r), .4); ctx.beginPath(); ctx.moveTo(x - 1, lmBase - h); ctx.lineTo(x + (slot - 3) / 2, lmBase - h - 10); ctx.lineTo(x + slot - 2, lmBase - h); ctx.fill(); }
        ctx.fillStyle = P.win;
        for (let y = lmBase - h + 6; y < lmBase - 6; y += 11) for (let wx = x + 5; wx < x + slot - 8; wx += 8) if (hash((base + i) * 31 + y * 7 + wx) % 3 === 0) ctx.fillRect(wx, y, 3, 4);
      }
      // Dunst am Horizont
      const hz = ctx.createLinearGradient(0, lmBase - H * .2, 0, lmBase); hz.addColorStop(0, "rgba(255,255,255,0)"); hz.addColorStop(1, P.night > .5 ? "rgba(40,50,90,.25)" : "rgba(255,255,255,.22)"); ctx.fillStyle = hz; ctx.fillRect(0, lmBase - H * .2, W, H * .2);
      const k = s * .95;
      if (prev) drawLandmark(prev.code, prev.x, lmBase, k);
      drawLandmark(cur.code, cur.x, lmBase, k);
      if (river) {
        const wg = ctx.createLinearGradient(0, lmBase, 0, ground); wg.addColorStop(0, nightMix("#5b88b0", .6)); wg.addColorStop(1, nightMix("#2c4f70", .6));
        ctx.fillStyle = wg; ctx.fillRect(0, lmBase, W, waterH);
        ctx.save(); ctx.beginPath(); ctx.rect(0, lmBase, W, waterH); ctx.clip(); ctx.globalAlpha = .28;
        drawLandmark(cur.code, cur.x, lmBase, k, true); ctx.restore();
        ctx.fillStyle = P.night > .4 ? "rgba(255,220,140,.45)" : "rgba(255,255,255,.55)";
        for (let i = 0; i < 26; i++) { const wx = mod(i * 137 - scroll * .2 + Math.sin(blade + i) * 6, W + 40) - 20, wy = lmBase + 3 + (i * 7) % Math.max(4, waterH - 5); ctx.fillRect(wx, wy, 10 + (i % 3) * 8, 1.5); }
        ctx.fillStyle = nightMix("#9a9488", .6); ctx.fillRect(0, lmBase - 2, W, 3);
      } else {
        // Häuserreihe vorne
        const hs = 54, ho = mod(scroll * .35, hs), hb = Math.floor((scroll * .35) / hs);
        for (let i = -1; i < W / hs + 2; i++) {
          const hv = hash(hb + i + 500), w = 40 + hv % 12, hh = (H * .05) + (hv % 100) / 100 * H * .05;
          house(i * hs - ho, w, hh, ground, nightMix(pal.c[hv % pal.c.length]), nightMix(pal.r), pal.t);
        }
      }
      ctx.fillStyle = P.pave; ctx.fillRect(0, ground, W, roadTop - ground);
    }
    bridges.forEach(b => { ctx.fillStyle = nightMix("#9aa0a6", .6); ctx.fillRect(b.x + 20 * s, roadTop - 70 * s, 16 * s, 70 * s); });
    signs.forEach(sg => {
      const sw = Math.max(96, sg.w || 0), sx = sg.x, sy = roadTop - 62;
      ctx.fillStyle = P.rail; ctx.fillRect(sx + 10, sy + 30, 3, 32); ctx.fillRect(sx + sw - 13, sy + 30, 3, 32);
      ctx.fillStyle = sg.kind === "bau" ? "#F2BE60" : P.sign; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx, sy, sw, 34, 6) : ctx.rect(sx, sy, sw, 34); ctx.fill(); ctx.strokeStyle = "#142638"; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = sg.kind === "bau" ? "#16181a" : "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(sx + 2.5, sy + 2.5, sw - 5, 29);
      ctx.fillStyle = sg.kind === "bau" ? "#16181a" : "#fff"; ctx.textBaseline = "middle";
      ctx.font = "800 13px 'Baloo 2', 'Arial Rounded MT Bold', sans-serif"; const w1 = ctx.measureText(sg.t1).width; ctx.fillText(sg.t1, sx + 8, sy + 12);
      ctx.font = "600 11px 'Nunito', Arial, sans-serif"; const w2 = ctx.measureText(sg.t2).width; ctx.fillText(sg.t2, sx + 8, sy + 25);
      sg.w = Math.max(w1, w2) + 18;
    });
    ctx.fillStyle = P.rail;
    if (!city) {
      const rInk = nightMix("#142638", .35);
      for (let x = -mod(scroll, 46); x < W; x += 46) { ctx.fillStyle = nightMix("#9AA3AB", .6); ctx.fillRect(x, roadTop - 11, 4, 11); ctx.strokeStyle = rInk; ctx.lineWidth = 1.2; ctx.strokeRect(x, roadTop - 11, 4, 11); }
      ctx.fillStyle = P.rail; ctx.fillRect(-2, roadTop - 13, W + 4, 6); ctx.strokeStyle = rInk; ctx.lineWidth = 1.8; ctx.strokeRect(-2, roadTop - 13, W + 4, 6);
    }
    else {
      for (let x = -mod(scroll, 150); x < W; x += 150) {
        ctx.fillStyle = P.rail; ctx.fillRect(x, roadTop - 52, 3, 48); ctx.fillRect(x, roadTop - 52, 14, 3);
        ctx.fillStyle = "#ffe79a"; ctx.fillRect(x + 10, roadTop - 49, 6, 3);
        if (P.night > .4) { const gl = ctx.createRadialGradient(x + 13, roadTop - 46, 2, x + 13, roadTop - 30, 40); gl.addColorStop(0, "rgba(255,226,140,.35)"); gl.addColorStop(1, "rgba(255,226,140,0)"); ctx.fillStyle = gl; ctx.fillRect(x - 30, roadTop - 60, 86, 70); }
        if (WINTER) {
          const cols = ["#ff5a4e", "#ffd34d", "#5fd1ff", "#7dff8a", "#ff8ad8"];
          ctx.strokeStyle = "rgba(40,40,40,.5)"; ctx.lineWidth = 1; ctx.beginPath(); for (let k = 0; k <= 15; k++) { const tt = k / 15, lx = x + 2 + tt * 148, ly = roadTop - 50 + Math.sin(tt * Math.PI) * 14; k ? ctx.lineTo(lx, ly) : ctx.moveTo(lx, ly); } ctx.stroke();
          for (let k = 1; k < 15; k++) { const tt = k / 15, lx = x + 2 + tt * 148, ly = roadTop - 50 + Math.sin(tt * Math.PI) * 14, lit = P.night > .4 && (k + (frameNo >> 4)) % 3; const c = cols[k % 5];
            if (lit) { ctx.globalAlpha = .35; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(lx, ly + 2, 6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
            ctx.fillStyle = P.night > .4 ? (lit ? c : "rgba(255,255,255,.3)") : mixHex(c, "#666666", .4); ctx.beginPath(); ctx.ellipse(lx, ly + 2, 2.2, 3, 0, 0, 7); ctx.fill(); }
          if (hash(Math.floor((scroll + x) / 150)) % 4 === 0) {
            const tx = x + 75, gy = roadTop - 4, ts = 1.7; ctx.fillStyle = mixHex("#0e2216", "#2f5a3c", L);
            for (let k = 0; k < 3; k++) { const w = (14 - k * 4) * ts, y = gy - k * 11 * ts; ctx.beginPath(); ctx.moveTo(tx - w, y); ctx.lineTo(tx, y - 16 * ts); ctx.lineTo(tx + w, y); ctx.fill(); }
            ctx.fillStyle = P.snow; for (let k = 0; k < 3; k++) { const w = (7 - k * 2) * ts, y = gy - k * 11 * ts - 10 * ts; ctx.beginPath(); ctx.moveTo(tx - w, y + 2); ctx.lineTo(tx, y - 6 * ts); ctx.lineTo(tx + w, y + 2); ctx.fill(); }
            ctx.fillStyle = "#ffd34d"; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.4 : 5.5; ctx.lineTo(tx + Math.cos(a) * r, gy - 42 * ts + Math.sin(a) * r); } ctx.fill();
            for (let k = 0; k < 12; k++) { const c = cols[(k + (frameNo >> 4)) % 5], lx = tx + ((k * 7) % 21 - 10) * ts * (1 - k / 14), ly = gy - 4 - k * 3.2 * ts; if (P.night > .4) { ctx.globalAlpha = .35; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } ctx.fillStyle = c; ctx.beginPath(); ctx.arc(lx, ly, 2, 0, 7); ctx.fill(); }
          }
        }
      }
    }
    ctx.fillStyle = P.road; ctx.fillRect(0, roadTop, W, H - roadTop);
    ctx.fillStyle = nightMix("#142638", .3); ctx.fillRect(0, roadTop, W, 2.5);
    ctx.fillStyle = "rgba(255,255,255,.05)"; for (let x = -mod(scroll, 37); x < W; x += 37) ctx.fillRect(x, roadTop + 8 + (hash(Math.floor((scroll + x) / 37)) % Math.max(10, H - roadTop - 20)), 6, 2);
    if (WINTER) { ctx.fillStyle = P.snow; ctx.globalAlpha = .9; for (let x = -mod(scroll, 60); x < W; x += 60) { ctx.beginPath(); ctx.ellipse(x + 30, roadTop + 1, 34, 4 + (hash(Math.floor((scroll + x) / 60)) % 3), 0, 0, Math.PI); ctx.fill(); } ctx.globalAlpha = .55; ctx.fillRect(0, H - 9, W, 9); ctx.globalAlpha = 1; }
    ctx.fillStyle = P.lane;
    ctx.fillRect(0, roadTop + 3, W, 2); ctx.fillRect(0, H - 6, W, 2);
    for (let x = -mod(scroll, 80); x < W; x += 80) ctx.fillRect(x, laneY - 1.5, 40, 3);
    if (speed > 160) {
      ctx.strokeStyle = "rgba(255,255,255," + Math.min(.5, (speed - 160) / 260) + ")"; ctx.lineWidth = 1.5;
      for (let i = 0; i < 14; i++) { const y = 30 + mod(i * 67, H - 60), x = mod(W - (scroll * 2.4 + i * 151), W + 160) - 80; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50 + speed / 5, y); ctx.stroke(); }
    }
    const carX = Math.max(24, W * .1) + carAdv, carY = laneY - 4;
    skids.forEach(k => { ctx.fillStyle = "rgba(15,15,15,.55)"; ctx.fillRect(k.x, carY - 3 * s, k.len, 3 * s); ctx.fillRect(k.x + 70 * s, carY - 3 * s, k.len, 3 * s); });
    if (fxT > 0 && fxKind && fxKind !== "wrong") {
      const col = FX_COL[fxKind] || "#fff", n = {common: 6, rare: 16, vrare: 26, epic: 40, legend: 55}[fxKind] || 10, a = Math.min(1, fxT * 1.5);
      ctx.strokeStyle = col; ctx.globalAlpha = .55 * a; ctx.lineWidth = fxKind === "legend" || fxKind === "epic" ? 3 : 2;
      for (let i = 0; i < n; i++) { const y = 20 + ((i * 97 + frameNo * 3) % (H - 40)), x = ((W + 300) - ((i * 211 + frameNo * (24 + i % 5 * 6)) % (W + 600))); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 80 + (i % 4) * 50, y); ctx.stroke(); }
      ctx.globalAlpha = .45 * a; const gl = ctx.createRadialGradient(carX + 60 * s, carY, 4, carX + 60 * s, carY, 130 * s); gl.addColorStop(0, col); gl.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gl; ctx.fillRect(carX - 80 * s, carY - 120 * s, 280 * s, 160 * s);
      ctx.globalAlpha = 1;
      if (fxKind !== "common" && fxKind !== "rare") { const len = (40 + Math.random() * 40 + (fxKind === "legend" ? 60 : fxKind === "epic" ? 40 : 0)) * s, fc = fxKind === "vrare" ? ["#7fc0ff", "#e8f4ff"] : fxKind === "epic" ? ["#c58bff", "#ffffff"] : ["#ff9b1a", "#fff3a0"];
        ctx.fillStyle = fc[0]; ctx.beginPath(); ctx.moveTo(carX, carY - 24 * s); ctx.lineTo(carX - len, carY - 19 * s); ctx.lineTo(carX, carY - 14 * s); ctx.fill();
        ctx.fillStyle = fc[1]; ctx.beginPath(); ctx.moveTo(carX, carY - 22 * s); ctx.lineTo(carX - len * .55, carY - 19 * s); ctx.lineTo(carX, carY - 16 * s); ctx.fill(); }
    }
    if (fxT > 0 && fxKind === "wrong" && (frameNo >> 3) % 2) { ctx.fillStyle = "#ff8a00"; ctx.fillRect(carX - 2, carY - 30 * s, 6, 6); ctx.fillRect(carX + 112 * s, carY - 30 * s, 6, 6); }
    if (speed > 235) {
      const len = (10 + Math.random() * 16 + (speed - 235) / 4) * s;
      ctx.fillStyle = "#ff9b1a"; ctx.beginPath(); ctx.moveTo(carX, carY - 22 * s); ctx.lineTo(carX - len, carY - 19 * s); ctx.lineTo(carX, carY - 16 * s); ctx.fill();
      ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(carX, carY - 21 * s); ctx.lineTo(carX - len * .55, carY - 19 * s); ctx.lineTo(carX, carY - 17 * s); ctx.fill();
    }
    drawCar(carX, carY, s, scroll / 11);
    cones.forEach(c => {
      const y = laneY + 2 - c.lane * 8;
      ctx.fillStyle = "#ff6a00"; ctx.beginPath(); ctx.moveTo(c.x, y); ctx.lineTo(c.x + 7, y - 20); ctx.lineTo(c.x + 14, y); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(c.x + 3.5, y - 11, 7, 3);
      ctx.fillStyle = "#16181a"; ctx.fillRect(c.x - 2, y - 1, 18, 3);
      if (P.night > .4 && (frameNo >> 4) % 2) { ctx.fillStyle = "#ffcf3a"; ctx.beginPath(); ctx.arc(c.x + 7, y - 22, 2.5, 0, 7); ctx.fill(); }
    });
    const vsc = s * 1.02, vy = H - 9 * vsc;
    vehicles.forEach(v => drawVehicle(v, v.x, vy, vsc));
    bridges.forEach(b => {
      const top = roadTop - 92 * s;
      ctx.fillStyle = nightMix("#b9bec2", .6); ctx.fillRect(b.x, top, 240 * s, 22 * s);
      ctx.fillStyle = nightMix("#8d9398", .6); ctx.fillRect(b.x, top + 22 * s, 240 * s, 6 * s);
      ctx.fillStyle = nightMix("#c8ccd0", .6); for (let i = 0; i < 12; i++) ctx.fillRect(b.x + i * 20 * s, top - 10 * s, 3 * s, 10 * s); ctx.fillRect(b.x, top - 11 * s, 240 * s, 3 * s);
      ctx.fillStyle = nightMix("#9aa0a6", .6); ctx.fillRect(b.x + 200 * s, top + 28 * s, 18 * s, H - top);
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(b.x, roadTop, 240 * s, H - roadTop);
    });
    if (WINTER) {
      ctx.fillStyle = P.night > .5 ? "rgba(220,230,255,.8)" : "rgba(255,255,255,.92)";
      const wind = 12 + speed * .9;
      flakes.forEach(f => { f.y += f.v * dt; f.x -= (wind * (f.r / 2.5)) * dt - Math.sin(blade + f.ph) * .3; if (f.y > H) { f.y = -4; f.x = Math.random() * (W + 200); } if (f.x < -10) { f.x = W + 10; f.y = Math.random() * H; }
        if (speed > 150) { ctx.globalAlpha = .7; ctx.fillRect(f.x, f.y, f.r * (1 + speed / 120), f.r * .8); ctx.globalAlpha = 1; } else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); } });
    }
    confetti.forEach(p => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
  }
  function frame(tm) {
    const dt = Math.min(.05, last ? (tm - last) / 1000 : 0); last = tm; frameNo++;
    if (frameNo % 1800 === 1) daylight();
    landF += (land - landF) * Math.min(1, dt * .6);
    if (dt > 0) { acc += ((speed - lastSp) / dt - acc) * Math.min(1, dt * 6); lastSp = speed; }
    speed += (target - speed) * Math.min(1, dt * (target < speed ? 2.6 : 1.4));
    if (Math.abs(target - speed) < 1) speed = target;
    const px = speed * 1.8 * dt * (reduceMotion ? .4 : 1);
    scroll += px; blade += dt * (1.2 + speed / 200);
    signs.forEach(sg => sg.x -= px); signs = signs.filter(sg => sg.x > -260);
    cones.forEach(c => c.x -= px); cones = cones.filter(c => c.x > -40);
    skids.forEach(k => k.x -= px); skids = skids.filter(k => k.x + k.len > -20);
    const city = !!cur.code;
    vehicles.forEach(v => { v.x += (v.v - speed) * 1.8 * dt * (reduceMotion ? .4 : 1); }); vehicles = vehicles.filter(v => v.x > -320 && v.x < W + 320);
    vehT -= dt; if (vehT <= 0 && vehicles.length < 2 && speed > 20) { spawnVehicle(city); vehT = 3 + Math.random() * 6; }
    bridges.forEach(b => b.x -= px); bridges = bridges.filter(b => b.x > -400);
    if (!city) { bridgeT -= dt * (speed / 100); if (bridgeT <= 0) { bridges.push({x: W + 40}); bridgeT = 18 + Math.random() * 14; } } else bridges = [];
    if (fxT > 0) fxT -= dt;
    if (fxT <= 0 && carAdvT > 0) carAdvT = 0;
    carAdv += (carAdvT - carAdv) * Math.min(1, dt * (carAdvT > carAdv ? 1.6 : 1.1));
    confetti.forEach(p => { p.vy += 420 * dt; p.x += (p.vx - px / dt * .3) * dt; p.y += p.vy * dt; p.r += p.vr * dt; }); confetti = confetti.filter(p => p.y < H + 20);
    const goal = W * (W > 1100 ? .7 : .64), e = Math.min(1, dt * 1.6);
    cur.x += (goal - cur.x) * e;
    if (prev) { prev.x += (-W * .6 - prev.x) * e; if (prev.x < -W * .5) prev = null; }
    ctx.save();
    if (shakeT > 0 && !reduceMotion) { shakeT -= dt; ctx.translate((Math.random() - .5) * 8 * shakeT / .5, (Math.random() - .5) * 6 * shakeT / .5); }
    draw(dt);
    ctx.restore();
    const sp = Math.round(speed);
    if (sp !== shownSp) {
      shownSp = sp; speedEl.textContent = sp;
      speedBox.classList.toggle("hot", speed > 235);
      const f = Math.min(1, speed / 300);
      if (needle) needle.style.transform = "rotate(" + (-90 + f * 180) + "deg)";
      if (arc) arc.setAttribute("stroke-dasharray", (f * 100).toFixed(1) + " 100");
    }
    requestAnimationFrame(frame);
  }
  return {
    start() {
      daylight(); resize(); cur.x = W * .64;
      let rt = 0; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
      document.addEventListener("focusout", () => setTimeout(resize, 400));
      requestAnimationFrame(frame);
    },
    cruise(v) { target = v == null ? 100 : v; },
    boost(kmh) { target = kmh; },
    place(code) { if (code === cur.code) return; vehicles = []; vehT = 2; if (cur.code) prev = cur; cur = {code, x: code ? W + 260 : W * .64}; },
    jam(t1, t2) {
      target = 0;
      const { s } = geo();
      const cx = Math.max(24, W * .1) + 150 * s + 20;
      cones = [0, 1, 2, 3].map(i => ({x: cx + i * 34, lane: i % 2}));
      signs = signs.filter(sg => sg.kind !== "bau" && (sg.x > cx + 160 || sg.x + (sg.w || 130) < cx - 40));
      signs.push({x: cx - 30, t1, t2, kind: "bau"});
    },
    sign(t1, t2) { const l = signs[signs.length - 1]; signs.push({x: Math.max(W + 20, l ? l.x + Math.max(96, l.w || 130) + 40 : 0), t1, t2}); },
    clearSigns() { signs = []; cones = []; skids = []; },
    speed() { return speed; },
    setProgress(f, mode) { land = mode === "de" ? Math.max(0, Math.min(1, f)) : mode === "eu" ? .6 : .45; },
    setCar(id) { carId = CAR_PAINT[id] ? id : "classic"; },
    preview(canvas, id, eu) {
      const c2 = canvas.getContext("2d"), r = canvas.width / 150, keep = carId; carId = id; preview = true;
      c2.clearRect(0, 0, canvas.width, canvas.height); const realCtx = ctx, sp = speed; ctx = c2; speed = 0; prevEu = !!eu;
      try { drawCar(14 * r, canvas.height - 6 * r, r, 0); } finally { ctx = realCtx; speed = sp; carId = keep; preview = false; }
    },
    winter: WINTER,
    fx(kind, dur) {
      fxKind = kind; fxT = dur; if (kind === "legend") shakeT = .6; if (kind === "epic") shakeT = .25;
      const gs = geo().s, room = Math.max(0, Math.min(W * .62, W - 128 * gs - 18) - Math.max(24, W * .1));
      carAdvT = reduceMotion ? 0 : room * ({common: .18, rare: .32, vrare: .5, epic: .72, legend: 1, wrong: 0}[kind] || 0);
    },
    skid() { const { s } = geo(); skids.push({x: Math.max(24, W * .1) + 10 * s, len: 120 * s}); },
    celebrate(key) {
      if (reduceMotion) return;
      const { s, laneY } = geo(), n = {rare: 26, vrare: 44, epic: 80, legend: 140}[key] || 40;
      const cols = {rare: ["#2FAE5B", "#9be3b0", "#F7EBD4"], vrare: ["#2F7DE1", "#9cc6ff", "#F7EBD4"], epic: ["#8B4FD8", "#d3b4ff", "#F7EBD4", "#F2BE60"], legend: ["#F2BE60", "#fff1c2", "#D65340", "#ffffff", "#E0A12E"]}[key] || ["#fff"];
      const ox = Math.max(24, W * .1) + carAdv + 60 * s, oy = laneY - 40 * s;
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, v = 300 + Math.random() * 420; confetti.push({x: ox, y: oy, vx: Math.cos(a) * v + 80, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * 12, w: 4 + Math.random() * 5, h: 3 + Math.random() * 4, c: cols[i % cols.length]}); }
      if (key === "legend") shakeT = .5;
    },
    flash() { const f = $("flashbox"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
  };
})();

/* ---------- Sound (alles im Browser erzeugt, keine Dateien) ---------- */
const Sound = (function () {
  let ac = null, master = null, eng = null, on = lsGet().sound !== false;
  function unlock() {
    if (ac || !(window.AudioContext || window.webkitAudioContext)) { if (ac && ac.state === "suspended") ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = on ? .7 : 0; master.connect(ac.destination);
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o1.type = "triangle"; o2.type = "sine"; f.type = "lowpass"; f.frequency.value = 220; g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(master); o1.start(); o2.start();
      eng = {o1, o2, f, g};
      setInterval(engineTick, 90);
    } catch (e) { ac = null; }
  }
  function engineTick() {
    if (!eng) return;
    const v = Scene.speed(), t = ac.currentTime, hz = 32 + v * .42;
    eng.o1.frequency.setTargetAtTime(hz, t, .12); eng.o2.frequency.setTargetAtTime(hz * .5, t, .12);
    eng.f.frequency.setTargetAtTime(160 + v * 2, t, .15);
    eng.g.gain.setTargetAtTime(v > 1 && !document.hidden ? .025 + v / 300 * .035 : 0, t, .2);
  }
  function tone(freq, start, dur, type, vol, slideTo) {
    if (!ac || !on) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + start;
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function noise(start, dur, vol, ftype, freq, freqTo) {
    if (!ac || !on) return;
    const len = Math.ceil(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + start;
    src.buffer = buf; f.type = ftype || "bandpass"; f.frequency.setValueAtTime(freq || 1000, t); if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
    g.gain.setValueAtTime(vol || .2, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  const whoosh = (dur, vol, from, to) => noise(0, dur, vol, "bandpass", from, to);
  return {
    unlock,
    get on() { return on; },
    toggle() { on = !on; lsPatch({sound: on}); if (master) master.gain.setTargetAtTime(on ? .7 : 0, ac.currentTime, .05); return on; },
    click() { noise(0, .03, .08, "highpass", 3000); },
    tick() { noise(0, .02, .07, "highpass", 4000); },
    buzz() { tone(140, 0, .12, "sine", .1, 100); },
    /* nur Geräusche, keine Melodien: je seltener, desto kräftiger das Vorbeirauschen */
    tier(kind) {
      if (kind === "wrong") { noise(0, .45, .1, "bandpass", 2200, 1200); return; }
      const k = {common: 0, rare: 1, vrare: 2, epic: 3, legend: 4}[kind] || 0;
      whoosh(.35 + k * .12, .1 + k * .03, 500, 2400 + k * 500);
      if (kind === "legend") { noise(.45, .04, .3, "highpass", 3500); noise(.52, .03, .18, "highpass", 2500); }
    },
    finish() {}
  };
})();
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => Sound.unlock(), {passive: true}));
document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".cta, .modecard")) Sound.click(); });

/* ---------- Zustand ---------- */
let S = { mode: null, view: "mode", train: false, qids: [], places: null, idx: 0, results: [], answered: false };
let timer = null, deadline = 0;
const kmOf = rs => rs.reduce((s, r) => s + KM(r.pts), 0);
const dayKey = m => m === "eu" ? EU_KEY : TODAY;

/* ---------- Rundenlänge & Endlos-Modus ---------- */
const QN = () => (S.qids && S.qids.length) || 7;
const LASTQ = () => QN() - 1;
const tourMode = () => S.mode === "eu" || S.mode === "inf";
const INF_N = 6;
function drawInf() {
  const pool = DE_IDS.concat(EU_IDS), ls = lsGet();
  let deck = (ls.infDeck || []).filter(id => pool.includes(id));
  if (deck.length < INF_N) {
    const last = ls.infLast || [];
    const fresh = shuffle(pool.filter(id => !deck.includes(id)), Math.random);
    fresh.sort((a, b) => (last.includes(a) ? 1 : 0) - (last.includes(b) ? 1 : 0));
    deck = deck.concat(fresh);
  }
  // pro Runde jedes Thema nur einmal; was nicht passt, bleibt für später im Stapel
  const qids = [], used = new Set();
  for (const id of deck) { if (qids.length >= INF_N) break; const tp = topicsOf(id); if (tp.some(t => used.has(t))) continue; qids.push(id); tp.forEach(t => used.add(t)); }
  for (const id of deck) { if (qids.length >= INF_N) break; if (!qids.includes(id)) qids.push(id); }
  lsPatch({infDeck: deck.filter(id => !qids.includes(id)), infLast: qids});
  const cs = shuffle(COUNTRIES.filter(c => c.code !== "de"), Math.random);
  const places = qids.map((id, i) => id.startsWith("eu-") ? cs[i % cs.length].code : null);
  return { qids, places };
}
const stopLabel = (p, i) => p ? CBY[p].flag + " " + cCity(CBY[p]) : (S.mode === "inf" ? "🇩🇪 A7" : String(i + 1));

/* ---------- Strecke & Odometer ---------- */
function buildRoute() {
  const r = $("route"); r.textContent = "";
  $("routebar").hidden = !S.mode;
  if (!S.mode) return;
  const tr = document.createElement("div"); tr.className = "track"; r.appendChild(tr);
  const dn = document.createElement("div"); dn.className = "done"; dn.id = "routeDone"; r.appendChild(dn);
  let stops;
  if (tourMode() && S.places) stops = S.places.map((p, i) => [stopLabel(p, i), i / (S.places.length - 1) * 100, i]);
  else stops = CITIES.map((c, i) => [cityLabel(c[0]), c[1] / ROUTE_MAX * 100, c[1], (c[0] === "Göttingen" || c[0] === "Ingolstadt")]);
  stops.forEach((s, i) => {
    const dot = document.createElement("div"); dot.className = "stop"; dot.style.left = s[1] + "%"; dot.dataset.v = s[2]; r.appendChild(dot);
    const lb = document.createElement("div"); lb.className = "city " + (i === 0 ? "first" : i === stops.length - 1 ? "last" : s[3] ? "mid minor" : "mid");
    lb.style.left = s[1] + "%"; lb.textContent = s[0]; r.appendChild(lb);
  });
  const car = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  car.setAttribute("viewBox", "-4 -70 128 72"); car.setAttribute("class", "car"); car.id = "routeCar";
  car.innerHTML = '<rect x="20" y="-64" width="60" height="9" rx="3" fill="#B8692E" stroke="#142638" stroke-width="5"/><path d="M2 -14V-42Q2 -50 10 -50H76Q82 -50 86 -44L98 -30L112 -27Q118 -25 118 -18V-14Z" fill="#F2E3C2" stroke="#142638" stroke-width="5" stroke-linejoin="round"/><circle cx="26" cy="-12" r="12" fill="#142638"/><circle cx="94" cy="-12" r="12" fill="#142638"/><circle cx="26" cy="-12" r="5" fill="#F2BE60"/><circle cx="94" cy="-12" r="5" fill="#F2BE60"/>';
  r.appendChild(car);
}
let shownKm = 0, shownStop = 0;
function setProgress(km, stopIdx) {
  const prevKm = shownKm; shownKm = km; shownStop = stopIdx || 0;
  if (!$("routeDone")) { $("odoKm").textContent = km + " km"; return; }
  let pct;
  if (tourMode()) {
    pct = Math.min(100, (stopIdx || 0) / LASTQ() * 100);
    document.querySelectorAll("#route .stop").forEach(d => d.classList.toggle("reached", S.view === "result" || +d.dataset.v <= (stopIdx || 0) - 1));
    const pi = S.view === "game" ? S.idx : S.view === "result" ? LASTQ() : 0;
    const p = S.places && S.places[Math.min(LASTQ(), pi)];
    $("odoKm").textContent = p ? cCity(CBY[p]) : km + " km";
    $("odoNext").textContent = p ? capFirst(cName(CBY[p])) + " · " + km + " km" : (S.mode === "inf" ? (lang === "en" ? "Autobahn · Endless" : "Autobahn · Endlos") : "");
  } else {
    pct = Math.min(100, km / ROUTE_MAX * 100);
    document.querySelectorAll("#route .stop").forEach(d => d.classList.toggle("reached", +d.dataset.v <= km));
    countUp($("odoKm"), prevKm, km, 900, v => v + " km");
    const n = nextCity(km);
    $("odoNext").textContent = n ? t("toCity", {km: n[1] - km, c: cityLabel(n[0])}) : t("goal");
  }
  $("routeDone").style.width = pct + "%";
  $("routeCar").style.left = pct + "%";
  Scene.setProgress(S.mode === "de" ? km / ROUTE_MAX : (S.mode ? .5 : .45), S.mode);
}

/* ---------- Rangliste: Claude-Datenbank, Supabase oder nur lokal ---------- */
let backend = "local", db = null, user = null, myId = null, myDoc = null, players = [], boardTab = "de", writing = Promise.resolve(), canWrite = true, boardMsg = "loading";
const profileNames = {};
const sb = CFG.supabaseUrl && CFG.supabaseKey ? { url: CFG.supabaseUrl.replace(/\/$/, ""), key: CFG.supabaseKey } : null;
const myName = () => (lsGet().nick || "").trim();

function localPlayers() {
  const h = lsGet().history || {};
  return [{ id: "me", name: myName() || t("guest"), tage: h }];
}
function todayResult(mode) {
  if (mode === "inf") return null;
  const ls = lsGet(), key = dayKey(mode);
  if (ls.history && ls.history[key] && ls.history[key].results) return ls.history[key].results;
  const mine = myDoc && myDoc.tage && myDoc.tage[key];
  return mine ? mine.antworten.map(a => ({qid: a.q, input: a.a, name: a.n || null, pts: a.p, p: a.pp ?? null})) : null;
}
/* Jede abgegebene Antwort merken, auch Fehlversuche: daraus werden später die Antwortlisten verbessert */
function antwortRow(r) {
  const o = {q: r.qid, a: String(r.input || "").slice(0, 60), n: r.name, p: r.pts, pp: r.p};
  const tr = (r.tries || []).filter(x => x && x !== r.input).slice(0, 6).map(x => String(x).slice(0, 40));
  if (tr.length) o.t = tr;
  if (r.timedOut) o.zeit = true;
  if (r.ki) o.n = "[KI] " + (o.n || "");
  return o;
}
function sbLogAnswers(mode, day, results) {
  if (backend !== "supabase") return;
  const rows = results.filter(Boolean).map(r => { const o = antwortRow(r); return {
    player_id: playerId(), day, modus: mode, frage: String(o.q).slice(0, 40), eingabe: o.a || null, erkannt: o.n ? String(o.n).slice(0, 80) : null,
    km: KM(o.p || 0), versuche: o.t || null, zeit_um: !!o.zeit }; });
  if (!rows.length) return;
  fetch(sb.url + "/rest/v1/antworten", { method: "POST", headers: sbHeaders({ Prefer: "return=minimal" }), body: JSON.stringify(rows) }).catch(() => {});
}
function logEndless(results) {
  sbLogAnswers("inf", TODAY, results);
  if (backend !== "claude" || !db || !myId || !canWrite) return;
  const doc = Object.assign({}, myDoc || {});
  const rows = results.filter(Boolean).map(r => Object.assign(antwortRow(r), {d: TODAY}));
  doc.endlos = (Array.isArray(doc.endlos) ? doc.endlos : []).concat(rows).slice(-300);
  if (!doc.tage) doc.tage = {};
  if (myName()) doc.name = myName();
  myDoc = doc; writeMyDoc(doc);
}
function saveResult(mode, results) {
  const key = dayKey(mode), total = results.reduce((s, r) => s + r.pts, 0);
  const antworten = results.map(antwortRow);
  const h = lsGet().history || {};
  h[key] = { punkte: total, km: KM(total), antworten, results };
  lsPatch({history: h, prog: null});
  if (backend === "claude" && db && myId && canWrite) {
    const doc = Object.assign({}, myDoc || {});
    doc.tage = Object.assign({}, doc.tage || {});
    doc.tage[key] = { punkte: total, antworten };
    if (myName()) doc.name = myName();
    myDoc = doc; writeMyDoc(doc);
  } else if (backend === "supabase") {
    sbPost(key, total, antworten).then(sbLoad); sbLogAnswers(mode, key, results);
  } else { players = localPlayers(); renderBoard(); }
}
function writeMyDoc(doc) {
  writing = writing.then(() => db.doc("spieler/" + myId).set(doc)).catch(e => {
    if (e && e.code === "invalid_argument") { canWrite = false; renderBoard(); }
  });
}
/* Supabase (für die öffentliche Version) */
// Neue Supabase-Schlüssel (sb_publishable_…) sind keine JWTs: nur als apikey senden. Alte anon-Schlüssel (eyJ…) zusätzlich als Bearer.
function sbHeaders(extra) { return Object.assign({ apikey: sb.key, "Content-Type": "application/json" }, /^eyJ/.test(sb.key) ? { Authorization: "Bearer " + sb.key } : {}, extra || {}); }
async function sbPost(day, punkte, antworten) {
  try {
    await fetch(sb.url + "/rest/v1/runs?on_conflict=player_id,day", { method: "POST", headers: sbHeaders({ Prefer: "resolution=ignore-duplicates,return=minimal" }),
      body: JSON.stringify({ player_id: playerId(), name: (myName() || t("guest") + "-" + playerId().slice(0, 4)).slice(0, 24), day, km: KM(punkte), detail: { punkte } }) });
  } catch (e) {}
}
async function sbLoad() {
  try {
    const q = (s) => fetch(sb.url + "/rest/v1/runs?" + s, { headers: sbHeaders() }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const [today, all] = await Promise.all([
      q("select=player_id,name,day,km,detail&day=in.(" + encodeURIComponent(TODAY + "," + EU_KEY) + ")&order=km.desc&limit=500"),
      q("select=player_id,name,day,km&order=created_at.desc&limit=5000")
    ]);
    const map = {};
    all.concat(today).forEach(r => {
      const p = map[r.player_id] || (map[r.player_id] = { id: r.player_id, name: r.name, tage: {} });
      p.tage[r.day] = Object.assign(p.tage[r.day] || {}, { km: r.km, punkte: r.detail ? r.detail.punkte : Math.round(r.km / 1.1) }, r.detail ? { antworten: r.detail.antworten } : {});
    });
    players = Object.values(map).map(x => cleanPlayer(x, x.id)).filter(Boolean); boardMsg = null; renderBoard();
    if (S.view === "result") { renderRows(); renderRank(); }
  } catch (e) { boardMsg = "unreach"; renderBoard(); }
}
function showLegal() { const l = $("legal"); if (l && !l.dataset.off) l.hidden = false; }
async function initShared() {
  if (window.claude && typeof window.claude.use === "function") {
    try { [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]); } catch (e) { db = null; }
    if (db) {
      backend = "claude";
      try { myId = user ? await user.id() : null; } catch (e) { myId = null; }
      try { if (user && typeof user.can === "function") { const c = await user.can("data.write"); if (c === false) canWrite = false; } } catch (e) {}
      if (!myId || !canWrite) { nickLocked = true; nickUi(); }
      let loaded = false;
      const tmo = setTimeout(() => { if (!loaded) { boardMsg = "unreach"; renderBoard(); } }, 10000);
      db.collection("spieler").onSnapshot(snap => {
        if (!snap.metadata.fromCache) { loaded = true; clearTimeout(tmo); }
        boardMsg = null;
        const raw = snap.docs.filter(d => d.exists).map(d => ({id: d.id, data: d.data()}));
        players = raw.map(d => cleanPlayer(d.data, d.id)).filter(Boolean);
        const me = players.find(p => p.id === myId);
        // eigenes Dokument ungefiltert behalten (sonst gingen beim nächsten Speichern Felder verloren)
        const meRaw = raw.find(d => d.id === myId);
        if (me && meRaw && meRaw.data && typeof meRaw.data === "object" && !(myDoc && snap.metadata.hasPendingWrites)) myDoc = Object.assign({}, meRaw.data, {tage: me.tage});
        if (me && me.name && document.activeElement !== $("nickInput") && !$("nickInput").value) { $("nickInput").value = me.name; if (!myName()) lsPatch({nick: me.name}); nickUi(); }
        resolveNames(); renderBoard();
        if (S.view === "start") renderStart();
        if (S.view === "result") { renderRows(); renderRank(); }
      }, () => { clearTimeout(tmo); boardMsg = "unreach"; renderBoard(); });
      return;
    }
  }
  if (sb) { backend = "supabase"; myId = playerId(); showLegal(); sbLoad(); setInterval(sbLoad, 60000); return; }
  backend = "local"; myId = "me"; boardMsg = null; players = localPlayers(); renderBoard();
  if (location.protocol.startsWith("http")) showLegal();
}
async function resolveNames() {
  if (!user || typeof user.profiles !== "function") return;
  const need = players.filter(p => !p.name && !(p.id in profileNames)).map(p => p.id);
  if (!need.length) return;
  try {
    const ps = await user.profiles(need);
    need.forEach(id => { profileNames[id] = (ps[id] && ps[id].name) || ""; });
    renderBoard(); if (S.view === "result") { renderRows(); renderRank(); }
  } catch (e) {}
}
const nameOf = p => (p.name && String(p.name).trim()) || profileNames[p.id] || "?";
const entryKm = e => !e ? 0 : Math.min(ROUTE_MAX, Math.max(0, e.km != null ? +e.km || 0 : KM(+e.punkte || 0)));
/* Daten anderer Spieler kommen aus einer gemeinsamen Datenbank, in die jeder schreiben kann:
   vor der Anzeige auf erlaubte Formen und Werte bringen, damit ein kaputter oder manipulierter Eintrag nichts zerstört */
function cleanPlayer(raw, id) {
  if (!raw || typeof raw !== "object" || id == null) return null;
  const num = (v, lo, hi) => { const x = +v; return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : null; };
  const str = (v, n) => v == null ? null : (typeof v === "string" || typeof v === "number") ? String(v).replace(/\s+/g, " ").trim().slice(0, n) : null;
  const out = {id: String(id).slice(0, 80), tage: {}};
  const nm = str(raw.name, 24); if (nm) out.name = nm;
  const tage = raw.tage && typeof raw.tage === "object" && !Array.isArray(raw.tage) ? raw.tage : {};
  let n = 0;
  for (const k of Object.keys(tage)) {
    if (++n > 1500) break;
    if (!/^(eu-)?\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    const e = tage[k]; if (!e || typeof e !== "object") continue;
    const d = {punkte: num(e.punkte, 0, 1000) || 0};
    if (e.km != null && num(e.km, 0, ROUTE_MAX) != null) d.km = num(e.km, 0, ROUTE_MAX);
    if (Array.isArray(e.antworten)) d.antworten = e.antworten.slice(0, 7).map(a => a && typeof a === "object"
      ? {q: str(a.q, 40) || "", a: str(a.a, 60) || "", n: str(a.n, 80), p: num(a.p, 0, 200) || 0, pp: num(a.pp, 0, 100)} : null);
    out.tage[k] = d;
  }
  return out;
}
function renderBoard() {
  const list = $("board"); list.textContent = "";
  const empty = $("boardEmpty");
  if (boardMsg && !players.length) { empty.hidden = false; empty.textContent = t(boardMsg); return; }
  const rows = players.map(p => {
    const tage = p.tage || {};
    let km = null, sub = "";
    if (boardTab === "all") {
      const ks = Object.keys(tage);
      if (ks.length) { km = ks.reduce((s, k) => s + entryKm(tage[k]), 0); sub = ks.length === 1 ? t("run1") : t("runs", {n: ks.length}); }
    } else {
      const d = tage[dayKey(boardTab)];
      if (d) {
        km = entryKm(d);
        if (boardTab === "de") sub = t("untilC", {c: cityLabel(lastCity(km)[0])});
        else if (d.antworten) sub = t("countries", {n: d.antworten.filter(a => a.p > 0).length});
      }
    }
    return {p, km, sub};
  }).filter(r => r.km !== null).sort((a, b) => b.km - a.km).slice(0, 100);
  rows.forEach((r, i) => {
    const li = document.createElement("li"); if (r.p.id === myId) li.className = "me";
    li.style.animationDelay = Math.min(i, 12) * 30 + "ms";
    const rk = document.createElement("span"); rk.className = "rk"; rk.textContent = (i + 1) + ".";
    const nm = document.createElement("span"); nm.className = "nm";
    const who = document.createElement("span"); who.className = "who"; who.textContent = r.p.id === myId && backend !== "claude" ? (myName() || nameOf(r.p)) : nameOf(r.p); nm.appendChild(who);
    const sm = document.createElement("small"); sm.textContent = r.sub; nm.appendChild(sm);
    const sc = document.createElement("span"); sc.className = "sc"; sc.textContent = r.km + " km";
    li.append(rk, nm, sc); list.appendChild(li);
  });
  empty.hidden = false;
  if (!rows.length) empty.textContent = boardTab === "all" ? t("emptyAll") : t("emptyToday");
  else if (backend === "local") empty.textContent = t("local");
  else empty.hidden = true;
  if (backend === "claude" && !canWrite) { empty.hidden = false; empty.textContent = t("readonly"); }
}
function setTab(tab) {
  boardTab = tab;
  [["de","tabDe"],["eu","tabEu"],["all","tabAll"]].forEach(([k, id]) => $(id).setAttribute("aria-pressed", String(k === tab)));
  renderBoard();
}
function openBoard(open) { $("drawer").classList.toggle("open", open); $("scrim").classList.toggle("open", open); }

/* ---------- Sprache & Modus ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i]").forEach(el => { el.textContent = t(el.dataset.i); });
  $("langDe").setAttribute("aria-pressed", String(lang === "de"));
  $("langEn").setAttribute("aria-pressed", String(lang === "en"));
  garageLabel(); $("settingsBtn").setAttribute("aria-label", t("settings")); $("boardBtn").setAttribute("aria-label", t("boardBtn"));
  $("answerInput").placeholder = t("ph"); $("answerInput").setAttribute("aria-label", t("ph"));
  $("nickInput").placeholder = t("nickPh"); $("nickInput").setAttribute("aria-label", t("nickPh")); if ($("nickShow")) nickUi();
  $("brandSub").textContent = S.mode === "inf" ? "∞ " + t("sub_inf") : S.mode ? t("sub_" + S.mode) + " · " + (lang === "en" ? "Day " : "Tag ") + roundNo : t("sub_none");
  $("scene").setAttribute("aria-label", S.mode === "eu" ? t("sceneEu") : t("sceneDe"));
  renderTiers();
}
function setLang(l) {
  lang = l; lsPatch({lang: l}); applyLang();
  if (S.mode) { buildRoute(); setProgress(shownKm, shownStop); }
  rerender();
}
function setBrand() {
  const eu = S.mode === "eu";
  document.body.classList.toggle("mode-eu", eu);
  if (eu) $("lgDe").setAttribute("hidden", ""); else $("lgDe").removeAttribute("hidden");
  if (eu) $("lgEu").removeAttribute("hidden"); else $("lgEu").setAttribute("hidden", "");
  document.title = S.mode ? "Brummo · " + (S.mode === "inf" ? "Endlos" : eu ? "Europa" : "Deutschland") : "Brummo";
}
function enter() { const p = $("panel"); p.classList.remove("enter"); void p.offsetWidth; p.classList.add("enter"); p.scrollTop = 0; }
function chooseMode(m) {
  if (m === "inf") {
    S = { mode: "inf", view: "start", train: true, qids: [], places: [], idx: 0, results: [], answered: false };
    lang = "de"; lsPatch({mode: m, lang}); setBrand(); applyLang(); buildRoute(); setTab("de"); Scene.clearSigns(); show("start"); renderStart(); return;
  }
  S = { mode: m, view: "start", train: false, qids: DAILY[m].qids, places: DAILY[m].places, idx: 0, results: [], answered: false };
  lang = m === "eu" ? "en" : "de"; lsPatch({lang, mode: m});
  setBrand(); applyLang(); buildRoute(); setTab(m);
  Scene.clearSigns();
  show("start"); renderStart();
}
function toModeSelect() {
  stopTimer();
  const pg = lsGet().prog; if (pg && !pg.paused) lsPatch({prog: Object.assign({}, pg, {paused: true})});
  S = { mode: null, view: "mode", train: false, qids: [], places: null, idx: 0, results: [], answered: false };
  setBrand(); applyLang(); buildRoute(); Scene.place(null); Scene.cruise(60);
  $("odoKm").textContent = "0 km"; $("odoNext").textContent = "";
  show("mode");
}
function rerender() {
  if (S.view === "start") renderStart();
  else if (S.view === "game") { renderQuestionTexts(); if (S.answered) renderVerdict(S.results[S.idx], false); }
  else if (S.view === "result") showResult(false);
  renderBoard();
}

/* ---------- Ansichten ---------- */
function show(view) {
  S.view = view;
  ["Mode","Start","Game","Result","Install"].forEach(v => { $("v" + v).hidden = view !== v.toLowerCase(); });
  if (view === "mode") garageLabel();
  enter();
}
function renderTiers() {
  const ul = $("tierList"); ul.textContent = "";
  const f = n => (n >= 1 ? String(n) : String(n).replace(".", lang === "de" ? "," : ".")) + " %";
  TIERS.forEach((x, i) => {
    const li = document.createElement("li"); li.style.setProperty("--tc", x.css);
    const dot = document.createElement("span"); dot.className = "dot";
    const tn = document.createElement("span"); tn.className = "tn"; tn.textContent = tName(x);
    const tp = document.createElement("span"); tp.className = "tp";
    const range = i === 0 ? t("pctMin", {a: f(x.min)}) : i === TIERS.length - 1 ? t("pctMax", {a: f(TIERS[i - 1].min)}) : t("pctRange", {a: f(x.min), b: f(TIERS[i - 1].min)});
    tp.textContent = t("pct", {p: range});
    const tk = document.createElement("span"); tk.className = "tk"; tk.textContent = "+" + KM(x.pts) + " km · " + x.kmh + " km/h";
    li.append(dot, tn, tp, tk); ul.appendChild(li);
  });
}
function renderStart() {
  const m = S.mode, row = $("startRow"); row.textContent = "";
  if (m === "inf") {
    $("startHead").textContent = t("infHead"); $("startIntro").textContent = t("infIntro");
    Scene.cruise(60); Scene.place(null); setProgress(0, 0);
    const best = lsGet().infBest || 0, left = (lsGet().infDeck || []).length;
    $("startHint").textContent = (best ? t("record", {km: best}) + " " : "") + (left >= INF_N ? t("infLeft", {n: left}) : "");
    const b = document.createElement("button"); b.className = "cta"; b.textContent = t("start"); b.onclick = startInfinite;
    const sw = document.createElement("button"); sw.className = "ghost"; sw.textContent = t("switchMode"); sw.onclick = toModeSelect;
    row.append(b, sw); return;
  }
  $("startHead").textContent = m === "eu" ? t("euHead") : t("deHead");
  $("startIntro").textContent = m === "eu" ? t("euIntro") : t("deIntro");
  const done = todayResult(m);
  Scene.cruise(60);
  if (m === "eu") Scene.place(S.places[0]); else Scene.place(null);
  if (done) {
    const km = kmOf(done);
    setProgress(km, m === "eu" ? 6 : 0);
    $("startHint").textContent = m === "eu" ? t("doneEu", {km}) : t("doneDe", {km, c: cityLabel(lastCity(km)[0])});
    const b1 = document.createElement("button"); b1.className = "cta"; b1.textContent = t("myRun");
    b1.onclick = () => { S.train = false; S.qids = DAILY[m].qids; S.places = DAILY[m].places; S.results = done; buildRoute(); showResult(true); };
    row.append(b1);
  } else {
    setProgress(0, 0);
    $("startHint").textContent = (m === "eu" ? t("todayRoute") + S.places.map(p => cCity(CBY[p])).join(" → ") + ". " : "") + t("startHint");
    const pg = lsGet().prog, going = pg && pg.key === dayKey(m) && pg.results && pg.results.length;
    const b = document.createElement("button"); b.className = "cta"; b.textContent = going ? t("resume") : t("start"); b.onclick = startDaily;
    row.append(b);
  }
  const sw = document.createElement("button"); sw.className = "ghost"; sw.textContent = t("switchMode"); sw.onclick = toModeSelect;
  row.append(sw);
}
function saveProg(extra) { if (S.train) return; lsPatch({prog: Object.assign({key: dayKey(S.mode), results: S.results.filter(Boolean)}, extra || {})}); }
function startDaily() {
  Object.assign(S, { train: false, qids: DAILY[S.mode].qids, places: DAILY[S.mode].places, idx: 0, results: [], answered: false });
  const pg = lsGet().prog;
  if (pg && pg.key === dayKey(S.mode) && Array.isArray(pg.results)) { S.results = pg.results.slice(0, 7); S.idx = S.results.length; }
  if (S.idx >= 7) { saveResult(S.mode, S.results); buildRoute(); showResult(true); return; }
  buildRoute(); Scene.clearSigns(); show("game"); renderQuestion();
}
function startInfinite() {
  const pk = drawInf();
  Object.assign(S, { mode: "inf", train: true, qids: pk.qids, places: pk.places, idx: 0, results: [], answered: false, recordSaved: false });
  buildRoute(); Scene.clearSigns(); show("game"); renderQuestion();
}
function startTraining() {
  const pk = S.mode === "eu" ? pickEu(Math.random) : pickDe(Math.random);
  Object.assign(S, { train: true, qids: pk.qids, places: pk.places, idx: 0, results: [], answered: false });
  buildRoute(); Scene.clearSigns(); show("game"); renderQuestion();
}
function renderQuestionTexts() {
  const q = QBYID[S.qids[S.idx]];
  const pl = tourMode() && S.places ? S.places[S.idx] : null;
  const cat = pl ? CBY[pl].flag + " " + cCity(CBY[pl]) + " · " + qCat(q) : qCat(q);
  $("qCat").textContent = (S.train && S.mode !== "inf" ? t("practice") + " · " : "") + (pl ? cCity(CBY[pl]) + " · " + qCat(q) : qCat(q));
  const fl = $("qFlag"); fl.className = "qflag"; fl.textContent = "";
  if (pl) fl.textContent = CBY[pl].flag; else if (S.mode === "eu" || String(q.id).startsWith("eu-")) fl.classList.add("eu"); else fl.classList.add("de");
  { const hq = $("hudQ"); hq.textContent = ""; const sm = document.createElement("small"); sm.textContent = lang === "en" ? "Q" : "Frage"; hq.append(sm, (S.idx + 1) + "/" + QN()); }
  $("qText").textContent = qText(q);
  $("nextBtn").textContent = S.idx === LASTQ() ? t("arrive") : t("next");
}
function renderQuestion() {
  renderQuestionTexts();
  const dots = $("dots"); dots.textContent = "";
  for (let i = 0; i < QN(); i++) { const d = document.createElement("i"); if (i < S.idx) d.className = "done"; else if (i === S.idx) d.className = "now"; dots.appendChild(d); }
  const kmBefore = kmOf(S.results.slice(0, S.idx));
  setProgress(S.answered ? kmBefore + KM(S.results[S.idx].pts) : kmBefore, S.idx);
  if (tourMode()) Scene.place(S.places[S.idx] || null);
  if (S.answered) { renderVerdict(S.results[S.idx], false); return; }
  Scene.cruise(tourMode() && S.places[S.idx] ? 70 : 100);
  if (S.mode === "inf" && !S.places[S.idx]) Scene.sign("A7 · ∞", t("qOf", {n: S.idx + 1, m: QN()}));
  if (S.mode === "de") { const n = nextCity(shownKm); Scene.sign(t("sign1", {n: S.idx + 1}), n ? cityLabel(n[0]) + " " + (n[1] - shownKm) + " km" : cityLabel("München")); }
  $("askBox").hidden = false; $("verdictBox").hidden = true; $("vGame").classList.remove("answered");
  S.tries = []; $("tryMsg").textContent = "";
  const inp = $("answerInput"); inp.value = "";
  setTimeout(() => inp.focus({preventScroll: true}), 30);
  const pg = lsGet().prog;
  const dl = !S.train && pg && pg.key === dayKey(S.mode) && pg.qIdx === S.idx && pg.deadline ? pg.deadline : Date.now() + SECONDS * 1000;
  saveProg({qIdx: S.idx, deadline: dl});
  startTimer(dl);
}
function startTimer(dl) {
  stopTimer();
  deadline = dl || deadline || Date.now() + SECONDS * 1000;
  const bar = $("timerBar"), box = $("timer"), tl = $("timeLeft");
  const tick = () => {
    const left = Math.max(0, deadline - Date.now());
    bar.style.transform = "scaleX(" + (left / (SECONDS * 1000)).toFixed(4) + ")";
    const low = left < 8000; if (box.classList.contains("low") !== low) box.classList.toggle("low", low);
    const sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== S.lastTick) { S.lastTick = sec; Sound.tick(); }
    const txt = t("secs", {n: Math.ceil(left / 1000)}); if (tl.textContent !== txt) tl.textContent = txt;
    if (left <= 0 && !S.checking) { stopTimer(); submit($("answerInput").value, true); }
  };
  tick(); timer = setInterval(tick, 200);
}
function stopTimer() { if (timer) clearInterval(timer); timer = null; }
/* KI-Schiedsrichter: unbekannte Antworten auf der eigenen Seite kurz prüfen lassen (Cloudflare Workers AI, /api/check).
   true = richtig, false = falsch, null = keine Entscheidung (dann gilt die Antwort wie bisher als falsch) */
const kiSeen = {};
/* geschätzter Anteil (in %) der Leute, die eine KI-bestätigte Antwort nennen würden; ohne Schätzung: episch */
const kiPct = {};
function kiP(qid, answer) { const p = kiPct[qid + "|" + norm(answer)]; return typeof p === "number" && isFinite(p) ? Math.min(3, Math.max(0.02, p)) : 0.2; }
function kiCheck(qid, answer) {
  const k = qid + "|" + norm(answer);
  if (k in kiSeen) return Promise.resolve(kiSeen[k]);
  if (!ownSite || location.hostname === "localhost") return Promise.resolve(null);
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = setTimeout(() => ctl && ctl.abort(), 6000);
  return fetch("/api/check", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({q: qid, a: answer.slice(0, 60)}), signal: ctl ? ctl.signal : undefined})
    .then(r => r.ok ? r.json() : {ok: null}).then(j => { const v = j && typeof j.ok === "boolean" ? j.ok : null; if (v !== null) kiSeen[k] = v; if (v && typeof j.p === "number") kiPct[k] = j.p; return v; })
    .catch(() => null).finally(() => clearTimeout(t));
}
function submit(input, timedOut) {
  if (S.answered || S.view !== "game") return;
  const q = QBYID[S.qids[S.idx]];
  let a = match(q, input);
  const typed = String(input || "").trim();
  S.tries = S.tries || [];
  if (!a && typed && !timedOut) {
    if (S.checking) return;
    const already = S.tries.some(x => norm(x) === norm(typed));
    if (already || norm(typed).length < 2) { wrongTry(typed); return; }
    S.checking = true; const idx = S.idx, t0 = Date.now();
    $("tryMsg").textContent = t("checking");
    kiCheck(q.id, typed).then(ok => {
      S.checking = false;
      // Prüfzeit nicht von den 30 Sekunden abziehen
      if (!S.answered && S.idx === idx && timer) { deadline += Date.now() - t0; if (!S.train) saveProg({qIdx: S.idx, deadline}); }
      if (S.answered || S.view !== "game" || S.idx !== idx) return;
      if (ok === true) {
        const nm = typed.charAt(0).toUpperCase() + typed.slice(1);
        const extra = { name: nm, keys: [norm(typed), norm2(typed)].filter(Boolean), words: [], p: kiP(q.id, typed), wiki: true, ki: true };   // Seltenheit schätzt die KI mit
        q.answers.push(extra);
        submit(typed, false);
      } else { $("tryMsg").textContent = ""; wrongTry(typed); }
    });
    return;
  }
  const r = { qid: q.id, input: typed || (S.tries.length ? S.tries[S.tries.length - 1] : ""), name: a ? a.name : null, p: a ? a.p : null, pts: a ? tierOf(a.p).pts : 0, timedOut: !!timedOut, tries: S.tries.slice() };
  if (a && a.ki) r.ki = true;
  stopTimer();
  S.results[S.idx] = r; S.answered = true;
  saveProg({});
  $("answerInput").blur();
  playCut(r).then(() => { if (S.view === "game" && S.results[S.idx] === r) renderVerdict(r, true); });
}
function wrongTry(typed) {
  const inp = $("answerInput"), k = norm(typed);
  const dup = S.tries.some(x => norm(x) === k);
  if (!dup) S.tries.push(typed);
  Sound.buzz();
  $("tryMsg").textContent = dup ? t("already", {x: typed}) : t("tryAgain", {x: typed});
  inp.value = ""; inp.focus({preventScroll: true});
  inp.classList.remove("shake"); void inp.offsetWidth; if (!reduceMotion) inp.classList.add("shake");
  Scene.cruise(25);
  setTimeout(() => { if (!S.answered && S.view === "game") Scene.cruise(S.mode === "eu" ? 70 : 100); }, 800);
}
function fmtP(p) { return (p >= 1 ? String(Math.round(p)) : String(p).replace(".", lang === "de" ? "," : ".")) + " %"; }
/* Zwischensequenz: das Fragefenster verschwindet, die Szene zeigt groß, was die Antwort bewirkt */
let cutDone = null;
function playCut(r) {
  return new Promise(resolve => {
    const x = r.name ? (tierByPts(r.pts) || tierOf(r.p)) : null;
    const kind = x ? x.key : "wrong";
    const dur = reduceMotion ? 900 : ({common: 1500, rare: 1900, vrare: 2200, epic: 2600, legend: 3400, wrong: 2000})[kind];
    const cut = $("cut");
    cut.className = "cut k-" + kind; cut.hidden = false;
    cut.style.setProperty("--cc", x ? TIER_RGB[x.key] : "#ff6a00");
    $("cutTitle").textContent = x ? tName(x) + (x.i >= 1 ? "!" : "") : (r.timedOut ? t("bTime") : (r.tries && r.tries.length ? t("bPass") : t("bWrong")));
    const word = r.name || (r.tries && r.tries.length ? r.tries[r.tries.length - 1] : (r.input || ""));
    const sign = $("cutSign");
    sign.hidden = kind === "legend";
    sign.classList.toggle("ende", !x);
    const cutPlace = tourMode() && S.places ? S.places[S.idx] : null;
    sign.classList.toggle("eu", !!cutPlace && !!x);
    $("cutWord").textContent = word || (r.timedOut ? (lang === "en" ? "Engine off" : "Motor aus") : (lang === "en" ? "Rest stop" : "Rastplatz"));
    $("cutSignSub").textContent = x ? (cutPlace ? CBY[cutPlace].flag + " " + cCity(CBY[cutPlace]) + " · " : "") + "+" + KM(r.pts) + " km · " + tName(x) : (r.timedOut ? t("bTime") : "0 km");
    $("cutSub").textContent = x ? x.kmh + " km/h" : "0 km/h";
    if (kind === "legend") {
      $("bzWord").textContent = word;
      $("bzWord").style.fontSize = Math.max(.55, Math.min(1.35, 11 / Math.max(4, word.length))) + "rem";
      $("bzCountry").textContent = (S.mode === "eu" || (S.mode === "inf" && S.places && S.places[S.idx])) ? "EU" : "D";
      const now = new Date(), pad = n => String(n).padStart(2, "0");
      $("bzData").textContent = pad(now.getDate()) + "." + pad(now.getMonth() + 1) + "." + now.getFullYear() + "  " + pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds()) + "\n" + (S.mode === "eu" ? (lang === "en" ? "EUROPE" : "EUROPA") : "A7") + " · " + (lang === "en" ? "LIMIT" : "ERLAUBT") + " 120";
      $("cutPhotoKmh").textContent = x.kmh + " km/h";
    }
    $("cutSkip").textContent = lang === "en" ? "Tap to continue" : "Tippen, um weiterzufahren";
    $("cutPhoto").hidden = kind !== "legend";
    $("cutPhotoLbl").textContent = lang === "en" ? "CAUGHT ON CAMERA" : "GEBLITZT";
    Sound.tier(kind);
    document.body.classList.add("cutting"); document.body.classList.toggle("cut-big", kind === "epic" || kind === "legend");
    void cut.offsetWidth; cut.classList.add("on");
    // Szene je nach Stufe
    if (x) {
      Scene.boost(x.kmh); Scene.fx(kind, dur / 1000);
      if (kind === "legend") { setTimeout(() => Scene.celebrate("legend"), 500); setTimeout(Scene.flash, 900); }
      else if (kind === "epic") setTimeout(() => Scene.celebrate("epic"), 450);
      else if (kind === "rare" || kind === "vrare") setTimeout(() => Scene.celebrate(kind), 350);
    } else {
      Scene.fx("wrong", dur / 1000);
      if (r.timedOut || r.input) { Scene.skid(); Scene.jam(t("bau"), t("bauSub")); } else Scene.cruise(0);
    }
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true; cutDone = null;
      cut.classList.add("out");
      document.body.classList.remove("cutting", "cut-big");
      setTimeout(() => { cut.hidden = true; cut.className = "cut"; }, 300);
      resolve();
    };
    cutDone = finish;
    const timerId = setTimeout(finish, dur);
    cut.onclick = () => { clearTimeout(timerId); finish(); };
  });
}
document.addEventListener("keydown", e => { if (cutDone && (e.key === "Enter" || e.key === " " || e.key === "Escape")) { e.preventDefault(); cutDone(); } });
function countUp(el, from, to, ms, fmt) {
  fmt = fmt || (v => v);
  if (reduceMotion || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = now => { const f = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - f, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (f < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
/* Partikel rund um das Seltenheits-Banner */
function burst(kind) {
  const box = $("burst"); box.textContent = "";
  if (reduceMotion || !kind || kind === "common") return;
  const cols = {rare: ["#2FAE5B", "#9be3b0", "#F7EBD4"], vrare: ["#2F7DE1", "#9cc6ff", "#F7EBD4"], epic: ["#8B4FD8", "#d3b4ff", "#F2BE60"], legend: ["#F2BE60", "#fff1c2", "#D65340", "#ffffff"]}[kind];
  const n = {rare: 14, vrare: 22, epic: 32, legend: 46}[kind];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"); const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * (kind === "legend" ? 150 : 110);
    if (i % 3 === 0) p.className = "star";
    p.style.setProperty("--c", cols[i % cols.length]); p.style.setProperty("--dx", Math.cos(a) * d * 1.4 + "px"); p.style.setProperty("--dy", Math.sin(a) * d + "px"); p.style.setProperty("--r", (Math.random() * 540 - 270) + "deg");
    p.style.animationDelay = (Math.random() * .15) + "s"; box.appendChild(p);
  }
  setTimeout(() => { if (box) box.textContent = ""; }, 1300);
}
function renderVerdict(r, animate) {
  const q = QBYID[r.qid];
  $("askBox").hidden = true; $("verdictBox").hidden = false; $("vGame").classList.add("answered");
  const before = kmOf(S.results.slice(0, S.idx)), after = before + KM(r.pts);
  const b = $("badge"), vb = $("verdictBox"), card = $("kmCard");
  b.className = "badge";
  if (r.name) {
    const x = tierByPts(r.pts) || tierOf(r.p);
    vb.style.setProperty("--tc", x.css); b.style.setProperty("--tc", x.css); b.classList.add("t-" + x.key);
    $("bTier").textContent = tName(x);
    $("vHead").textContent = (x.key === "legend" ? t("blitz") : "") + r.name + (r.input && norm(r.name) !== norm(r.input) ? t("recog", {x: r.input}) : "");
    $("vSub").textContent = r.p != null ? t("ofPlayers", {p: fmtP(r.p)}) : "";
    card.classList.remove("zero");
    countUp($("bKm"), animate ? 0 : KM(r.pts), KM(r.pts), 900, v => "+" + v + " km");
    $("bKmh").textContent = t("bonus") + " · " + x.kmh + " km/h";
    if (animate) setTimeout(() => burst(x.key), 120);
  } else {
    vb.style.setProperty("--tc", "var(--t-common)"); b.style.removeProperty("--tc"); b.classList.add("none");
    $("bTier").textContent = r.timedOut ? t("bTime") : (r.tries && r.tries.length ? t("bPass") : (r.input ? t("bWrong") : t("bPass")));
    $("vHead").textContent = r.timedOut ? t("timeHead") : (r.input && !(r.tries && r.tries.length) ? t("wrongHead", {x: r.input}) : t("passHead"));
    const top = q.answers.slice().sort((x, y) => y.p - x.p)[0];
    $("vSub").textContent = (r.tries && r.tries.length ? t("triedLbl") + r.tries.join(", ") + ". " : "") + t("topWas", {x: top.name});
    card.classList.add("zero"); $("bKm").textContent = "0 km"; $("bKmh").textContent = t("noBonus");
  }
  if (animate) { void b.offsetWidth; b.classList.add("pop"); }
  setTimeout(() => setProgress(after, tourMode() ? S.idx + 1 : 0), animate ? 350 : 0);
  $("nextBtn").textContent = S.idx === LASTQ() ? t("arrive") : t("next");
  setTimeout(() => $("nextBtn").focus({preventScroll: true}), 30);
}
function next() {
  if (S.idx < LASTQ()) { S.idx++; S.answered = false; enter(); renderQuestion(); return; }
  S.garBefore = garageKm();
  if (!S.train) saveResult(S.mode, S.results);
  showResult(true);
}
function resultSummary() {
  const km = kmOf(S.results), c = lastCity(km), eu = S.mode === "eu";
  const right = S.results.filter(r => r.pts > 0).length;
  const counts = TIERS.map(x => S.results.filter(r => r.pts > 0 && tierByPts(r.pts) === x).length);
  const wrong = S.results.filter(r => r.pts === 0).length;
  const where = (eu || S.mode === "inf") ? t("correctN", {n: right, m: QN()}) : (km >= ROUTE_MAX ? t("allWay") : t("reached", {c: cityLabel(c[0])}));
  const head = S.mode === "inf" ? "Brummo " + t("mInf") + " ∞" : "Brummo " + (eu ? t("mEu") : t("mDe")) + " · " + (lang === "en" ? "Day " : "Tag ") + roundNo;
  return { km, c, eu, right, counts, wrong, where, head };
}
/* Vergleich mit allen Spielern: heute und alle Tage zusammengerechnet */
function standing() {
  if (S.train || backend === "local") return null;
  const key = dayKey(S.mode), mine = kmOf(S.results);
  const others = players.filter(p => p.id !== myId && p.tage && p.tage[key]).map(p => entryKm(p.tage[key]));
  const totals = players.map(p => ({ id: p.id, km: Object.values(p.tage || {}).reduce((s, e) => s + entryKm(e), 0) }));
  const meTotal = Math.max(mine, (totals.find(x => x.id === myId) || {}).km || 0);
  const otherTotals = totals.filter(x => x.id !== myId && x.km > 0).map(x => x.km);
  const pct = (arr, v) => arr.length ? Math.round(100 * arr.filter(k => k < v).length / arr.length) : null;
  return {
    n: others.length + 1, rank: others.filter(k => k > mine).length + 1, pct: pct(others, mine),
    totalKm: meTotal, totalN: otherTotals.length + 1, totalRank: otherTotals.filter(k => k > meTotal).length + 1, totalPct: pct(otherTotals, meTotal)
  };
}
function renderRank(animate) {
  const box = $("resRank"); if (!box || S.view !== "result") return;
  box.textContent = "";
  if (S.mode === "inf") {
    const d = document.createElement("div"); d.className = "rk-main";
    const b = document.createElement("b"); b.textContent = S.isRecord ? "🏆 " + t("newRecord") : t("record", {km: lsGet().infBest || 0}).replace(/^.*: /, "");
    const sp = document.createElement("span"); sp.textContent = S.isRecord ? kmOf(S.results) + " km" : (lang === "en" ? "your endless record" : "dein Endlos-Rekord");
    d.append(b, sp); box.appendChild(d); return;
  }
  if (S.train) return;
  const st = standing();
  const sub = (txt) => { const d = document.createElement("div"); d.className = "rk-sub"; d.textContent = txt; box.appendChild(d); };
  if (!st) { sub(t("noShared")); return; }
  if (st.pct === null) { sub(t("fewPlayers")); }
  else {
    const m = document.createElement("div"); m.className = "rk-main";
    const b = document.createElement("b"); b.textContent = (st.rank === 1 ? "🏆 " : "") + (lang === "en" ? "Better than " : "Besser als ") + st.pct + " %";
    const sp = document.createElement("span");
    sp.textContent = (lang === "en" ? "of today's players · " : "der Spieler heute · ") + t("rankOf", {r: st.rank, n: st.n});
    m.append(b, sp); box.appendChild(m);
    const bar = document.createElement("div"); bar.className = "rk-bar"; const fill = document.createElement("i"); bar.appendChild(fill); box.appendChild(bar);
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = st.pct + "%"; }));
  }
  sub(st.totalPct === null ? t("allTimeSolo", {km: st.totalKm}) : t("allTimeRank", {km: st.totalKm, p: st.totalPct, r: st.totalRank, n: st.totalN}));
}
function showResult(animate) {
  show("result");
  const R = resultSummary(), { km, c, eu } = R, inf = S.mode === "inf";
  setProgress(km, LASTQ());
  if (inf && !S.recordSaved) { S.recordSaved = true; logEndless(S.results); const l0 = lsGet(), best = l0.infBest || 0; S.isRecord = km > best; lsPatch({infKm: (l0.infKm || 0) + km}); if (km > best) lsPatch({infBest: km}); }
  const un = $("resUnlock"); un.hidden = true;
  if (S.garBefore != null) { const now = garageKm(), fresh = CARS.filter(c => c.km > S.garBefore && c.km <= now); S.garBefore = null;
    if (fresh.length) { const c = fresh[fresh.length - 1]; un.textContent = t("unlocked", {c: carName(c)}); un.hidden = false; un.onclick = () => openGarage(true, c.id); } }
  if (animate) {
    Scene.cruise(eu || inf ? 30 : (km >= ROUTE_MAX ? 0 : 40));
    if (inf) Scene.place(S.places[LASTQ()] || null);
    else if (eu) Scene.place(S.places[6]);
    else Scene.sign(km >= ROUTE_MAX ? cityLabel("München").toUpperCase() : cityLabel(c[0]).toUpperCase(), km >= ROUTE_MAX ? t("goalSign") : t("endHere"));
    if (km >= 500) setTimeout(() => Scene.celebrate(km >= 650 ? "legend" : "epic"), 400);
  }
  $("resLabel").textContent = inf ? "∞ " + t("mInf") : (lang === "en" ? "Day " : "Tag ") + roundNo;
  $("resMode").textContent = "Brummo · " + (inf ? t("mInf") : eu ? t("mEu") : t("mDe"));
  const tot = $("resTotal"); tot.textContent = "";
  const num = document.createElement("span"); tot.appendChild(num);
  const sm = document.createElement("small"); sm.textContent = "km"; tot.appendChild(sm);
  if (animate && !reduceMotion) { const t0 = performance.now(); const step = (now) => { const f = Math.min(1, (now - t0) / 1100); num.textContent = Math.round(km * (1 - Math.pow(1 - f, 3))); if (f < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  else num.textContent = km;
  $("resRight").textContent = R.right + "/" + QN(); $("hudQ").textContent = "";
  if (eu || inf) $("resWhere").textContent = R.where;
  else { const n = nextCity(km); $("resWhere").textContent = R.where + (km < ROUTE_MAX && n ? t("missing", {c: cityLabel(n[0]), km: n[1] - km}) : ""); }
  // Kacheln
  const tiles = $("resTiles"); tiles.textContent = ""; tiles.style.gridTemplateColumns = "repeat(" + QN() + ", minmax(0, 1fr))";
  S.results.forEach((r, i) => {
    const x = r.pts > 0 ? tierByPts(r.pts) : null;
    const d = document.createElement("div"); d.className = "tile" + (x ? " t-" + x.key : " wrong");
    if (x) d.style.setProperty("--tc", TIER_RGB[x.key]);
    d.style.animationDelay = (animate ? 250 + i * 110 : 0) + "ms";
    d.title = x ? tName(x) : t("bWrong");
    const pl = tourMode() && S.places ? S.places[i] : null;
    const top = document.createElement("span"); top.className = pl ? "tf" : "tn"; top.textContent = pl ? CBY[pl].flag : String(i + 1);
    const k = document.createElement("span"); k.className = "tk"; k.textContent = x ? "+" + KM(r.pts) : "0";
    const tt = document.createElement("span"); tt.className = "tt"; tt.textContent = x ? tName(x) : t("bWrong");
    d.append(top, k, tt); tiles.appendChild(d);
  });
  // Zusammenfassung nach Stufen
  const tally = $("resTally"); tally.textContent = "";
  TIERS.slice().reverse().forEach(x => { const n = R.counts[x.i]; if (!n) return; const s = document.createElement("span"); const dot = document.createElement("i"); dot.style.setProperty("--tc", TIER_RGB[x.key]); s.append(dot, n + "× " + tName(x)); tally.appendChild(s); });
  if (R.wrong) { const s = document.createElement("span"); const dot = document.createElement("i"); dot.style.setProperty("--tc", "#ff6a00"); s.append(dot, R.wrong + "× " + t("bWrong")); tally.appendChild(s); }
  renderRows(); renderRank(animate);
  $("againBtn").hidden = !inf;
  const tallyTxt = TIERS.slice().reverse().filter(x => R.counts[x.i]).map(x => R.counts[x.i] + "× " + tName(x)).concat(R.wrong ? [R.wrong + "× " + t("bWrong")] : []).join(" · ");
  const st0 = standing(), pctLine = st0 && st0.pct !== null ? "\n" + (lang === "en" ? "Better than " : "Besser als ") + st0.pct + " % " + (lang === "en" ? "of players" : "der Spieler") : "";
  $("shareText").textContent = R.head + pctLine + "\n" + km + " km · " + ((eu || inf) ? t("correctN", {n: R.right, m: QN()}) : (lang === "en" ? "to " : "bis ") + cityLabel(km >= ROUTE_MAX ? "München" : c[0])) + "\n" + tallyTxt + (CFG.publicUrl ? "\n" + CFG.publicUrl : "");
  $("copyToast").textContent = "";
}
function renderRows() {
  if (S.view !== "result") return;
  const ol = $("resRows"); ol.textContent = "";
  S.results.forEach((r, i) => {
    const q = QBYID[r.qid], x = r.pts > 0 ? tierByPts(r.pts) : null;
    const li = document.createElement("li"); li.className = "ans"; li.style.setProperty("--tc", x ? TIER_RGB[x.key] : "#ff6a00");
    const aq = document.createElement("div"); aq.className = "aq"; aq.textContent = (i + 1) + " · " + qText(q);
    const aa = document.createElement("div"); aa.className = "aa" + (r.name ? "" : " miss");
    aa.textContent = r.name || (r.tries && r.tries.length ? r.tries.join(", ") : (r.input || "—"));
    const ar = document.createElement("div"); ar.className = "ar";
    const pill = document.createElement("span"); pill.className = "pill";
    if (x) { pill.style.setProperty("--tc", x.css); pill.textContent = tName(x); } else { pill.style.setProperty("--tc", "var(--muted)"); pill.textContent = t("bWrong"); }
    const akm = document.createElement("span"); akm.className = "akm"; akm.textContent = (x ? "+" : "") + KM(r.pts) + " km";
    ar.append(pill, akm);
    li.append(aq, aa, ar);
    ol.appendChild(li);
  });
}
/* Ergebnisbild zum Teilen */
async function shareImage() {
  const R = resultSummary(), W = 1080, H = 1350;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  try { await Promise.all([document.fonts.load("800 100px 'Baloo 2'"), document.fonts.load("700 40px 'Nunito'")]); } catch (e) {}
  const D = "'Baloo 2', 'Arial Rounded MT Bold', sans-serif", B = "'Nunito', Arial, sans-serif";
  const bg = g.createRadialGradient(W / 2, 0, 50, W / 2, 300, 1300); bg.addColorStop(0, "#2c3656"); bg.addColorStop(.55, "#151925"); bg.addColorStop(1, "#0d1017");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (R.eu) { g.fillStyle = "#1f3f99"; g.fillRect(0, 0, W, 18); g.fillStyle = "#f2c200"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(90 + i * 82, 9, 5, 0, 7); g.fill(); } }
  else { ["#16181a", "#d0251c", "#f2b705"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * W / 3, 0, W / 3 + 1, 18); }); }
  g.fillStyle = "#f2f3ef"; g.textBaseline = "alphabetic";
  g.font = "800 120px " + D; g.fillText("VOLL", 80, 200); const w1 = g.measureText("VOLL").width;
  g.fillStyle = R.eu ? "#6f95ff" : "#ff5a4e"; g.fillText("GAS", 80 + w1, 200);
  g.fillStyle = "rgba(242,243,239,.7)"; g.font = "600 40px " + D; g.fillText(S.mode === "inf" ? (t("mInf") + "  ∞").toUpperCase() : (R.eu ? t("mEu") : t("mDe")).toUpperCase() + "  ·  " + (lang === "en" ? "DAY " : "TAG ") + roundNo, 84, 262);
  g.fillStyle = "#f2f3ef"; g.font = "800 300px " + D; const kmTxt = String(R.km); g.fillText(kmTxt, 74, 590);
  const kw = g.measureText(kmTxt).width; g.font = "800 90px " + D; g.fillStyle = "rgba(242,243,239,.7)"; g.fillText("km", 100 + kw, 590);
  g.fillStyle = "rgba(242,243,239,.9)"; g.font = "600 48px " + B;
  g.fillText((R.eu || S.mode === "inf") ? t("correctN", {n: R.right, m: QN()}) : (R.km >= ROUTE_MAX ? (lang === "en" ? "All the way to Munich!" : "Bis nach München!") : t("reached", {c: cityLabel(R.c[0])})), 84, 670);
  const NQ = QN(), tw = NQ > 6 ? 122 : 136, gap = 16, x0 = (W - (NQ * tw + (NQ - 1) * gap)) / 2, y0 = 760, th = 170;
  S.results.forEach((r, i) => {
    const x = r.pts > 0 ? tierByPts(r.pts) : null, X = x0 + i * (tw + gap);
    g.save(); g.beginPath(); g.roundRect ? g.roundRect(X, y0, tw, th, 20) : g.rect(X, y0, tw, th); g.clip();
    if (x) { g.fillStyle = TIER_RGB[x.key]; g.fillRect(X, y0, tw, th); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(X, y0 + th - 10, tw, 10); }
    else { g.fillStyle = "#1d2026"; g.fillRect(X, y0, tw, th); g.strokeStyle = "#f2b705"; g.lineWidth = 12; for (let k = -th; k < tw + th; k += 30) { g.beginPath(); g.moveTo(X + k, y0); g.lineTo(X + k - th, y0 + th); g.stroke(); } }
    g.restore();
    g.textAlign = "center"; g.fillStyle = x ? "#111" : "#fff"; g.font = "800 50px " + D;
    const ky = (tourMode() && S.places && S.places[i]) ? y0 + 135 : y0 + th / 2 + 18;
    if (!x) { g.fillStyle = "#1d2026"; g.fillRect(X + tw / 2 - 32, ky - 44, 64, 54); g.fillStyle = "#fff"; }
    g.fillText(x ? "+" + KM(r.pts) : "0", X + tw / 2, ky);
    const plc = tourMode() && S.places ? S.places[i] : null;
    if (plc) { g.font = "40px sans-serif"; g.fillText(CBY[plc].flag, X + tw / 2, y0 + 62); }
    g.textAlign = "left";
  });
  const st = standing();
  if (st && st.pct !== null) { g.fillStyle = "#ffd166"; g.font = "800 64px " + D; g.fillText((lang === "en" ? "Better than " : "Besser als ") + st.pct + " %", 84, 1200); g.fillStyle = "rgba(242,243,239,.75)"; g.font = "600 34px " + B; g.fillText(lang === "en" ? "of today's players · rank " + st.rank + " of " + st.n : "der Spieler heute · Platz " + st.rank + " von " + st.n, 84, 1245); }
  let ly = 1030; g.font = "600 40px " + B;
  const items = TIERS.slice().reverse().filter(x => R.counts[x.i]).map(x => [TIER_RGB[x.key], R.counts[x.i] + "× " + tName(x)]).concat(R.wrong ? [["#ff6a00", R.wrong + "× " + t("bWrong")]] : []);
  let lx = 84;
  items.forEach(([c, txt]) => { const w = g.measureText(txt).width + 60; if (lx + w > W - 60) { lx = 84; ly += 60; } g.fillStyle = c; g.beginPath(); g.arc(lx + 14, ly - 14, 14, 0, 7); g.fill(); g.fillStyle = "rgba(242,243,239,.9)"; g.fillText(txt, lx + 40, ly); lx += w + 20; });
  g.fillStyle = "rgba(242,243,239,.55)"; g.font = "600 32px " + B; g.fillText(CFG.publicUrl ? CFG.publicUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : (lang === "en" ? "The quiz for rare answers" : "Das Quiz für seltene Antworten"), 84, H - 50);
  const blob = await new Promise(res => cv.toBlob(res, "image/png"));
  const text = $("shareText").textContent;
  const file = blob ? new File([blob], "brummo-" + TODAY + ".png", {type: "image/png"}) : null;
  if (file && navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], text, title: "Brummo"}); return "shared"; }
  if (navigator.share) { await navigator.share({text, title: "Brummo"}); return "shared"; }
  throw new Error("no-share");
}
function copyText(msgKey) {
  const text = $("shareText").textContent;
  const ok = () => { $("copyToast").textContent = t(msgKey || "copied"); };
  const fallback = () => { const r = document.createRange(); r.selectNodeContents($("shareText")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); ok(); } catch (e) { $("copyToast").textContent = t("copySel"); } };
  try { navigator.clipboard.writeText(text).then(ok, fallback); } catch (e) { fallback(); }
}

/* ---------- Ereignisse ---------- */
$("pickDe").onclick = () => chooseMode("de");
$("pickEu").onclick = () => chooseMode("eu");
$("pickInf").onclick = () => chooseMode("inf");
$("againBtn").onclick = () => startInfinite();
$("langDe").onclick = () => setLang("de");
$("langEn").onclick = () => setLang("en");
$("answerForm").addEventListener("submit", e => { e.preventDefault(); submit($("answerInput").value, false); });
$("passBtn").onclick = () => { $("answerInput").value = ""; submit("", false); };
$("nextBtn").onclick = next;
$("switchBtn2").onclick = toModeSelect;
$("boardBtn").onclick = () => openBoard(true);
$("garageBtn").onclick = () => { openSettings(false); openGarage(true); };
$("garageBtn2").onclick = () => openGarage(true);
$("closeGarage").onclick = () => openGarage(false);
$("garage").onclick = e => { if (e.target.id === "garage") openGarage(false); };
const soundIcon = () => { $("soundBtn").setAttribute("aria-pressed", String(Sound.on)); $("soundBtn").setAttribute("aria-label", Sound.on ? (lang === "en" ? "Sound off" : "Ton aus") : (lang === "en" ? "Sound on" : "Ton an")); };
function openSettings(open) { $("settings").hidden = !open; }
$("settingsBtn").onclick = () => openSettings(true);
$("closeSettings").onclick = () => openSettings(false);
$("settings").onclick = e => { if (e.target.id === "settings") openSettings(false); };
$("soundBtn").onclick = () => { Sound.unlock(); Sound.toggle(); soundIcon(); };
soundIcon();
$("closeBoard").onclick = () => openBoard(false);
$("scrim").onclick = () => openBoard(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") { openBoard(false); openGarage(false); openSettings(false); } });
/* Handy-Tastatur: sichtbare Höhe messen, damit Eingabe und Knöpfe nie verdeckt sind */
(function keyboardAware() {
  const vv = window.visualViewport, root = document.documentElement;
  if (!vv) return;
  let raf = 0, wasOpen = false, lastH = "", lastTop = "";
  const apply = () => {
    raf = 0;
    const kb = Math.max(0, window.innerHeight - vv.height);
    const open = kb > 120 && !!document.activeElement && document.activeElement.tagName === "INPUT";
    const h = Math.round(open ? vv.height : window.innerHeight) + "px", top = Math.round(open ? vv.offsetTop : 0) + "px";
    if (h !== lastH) { lastH = h; root.style.setProperty("--vvh", h); }
    if (top !== lastTop) { lastTop = top; root.style.setProperty("--vvtop", top); }
    if (open !== wasOpen) {
      document.body.classList.toggle("kb", open);
      // nur beim Öffnen einmal das Antwortfeld in den Blick holen, und nur innerhalb der Karte
      if (open && document.activeElement.id === "answerInput") {
        const form = $("answerForm"), panel = form.closest(".panel");
        if (panel) { const fr = form.getBoundingClientRect(), pr = panel.getBoundingClientRect(); if (fr.bottom > pr.bottom) panel.scrollTop += fr.bottom - pr.bottom + 8; }
      }
      wasOpen = open;
    }
  };
  const upd = () => { if (!raf) raf = requestAnimationFrame(apply); };
  vv.addEventListener("resize", upd); vv.addEventListener("scroll", upd);
  document.addEventListener("focusin", () => setTimeout(upd, 300)); document.addEventListener("focusout", () => setTimeout(upd, 120));
  // iOS schiebt beim Tippen manchmal die ganze Seite: zurücksetzen, die Oberfläche folgt selbst der Tastatur
  window.addEventListener("scroll", () => { const ae = document.activeElement; if (ae && ae.tagName === "INPUT") return; if (window.scrollY || window.scrollX) window.scrollTo(0, 0); }, {passive: true});
})();
$("copyBtn").onclick = () => copyText();
$("shareBtn").onclick = async () => {
  try { const r = await shareImage(); if (r === "shared") $("copyToast").textContent = t("shared"); }
  catch (e) { if (e && e.name === "AbortError") return; copyText("shareFail"); }
};
$("tabDe").onclick = () => setTab("de");
$("tabEu").onclick = () => setTab("eu");
$("tabAll").onclick = () => setTab("all");
$("nickForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = $("nickInput").value.trim().slice(0, 24);
  if (!v) return;
  lsPatch({nick: v});
  if (backend === "claude" && db && myId && canWrite) {
    const doc = Object.assign({}, myDoc || {}, {name: v});
    if (!doc.tage) doc.tage = {};
    myDoc = doc; writeMyDoc(doc);
  } else if (backend === "local") players = localPlayers();
  renderBoard(); nickUi();
  $("nickToast").textContent = t("savedAs", {x: v});
});
/* Name einmal speichern, dann nur noch anzeigen (bleibt im Browser gespeichert, auch für die nächsten Tage) */
var nickLocked = false, nickEditing = false;
function nickUi() {
  const n = myName(), show = !nickLocked && !!n && !nickEditing;
  $("nickForm").hidden = nickLocked || show; $("nickShow").hidden = !show;
  if (show) { const b = document.createElement("b"); b.textContent = n; $("nickShowTxt").replaceChildren(t("nickAs") + " ", b); }
}
$("nickEdit").onclick = () => { nickEditing = true; $("nickToast").textContent = ""; nickUi(); $("nickInput").value = myName(); $("nickInput").focus(); };
$("nickForm").addEventListener("submit", () => { if ($("nickInput").value.trim()) nickEditing = false; nickUi(); });

/* ---------- Countdown bis 0:00 Uhr (deutsche Zeit) ---------- */
function msToMidnight() { const b = berlinParts(); const sec = new Date().getSeconds(); return Math.max(0, ((24 - b.hour) * 3600 - sec) * 1000); }
function fmtDur(ms) { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); }
setInterval(() => {
  const newDay = berlinParts().date !== TODAY;
  document.querySelectorAll(".countdown").forEach(el => { el.textContent = S.mode === "inf" ? "" : newDay ? t("newDay") : t("nextIn", {t: fmtDur(msToMidnight())}); });
  if (newDay && S.view !== "game") { try { location.reload(); } catch (e) {} }
}, 1000);

/* ---------- Als App installieren (nur auf der eigenen Webseite) ---------- */
let installEvt = null, viewBeforeInstall = "mode";
const standalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const ownSite = !window.claude && (location.protocol === "https:" || location.hostname === "localhost");
if (ownSite && "serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (!standalone()) $("installBtn").hidden = false; });
window.addEventListener("appinstalled", () => { installEvt = null; $("installBtn").hidden = true; });
if (ownSite && isIOS && !standalone()) $("installBtn").hidden = false;
$("installBtn").onclick = async () => {
  if (installEvt) { installEvt.prompt(); const c = await installEvt.userChoice.catch(() => null); if (c && c.outcome === "accepted") $("installBtn").hidden = true; installEvt = null; return; }
  viewBeforeInstall = S.view; stopTimer(); show("install");
};
$("installBack").onclick = () => { show(viewBeforeInstall === "install" ? "mode" : viewBeforeInstall); if (S.view === "game" && !S.answered) startTimer(deadline); };

/* ---------- Große Bildschirme: Oberfläche mitskalieren ---------- */
function applyZoom() {
  const w = window.innerWidth, h = window.innerHeight;
  const z = w < 1000 ? 1 : Math.max(1, Math.min(2.2, w / 1366, h / 800));
  document.documentElement.style.setProperty("--ui-zoom", z.toFixed(3));
}
applyZoom(); window.addEventListener("resize", () => { if (!document.body.classList.contains("kb")) applyZoom(); });

/* ---------- Garage ---------- */
const CARS = [
  {id: "classic", km: 0, de: "Roadtrip-Kombi", en: "Road-trip wagon"},
  {id: "kaefer", km: 300, de: "Käfer", en: "Beetle"},
  {id: "trabi", km: 1000, de: "Trabi", en: "Trabi"},
  {id: "bulli", km: 2500, de: "Bulli", en: "Camper van"},
  {id: "flitzer", km: 5000, de: "Flitzer", en: "Sports car"},
  {id: "polizei", km: 8000, de: "Streifenwagen", en: "Police car"},
  {id: "gold", km: 15000, de: "Goldener Flitzer", en: "Golden racer"}
];
const carName = c => lang === "en" ? c.en : c.de;
function garageKm() {
  const l = lsGet(), hist = Object.values(l.history || {}).reduce((a, e) => a + entryKm(e), 0);
  const doc = myDoc && myDoc.tage ? Object.values(myDoc.tage).reduce((a, e) => a + entryKm(e), 0) : 0;
  return Math.max(hist, doc) + (l.infKm || 0);
}
function currentCar() { const id = lsGet().car, c = CARS.find(x => x.id === id); return c && c.km <= garageKm() ? c.id : "classic"; }
function renderGarage(focusId) {
  const km = garageKm(), cur = currentCar(), box = $("cars"); box.textContent = "";
  $("garageKm").textContent = t("garageKm", {km});
  CARS.forEach(c => {
    const open = c.km <= km, b = document.createElement("button"); b.type = "button";
    b.className = "carcard" + (open ? "" : " locked") + (c.id === cur ? " active" : ""); b.disabled = !open;
    const cv = document.createElement("canvas"); cv.width = 300; cv.height = 150; b.appendChild(cv);
    const nm = document.createElement("b"); nm.textContent = carName(c); b.appendChild(nm);
    const st = document.createElement("span"); st.textContent = c.id === cur ? t("carActive") : open ? t("carPick") : t("carLeft", {km: c.km - km}); b.appendChild(st);
    if (!open) { const pr = document.createElement("i"); pr.className = "carbar"; pr.style.setProperty("--f", Math.min(1, km / c.km).toFixed(3)); b.appendChild(pr); }
    b.onclick = () => { lsPatch({car: c.id}); Scene.setCar(c.id); Sound.click(); renderGarage(); };
    box.appendChild(b);
    try { Scene.preview(cv, c.id, S.mode === "eu"); } catch (e) { /* Vorschau nicht möglich: Garage trotzdem nutzbar */ }
    if (focusId === c.id) setTimeout(() => b.scrollIntoView({block: "nearest", behavior: "smooth"}), 50);
  });
}
function openGarage(open, focusId) {
  $("garage").hidden = !open;
  if (open) { try { renderGarage(focusId); } catch (e) { console.error(e); } }
  else garageLabel();
}
function garageLabel() { const c = CARS.find(x => x.id === currentCar()); if (c && $("garageCur")) $("garageCur").textContent = (lang === "en" ? "Your car: " : "Dein Auto: ") + carName(c) + " · " + garageKm() + " km"; }

/* ---------- Start ---------- */
(function stars() {
  const g = $("lgStars");
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("cx", (50 + Math.cos(a) * 30).toFixed(1)); c.setAttribute("cy", (36 + Math.sin(a) * 22).toFixed(1)); c.setAttribute("r", "3.2"); g.appendChild(c); }
})();
const saved0 = lsGet();
lang = saved0.lang === "en" ? "en" : "de";
if (saved0.nick) $("nickInput").value = saved0.nick;
nickUi();
Scene.start();
Scene.setCar(currentCar());
window.__vollgas = { match, QBYID, rotation, famOf, DE_IDS, EU_IDS, Scene, qText, qCat, setLang, get S() { return S; }, showResult, garageKm, currentCar };

/* Neu geladen oder App vom Handy beendet: angefangene Tagesfahrt direkt fortsetzen */
function resumeRun() {
  try {
    const st = lsGet(), pg = st.prog;
    if (!pg || pg.paused || (pg.qIdx == null && !(Array.isArray(pg.results) && pg.results.length))) return false;
    const m = pg.key === dayKey("de") ? "de" : pg.key === dayKey("eu") ? "eu" : null;
    if (!m || todayResult(m) || !DAILY[m]) return false;
    const keep = st.lang;
    chooseMode(m);
    if (keep && keep !== lang) { lang = keep; lsPatch({lang}); applyLang(); }
    startDaily();
    return S.view === "game" || S.view === "result";
  } catch (e) { console.warn(e); return false; }
}
function boot(saved) {
  if (saved && saved.S && saved.day === TODAY && saved.S.mode) {
    S = saved.S; lang = saved.lang || lang;
    setBrand(); applyLang(); buildRoute(); setTab(S.mode); show(S.view);
    if (S.view === "game") renderQuestion(); else if (S.view === "result") showResult(true); else renderStart();
  } else if (resumeRun()) {
    renderBoard();
  } else {
    setBrand(); applyLang(); buildRoute(); show("mode"); Scene.cruise(60); Scene.sign("A7 · HAMBURG", (lang === "en" ? "Munich" : "München") + " 770 km");
    renderBoard();
  }
  initShared();
}
const hot = window.claude && window.claude.hot;
if (hot && typeof hot.snapshot === "function") hot.snapshot(() => ({S, day: TODAY, lang}));
if (hot && typeof hot.ready === "function") hot.ready(boot); else boot(hot && hot.data ? hot.data : {});
})();
