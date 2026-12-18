"use strict";
// Sofa configurator: one rendered frame per fabric, shown part by part through zones.png.
// The throw pillows have their own renders per fabric: see-through layers over the sofa.
// A swatch is dragged onto a part with a finger or the mouse, or applied to the chosen part by a tap.

const CONFIG = window.CONFIG;
const LAYERS = "/ru/thick-piping-demo/";
const WIDTH = 1800, HEIGHT = 1200;
const SOFA = ["seat", "back-left", "back-right", "arm-left", "arm-right"];
const PILLOWS = ["pillow-left-big", "pillow-left-small", "pillow-right-big", "pillow-right-small"];
const ZONES = [...SOFA, ...PILLOWS];                // ids 1..9 in zones.png
const STEP = 25;                                    // zones.png value of one id
const GROUPS = { all: SOFA, pillows: PILLOWS };     // chosen together
const CHIPS = ["all", ...SOFA, "pillows", ...PILLOWS];
const BASE = "base";
const CROP = { x: 270, y: 510 };                    // where a pillow render sits in the frame

const FAMILIES = [                       // in the catalogue's order
  { id: "monaco", name: "Monaco", collection: "monaco", cover: "66", type: { ru: "велюр", en: "velour", hy: "թավիշ" },
    codes: ["6", "7", "11", "18", "24", "25", "27", "29", "36", "40", "47", "48", "49", "66", "68", "76", "80", "82", "87", "90", "152-66", "152-80", "152-95"],
    thumb: code => `/media/monaco/${code}-thumb.webp` },
  { id: "yanki", name: "YANKI", collection: "yanki", cover: "01-06", type: { ru: "букле", en: "bouclé", hy: "բուկլե" },
    codes: ["01-06", "01-03", "01-04", "14-01", "55-14", "14-02", "55-11", "55-05", "55-07", "55-18", "01-01", "55-19"],
    thumb: code => `${LAYERS}yanki/${code}/swatch.webp` },
  { id: "meteryard", name: "MeterYard WD24107A", collection: "meteryard", cover: "13",
    codes: ["2", "3", "4", "10", "13", "14", "19", "20", "22", "24"],
    thumb: code => `/media/meteryard/${code}-thumb.webp` },
  { id: "leather-k66", name: "MeterYard K66", collection: "leather-k66", cover: "K66-40", leather: true, type: "PVC",
    codes: ["K66-01", "K66-03", "K66-05", "K66-07", "K66-08", "K66-09", "K66-18", "K66-19", "K66-24", "K66-25", "K66-30", "K66-31", "K66-32", "K66-33", "K66-40", "K66-42", "K66-44", "K66-46", "K66-51", "K66-57", "K66-60", "K66-61", "K66-65", "K66-72", "K66-74", "K66-75", "K66-89"],
    thumb: code => `/media/leather-k66/${code}-thumb.webp` },
  { id: "leather-368", name: "MeterYard 368", collection: "leather-368", cover: "368-11", leather: true, type: "PU",
    codes: ["368-02", "368-11", "368-15", "368-17", "368-18", "368-22", "368-25", "368-26", "368-28", "368-30", "368-35", "368-48", "368-64", "368-65", "368-67", "368-71", "368-83", "368-86"],
    thumb: code => `/media/leather-368/${code}-thumb.webp` },
  { id: "leather-rongyue", name: "MeterYard RY", collection: "leather-rongyue", cover: "RY-01", leather: true, type: "PU",
    codes: ["RY-01", "RY-03", "RY-04", "RY-06", "RY-08", "RY-10", "RY-17", "RY-18", "RY-20", "RY-21", "RY-22"],
    thumb: code => `/media/leather-rongyue/${code}-thumb.webp` },
  { id: "leather-tianya", name: "MeterYard TY", collection: "leather-tianya", cover: "TY-05", leather: true, type: "PU",
    codes: ["TY-01", "TY-03", "TY-05", "TY-09", "TY-10", "TY-14", "TY-17", "TY-18", "TY-22", "TY-25", "TY-27", "TY-28"],
    thumb: code => `/media/leather-tianya/${code}-thumb.webp` },
];
const PICTURES_KEPT = 16;                // a decoded frame is some 8 MB of a phone's memory

