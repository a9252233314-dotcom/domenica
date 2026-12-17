// Counts what visitors press on the site: POST /api/hit adds one, GET /stats shows the numbers.
// Only totals per day are kept: no cookies, no addresses, no names.
import { DurableObject } from "cloudflare:workers";
import shades from "./shades.json";
import page from "./page.js";
import login from "./login.js";

const SHADES = new Set(shades);
const EVENTS = {
  visit: new Set(["threads", "instagram", "facebook", "google", "yandex", "telegram", "share", "other", "direct"]),
  whatsapp: null, viber: null, call: null,
  route: new Set(["google", "yandex", "waze"]),
  share: new Set(["whatsapp", "viber", "telegram", "facebook", "copy", "more"]),
  social: new Set(["instagram", "facebook"]),
  try: SHADES,
  sample: SHADES,
};
const known = (event, detail) =>
  Object.hasOwn(EVENTS, event) && (EVENTS[event] ? EVENTS[event].has(detail) : detail === "");

const MINUTE = 60_000;

export class Counter extends DurableObject {
  constructor(state, env) {
    super(state, env);
    this.sql = state.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS hits (day TEXT, event TEXT, detail TEXT, n INTEGER NOT NULL, PRIMARY KEY (day, event, detail)) WITHOUT ROWID");
    this.recent = new Map();                          // who → times, in memory only, against flooding and guessing
  }
  /** False when this visitor has already done it `limit` times within `span`. */
  allow(who, limit, span, count = true) {
    const now = Date.now();
    if (this.recent.size > 5000) this.recent.clear();
    const times = (this.recent.get(who) || []).filter(time => now - time < span);
    const free = times.length < limit;
    if (free && count) times.push(now);
    this.recent.set(who, times);
    return free;
  }
  hit(who, event, detail) {
    if (!this.allow(`hit ${who}`, 60, MINUTE)) return;
    const day = new Date(Date.now() + 4 * 60 * MINUTE).toISOString().slice(0, 10);     // Yerevan, UTC+4
    this.sql.exec("INSERT INTO hits VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1", day, event, detail);
  }
  mayTry(who) { return this.allow(`key ${who}`, 10, 10 * MINUTE, false); }
  wrongKey(who) { this.allow(`key ${who}`, 10, 10 * MINUTE); }
  rows() { return this.sql.exec("SELECT day, event, detail, n FROM hits ORDER BY day").raw().toArray(); }
}

const counter = env => env.COUNTER.get(env.COUNTER.idFromName("site"));
const digest = text => crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
const same = async (a, b) => crypto.subtle.timingSafeEqual(await digest(a), await digest(b));

async function hit(request, env, url) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  if (request.headers.get("Origin") !== url.origin) return new Response(null, { status: 403 });
  const body = await request.text();
  if (body.length > 200) return new Response(null, { status: 413 });
  let event, detail;
  try { ({ event, detail = "" } = JSON.parse(body)); } catch { /* answered below */ }
  if (typeof event !== "string" || typeof detail !== "string" || !known(event, detail)) return new Response(null, { status: 400 });
  await counter(env).hit(request.headers.get("CF-Connecting-IP") || "", event, detail);
  return new Response(null, { status: 204 });
}

// ---------- /stats: a password once, then a signed cookie ----------
const DAYS = 90;
async function sign(env, text) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`stats ${env.STATS_PASSWORD}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text)))].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
async function signedIn(request, env) {                // a new password signs everybody out
  const [, until, mark] = /(?:^|;\s*)stats=(\d+)\.([0-9a-f]{64})/.exec(request.headers.get("Cookie") || "") || [];
  return Boolean(until) && Number(until) > Date.now() && same(mark, await sign(env, until));
}
const html = (status, make, headers = {}) => {
  const nonce = crypto.randomUUID();
  return new Response(make(nonce), { status, headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "same-origin",
    "Content-Security-Policy": `default-src 'none'; img-src 'self'; font-src 'self'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`, ...headers } });
};

async function stats(request, env, url) {
  const local = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol === "http:" && !local) return Response.redirect(url.href.replace("http:", "https:"), 301);
  const lang = url.searchParams.get("lang") === "ru" ? "ru" : "hy";
  const form = (status, message) => html(status, nonce => login(lang, message, nonce));
  if (!env.STATS_PASSWORD) return form(503, "off");
  if (request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin) return new Response(null, { status: 403 });
    const who = request.headers.get("CF-Connecting-IP") || "";
    if (!await counter(env).mayTry(who)) return form(429, "wait");
    const password = String((await request.formData()).get("password") || "");
    if (!await same(password, env.STATS_PASSWORD)) { await counter(env).wrongKey(who); return form(401, "wrong"); }
    const until = String(Date.now() + DAYS * 86_400_000);
    return new Response(null, { status: 303, headers: { Location: `/stats?lang=${lang}`, "Cache-Control": "no-store",
      "Set-Cookie": `stats=${until}.${await sign(env, until)}; Path=/stats; Max-Age=${DAYS * 86_400}; HttpOnly; SameSite=Lax${local ? "" : "; Secure"}` } });
  }
  if (!await signedIn(request, env)) return form(200);
  const rows = await counter(env).rows();
  return html(200, nonce => page(rows, nonce));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/hit") return hit(request, env, url);
    if (url.pathname === "/stats" || url.pathname === "/stats/") return stats(request, env, url);
    return env.ASSETS.fetch(request);
  },
};
