// Cloudflare Worker: liefert die Seite aus dist/ aus und leitet /api/* an den Spiel-Server (Durable Object „Hub“) weiter.
// Der Spiel-Server prüft jede Antwort selbst; der Browser kennt keine Antwortlisten.
export { Hub } from "./hub.js";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});

export async function api(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== "/api/admin/log") {
    if (request.method !== "POST") return json({ error: "method" }, 405);
    // nur von der eigenen Seite (Browser schicken bei fremden Seiten einen anderen Origin mit)
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
    if (+(request.headers.get("content-length") || 0) > 2000) return json({ error: "size" }, 413);
  }
  const ip = request.headers.get("cf-connecting-ip") || "x";
  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ error: "limit" }, 429);
  }
  if (!env.HUB) return json({ error: "noserver" }, 503);
  const stub = env.HUB.get(env.HUB.idFromName("main"));
  const headers = new Headers({ "content-type": "application/json", "x-brummo-ip": ip });
  const auth = request.headers.get("authorization"); if (auth) headers.set("authorization", auth);
  return stub.fetch(new Request(url.toString(), { method: request.method, headers, body: request.method === "POST" ? await request.text() : undefined }));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return api(request, env);
    return env.ASSETS.fetch(request);
  }
};