const stage = document.querySelector("#stage");
const canvas = document.querySelector("#sofa");
const context = canvas.getContext("2d");
const status = document.querySelector("#status");
const chips = document.querySelector("#zones");
const tabs = document.querySelector("#tabs");
const strip = document.querySelector("#swatches");
const more = document.querySelector("#more");
const narrow = matchMedia("(max-width: 800px)");

const images = new Map();        // fabric -> Promise of a decoded image
const ready = new Map();         // fabric -> decoded image
const state = new Map(ZONES.map(zone => [zone, BASE]));
const masks = new Map();
let solid, partition, cushions;  // zone ids per pixel: under a finger, sofa clips, pillow clips
let selected = "all", hover = null, family = FAMILIES[0], drag = null, revision = 0;
const scratch = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });

// a picture is a whole frame ("monaco:48") or the pillows alone ("pillow:monaco:48")
function source(key) {
  if (key === BASE) return "/configurator/base.webp";
  const [first, second, third] = key.split(":");
  if (first !== "pillow") return `${LAYERS}${first}/${second}/sofa.webp?v=6`;
  return `/configurator/pillows/${third ? `${second}/${third}` : second}.webp?v=6`;
}

function load(key) {
  if (!images.has(key)) {
    const image = new Image();
    image.src = source(key);
    images.set(key, image.decode().then(() => { ready.set(key, image); return image; })
      .catch(error => { images.delete(key); throw error; }));
  }
  return images.get(key);
}

/** The picture a zone is cut from. */
const pictureOf = zone => PILLOWS.includes(zone) ? `pillow:${state.get(zone)}` : state.get(zone);

const zonesOf = target => GROUPS[target] || [target];

/** The fabric shared by all these zones, or null. */
function common(zones) {
  const values = new Set(zones.map(zone => state.get(zone)));
  return values.size === 1 ? [...values][0] : null;
}

function label(fabric) {
  if (fabric === BASE) return CONFIG.text.base;
  const [id, code] = fabric.split(":");
  const item = FAMILIES.find(entry => entry.id === id);
  if (item.leather) return `MeterYard ${code}`;             // a leather code names its article
  return `${item.name}${item.id === "meteryard" ? "-" : " "}${code}`;
}

// ---------- drawing ----------

/** Part of the frame shown: the whole room on a wide screen, closer to the sofa on a phone. */
const view = () => narrow.matches ? { x: 180, y: 430, w: 1400, h: 740 } : { x: 0, y: 0, w: WIDTH, h: HEIGHT };

/** Where a zone is in the frame, as a canvas of its own size (phones have little canvas memory). */
function maskFor(zone, ids) {
  const id = ZONES.indexOf(zone) + 1;
  let left = WIDTH, top = HEIGHT, right = 0, bottom = 0;
  for (let i = 0; i < ids.length; i++) {
    if (ids[i] !== id) continue;
    const x = i % WIDTH, y = (i - x) / WIDTH;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  const w = right - left + 1, h = bottom - top + 1;
  const mask = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const data = new ImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (ids[(y + top) * WIDTH + x + left] === id) data.data.fill(255, (y * w + x) * 4, (y * w + x) * 4 + 4);
    }
  }
  mask.getContext("2d").putImageData(data, 0, 0);
  return { mask, x: left, y: top, w, h };
}

function cached(zone, name, ids) {
  const key = `${name}:${zone}`;
  if (!masks.has(key)) masks.set(key, maskFor(zone, ids));
  return masks.get(key);
}

