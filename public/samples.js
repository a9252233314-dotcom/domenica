// Samples basket and WhatsApp button for the whole site. A visitor collects up to five shades
// (on a collection page or in the configurator) and sends the list to the factory's WhatsApp in one tap.
// The number is the one the configurator's requests go to: configurator/settings.js.

import { brand, listLink, shareButton } from "./share.js?v=2";
import { once } from "./stats.js?v=1";

const embedded = new URLSearchParams(location.search).get("embed") === "1";   // another site has its own channels
const lang = ["en", "hy"].find(code => document.documentElement.lang.startsWith(code)) || "ru";
const KEY = "domenica-samples";
const MAX = 5;

const TEXT = {
  ru: {
    add: "Добавить в образцы", added: "В образцах ✓", full: `Можно выбрать до ${MAX} образцов`,
    basket: "Образцы", title: "Ваши образцы", empty: "Пока пусто. Нажмите «Добавить в образцы» у понравившегося оттенка.",
    choose: "Сначала выберите ткань", send: "Отправить в WhatsApp", clear: "Очистить", remove: "Убрать", close: "Закрыть",
    message: "Здравствуйте! Хочу получить образцы:", hello: "Здравствуйте! Пишу с сайта Domenica.", whatsapp: "Написать в WhatsApp",
  },
  en: {
    add: "Add to samples", added: "In samples ✓", full: `You can pick up to ${MAX} samples`,
    basket: "Samples", title: "Your samples", empty: "Nothing here yet. Press “Add to samples” next to a shade you like.",
    choose: "Pick a fabric first", send: "Send via WhatsApp", clear: "Clear", remove: "Remove", close: "Close",
    message: "Hello! I would like to get samples:", hello: "Hello! I am writing from the Domenica website.", whatsapp: "Message us on WhatsApp",
  },
  hy: {
    add: "Ավելացնել նմուշներին", added: "Նմուշներում է ✓", full: `Կարելի է ընտրել մինչև ${MAX} նմուշ`,
    basket: "Նմուշներ", title: "Ձեր նմուշները", empty: "Դեռ դատարկ է։ Սեղմեք «Ավելացնել նմուշներին» հավանած երանգի մոտ։",
    choose: "Նախ ընտրեք գործվածք", send: "Ուղարկել WhatsApp-ով", clear: "Մաքրել", remove: "Հեռացնել", close: "Փակել",
    message: "Բարև ձեզ։ Ուզում եմ ստանալ նմուշներ՝", hello: "Բարև ձեզ։ Գրում եմ Domenica կայքից։", whatsapp: "Գրել WhatsApp-ով",
  },
}[lang];

const ICON = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.4-3c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.900 2.900 4.500 4 1.700.700 2.300.8 3.200.600.500-.1 1.500-.6 1.700-1.200.2-.600.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z"/></svg>';

// MeterYard is signed by article; a basket saved earlier gets today's names
const full = (fabric, shade) => fabric === "meteryard" ? `MeterYard WD24107A-${shade}` : fabric.startsWith("leather-") ? `MeterYard ${shade}` : "";
const renamed = item => {
  const today = text => String(text || "").replace(/TIANYA-(?=\d)/g, "TY-").replace(/RONGYUE-(?=\d)/g, "RY-");
  const id = today(item.id), [fabric, shade] = id.split(":");
  return { id, img: today(item.img), label: full(fabric, shade) || item.label };
};

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]").filter(item => item && item.id && item.label).slice(0, MAX).map(renamed); }
  catch { return []; }
};
let items = read();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode: kept for this page only */ } };

const element = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

async function number() {
  if (!window.DOMENICA_ORDER) {
    await new Promise(done => document.head.append(element("script", { src: "/configurator/settings.js?v=2", onload: done, onerror: done })));
  }
  return String(window.DOMENICA_ORDER?.whatsapp || "").replace(/\D/g, "");
}

const chat = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

