// Screenshots aller wichtigen Bildschirme (Handy + Desktop) aus dist/, ohne echte Datenbank.
//   node tools/shots.js [Ausgabeordner]
const {chromium, devices} = require("playwright"); const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../dist");
const OUT = path.resolve(process.argv[2] || "shots"); fs.mkdirSync(OUT, {recursive: true});
async function run(b, name, ctxOpts) {
  const c = await b.newContext(ctxOpts); const p = await c.newPage(); const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await c.route("**/*", async r => {
    const u = new URL(r.request().url());
    if (u.hostname.endsWith("supabase.co")) return r.fulfill({status: 200, contentType: "application/json", body: "[]"});
    if (u.hostname !== "brummo.test") return r.abort();
    if (u.pathname === "/api/check") return r.fulfill({status: 200, contentType: "application/json", body: JSON.stringify({ok: false})});
    let f = u.pathname.slice(1) || "index.html"; const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) return r.fulfill({status: 404, body: ""});
    r.fulfill({body: fs.readFileSync(fp), contentType: f.endsWith(".html") ? "text/html" : f.endsWith(".js") ? "application/javascript" : f.endsWith(".woff2") ? "font/woff2" : f.endsWith(".css") ? "text/css" : undefined});
  });
  const shot = async n => { await p.waitForTimeout(350); await p.screenshot({path: path.join(OUT, name + "-" + n + ".png")}); };
  await p.goto("https://brummo.test/"); await p.waitForTimeout(1200); await shot("1-modus");
  await p.click("#pickDe"); await p.waitForTimeout(500); await shot("2-start");
  await (await p.$$("#startRow button"))[0].click(); await p.waitForTimeout(900); await shot("3-frage");
  await p.fill("#answerInput", "Quatsch"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(700); await shot("4-falsch");
  const known = await p.evaluate(() => { const V = window.__q; return V.QBYID[V.S.qids[V.S.idx]].answers.slice().sort((a, b) => a.p - b.p)[0].name; });
  await p.fill("#answerInput", known); await p.press("#answerInput", "Enter"); await p.waitForTimeout(1500); await shot("5-zwischensequenz");
  await p.waitForTimeout(3500); if (await p.isVisible("#cut")) await p.click("#cut").catch(() => {}); await p.waitForTimeout(700); await shot("6-ergebnis-frage");
  // Rest der Runde schnell durchspielen
  for (let i = 0; i < 6; i++) {
    await p.click("#nextBtn").catch(() => {}); await p.waitForTimeout(500);
    const k = await p.evaluate(() => { const V = window.__q; const q = V.QBYID[V.S.qids[V.S.idx]]; return q && q.answers[0].name; });
    if (!k) break; await p.fill("#answerInput", k).catch(() => {}); await p.press("#answerInput", "Enter").catch(() => {}); await p.waitForTimeout(900);
    if (await p.isVisible("#cut")) await p.click("#cut").catch(() => {}); await p.waitForTimeout(500);
  }
  await p.click("#nextBtn").catch(() => {}); await p.waitForTimeout(1500); if (await p.isVisible("#cut")) await p.click("#cut").catch(() => {}); await p.waitForTimeout(1200);
  await shot("7-endergebnis");
  await p.evaluate(() => window.scrollTo(0, 0)); await p.evaluate(() => { const pn = document.getElementById("panel"); if (pn) pn.scrollTop = 99999; }); await shot("8-endergebnis-unten");
  await p.click("#boardBtn").catch(() => {}); await p.waitForTimeout(700); await shot("9-bestenliste");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll(".drawer, .sidebar, aside").forEach(() => {}));
  await p.click("#settingsBtn").catch(() => {}); await p.waitForTimeout(700); await shot("10-einstellungen");
  await c.close(); return errs;
}
(async () => {
  const b = await chromium.launch();
  const e1 = await run(b, "handy", {...devices["iPhone 14 Pro"]});
  const e2 = await run(b, "desktop", {viewport: {width: 1366, height: 820}, deviceScaleFactor: 1});
  console.log("JS-Fehler:", e1.concat(e2)); await b.close();
})();