function draw() {
  const box = view();
  if (canvas.width !== box.w || canvas.height !== box.h) { canvas.width = box.w; canvas.height = box.h; }
  const base = ready.get(BASE);
  if (!base) return;
  const paint = image => context.drawImage(image, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
  const shared = common(SOFA);                      // one fabric on the whole sofa: its frame as it is
  const whole = shared && ready.get(shared);
  paint(whole || base);
  if (partition) {
    const work = scratch.getContext("2d");
    for (const zone of ZONES) {
      const key = pictureOf(zone), image = ready.get(key);
      const cropped = PILLOWS.includes(zone);
      // a frame already holds its own part, and the untouched pillows in its light
      if (!image || key === BASE || (whole && (!cropped || state.get(zone) === BASE))) continue;
      const { mask, x, y, w, h } = cached(zone, "clip", cropped ? cushions : partition);
      work.globalCompositeOperation = "copy";
      work.drawImage(image, x - (cropped ? CROP.x : 0), y - (cropped ? CROP.y : 0), w, h, 0, 0, w, h);
      work.globalCompositeOperation = "destination-in";
      work.drawImage(mask, 0, 0);
      context.drawImage(scratch, 0, 0, w, h, x - box.x, y - box.y, w, h);
    }
  }
  const marked = hover || (selected === "all" ? null : selected);
  if (marked && solid) {
    context.globalAlpha = hover ? 0.38 : 0.16;
    for (const zone of zonesOf(marked)) {
      const { mask, x, y } = cached(zone, "tint", solid);
      context.drawImage(mask, x - box.x, y - box.y);
    }
    context.globalAlpha = 1;
  }
}

/** Load whatever the current choice needs, then show it at once. */
async function show() {
  const current = ++revision;
  controls();
  const needed = [...new Set([BASE, ...ZONES.map(pictureOf)])];
  if (needed.some(key => !ready.has(key))) setStatus(CONFIG.text.loading);
  try {
    await Promise.all(needed.map(load));
  } catch {
    if (current === revision) setStatus(CONFIG.text.failed);
    return;
  }
  if (current === revision) { setStatus(""); draw(); trim(); }
}

/** Forget the oldest pictures that are not on screen: there are a hundred fabrics. */
function trim() {
  const used = new Set([BASE, ...ZONES.map(pictureOf)]);
  for (const key of images.keys()) {
    if (images.size <= PICTURES_KEPT) break;
    if (!used.has(key)) { images.delete(key); ready.delete(key); }
  }
}

const setStatus = message => { status.textContent = message; };

function apply(target, fabric) {
  for (const zone of zonesOf(target)) state.set(zone, fabric);
  if (fabric !== BASE) window.DomenicaStats?.once("try", fabric);
  show();
  remember();
}

// ---------- the fabric from near ----------

const CLOSE_UPS = new Set(FAMILIES.map(item => item.collection));   // every shade has a close.webp
const NEAR_TEXT = { ru: ["Вблизи", "Весь диван"], en: ["Close up", "Whole sofa"], hy: ["Մոտիկից", "Ամբողջ բազմոցը"] }[CONFIG.lang];
const photo = Object.assign(new Image(), { id: "near", alt: "" });
const closer = Object.assign(document.createElement("button"), { id: "closer", type: "button" });
let near = false;
stage.append(photo, closer);

/** The close-up is the same corner of the sofa rendered large, in the fabric of the chosen part, else of the seat. */
function showNear() {
  const fabric = state.get(SOFA.includes(selected) ? selected : "seat");
  const [collection, code] = fabric.split(":");
  const has = CLOSE_UPS.has(collection);
  near = near && has;
  closer.hidden = !has;
  stage.classList.toggle("near", near);
  if (!has) return;
  closer.textContent = near ? NEAR_TEXT[1] : `${NEAR_TEXT[0]}: ${label(fabric)}`;
  if (near) {
    photo.src = `${LAYERS}${collection}/${code}/close.webp?v=6`;
    photo.alt = label(fabric);
  }
}

closer.addEventListener("click", () => { near = !near; showNear(); if (EMBED) resized(); });
photo.addEventListener("click", () => { near = false; showNear(); });
photo.addEventListener("load", () => { if (EMBED) resized(); });

// ---------- controls ----------

function controls() {
  showNear();
  for (const chip of chips.children) {
    const target = chip.dataset.zone;
    const fabric = common(zonesOf(target));
    chip.setAttribute("aria-pressed", String(target === selected));
    chip.querySelector("small").textContent = fabric ? label(fabric) : CONFIG.text.mixed;
  }
  const chosen = common(zonesOf(selected));
  for (const button of strip.children) button.setAttribute("aria-pressed", String(button.dataset.fabric === chosen));
}

function select(zone) {
  selected = zone;
  controls();
  draw();
  const chip = [...chips.children].find(item => item.dataset.zone === zone);
  if (narrow.matches) chips.scrollTo({ left: chip.offsetLeft - chips.offsetLeft - 12, behavior: "smooth" });
}

function showFamily(next) {
  family = next;
  for (const tab of tabs.querySelectorAll("button")) tab.setAttribute("aria-selected", String(tab.dataset.family === next.id));
  if (narrow.matches) {          // the cards are one sideways strip there: keep the chosen one in sight
    const card = tabs.querySelector(`[data-family="${next.id}"]`).getBoundingClientRect(), view = tabs.getBoundingClientRect();
    if (card.left < view.left || card.right > view.right) tabs.scrollLeft += card.left - view.left - 12;
  }
  strip.replaceChildren(...next.codes.map(code => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.dataset.fabric = `${next.id}:${code}`;
    button.setAttribute("aria-label", `${next.name} ${code}`);
    const image = new Image();
    image.src = next.thumb(code);
    image.alt = "";
    image.draggable = false;
    image.loading = "lazy";
    const text = document.createElement("span");
    text.textContent = code;
    button.append(image, text);
    return button;
  }));
  strip.scrollLeft = 0;
  more.href = `/${CONFIG.lang}/fabric/${next.collection}/`;
  more.textContent = `${CONFIG.text.collection} ${next.name} →`;
  controls();
}

