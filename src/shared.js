/* Gemeinsam für Browser und Server: Stufen, Strecke, Länder, Normalisierung, Datum */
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
const KM = pts => Math.round(pts * 1.1);
const SECONDS = 30;
const CITIES = [["Hamburg",0],["Hannover",150],["Göttingen",265],["Kassel",310],["Fulda",415],["Würzburg",515],["Nürnberg",620],["Ingolstadt",705],["München",770]];
const ROUTE_MAX = 770;
const lastCity = km => CITIES.filter(c => c[1] <= km).pop();
const nextCity = km => CITIES.find(c => c[1] > km);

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

/* ---------- Datum & Tagesauswahl ---------- */
function berlinParts(d = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false}).formatToParts(d);
  const g = k => (f.find(x => x.type === k) || {}).value;
  return { date: g("year") + "-" + g("month") + "-" + g("day"), hour: (+g("hour") % 24) + (+g("minute")) / 60 };
}
const EPOCH = Date.UTC(2026, 10, 23);
const roundOf = day => Math.floor((Date.parse(day + "T00:00:00Z") - EPOCH) / 864e5) + 1;
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
function shuffle(arr, rand) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
