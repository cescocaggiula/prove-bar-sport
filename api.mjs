import { getStore } from "@netlify/blobs";
import webpush from "web-push";

// Salvataggio condiviso dell'app: ogni documento è un blob con chiave "raccolta/id".
// Le chiavi che iniziano con "_" (notifiche) non vengono mai mandate ai browser.
const PATH = /^(config|avail|events|gigs|history|songs)\/[A-Za-z0-9_-]{1,80}$/;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

/* ---------- giorni buoni per tutti (stessa logica dell'app) ---------- */
const slug = (n) => String(n).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x";
const T0 = "00:00", T1 = "24:00";
function win(list) { let a = T0, b = T1; for (const t of list) { const x = (t && t.a) || T0, y = (t && t.b) || T1; if (x > a) a = x; if (y < b) b = y; } return a < b ? { a, b } : null; }
function wtxt(w) { if (w.a === T0 && w.b === T1) return "qualsiasi orario"; if (w.b === T1) return "dalle " + w.a; if (w.a === T0) return "fino alle " + w.b; return w.a + "–" + w.b; }
const todayRome = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
const fmt = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); };

function goodDays(cfg, avails) {
  const members = (cfg && cfg.members) || [], round = (cfg && cfg.round) || "r0", people = {};
  if (!members.length) return {};
  for (const v of avails) if (v && v.name && (v.round || "r0") === round) people[slug(v.name)] = v;
  const days = new Set(), today = todayRome(), out = {};
  for (const p of Object.values(people)) for (const k in p.days || {}) if (p.days[k]) days.add(k);
  for (const k of days) {
    if (k < today) continue;
    const ts = [];
    let ok = true;
    for (const m of members) { const p = people[slug(m)]; if (!p || !p.days || p.days[k] !== 1) { ok = false; break; } ts.push((p.times && p.times[k]) || {}); }
    const w = ok && win(ts);
    if (w) out[k] = w;
  }
  return out;
}

/* ---------- notifiche push ---------- */
async function vapid(store) {
  let v = await store.get("_vapid", { type: "json" });
  if (!v) { v = webpush.generateVAPIDKeys(); await store.setJSON("_vapid", v); }
  return v;
}
const subKey = async (endpoint) => {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint));
  return "_subs/" + [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
};

async function sendAll(store, origin, payload, except) {
  const subs = (await store.list({ prefix: "_subs/" })).blobs.filter((b) => b.key !== except);
  if (!subs.length) return;
  const v = await vapid(store);
  webpush.setVapidDetails(origin, v.publicKey, v.privateKey);
  const body = JSON.stringify(payload);
  await Promise.all(subs.map(async (b) => {
    const sub = await store.get(b.key, { type: "json" });
    if (!sub) return;
    try { await webpush.sendNotification(sub, body, { TTL: 86400 }); }
    catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await store.delete(b.key); }
  }));
}

// "Cesco ha inserito la sua disponibilità": al massimo una volta ogni 20 minuti per persona
const QUIET = 20 * 60 * 1000;
async function notifyAvail(store, origin, prev, data, except) {
  const name = String(data.name || "").slice(0, 60);
  const has = (d) => d && d.days && Object.values(d.days).some(Boolean);
  if (!name || !has(data)) return;
  const cfg = await store.get("config/main", { type: "json" });
  const round = (cfg && cfg.round) || "r0";
  const t = "_throttle/" + slug(name);
  const last = await store.get(t, { type: "json" });
  if (last && last.round === round && Date.now() - last.at < QUIET) return;
  await store.setJSON(t, { at: Date.now(), round });
  const first = !(has(prev) && (prev.round || "r0") === round) && !(last && last.round === round);
  await sendAll(store, origin, {
    title: name + (first ? " ha inserito la sua disponibilità" : " ha aggiornato la sua disponibilità"),
    body: "Apri l'app per vedere i giorni.",
    tag: "disp-" + slug(name),
    url: "./#risultati",
  }, except);
}

async function notifyNewGoodDays(store, origin, except) {
  const cfg = await store.get("config/main", { type: "json" });
  if (!cfg) return;
  const { blobs } = await store.list({ prefix: "avail/" });
  const avails = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  const good = goodDays(cfg, avails), round = cfg.round || "r0";
  let sent = (await store.get("_notified", { type: "json" })) || {};
  if (sent.round !== round) sent = { round, days: {} };
  const fresh = Object.keys(good).filter((k) => !sent.days[k]).sort();
  if (!fresh.length) return;
  for (const k of fresh) sent.days[k] = true;
  await store.setJSON("_notified", sent);

  const body = fresh.slice(0, 4).map((k) => fmt(k) + " · " + wtxt(good[k])).join("\n") + "\nVa bene a tutti: apri l'app per prenotare la prova.";
  // al giorno trovato avvisa tutti, anche chi ha appena risposto
  await sendAll(store, origin, { title: fresh.length === 1 ? "DATA TROVATA" : "DATE TROVATE (" + fresh.length + ")", body, tag: "giorni-" + fresh[0], url: "./#risultati" });
}

export default async (req) => {
  const store = getStore({ name: "prove-bar-sport", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    if (url.searchParams.has("vapid")) return json({ key: (await vapid(store)).publicKey });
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
    if (!body || typeof body !== "object") return json({ error: "Richiesta non valida" }, 400);

    // iscrizione / disiscrizione alle notifiche
    if (body.subscribe) {
      const s = body.subscribe;
      if (!s || typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint) || !s.keys || typeof s.keys.p256dh !== "string" || typeof s.keys.auth !== "string")
        return json({ error: "Iscrizione non valida" }, 400);
      await store.setJSON(await subKey(s.endpoint), { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } });
      return json({ ok: true });
    }
    if (typeof body.unsubscribe === "string") {
      await store.delete(await subKey(body.unsubscribe));
      return json({ ok: true });
    }

    if (typeof body.path !== "string" || !PATH.test(body.path)) return json({ error: "Percorso non valido" }, 400);
    if (body.delete === true) {
      await store.delete(body.path);
      return json({ ok: true });
    }
    if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) return json({ error: "Dati non validi" }, 400);
    const isAvail = body.path.startsWith("avail/");
    const prev = isAvail ? await store.get(body.path, { type: "json" }) : null;
    await store.setJSON(body.path, body.data);
    if (isAvail || body.path === "config/main") {
      const except = typeof body.from === "string" && /^https:\/\//.test(body.from) ? await subKey(body.from) : null;
      try { if (isAvail) await notifyAvail(store, url.origin, prev, body.data, except); } catch (e) { console.error("notifiche", e); }
      try { await notifyNewGoodDays(store, url.origin); } catch (e) { console.error("notifiche", e); }
    }
    return json({ ok: true });
  }

  return json({ error: "Metodo non permesso" }, 405);
};

export const config = { path: "/api" };