// ---------- which part is under a point of the screen ----------

function zoneAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  if (!solid || clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
  const box = view();
  const x = box.x + (clientX - rect.left) / rect.width * box.w;
  const y = box.y + (clientY - rect.top) / rect.height * box.h;
  // a finger is not precise: look at the point first, then in growing rings around it
  for (const radius of [0, 14, 28]) {
    for (let step = 0; step < (radius ? 8 : 1); step++) {
      const px = Math.round(x + radius * Math.cos(step * Math.PI / 4));
      const py = Math.round(y + radius * Math.sin(step * Math.PI / 4));
      const id = px >= 0 && px < WIDTH && py >= 0 && py < HEIGHT ? solid[py * WIDTH + px] : 0;
      if (id) return ZONES[id - 1];
    }
  }
  return null;
}

// ---------- drag and drop (finger, pen and mouse alike) ----------

function moveDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  if (!drag.ghost) {
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    drag.ghost = document.createElement("div");
    drag.ghost.className = "ghost";
    drag.ghost.append(drag.button.querySelector("img").cloneNode(), document.createElement("b"));
    document.body.append(drag.ghost);
    load(drag.button.dataset.fabric).catch(() => {});
    load(`pillow:${drag.button.dataset.fabric}`).catch(() => {});
    document.body.classList.add("dragging");
    if (near) { near = false; showNear(); }
  }
  event.preventDefault();
  // under a finger the sample would be hidden, so it floats above and drops where it is seen
  const x = event.clientX, y = event.clientY - (event.pointerType === "mouse" ? 0 : 56);
  drag.ghost.style.transform = `translate(${x}px, ${y}px)`;
  const zone = zoneAt(x, y);
  drag.ghost.querySelector("b").textContent = zone ? CONFIG.zones[zone] : "";
  if (zone !== drag.zone) {
    drag.zone = zone;
    hover = zone;
    draw();
  }
}

function endDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const { ghost, zone, button } = drag;
  drag = null;
  if (!ghost) return;
  ghost.remove();
  document.body.classList.remove("dragging");
  hover = null;
  strip.dataset.dragged = "1";                       // the click that may follow is not a tap
  setTimeout(() => delete strip.dataset.dragged, 60);
  if (zone && event.type === "pointerup") {
    select(zone);
    apply(zone, button.dataset.fabric);
  } else {
    draw();
  }
}

strip.addEventListener("pointerdown", event => {
  const button = event.target.closest(".swatch");
  if (button && event.isPrimary && event.button === 0) {
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, button, ghost: null, zone: null };
  }
});
addEventListener("pointermove", moveDrag, { passive: false });
addEventListener("pointerup", endDrag);
addEventListener("pointercancel", endDrag);
strip.addEventListener("contextmenu", event => event.preventDefault()); // long press must not open a menu

strip.addEventListener("click", event => {
  const button = event.target.closest(".swatch");
  if (button && !strip.dataset.dragged) apply(selected, button.dataset.fabric);
});

canvas.addEventListener("click", event => {
  const zone = zoneAt(event.clientX, event.clientY);
  select(zone && zone !== selected ? zone : "all");
});

// ---------- address, reset, share ----------

