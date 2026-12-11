import { getStore } from "@netlify/blobs";

// Salvataggio condiviso dell'app: ogni documento è un blob con chiave "raccolta/id".
const PATH = /^(config|avail|events|gigs|history)\/[A-Za-z0-9_-]{1,80}$/;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  const store = getStore({ name: "prove-bar-sport", consistency: "strong" });

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const out = {};
    await Promise.all(blobs.map(async (b) => {
      if (PATH.test(b.key)) out[b.key] = await store.get(b.key, { type: "json" });
    }));
    return json(out);
  }

  if (req.method === "POST") {
    const text = await req.text();
    if (text.length > 60000) return json({ error: "Dati troppo grandi" }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: "Richiesta non valida" }, 400); }
    if (!body || typeof body.path !== "string" || !PATH.test(body.path)) return json({ error: "Percorso non valido" }, 400);
    if (body.delete === true) {
      await store.delete(body.path);
      return json({ ok: true });
    }
    if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) return json({ error: "Dati non validi" }, 400);
    await store.setJSON(body.path, body.data);
    return json({ ok: true });
  }

  return json({ error: "Metodo non permesso" }, 405);
};

export const config = { path: "/api" };