async function start() {
  const phone = await number();
  if (!phone) return;                                 // nowhere to send: show nothing
  document.head.append(element("link", { rel: "stylesheet", href: "/samples.css?v=4" }));

  // ---------- the floating buttons and the list ----------
  const count = element("b");
  const basket = element("button", { type: "button", className: "samples-basket" }, TEXT.basket, count);
  const whatsapp = element("a", { className: "samples-whatsapp", href: chat(phone, `${TEXT.hello}\n${location.href}`), target: "_blank", rel: "noopener" });
  whatsapp.innerHTML = ICON;
  whatsapp.setAttribute("aria-label", TEXT.whatsapp);
  const list = element("ul");
  const note = element("p", { className: "samples-empty", textContent: TEXT.empty });
  const send = element("a", { className: "samples-send", target: "_blank", rel: "noopener", innerHTML: `${brand("whatsapp")}<span>${TEXT.send}</span>` });
  const pass = shareButton("share-link samples-share", () => ({ label: items.map(item => item.label).join(", "), url: listLink(items), image: items[0]?.img }));
  const clear = element("button", { type: "button", className: "samples-clear", textContent: TEXT.clear });
  const close = element("button", { type: "button", className: "samples-close", textContent: "×" });
  close.setAttribute("aria-label", TEXT.close);
  const dialog = element("dialog", { className: "samples-dialog" }, close, element("h2", { textContent: TEXT.title }), note, list, send, pass, clear);
  document.body.append(element("div", { className: "samples-float" }, basket, whatsapp), dialog);

  const render = () => {
    count.textContent = items.length;
    basket.hidden = !items.length;
    note.hidden = Boolean(items.length);
    send.hidden = pass.hidden = clear.hidden = !items.length;
    send.href = chat(phone, `${TEXT.message}\n${items.map(item => `• ${item.label}`).join("\n")}\n\n${location.origin}/${lang}/`);
    list.replaceChildren(...items.map(item => {
      const remove = element("button", { type: "button", textContent: "×" });
      remove.setAttribute("aria-label", `${TEXT.remove}: ${item.label}`);
      remove.addEventListener("click", () => api.remove(item.id));
      return element("li", {}, element("img", { src: item.img || "", alt: "" }), element("span", { textContent: item.label }), remove);
    }));
    document.dispatchEvent(new CustomEvent("samples"));
  };

  const api = {
    has: id => items.some(item => item.id === id),
    /** Adds what fits; returns false when the list was already full. */
    add(entries) {
      let fitted = true;
      for (const entry of entries) {
        if (api.has(entry.id)) continue;
        if (items.length >= MAX) { fitted = false; break; }
        items.push(entry);
        once("sample", entry.id);
      }
      save(); render();
      return fitted;
    },
    remove(id) { items = items.filter(item => item.id !== id); save(); render(); },
    open() { dialog.showModal(); },
    text: TEXT,
  };
  window.DomenicaSamples = api;

  basket.addEventListener("click", api.open);
  close.addEventListener("click", () => dialog.close());
  clear.addEventListener("click", () => { items = []; save(); render(); });
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  addEventListener("storage", event => { if (event.key === KEY) { items = read(); render(); } });
  render();
  collectionPage(api);
  document.dispatchEvent(new CustomEvent("samples-ready"));
}

// ---------- a collection page: the shade picked there goes into the basket ----------

function collectionPage(api) {
  const product = document.querySelector("section.product");
  const code = document.querySelector(".selected-code");
  const match = location.pathname.match(/^\/(ru|en|hy)\/fabric\/([^/]+)\/?$/);
  if (!product || !code || !match) return;
  const collection = match[2];
  // the old request form has nowhere to send to: the basket takes its place
  for (const old of product.querySelectorAll(".sample-button, .sample-note")) old.style.display = "none";

  const button = element("button", { type: "button", className: "samples-add" });
  const current = () => {
    const shade = code.textContent.trim();
    const name = product.dataset.name || collection;
    const swatch = product.querySelector(`button[data-code="${CSS.escape(shade)}"]`);
    const fabric = swatch?.dataset.fabric || collection;      // MeterYard holds several materials
    const own = shade.startsWith(`${name}-`);                  // the code names its series
    return { id: `${fabric}:${shade}`, label: full(fabric, shade) || (own ? shade : `${name} ${shade}`), img: swatch?.querySelector("img")?.getAttribute("src") || "" };
  };
  const update = () => { button.textContent = api.has(current().id) ? TEXT.added : TEXT.add; };
  button.addEventListener("click", () => {
    const entry = current();
    if (api.has(entry.id)) api.open();
    else if (!api.add([entry])) button.textContent = TEXT.full;
  });
  (product.querySelector(".sample-button") || product.querySelector(".selection")).before(button);
  new MutationObserver(update).observe(code, { childList: true, characterData: true, subtree: true });
  document.addEventListener("samples", update);
  update();
}

if (!embedded) start();