const EMBED = new URLSearchParams(location.search).get("embed") === "1";
const CHANNELS = ["endpoint", "whatsapp", "telegram", "email"];
const KEPT = ["embed", ...CHANNELS];                 // an embedded page keeps how it was embedded

/** This page with the chosen fabrics; a link to share leaves out how it was embedded. */
function link(keep) {
  const url = new URL(location.href);
  const query = new URLSearchParams(location.search);
  url.search = "";
  if (keep) for (const key of KEPT) if (query.has(key)) url.searchParams.set(key, query.get(key));
  if ([...state.values()].some(fabric => fabric !== BASE)) {
    url.searchParams.set("set", ZONES.map(zone => state.get(zone)).join(","));
  }
  return url;
}

function remember() {
  history.replaceState(null, "", link(true));
  if (EMBED) resized();
}

function restore() {
  const known = new Set([BASE, ...FAMILIES.flatMap(item => item.codes.map(code => `${item.id}:${code}`))]);
  const query = new URLSearchParams(location.search);
  const set = (query.get("set") || "").split(",");
  // links made before the pillows could be changed name the sofa's five parts only
  if ((set.length === ZONES.length || set.length === SOFA.length) && set.every(fabric => known.has(fabric))) {
    set.forEach((fabric, i) => state.set(ZONES[i], fabric));
  }
  const one = `${query.get("fabric")}:${query.get("color")}`;   // links like ?fabric=monaco&color=48
  if (known.has(one)) SOFA.forEach(zone => state.set(zone, one));
}

document.querySelector("#reset").addEventListener("click", () => { selected = "all"; apply("all", BASE); });
document.querySelector("#share").addEventListener("click", async () => {
  try {
    const url = link(false).href;
    const one = common(SOFA);
    if (window.DomenicaShare) return window.DomenicaShare.share({ label: `${CONFIG.zones.all}: ${one ? label(one) : CONFIG.text.mixed}`, url, image: context.getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data[3] ? canvas.toDataURL("image/jpeg", .8) : "" });
    if (navigator.share && narrow.matches) await navigator.share({ url });
    else { await navigator.clipboard.writeText(url); setStatus(CONFIG.text.copied); }
  } catch { /* closed by the visitor */ }
});

// ---------- a request with the chosen fabrics ----------

const ORDER_TEXT = {
  ru: {
    button: "Оставить заявку", title: "Заявка на диван", lead: "Мы получим ваш выбор тканей и свяжемся с вами.",
    choice: "Ваш выбор", name: "Имя", contact: "Телефон или e-mail", note: "Комментарий (необязательно)",
    send: "Отправить заявку", demo: "Отправить заявку (демо)", via: "Отправить через",
    close: "Закрыть", required: "Укажите имя и как с вами связаться.", sending: "Отправляем…",
    sent: "Спасибо! Заявка отправлена, мы скоро свяжемся с вами.", failed: "Не удалось отправить. Попробуйте ещё раз.",
    opened: "Откроется переписка, текст заявки уже вставлен: осталось нажать «Отправить».",
    copied: "Текст заявки скопирован: вставьте его в открывшийся чат.",
    saved: "Демо: заявка сохранена в этом браузере и видна в панели Domenica.",
    subject: "Заявка с конфигуратора Domenica", link: "Конфигурация",
  },
  en: {
    button: "Send a request", title: "Request for this sofa", lead: "We'll get your choice of fabrics and contact you.",
    choice: "Your choice", name: "Name", contact: "Phone or email", note: "Comment (optional)",
    send: "Send request", demo: "Send request (demo)", via: "Send via",
    close: "Close", required: "Please give your name and how to reach you.", sending: "Sending…",
    sent: "Thank you! Your request is sent, we'll be in touch soon.", failed: "Couldn't send it. Please try again.",
    opened: "A chat opens with the request already typed in: just press Send.",
    copied: "The request is copied: paste it into the chat that opens.",
    saved: "Demo: the request is saved in this browser and shows in the Domenica panel.",
    subject: "Request from the Domenica configurator", link: "Configuration",
  },
  hy: {
    button: "Թողնել հայտ", title: "Հայտ բազմոցի համար", lead: "Մենք կստանանք ձեր ընտրած գործվածքները և կկապվենք ձեզ հետ։",
    choice: "Ձեր ընտրությունը", name: "Անուն", contact: "Հեռախոս կամ էլ. փոստ", note: "Մեկնաբանություն (ըստ ցանկության)",
    send: "Ուղարկել հայտը", demo: "Ուղարկել հայտը (դեմո)", via: "Ուղարկել",
    close: "Փակել", required: "Նշեք ձեր անունը և ինչպես կապվել ձեզ հետ։", sending: "Ուղարկվում է…",
    sent: "Շնորհակալություն։ Հայտն ուղարկված է, շուտով կկապվենք ձեզ հետ։", failed: "Չհաջողվեց ուղարկել։ Փորձեք կրկին։",
    opened: "Կբացվի զրույցը՝ հայտի տեքստով․ մնում է սեղմել «Ուղարկել»։",
    copied: "Հայտի տեքստը պատճենված է․ տեղադրեք այն բացված զրույցում։",
    saved: "Դեմո․ հայտը պահված է այս դիտարկիչում և երևում է Domenica-ի վահանակում։",
    subject: "Հայտ Domenica կոնֆիգուրատորից", link: "Կոնֆիգուրացիա",
  },
}[CONFIG.lang] || null;

