// Spiel-Server (Cloudflare Durable Object mit SQLite). Alles, was zählt, passiert hier:
// Fragen auswählen, Antworten prüfen, Zeit messen, Kilometer berechnen, Rangliste führen.
// Der Browser bekommt nur die Frage, die gerade dran ist, und danach das Ergebnis. Antwortlisten verlassen den Server nie.
import * as E from "./engine.js";
import { askAI } from "./ki.js";

const QSECS = E.SECONDS * 1000;   // 30 s pro Frage
const GRACE = 2500;               // Puffer für langsames Netz
const NEW_PER_IP = 6;             // neue Spieler pro Anschluss und Tag
const RENAMES_PER_DAY = 5;
const RESERVED = new Set(["brummo", "admin", "administrator", "moderator", "mod", "support", "gast", "guest", "system", "claude"]);

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const nameKey = s => E.norm(s);
const J = (s, d) => { try { return s == null ? d : JSON.parse(s); } catch (e) { return d; } };

export class Hub {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql; this.now = () => Date.now();
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, tok TEXT NOT NULL UNIQUE, name TEXT, nkey TEXT UNIQUE, created INTEGER,
        rename_day TEXT, renames INTEGER DEFAULT 0, inf_deck TEXT, inf_last TEXT, inf_best INTEGER DEFAULT 0, inf_km INTEGER DEFAULT 0);
      CREATE TABLE IF NOT EXISTS runs (pid TEXT NOT NULL, day TEXT NOT NULL, mode TEXT NOT NULL, qids TEXT, places TEXT, idx INTEGER DEFAULT 0,
        started INTEGER, credit INTEGER DEFAULT 0, tries TEXT, results TEXT, done INTEGER DEFAULT 0, km INTEGER DEFAULT 0, finished INTEGER,
        PRIMARY KEY (pid, day));
      CREATE INDEX IF NOT EXISTS runs_day ON runs (day, done, km);
      CREATE TABLE IF NOT EXISTS newp (ip TEXT NOT NULL, day TEXT NOT NULL, n INTEGER, PRIMARY KEY (ip, day));
      CREATE TABLE IF NOT EXISTS ki (q TEXT NOT NULL, k TEXT NOT NULL, ok INTEGER, p REAL, PRIMARY KEY (q, k));
      CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, pid TEXT, day TEXT, mode TEXT, q TEXT,
        input TEXT, hit TEXT, km INTEGER, tries TEXT, timeout INTEGER, ki INTEGER);
    `);
  }
  all(q, ...b) { return this.sql.exec(q, ...b).toArray(); }
  one(q, ...b) { return this.all(q, ...b)[0] || null; }

  async fetch(request) {
    const url = new URL(request.url), path = url.pathname.replace(/^\/api\//, "");
    if (path === "admin/log") return this.adminLog(request, url);
    if (request.method !== "POST") return json({ error: "method" }, 405);
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: "bad" }, 400); }
    if (!body || typeof body !== "object") return json({ error: "bad" }, 400);
    const ip = request.headers.get("x-brummo-ip") || "x";
    try {
      if (path === "hello") return json(await this.hello(body, ip));
      if (path === "board") return json(await this.board(await this.player(body.t)));
      const me = await this.player(body.t);
      if (!me) return json({ error: "token" }, 401);
      if (path === "play") return json(await this.play(me, body));
      if (path === "answer") return json(await this.answer(me, body));
      if (path === "pass") return json(await this.pass(me, body));
      if (path === "name") { const r = await this.rename(me, body.name); return json(r, r.error ? 409 : 200); }
      return json({ error: "not found" }, 404);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  }

  /* ---------- Spieler ---------- */
  async player(t) {
    if (typeof t !== "string" || !/^[0-9a-f]{64}$/.test(t)) return null;
    return this.one("SELECT * FROM players WHERE tok = ?", await sha(t));
  }
  async hello(body, ip) {
    const date = E.berlinParts(new Date(this.now())).date;
    let me = await this.player(body.t), token;
    if (!me) {
      // Neue Spieler pro Anschluss begrenzen, damit niemand massenhaft Konten anlegt
      const ipk = (await sha("brummo-ip|" + date + "|" + ip)).slice(0, 32);
      const row = this.one("SELECT n FROM newp WHERE ip = ? AND day = ?", ipk, date);
      if (row && row.n >= NEW_PER_IP) return { error: "limit" };
      this.sql.exec("INSERT INTO newp (ip, day, n) VALUES (?, ?, 1) ON CONFLICT (ip, day) DO UPDATE SET n = n + 1", ipk, date);
      this.sql.exec("DELETE FROM newp WHERE day < ?", date);
      token = rand(32);
      const id = rand(6);
      this.sql.exec("INSERT INTO players (id, tok, created) VALUES (?, ?, ?)", id, await sha(token), this.now());
      me = this.one("SELECT * FROM players WHERE id = ?", id);
    }
    const out = { date, round: E.roundOf(date), name: me.name || null, de: this.summary(me, "de", date), eu: this.summary(me, "eu", date),
      inf: { best: me.inf_best || 0, km: me.inf_km || 0 }, total: this.totalKm(me.id) };
    if (token) out.t = token;
    return out;
  }
  totalKm(pid) { const r = this.one("SELECT COALESCE(SUM(km), 0) AS km FROM runs WHERE pid = ? AND done = 1 AND mode != 'inf'", pid); return r ? r.km : 0; }
  summary(me, mode, date) {
    const run = this.one("SELECT * FROM runs WHERE pid = ? AND day = ?", me.id, E.dayKeyOf(mode, date));
    const daily = E.dailyOf(mode, date);
    if (!run) return { state: "new", places: daily.places, n: daily.qids.length };
    return { state: run.done ? "done" : "going", places: J(run.places, null), n: J(run.qids, []).length, results: this.publicResults(run), km: run.km };
  }
  async rename(me, raw) {
    const name = String(raw || "").replace(/\s+/g, " ").trim();
    if (name.length < 2 || name.length > 20 || !/^[\p{L}\p{N} ._'\-]+$/u.test(name)) return { error: "invalid" };
    const key = nameKey(name);
    if (key.length < 2 || RESERVED.has(key) || /^gast/.test(key) || /^guest/.test(key)) return { error: "invalid" };
    const date = E.berlinParts(new Date(this.now())).date;
    const n = me.rename_day === date ? me.renames : 0;
    if (me.name && n >= RENAMES_PER_DAY) return { error: "limit" };
    const other = this.one("SELECT id FROM players WHERE nkey = ? AND id != ?", key, me.id);
    if (other) return { error: "taken" };
    this.sql.exec("UPDATE players SET name = ?, nkey = ?, rename_day = ?, renames = ? WHERE id = ?", name, key, date, n + 1, me.id);
    return { name };
  }

  /* ---------- Fahrten ---------- */
  getRun(me, body, date, create) {
    const mode = body.mode;
    if (mode !== "de" && mode !== "eu" && mode !== "inf") return null;
    const day = mode === "inf" ? "inf" : E.dayKeyOf(mode, date);
    let run = this.one("SELECT * FROM runs WHERE pid = ? AND day = ?", me.id, day);
    if (mode === "inf" && create && body.fresh && (!run || run.done || run.idx > 0 || !run.started)) {
      // neue Endlos-Runde; die heutigen Tagesfragen kommen dort nicht dran
      const today = new Set(E.dailyOf("de", date).qids.concat(E.dailyOf("eu", date).qids));
      const pk = E.drawInf(J(me.inf_deck, []), J(me.inf_last, []), today);
      this.sql.exec("UPDATE players SET inf_deck = ?, inf_last = ? WHERE id = ?", JSON.stringify(pk.deck), JSON.stringify(pk.qids), me.id);
      this.sql.exec("INSERT OR REPLACE INTO runs (pid, day, mode, qids, places, idx, started, credit, tries, results, done, km) VALUES (?, 'inf', 'inf', ?, ?, 0, NULL, 0, '[]', '[]', 0, 0)",
        me.id, JSON.stringify(pk.qids), JSON.stringify(pk.places));
      run = this.one("SELECT * FROM runs WHERE pid = ? AND day = 'inf'", me.id);
    }
    if (!run && create && mode !== "inf") {
      const d = E.dailyOf(mode, date);
      this.sql.exec("INSERT INTO runs (pid, day, mode, qids, places, idx, started, credit, tries, results) VALUES (?, ?, ?, ?, ?, 0, NULL, 0, '[]', '[]')",
        me.id, day, mode, JSON.stringify(d.qids), JSON.stringify(d.places));
      run = this.one("SELECT * FROM runs WHERE pid = ? AND day = ?", me.id, day);
    }
    return run;
  }
  deadline(run) { return run.started + QSECS + (run.credit || 0); }
  state(run, extra) {
    const qids = J(run.qids, []), base = { mode: run.mode, n: qids.length, places: J(run.places, null), idx: run.idx, results: this.publicResults(run) };
    if (run.done) return Object.assign(base, { phase: "done", km: run.km }, extra || {});
    return Object.assign(base, { phase: "ask", q: E.publicQ(qids[run.idx]), left: Math.max(0, this.deadline(run) - this.now()), tries: J(run.tries, []) }, extra || {});
  }
  publicResults(run) {
    return J(run.results, []).map(r => ({ qid: r.q, q: E.publicQ(r.q), input: r.a, name: r.n, p: r.p, pts: r.pts, timedOut: !!r.to, tries: r.t || [], ki: !!r.ki,
      top: r.pts ? null : E.topAnswer(r.q).name }));
  }
  async play(me, body) {
    const date = E.berlinParts(new Date(this.now())).date;
    const run = this.getRun(me, body, date, true);
    if (!run) return { error: "mode" };
    if (run.done) return this.state(run);
    if (!run.started) {   // Uhr für die nächste Frage läuft erst ab jetzt
      this.sql.exec("UPDATE runs SET started = ?, credit = 0, tries = '[]' WHERE pid = ? AND day = ?", this.now(), run.pid, run.day);
      run.started = this.now(); run.credit = 0; run.tries = "[]";
    } else if (this.now() > this.deadline(run) + GRACE) {
      return this.finish(me, run, null, true);   // Zeit lief ab, während die Seite zu war
    }
    return this.state(run);
  }
  current(me, body) {
    const date = E.berlinParts(new Date(this.now())).date;
    const run = this.getRun(me, body, date, false);
    if (!run || run.done || !run.started) return null;
    return run;
  }
  async answer(me, body) {
    const run = this.current(me, body);
    if (!run) return { error: "state" };
    const q = E.QBYID[J(run.qids, [])[run.idx]];
    const typed = typeof body.a === "string" ? body.a.replace(/\s+/g, " ").trim().slice(0, 60) : "";
    if (this.now() > this.deadline(run) + GRACE) return this.finish(me, run, null, true);
    const tries = J(run.tries, []);
    let hit = typed ? E.match(q, typed) : null;
    if (!hit && typed) {
      const k = E.norm(typed);
      const dup = tries.some(x => E.norm(x) === k);
      if (dup || k.length < 2) return this.state(run, { wrong: typed, dup });
      // nicht in der Liste: KI fragen (Ergebnis wird gemerkt). Die Prüfzeit wird nicht von den 30 Sekunden abgezogen.
      let v = this.one("SELECT ok, p FROM ki WHERE q = ? AND k = ?", q.id, k);
      if (!v && k.length >= 2 && /[a-zäöüß]/i.test(typed)) {
        const t0 = this.now();
        const r = await askAI(this.env.AI, q.text, typed);
        const took = Math.min(10000, this.now() - t0);
        this.sql.exec("UPDATE runs SET credit = credit + ? WHERE pid = ? AND day = ?", took, run.pid, run.day);
        run.credit = (run.credit || 0) + took;
        if (r.ok !== null) { this.sql.exec("INSERT OR REPLACE INTO ki (q, k, ok, p) VALUES (?, ?, ?, ?)", q.id, k, r.ok ? 1 : 0, r.p); v = { ok: r.ok ? 1 : 0, p: r.p }; }
      }
      if (v && v.ok) {
        const p = typeof v.p === "number" && isFinite(v.p) ? Math.min(3, Math.max(0.02, v.p)) : 0.2;
        hit = { name: typed.charAt(0).toUpperCase() + typed.slice(1), p, ki: true };
      } else {
        tries.push(typed.slice(0, 40));
        this.sql.exec("UPDATE runs SET tries = ? WHERE pid = ? AND day = ?", JSON.stringify(tries.slice(-12)), run.pid, run.day);
        run.tries = JSON.stringify(tries.slice(-12));
        return this.state(run, { wrong: typed });
      }
    }
    if (!hit) return this.state(run);
    return this.finish(me, run, { input: typed, hit }, false);
  }
  async pass(me, body) {
    const run = this.current(me, body);
    if (!run) return { error: "state" };
    return this.finish(me, run, null, this.now() >= this.deadline(run) - 1000);
  }
  /* Frage abschließen: Ergebnis festschreiben, weiterzählen, am Ende Kilometer berechnen */
  finish(me, run, got, timedOut) {
    const qids = J(run.qids, []), qid = qids[run.idx], tries = J(run.tries, []);
    const r = got
      ? { q: qid, a: got.input, n: got.hit.name, p: got.hit.p, pts: E.tierOf(got.hit.p).pts, t: tries.length ? tries : undefined, ki: got.hit.ki ? 1 : undefined }
      : { q: qid, a: tries.length ? tries[tries.length - 1] : "", n: null, p: null, pts: 0, to: timedOut ? 1 : undefined, t: tries.length ? tries : undefined };
    const results = J(run.results, []).concat([r]);
    const idx = run.idx + 1, done = idx >= qids.length ? 1 : 0;
    const km = results.reduce((s, x) => s + E.KM(x.pts), 0);
    this.sql.exec("UPDATE runs SET results = ?, idx = ?, started = NULL, credit = 0, tries = '[]', done = ?, km = ?, finished = ? WHERE pid = ? AND day = ?",
      JSON.stringify(results), idx, done, km, done ? this.now() : null, run.pid, run.day);
    this.sql.exec("INSERT INTO log (ts, pid, day, mode, q, input, hit, km, tries, timeout, ki) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      this.now(), me.id, run.day === "inf" ? E.berlinParts(new Date(this.now())).date : run.day, run.mode, qid, r.a || null, r.n, E.KM(r.pts),
      tries.length ? JSON.stringify(tries) : null, r.to ? 1 : 0, r.ki ? 1 : 0);
    let record = false;
    if (done && run.mode === "inf") {
      record = km > (me.inf_best || 0);
      this.sql.exec("UPDATE players SET inf_km = inf_km + ?, inf_best = MAX(inf_best, ?) WHERE id = ?", km, km, me.id);
    }
    const after = Object.assign({}, run, { results: JSON.stringify(results), idx, done, km, started: null, tries: "[]" });
    const pub = this.publicResults(after);
    return Object.assign(this.state(after), { phase: "verdict", result: pub[pub.length - 1], last: !!done, record });
  }

  /* ---------- Rangliste ---------- */
  async board(me) {
    const date = E.berlinParts(new Date(this.now())).date;
    const label = r => r.name || "Gast " + r.pid.slice(0, 4);
    const day = mode => {
      const rows = this.all("SELECT r.pid, r.km, r.results, p.name FROM runs r JOIN players p ON p.id = r.pid WHERE r.day = ? AND r.done = 1 ORDER BY r.km DESC, r.finished ASC",
        E.dayKeyOf(mode, date));
      const list = rows.slice(0, 100).map(r => ({ n: label(r), km: r.km, right: J(r.results, []).filter(x => x.pts > 0).length, me: !!me && r.pid === me.id }));
      let mine = null;
      if (me) { const i = rows.findIndex(r => r.pid === me.id); if (i >= 0) { const km = rows[i].km, others = rows.filter(r => r.pid !== me.id);
        mine = { rank: others.filter(r => r.km > km).length + 1, n: rows.length, pct: others.length ? Math.round(100 * others.filter(r => r.km < km).length / others.length) : null }; } }
      return { list, mine };
    };
    const tot = this.all("SELECT r.pid, SUM(r.km) AS km, COUNT(*) AS runs, p.name FROM runs r JOIN players p ON p.id = r.pid WHERE r.done = 1 AND r.mode != 'inf' GROUP BY r.pid ORDER BY km DESC");
    let allMine = null;
    if (me) { const i = tot.findIndex(r => r.pid === me.id); if (i >= 0) { const km = tot[i].km, others = tot.filter(r => r.pid !== me.id && r.km > 0);
      allMine = { km, rank: others.filter(r => r.km > km).length + 1, n: others.length + 1, pct: others.length ? Math.round(100 * others.filter(r => r.km < km).length / others.length) : null }; } }
    const de = day("de"), eu = day("eu");
    return { date, de: de.list, eu: eu.list, all: tot.slice(0, 100).map(r => ({ n: label(r), km: r.km, runs: r.runs, me: !!me && r.pid === me.id })),
      me: me ? { name: me.name || null, de: de.mine, eu: eu.mine, all: allMine } : null };
  }

  /* ---------- Auswertung für dich (Antworten, um die Listen zu verbessern) ---------- */
  adminLog(request, url) {
    const key = this.env.ADMIN_TOKEN;
    if (!key || request.headers.get("authorization") !== "Bearer " + key) return json({ error: "not found" }, 404);
    const since = Math.max(0, parseInt(url.searchParams.get("since") || "0", 10) || 0);
    return json({ rows: this.all("SELECT id, ts, day, mode, q, input, hit, km, tries, timeout, ki FROM log WHERE id > ? ORDER BY id LIMIT 5000", since) });
  }
}
