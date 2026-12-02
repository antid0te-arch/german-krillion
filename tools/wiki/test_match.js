// Prüft, dass die Wikipedia-Zusatzantworten keine bisherige Erkennung verändern:
// eigene Antworten, Tippfehler und halb geschriebene Antworten müssen dasselbe Ergebnis liefern wie vorher.
const {chromium} = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("file://" + require("path").resolve(__dirname, "../../index.html"));
  const res = await p.evaluate(() => {
    const V = window.__vollgas, out = {changed: [], firstname: [], stats: {}};
    const ids = Object.keys(typeof WIKI !== "undefined" ? WIKI : {});
    for (const id of ids) {
      const q = V.QBYID[id];
      const own = q.answers.filter(a => !a.wiki);
      const probes = [];
      own.forEach(a => {
        const nm = a.name; probes.push(nm);
        if (nm.length > 5) probes.push(nm.slice(0, -2) + nm.slice(-1));          // Tippfehler
        if (nm.length > 8) probes.push(nm.slice(0, Math.ceil(nm.length * .6))); // halb geschrieben
      });
      // vorher
      q.wikiDone = true; const saved = q.answers.slice();
      const before = probes.map(x => (V.match(q, x) || {}).name || null);
      // nachher
      q.wikiDone = false; const after = probes.map(x => (V.match(q, x) || {}).name || null);
      probes.forEach((x, i) => { if (before[i] !== after[i]) out.changed.push(id + ": '" + x + "' " + before[i] + " -> " + after[i]); });
      out.stats[id] = q.answers.length - saved.length;
      ["Thomas", "Michael", "Anna", "Maria", "Peter", "Stefan", "Hans", "Klaus", "Daniel"].forEach(f => {
        const m = V.match(q, f); if (m && m.wiki) out.firstname.push(id + ": " + f + " -> " + m.name);
      });
    }
    return out;
  });
  console.log("neue Antworten:", JSON.stringify(res.stats));
  console.log("geänderte Erkennungen:", res.changed.length); res.changed.slice(0, 80).forEach(x => console.log("  " + x));
  console.log("Vornamen-Treffer:", res.firstname.length); res.firstname.slice(0, 40).forEach(x => console.log("  " + x));
  await b.close();
})();