/** Where requests go: the site's settings, or the embedding site's own channels. */
function orderChannels() {
  const settings = window.DOMENICA_ORDER || {};
  const query = new URLSearchParams(location.search);
  const own = EMBED && window.parent !== window && CHANNELS.some(key => query.get(key));
  const pick = key => (own ? query.get(key) : settings[key]) || "";
  const channels = Object.fromEntries(CHANNELS.map(key => [key, pick(key).trim()]));
  channels.whatsapp = channels.whatsapp.replace(/\D/g, "");
  channels.telegram = channels.telegram.replace(/^@/, "");
  channels.demo = !CHANNELS.some(key => channels[key]) && Boolean(settings.demo);
  return channels;
}

/** The chosen fabrics, a part at a time; a fabric shared by the sofa or the pillows once. */
function choiceLines() {
  const lines = [];
  for (const [group, zones] of [["all", SOFA], ["pillows", PILLOWS]]) {
    const one = common(zones);
    if (one) lines.push([CONFIG.zones[group], label(one)]);
    else for (const zone of zones) lines.push([CONFIG.zones[zone], label(state.get(zone))]);
  }
  return lines;
}

function setUpOrder() {
  const channels = orderChannels();
  const ways = ["whatsapp", "telegram", "email"].filter(key => channels[key]);
  if (!ORDER_TEXT || !(channels.endpoint || ways.length || channels.demo)) return;
  const T = ORDER_TEXT;

  const open = document.createElement("button");
  open.type = "button";
  open.id = "order";
  open.textContent = T.button;
  document.querySelector(".config-actions").prepend(open);

  const dialog = document.createElement("dialog");
  dialog.id = "order-dialog";
  dialog.setAttribute("aria-labelledby", "order-title");
  dialog.innerHTML = `
    <form method="dialog" novalidate>
      <button type="button" class="order-close" aria-label=""></button>
      <h2 id="order-title"></h2>
      <p class="order-lead"></p>
      <div class="order-choice"><img alt=""><div><h3></h3><dl></dl></div></div>
      <label><span data-t="name"></span><input name="name" autocomplete="name" required maxlength="80"></label>
      <label><span data-t="contact"></span><input name="contact" autocomplete="tel" required maxlength="120"></label>
      <label><span data-t="note"></span><textarea name="note" rows="3" maxlength="1000"></textarea></label>
      <div class="order-send"></div>
      <p class="order-status" role="status"></p>
    </form>`;
  const form = dialog.querySelector("form");
  dialog.querySelector(".order-close").setAttribute("aria-label", T.close);
  dialog.querySelector(".order-close").textContent = "×";
  dialog.querySelector("h2").textContent = T.title;
  dialog.querySelector(".order-lead").textContent = T.lead;
  dialog.querySelector("h3").textContent = T.choice;
  for (const span of dialog.querySelectorAll("[data-t]")) span.textContent = T[span.dataset.t];
  const send = dialog.querySelector(".order-send");
  const status = dialog.querySelector(".order-status");
  const submit = (value, text) => {
    const button = document.createElement("button");
    button.type = "submit";
    button.value = value;
    button.textContent = text;
    if (value === "whatsapp" || value === "telegram") button.insertAdjacentHTML("afterbegin", window.DomenicaShare?.brand(value) || "");
    send.append(button);
  };
  if (channels.endpoint) submit("endpoint", T.send);
  else if (ways.length) {
    const lead = document.createElement("span");
    lead.textContent = T.via;
    send.append(lead);
    const names = { whatsapp: "WhatsApp", telegram: "Telegram", email: "E-mail" };
    for (const way of ways) submit(way, names[way]);
  } else submit("demo", T.demo);
  // inside another site the form opens in place, under the button, where the visitor is looking
  if (EMBED) document.querySelector(".config-actions").after(dialog);
  else document.body.append(dialog);

  const fill = () => {
    const list = dialog.querySelector("dl");
    list.replaceChildren(...choiceLines().flatMap(([part, fabric]) => {
      const term = document.createElement("dt"), value = document.createElement("dd");
      term.textContent = part;
      value.textContent = fabric;
      return [term, value];
    }));
    try { dialog.querySelector(".order-choice img").src = canvas.toDataURL("image/jpeg", 0.8); } catch { /* not drawn yet */ }
    status.textContent = "";
  };

  open.addEventListener("click", () => {
    fill();
    if (EMBED) { dialog.show(); resized(); } else dialog.showModal();
    form.elements.name.focus();
  });
  dialog.querySelector(".order-close").addEventListener("click", () => { dialog.close(); if (EMBED) resized(); });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const way = event.submitter ? event.submitter.value : send.querySelector("button").value;
    const values = Object.fromEntries(["name", "contact", "note"].map(key => [key, form.elements[key].value.trim()]));
    if (!values.name || !values.contact) { status.textContent = T.required; return; }
    const lines = choiceLines();
    const address = link(false).href;
    const message = [
      T.subject, "",
      ...lines.map(([part, fabric]) => `${part}: ${fabric}`), "",
      `${T.name}: ${values.name}`, `${T.contact}: ${values.contact}`,
      ...(values.note ? [`${T.note.replace(/\s*\(.*\)$/, "")}: ${values.note}`] : []), "",
      `${T.link}: ${address}`,
    ].join("\n");

    if (way === "endpoint") {
      for (const button of send.querySelectorAll("button")) button.disabled = true;
      status.textContent = T.sending;
      try {
        const response = await fetch(channels.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...values, choice: Object.fromEntries(lines), link: address, lang: CONFIG.lang, message }),
        });
        if (!response.ok) throw new Error(response.status);
        form.reset();
        status.textContent = T.sent;
      } catch {
        status.textContent = T.failed;
      } finally {
        for (const button of send.querySelectorAll("button")) button.disabled = false;
      }
    } else if (way === "whatsapp") {
      window.DomenicaStats?.hit("whatsapp");
      window.open(`https://wa.me/${channels.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
      status.textContent = T.opened;
    } else if (way === "telegram") {
      try { await navigator.clipboard.writeText(message); } catch { /* the chat opens anyway */ }
      window.open(`https://t.me/${encodeURIComponent(channels.telegram)}`, "_blank", "noopener");
      status.textContent = T.copied;
    } else if (way === "email") {
      location.href = `mailto:${channels.email}?subject=${encodeURIComponent(T.subject)}&body=${encodeURIComponent(message)}`;
      status.textContent = T.opened;
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem("domenica-requests") || "[]");
        saved.unshift({ ...values, choice: lines, link: address, created_at: new Date().toISOString().slice(0, 19).replace("T", " ") });
        localStorage.setItem("domenica-requests", JSON.stringify(saved.slice(0, 50)));
        form.reset();
        status.textContent = T.saved;
      } catch {
        status.textContent = T.failed;
      }
    }
    if (EMBED) resized();
  });
}

