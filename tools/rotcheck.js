// Prüft die Tagesauswahl über viele Tage: immer 7 Fragen je Modus, 30-Tage-Regel über beide Modi.
//   node tools/rotcheck.js [Tage]          (Standard 730)
(async () => {
  const E = await import("../worker/engine.js");
  const DAYS = +process.argv[2] || 730;
  const out = {short: [], famgap: [], played: {}, dupDay: []}, lastFam = {};
  const day0 = Date.UTC(2026, 10, 29), fmt = t => new Date(t).toISOString().slice(0, 10);
  for (let i = 0; i < DAYS; i++) {
    const d = fmt(day0 + i * 864e5), r = E.rotationBoth(d);
    if (i <= 8) out.played[d] = r.de.join(",") + " | " + r.eu.join(",");
    if (r.de.length !== 7 || r.eu.length !== 7) out.short.push(d + " de=" + r.de.length + " eu=" + r.eu.length);
    const fams = r.de.concat(r.eu).map(id => E.famOf(id));
    if (new Set(fams).size !== fams.length) out.dupDay.push(d);
    if (i >= 7) fams.forEach(f => { if (lastFam[f] != null && i - lastFam[f] < 30) out.famgap.push(d + " " + f + " nach " + (i - lastFam[f]) + " Tagen"); });
    fams.forEach(f => { lastFam[f] = i; });
  }
  console.log("Tage geprüft:", DAYS);
  console.log("Tage mit weniger als 7 Fragen:", out.short.length, out.short.slice(0, 5).join("; "));
  console.log("Verstöße gegen 30 Tage (ab 06.12.):", out.famgap.length, out.famgap.slice(0, 8).join("; "));
  console.log("Dieselbe Frage am selben Tag in beiden Modi:", out.dupDay.length);
  console.log("Erste Tage:"); Object.entries(out.played).forEach(([d, v]) => console.log("  " + d + ": " + v));
})();
