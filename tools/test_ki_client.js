// Testet den KI-Schiedsrichter im Spiel: /api/check wird nachgebaut (ja / nein / keine Entscheidung / langsam).
const {chromium, devices} = require("playwright"); const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../dist");
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({...devices["iPhone 14 Pro"]}); const p = await c.newPage();
  const errs = [], calls = [];
  p.on("pageerror", e => errs.push(e.message));
  await c.route("**/*", async r => {
    const u = new URL(r.request().url());
    if (u.hostname.endsWith("supabase.co")) return r.fulfill({status: 200, contentType: "application/json", body: "[]"});
    if (u.hostname !== "brummo.test") return r.abort();
    if (u.pathname === "/api/check") {
      const body = JSON.parse(r.request().postData()); calls.push(body.a);
      if (body.a === "Langsam") await new Promise(res => setTimeout(res, 8000));
      const ok = body.a === "Kipruefwort" ? true : body.a === "Unklar" ? null : false;
      return r.fulfill({status: 200, contentType: "application/json", body: JSON.stringify(ok ? {ok, p: 0.05} : {ok})});
    }
    let f = u.pathname.slice(1) || "index.html"; const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) return r.fulfill({status: 404, body: ""});
    r.fulfill({body: fs.readFileSync(fp), contentType: f.endsWith(".html") ? "text/html" : f.endsWith(".js") ? "application/javascript" : undefined});
  });
  await p.goto("https://brummo.test/"); await p.waitForTimeout(800);
  await p.click("#pickDe"); await p.waitForTimeout(300); await (await p.$$("#startRow button"))[0].click(); await p.waitForTimeout(500);
  const st = () => p.evaluate(() => { const S = window.__q.S; return {answered: S.answered, r: S.results[S.idx] || null, msg: document.getElementById("tryMsg").textContent}; });
  const out = [];
  const ok = (n, c) => out.push((c ? "OK     " : "FEHLER ") + n);
  // 1 KI sagt nein -> normaler Fehlversuch, Frage bleibt offen
  await p.fill("#answerInput", "Quatschwort"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(600);
  let s = await st(); ok("KI sagt nein: Fehlversuch, Frage bleibt offen", !s.answered && /Quatschwort/.test(s.msg));
  // 2 dieselbe falsche Antwort nochmal -> keine zweite Anfrage
  const n1 = calls.length; await p.fill("#answerInput", "Quatschwort"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(400);
  ok("gleiche Antwort wird nicht nochmal geprüft", calls.length === n1);
  // 3 keine Entscheidung -> Fehlversuch
  await p.fill("#answerInput", "Unklar"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(600);
  s = await st(); ok("KI ohne Entscheidung: zählt als Fehlversuch", !s.answered);
  // 4 KI sagt ja -> legendär
  await p.fill("#answerInput", "Kipruefwort"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(800);
  s = await st(); ok("KI sagt ja: Seltenheit aus der KI-Schätzung (0,05 % -> legendär)", s.answered && s.r && s.r.ki === true && s.r.p === 0.05 && s.r.pts === 100 && s.r.name === "Kipruefwort");
  // 5 bekannte Antwort -> gar keine Anfrage
  if (await p.isVisible("#cut")) await p.click("#cut", {timeout: 1500}).catch(() => {}); await p.waitForTimeout(500);
  await p.click("#nextBtn").catch(() => {}); await p.waitForTimeout(500); if (await p.isVisible("#cut")) await p.click("#cut", {timeout: 1500}).catch(() => {});
  const known = await p.evaluate(() => { const V = window.__q; return V.QBYID[V.S.qids[V.S.idx]].answers[0].name; });
  const n2 = calls.length; await p.fill("#answerInput", known); await p.press("#answerInput", "Enter"); await p.waitForTimeout(500);
  ok("bekannte Antwort: keine KI-Anfrage", calls.length === n2);
  if (await p.isVisible("#cut")) await p.click("#cut", {timeout: 1500}).catch(() => {}); await p.waitForTimeout(500);
  await p.click("#nextBtn").catch(() => {}); await p.waitForTimeout(500); if (await p.isVisible("#cut")) await p.click("#cut", {timeout: 1500}).catch(() => {});
  const dl0 = await p.evaluate(() => JSON.parse(localStorage.getItem("vollgas-v2")).prog.deadline);
  // 6 langsame Prüfung (8 s) -> nach 6 s Abbruch, Fehlversuch, Spiel läuft weiter
  await p.fill("#answerInput", "Langsam"); await p.press("#answerInput", "Enter"); await p.waitForTimeout(1000);
  const during = (await st()).msg;
  await p.waitForTimeout(6000); s = await st();
  ok("während der Prüfung steht ein Hinweis", /geprüft/.test(during));
  ok("zu langsame Prüfung: nach 6 s Fehlversuch, kein Hänger", !s.answered && /Langsam/.test(s.msg));
  const dl1 = await p.evaluate(() => JSON.parse(localStorage.getItem("vollgas-v2")).prog.deadline);
  ok("Uhr stand während der Prüfung still (+" + Math.round((dl1 - dl0) / 1000) + " s)", dl1 - dl0 >= 5000);
  ok("keine JS-Fehler", !errs.length);
  console.log(out.join("\n")); if (errs.length) console.log(errs);
  await b.close();
})();