// ---------- inside another site (embed.js) ----------

/** Tell the embedding page how tall the configurator is, so it shows without a scroll bar of its own. */
function resized() {
  if (!EMBED || window.parent === window) return;
  const height = Math.ceil(document.querySelector("main").getBoundingClientRect().bottom + scrollY);
  window.parent.postMessage({ domenica: "height", value: height }, "*");
}

if (EMBED) {
  for (const anchor of document.querySelectorAll("main a")) { anchor.target = "_blank"; anchor.rel = "noopener"; }
  more.target = "_blank";
  more.rel = "noopener";
  if (window.ResizeObserver) new ResizeObserver(resized).observe(document.querySelector("main"));
  addEventListener("load", resized);
}
setUpOrder();

// ---------- the chosen fabrics into the samples basket (samples.js) ----------

function basketButton() {
  const basket = window.DomenicaSamples;
  const button = Object.assign(document.createElement("button"), { type: "button", id: "samples-add" });
  const chosen = () => [...new Set(state.values())].filter(fabric => fabric !== BASE).map(fabric => {
    const [family, code] = fabric.split(":");
    const item = FAMILIES.find(entry => entry.id === family);
    return { id: fabric, label: label(fabric), img: item.thumb(code) };
  });
  const rest = () => { button.textContent = basket.text.add; };
  rest();
  button.addEventListener("click", () => {
    const entries = chosen();
    button.textContent = !entries.length ? basket.text.choose : basket.add(entries) ? basket.text.added : basket.text.full;
    setTimeout(rest, 2500);
  });
  document.querySelector("#reset").before(button);
}
// samples.js loads after this script, but do not depend on the order
if (window.DomenicaSamples) basketButton();
else document.addEventListener("samples-ready", basketButton, { once: true });

