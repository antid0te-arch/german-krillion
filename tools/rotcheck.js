// Prüft die Tagesauswahl über viele Tage: immer 7 Fragen je Modus, gleiche Vergangenheit, 30-Tage-Regel über beide Modi.
//   node tools/rotcheck.js [Tage]          (Standard 730)
const {chromium} = require("playwright"); const path = require("path");
const DAYS = +process.argv[2] || 730;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const r = await p.evaluate(DAYS => {
    const V = window.__vollgas, out = {short: [], gap: [], famgap: [], played: {}, dupDay: []};
    const day0 = Date.UTC(2026, 10, 29), fmt = t => new Date(t).toISOString().slice(0, 10);
    const lastFam = {};
    for (let i = 0; i < DAYS; i++) {
      const d = fmt(day0 + i * 864e5), R = V.rotation(null, "de", d) && window.__rotBoth ? null : null;
      const de = V.rotation(V.DE_IDS, "de", d), eu = V.rotation(V.EU_IDS, "eu", d);
      if (i <= 6) out.played[d] = de.join(",") + " | " + eu.join(",");
      if (de.length !== 7 || eu.length !== 7) out.short.push(d + " de=" + de.length + " eu=" + eu.length);
      const fams = de.concat(eu).map(id => V.famOf(id));
      if (new Set(fams).size !== fams.length) out.dupDay.push(d);
      if (i >= 7) fams.forEach(f => { if (lastFam[f] != null && i - lastFam[f] < 30) out.famgap.push(d + " " + f + " nach " + (i - lastFam[f]) + " Tagen"); });
      fams.forEach(f => { lastFam[f] = i; });
    }
    return out;
  }, DAYS);
  console.log("Tage geprüft:", DAYS);
  console.log("Tage mit weniger als 7 Fragen:", r.short.length, "(DE:", r.short.filter(x => !/de=7/.test(x)).length + ", EU:", r.short.filter(x => !/eu=7/.test(x)).length + ")", r.short.slice(0, 5).join("; "));
  console.log("Verstöße gegen 30 Tage (ab 06.12.):", r.famgap.length, r.famgap.slice(0, 8).join("; "));
  console.log("Dieselbe Frage am selben Tag in beiden Modi:", r.dupDay.length);
  console.log("Bisherige Tage (29.11.–05.12., müssen gleich bleiben):"); Object.entries(r.played).forEach(([d, v]) => console.log("  " + d + ": " + v));
  await b.close();
})();
