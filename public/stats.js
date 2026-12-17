// Counts presses on the site (messengers, directions, sharing, samples, fabrics tried on the sofa).
// Sends only the kind of press to /api/hit: no cookies, nothing about the visitor. The numbers are at /stats.

const embedded = new URLSearchParams(location.search).get("embed") === "1";       // another site's visitors are not ours
const stored = (box, key, value) => {
  try { return value === undefined ? box().getItem(key) : box().setItem(key, value); } catch { return null; }
};
const session = () => sessionStorage, local = () => localStorage;
const counted = ["domenica.am", "www.domenica.am", "localhost"].includes(location.hostname)
  && !embedded && !navigator.webdriver && stored(local, "domenica-nostat") !== "1";

export function hit(event, detail = "") {
  if (!counted) return;
  const body = JSON.stringify({ event, detail });
  if (!navigator.sendBeacon?.("/api/hit", body)) fetch("/api/hit", { method: "POST", body, keepalive: true }).catch(() => {});
}
/** The same shade is counted once per visit, however many times it is put on and off. */
export function once(event, detail) {
  const key = `domenica-${event}-${detail}`;
  if (stored(session, key)) return;
  stored(session, key, "1");
  hit(event, detail);
}
window.DomenicaStats = { hit, once };

// ---------- where the visit came from ----------
function source() {
  const [referrer, query] = (stored(session, "domenica-from") || `${document.referrer}|${location.search}`).split("|");   // the start page passes it on
  const mark = new URLSearchParams(query).get("utm_source");
  let host = "", path = "";
  try { ({ hostname: host, pathname: path } = new URL(referrer)); } catch { /* no referrer */ }
  if (host === location.hostname) {
    if (path.includes("/share/")) return "share";
    host = "";
  }
  const agent = navigator.userAgent;                            // the apps open links in their own browser
  const from = `${mark || ""} ${host}`.toLowerCase();
  if (/threads/.test(from) || /Barcelona/.test(agent)) return "threads";
  if (/instagram/.test(from) || /Instagram/.test(agent)) return "instagram";
  if (/facebook|\bfb\b/.test(from) || /FBA[NV]/.test(agent)) return "facebook";
  for (const name of ["google", "yandex", "telegram"]) if (from.includes(name)) return name;
  if (/(^| )t\.me$/.test(from)) return "telegram";
  return host || mark ? "other" : "direct";
}
if (counted && !stored(session, "domenica-visit")) {
  const from = source();
  stored(session, "domenica-visit", "1");
  hit("visit", from);
}

// ---------- links ----------
const LINKS = [
  [/^https:\/\/wa\.me\/\d/, "whatsapp"], [/^https:\/\/wa\.me\/\?/, "share", "whatsapp"],
  [/^viber:\/\/chat/, "viber"], [/^viber:\/\/forward/, "share", "viber"], [/^tel:/, "call"],
  [/^https:\/\/t\.me\/share/, "share", "telegram"], [/^https:\/\/www\.facebook\.com\/sharer/, "share", "facebook"],
  [/^https:\/\/www\.google\.com\/maps/, "route", "google"], [/^https:\/\/yandex\.com\/maps/, "route", "yandex"], [/^https:\/\/waze\.com/, "route", "waze"],
  [/^https:\/\/www\.instagram\.com/, "social", "instagram"], [/^https:\/\/www\.facebook\.com/, "social", "facebook"],
];
document.addEventListener("click", event => {
  const link = event.target.closest?.("a[href]");
  const kind = link && LINKS.find(([pattern]) => pattern.test(link.href));
  if (kind) hit(kind[1], kind[2]);
}, true);
