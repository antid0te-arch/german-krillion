// Lokaler Testserver: liefert dist/ aus und beantwortet /api/* mit dem echten Spiel-Server-Code (worker/hub.js),
// gespeichert in einer SQLite-Datei bzw. im Arbeitsspeicher. Keine Verbindung zu Cloudflare oder Supabase.
//   node tools/devserver.mjs [port] [datenbank.sqlite]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { api } from "../worker/index.js";
import { Hub } from "../worker/hub.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

/* SQLite wie im Durable Object: sql.exec(abfrage, ...werte).toArray() */
export function fakeStorage(file) {
  const db = new DatabaseSync(file || ":memory:");
  return { sql: { exec(q, ...b) {
    if (!b.length && q.split(";").filter(x => x.trim()).length > 1) { db.exec(q); return { toArray: () => [] }; }
    const rows = db.prepare(q).all(...b.map(v => v === undefined ? null : v));
    return { toArray: () => rows.map(r => Object.assign({}, r)) };
  } } };
}
/* Umgebung wie bei Cloudflare: HUB (ein Spiel-Server), optional eine Test-KI */
export function makeEnv(opts = {}) {
  const env = { AI: opts.ai || null, ADMIN_TOKEN: opts.admin || null };
  const hub = new Hub({ storage: fakeStorage(opts.db) }, env);
  if (opts.now) hub.now = opts.now;
  env.HUB = { idFromName: () => "main", get: () => ({ fetch: req => hub.fetch(req) }) };
  env.hub = hub;
  return env;
}
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };

export function serve(port, env) {
  const srv = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost:" + port);
    if (url.pathname.startsWith("/api/")) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const body = Buffer.concat(chunks);
      const headers = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
      headers.set("cf-connecting-ip", req.headers["x-test-ip"] || req.socket.remoteAddress || "x");
      const r = await api(new Request(url, { method: req.method, headers, body: req.method === "POST" ? body : undefined }), env);
      res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return;
    }
    let f = decodeURIComponent(url.pathname); if (f.endsWith("/")) f += "index.html";
    const fp = path.join(ROOT, f);
    if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.extname(fp)] || "application/octet-stream" }); res.end(fs.readFileSync(fp));
  });
  return new Promise(ok => srv.listen(port, () => ok(srv)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = +process.argv[2] || 8788;
  await serve(port, makeEnv({ db: process.argv[3] }));
  console.log("Brummo läuft auf http://localhost:" + port);
}