// ---------- start ----------

async function readZones() {
  const image = new Image();
  image.src = "/configurator/zones.png?v=3";
  await image.decode();
  const sheet = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
  const pen = sheet.getContext("2d", { willReadFrequently: true });
  pen.drawImage(image, 0, 0);
  const pixels = pen.getImageData(0, 0, WIDTH, HEIGHT).data;
  solid = new Uint8Array(WIDTH * HEIGHT);
  partition = new Uint8Array(WIDTH * HEIGHT);
  cushions = new Uint8Array(WIDTH * HEIGHT);
  for (let i = 0; i < solid.length; i++) {
    solid[i] = Math.round(pixels[i * 4] / STEP);          // red: the upholstery itself
    partition[i] = Math.round(pixels[i * 4 + 1] / STEP);  // green: the sofa's clip areas
    cushions[i] = Math.round(pixels[i * 4 + 2] / STEP);   // blue: the pillows' clip areas
  }
}

for (const zone of CHIPS) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.dataset.zone = zone;
  const title = document.createElement("span");
  title.textContent = CONFIG.zones[zone];
  chip.append(title, document.createElement("small"));
  chip.addEventListener("click", () => select(zone));
  chips.append(chip);
}
// the collections: a card with a picture each, fabrics and faux leather apart
const SHELVES = {
  ru: { fabric: "Ткани", leather: "Искусственная кожа",
    shades: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "оттенок" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "оттенка" : "оттенков"}` },
  en: { fabric: "Fabrics", leather: "Faux leather", shades: n => `${n} shades` },
  hy: { fabric: "Գործվածքներ", leather: "Արհեստական կաշի", shades: n => `${n} երանգ` },
}[CONFIG.lang] || {};
for (const kind of ["fabric", "leather"]) {
  const shelf = document.createElement("div");
  shelf.className = "shelf";
  shelf.setAttribute("role", "presentation");
  const heading = document.createElement("h2");
  heading.textContent = SHELVES[kind];
  const row = document.createElement("div");
  row.setAttribute("role", "presentation");
  for (const item of FAMILIES.filter(entry => Boolean(entry.leather) === (kind === "leather"))) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.dataset.family = item.id;
    const image = new Image();
    image.src = item.thumb(item.cover);
    image.alt = "";
    image.draggable = false;
    const name = document.createElement("b");
    name.textContent = item.name;
    const count = document.createElement("small");
    count.textContent = SHELVES.shades(item.codes.length);
    tab.append(image, name);
    if (item.type) tab.append(Object.assign(document.createElement("small"), { textContent: item.type[CONFIG.lang] ?? item.type }));
    tab.append(count);
    tab.addEventListener("click", () => showFamily(item));
    row.append(tab);
  }
  shelf.append(heading, row);
  tabs.append(shelf);
}
restore();
showFamily(FAMILIES.find(item => [...state.values()][0].startsWith(item.id + ":")) || family);
narrow.addEventListener("change", draw);
show();
readZones().then(draw).catch(() => setStatus(CONFIG.text.failed));
