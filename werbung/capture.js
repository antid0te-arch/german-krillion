// Nimmt Spielszenen Bild für Bild auf (30 fps, 1080x1920), Zeit wird vollständig kontrolliert.
// Spielt gegen den lokalen Spiel-Server (tools/devserver.mjs, nur Arbeitsspeicher, keine echte Datenbank).
// Die Server-Uhr steht still, damit die 30 Sekunden während der langsamen Aufnahme nicht ablaufen.
//   python3 build.py && node werbung/capture.js [clip]
const {chromium} = require("playwright"); const fs = require("fs");
const ROOT = __dirname + "/clips/";
const PORT = 8791, URL = "http://localhost:" + PORT + "/?hq";
const FPS = 30, DT = 1000 / FPS;
const only = process.argv[2];
const TIER = {rare: [2, 8], vrare: [.5, 2], epic: [.15, .5], legend: [0, .15]};
let E, env, ipN = 0;

// Tag wählen, dessen erste Deutschland-Frage eine passende Antwort hat
function dayWith(pick) {
  for (let d = 0; d < 400; d++) {
    const date = new Date(Date.UTC(2026, 11, 6 + d)).toISOString().slice(0, 10);
    const q = E.QBYID[E.dailyOf("de", date).qids[0]]; const a = pick(q);
    if (a) return {date, a};
  }
  throw new Error("kein passender Tag");
}
async function setup(b, date, ls) {
  const t0 = Date.parse(date + "T13:20:00+01:00"); env.hub.now = () => t0;
  const c = await b.newContext({viewport: {width: 432, height: 768}, deviceScaleFactor: 2.5, hasTouch: true, isMobile: true,
    extraHTTPHeaders: {"x-test-ip": "10.1.0." + (++ipN)}});
  const p = await c.newPage();
  p.on("pageerror", e => console.log("JS", e.message));
  await p.clock.install({time: new Date(t0)});
  if (ls) await p.addInitScript(v => { try { for (const k in v) localStorage.setItem(k, v[k]); } catch (e) {} }, ls);
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.clock.pauseAt(new Date(t0 + 5000));
  return {c, p};
}
async function step(p, ms) {
  await p.clock.runFor(ms);
  await p.evaluate(dt => { for (const a of document.getAnimations()) { if (a.__v === undefined) { a.pause(); a.__v = Number(a.currentTime) || 0; } a.__v += dt; try { a.currentTime = a.__v; } catch (e) {} } }, ms);
}
function rec(name) { const dir = ROOT + name + "/"; fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true}); let n = 0;
  return async (p, frames, each) => { for (let i = 0; i < frames; i++) { if (each) await each(i); await step(p, DT); await p.screenshot({path: dir + String(n++).padStart(4, "0") + ".jpg", type: "jpeg", quality: 90}); } }; }
async function warm(p, ms) { for (let t = 0; t < ms; t += 100) await step(p, 100); }
// Klick/Taste, die eine Server-Anfrage auslöst: auf die Antwort warten, dann die Seite weiterlaufen lassen
async function viaApi(p, path, act) { const w = p.waitForResponse(r => r.url().includes("/api/" + path)); await act(); await w; await step(p, 50); }
async function startDe(p) {
  await p.click("#pickDe"); await step(p, 600);
  await viaApi(p, "play", async () => (await p.$$("#startRow button"))[0].click()); await warm(p, 1200);
}
const curQ = async p => E.QBYID[await p.evaluate(() => window.__q.S.q.id)];
const byP = q => q.answers.filter(a => !a.wiki).sort((a, b) => a.p - b.p);

(async () => {
  E = await import("../worker/engine.js");
  const {serve, makeEnv} = await import("../tools/devserver.mjs");
  env = makeEnv({}); const srv = await serve(PORT, env);
  const b = await chromium.launch();
  const D0 = "2026-12-06";
  // 1) Reine Fahrt, Oberfläche ausgeblendet, Vollgas
  if (!only || only === "drive") { const {c, p} = await setup(b, D0); await startDe(p);
    await p.evaluate(() => { document.querySelector(".ui").style.visibility = "hidden"; window.__q.Scene.boost(300); }); await warm(p, 2500);
    const r = rec("drive"); await r(p, 150); await c.close(); }
  // 2) Frage + Tippen (eine legendäre Antwort, die man kennt)
  if (!only || only === "type") { const {date, a} = dayWith(q => { const l = byP(q).filter(x => x.p < .15 && x.name.length <= 14); return l.length ? l[l.length - 1].name : null; });
    const {c, p} = await setup(b, date); await startDe(p); console.log("type", date, (await curQ(p)).id, a);
    const r = rec("type"); await r(p, 20);
    for (const ch of a) { await p.keyboard.type(ch); await r(p, 3); } await r(p, 20); await c.close(); }
  // 3) Stufen-Zwischensequenzen
  for (const [k, [lo, hi]] of Object.entries(TIER)) { if (only && only !== k && only !== "cuts") continue;
    const {date, a} = dayWith(q => { const x = byP(q).filter(x => x.p >= lo && x.p < hi && x.name.length <= 16).sort((a, b) => b.name.length - a.name.length); return x.length ? x[Math.min(x.length - 1, 1)].name : null; });
    const {c, p} = await setup(b, date); await startDe(p); console.log(k, date, a);
    await p.fill("#answerInput", a); await step(p, 100);
    const r = rec("cut-" + k); await r(p, 4);
    await viaApi(p, "answer", () => p.press("#answerInput", "Enter"));
    await r(p, k === "legend" ? 130 : 95);
    await c.close(); }
  // 4) Ergebnis mit hochzählenden km
  if (!only || only === "result") { const {c, p} = await setup(b, D0); await startDe(p);
    for (let i = 0; i < 7; i++) { const s = byP(await curQ(p)); const [lo, hi] = TIER[["legend", "legend", "legend", "legend", "legend", "epic", "legend"][i]]; const a = (s.find(x => x.p >= lo && x.p < hi) || s[0]).name; // 6 x 110 + 88 = 748 km
      await p.fill("#answerInput", a); await viaApi(p, "answer", () => p.press("#answerInput", "Enter"));
      await warm(p, 500); if (await p.isVisible("#cut")) await p.click("#cut"); await warm(p, 1500);
      if (i < 6) { await viaApi(p, "play", () => p.click("#nextBtn")); await warm(p, 1200); if (await p.isVisible("#cut")) { await p.click("#cut"); await warm(p, 800); } } }
    console.log("result km", await p.evaluate(() => window.__q.S.results.map(r => r.pts)));
    const r = rec("result"); await r(p, 3); await p.click("#nextBtn"); await r(p, 110); await c.close(); }
  // 5) Garage mit freigeschalteten Autos
  if (!only || only === "garage") { const hist = {"2026-11-20": {km: 9900}};
    const {c, p} = await setup(b, D0, {"vollgas-v2": JSON.stringify({history: hist})});
    await p.click("#garageBtn2"); const r = rec("garage"); await r(p, 10);
    const n = await p.$$eval(".carcard", l => l.length);
    for (let i = 0; i < n; i++) { await p.evaluate(i => document.querySelectorAll(".carcard")[i].scrollIntoView({block: "center"}), i); await r(p, 9); }
    await c.close(); }
  await b.close(); srv.close(); process.exit(0);
})();
