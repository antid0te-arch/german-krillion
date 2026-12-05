// Screenshots aller wichtigen Bildschirme (Handy + Desktop). Spielt echt gegen den lokalen Spiel-Server (tools/devserver.mjs).
//   node tools/shots.js [Ausgabeordner]
const {chromium, devices} = require("playwright"); const fs = require("fs"), path = require("path");
const OUT = path.resolve(process.argv[2] || "shots"); fs.mkdirSync(OUT, {recursive: true});
let PORT = 8790;
async function run(b, E, name, ctxOpts) {
  const c = await b.newContext(ctxOpts); const p = await c.newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const URL0 = "http://localhost:" + PORT + "/";
  const shot = async n => { await p.waitForTimeout(350); await p.screenshot({path: path.join(OUT, name + "-" + n + ".png")}); };
  const curQ = () => p.evaluate(() => window.__q.S.q && window.__q.S.q.id);
  const answerFor = async rare => { const q = E.QBYID[await curQ()]; const l = q.answers.filter(a => !a.wiki).sort((a, b) => a.p - b.p); return (rare ? l[0] : l[l.length - 1]).name; };
  const skipCut = async () => { await p.waitForTimeout(400); if (await p.isVisible("#cut")) await p.click("#cut").catch(() => {}); await p.waitForTimeout(500); };
  await p.goto(URL0); await p.waitForTimeout(1500); await shot("1-modus");
  await p.click("#pickDe"); await p.waitForTimeout(500); await shot("2-start");
  await (await p.$$("#startRow button"))[0].click(); await p.waitForSelector("#qText:not(:empty)"); await p.waitForTimeout(600); await shot("3-frage");
  await p.fill("#answerInput", "Quatsch"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(800); await shot("4-falsch");
  await p.fill("#answerInput", await answerFor(true)); await p.press("#answerInput", "Enter"); await p.waitForTimeout(1500); await shot("5-zwischensequenz");
  await p.waitForTimeout(3500); await skipCut(); await shot("6-ergebnis-frage");
  for (let i = 0; i < 6; i++) {
    await p.click("#nextBtn"); await p.waitForFunction(() => window.__q.S.view === "game" && !window.__q.S.answered); await p.waitForTimeout(300);
    if (i === 2) { await p.click("#passBtn"); } else { await p.fill("#answerInput", await answerFor(i % 2 === 0)); await p.press("#answerInput", "Enter"); }
    await p.waitForFunction(() => window.__q.S.answered); await skipCut();
  }
  await p.click("#nextBtn"); await p.waitForFunction(() => window.__q.S.view === "result"); await p.waitForTimeout(1800);
  await shot("7-endergebnis");
  await p.evaluate(() => { const pn = document.getElementById("panel"); if (pn) pn.scrollTop = 99999; }); await shot("8-endergebnis-unten");
  if (await p.isVisible("#boardBtn")) { await p.click("#boardBtn"); await p.waitForTimeout(800); }
  await shot("9-bestenliste");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.click("#settingsBtn").catch(() => {}); await p.waitForTimeout(700); await shot("10-einstellungen");
  // Neu laden: Fahrt bleibt fertig, kein zweiter Versuch
  await p.keyboard.press("Escape"); await p.reload(); await p.waitForTimeout(1500); await p.click("#pickDe"); await p.waitForTimeout(500);
  const again = await p.textContent("#startRow button");
  if (!/Fahrt|run/i.test(again)) errs.push("nach Neuladen kein 'Meine Fahrt': " + again);
  // Stichprobe: seltene Antworten von Fragen, die heute nicht dran waren, dürfen nirgends im Browser stehen
  const played = new Set(await p.evaluate(() => window.__q.S.results.map(r => r.qid)));
  const html = (await p.content()) + (await p.evaluate(() => JSON.stringify(localStorage)));
  const probe = Object.values(E.QBYID).filter(q => !played.has(q.id)).flatMap(q => q.answers.filter(a => !a.wiki && a.name.length > 7).slice(-2).map(a => a.name));
  const found = probe.filter(n => html.includes(n));
  if (found.length > 3) errs.push("Antworten im Browser gefunden: " + found.slice(0, 5).join(", "));
  await c.close(); return errs;
}
(async () => {
  const E = await import("../worker/engine.js");
  const {serve, makeEnv} = await import("./devserver.mjs");
  const srv = await serve(PORT, makeEnv({}));
  const b = await chromium.launch();
  const e1 = await run(b, E, "handy", {...devices["iPhone 14 Pro"]});
  const e2 = await run(b, E, "desktop", {viewport: {width: 1366, height: 820}, deviceScaleFactor: 1});
  console.log("Fehler:", e1.concat(e2)); await b.close(); srv.close();
  process.exit(e1.length + e2.length ? 1 : 0);
})();
