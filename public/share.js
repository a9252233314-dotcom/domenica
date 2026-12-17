// "Share" for a chosen shade, a sofa from the configurator or a list of samples.
// A shade is shared as /<lang>/share/<fabric>/<code>/: a small page whose preview in a chat
// is the sofa in that very fabric, and which opens the shade on the site.

import { hit } from "./stats.js?v=1";

const lang = ["en", "hy"].find(code => document.documentElement.lang.startsWith(code)) || "ru";
const ROOT = new URL("./", import.meta.url);           // the site's own folder, whatever the address
const TEXT = {
  ru: { share: "Поделиться", title: "Поделиться", copy: "Скопировать ссылку", copied: "Ссылка скопирована", more: "Другие приложения", close: "Закрыть",
        fabric: "Ткань для дивана", picked: "Подборка образцов", see: "Открыть каталог" },
  en: { share: "Share", title: "Share", copy: "Copy link", copied: "Link copied", more: "Other apps", close: "Close",
        fabric: "Fabric for a sofa", picked: "Picked samples", see: "Open the catalogue" },
  hy: { share: "Կիսվել", title: "Կիսվել", copy: "Պատճենել հղումը", copied: "Հղումը պատճենված է", more: "Այլ հավելվածներ", close: "Փակել",
        fabric: "Բազմոցի կտոր", picked: "Ընտրված նմուշներ", see: "Բացել կատալոգը" },
}[lang];

const ICONS = {
  share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.7 7.4-4.3M8.3 13.3l7.4 4.3"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Brand marks from Simple Icons (CC0)
const BRANDS = {
  whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
  viber: "M11.4 0C9.473.028 5.333.344 3.02 2.467 1.302 4.187.696 6.7.633 9.817.57 12.933.488 18.776 6.12 20.36h.003l-.004 2.416s-.037.977.61 1.177c.777.242 1.234-.5 1.98-1.302.407-.44.972-1.084 1.397-1.58 3.85.326 6.812-.416 7.15-.525.776-.252 5.176-.816 5.892-6.657.74-6.02-.36-9.83-2.34-11.546-.596-.55-3.006-2.3-8.375-2.323 0 0-.395-.025-1.037-.017zm.058 1.693c.545-.004.88.017.88.017 4.542.02 6.717 1.388 7.222 1.846 1.675 1.435 2.53 4.868 1.906 9.897v.002c-.604 4.878-4.174 5.184-4.832 5.395-.28.09-2.882.737-6.153.524 0 0-2.436 2.94-3.197 3.704-.12.12-.26.167-.352.144-.13-.033-.166-.188-.165-.414l.02-4.018c-4.762-1.32-4.485-6.292-4.43-8.895.054-2.604.543-4.738 1.996-6.173 1.96-1.773 5.474-2.018 7.11-2.03zm.38 2.602c-.167 0-.303.135-.304.302 0 .167.133.303.3.305 1.624.01 2.946.537 4.028 1.592 1.073 1.046 1.62 2.468 1.633 4.334.002.167.14.3.307.3.166-.002.3-.138.3-.304-.014-1.984-.618-3.596-1.816-4.764-1.19-1.16-2.692-1.753-4.447-1.765zm-3.96.695c-.19-.032-.4.005-.616.117l-.01.002c-.43.247-.816.562-1.146.932-.002.004-.006.004-.008.008-.267.323-.42.638-.46.948-.008.046-.01.093-.007.14 0 .136.022.27.065.4l.013.01c.135.48.473 1.276 1.205 2.604.42.768.903 1.5 1.446 2.186.27.344.56.673.87.984l.132.132c.31.308.64.6.984.87.686.543 1.418 1.027 2.186 1.447 1.328.733 2.126 1.07 2.604 1.206l.01.014c.13.042.265.064.402.063.046.002.092 0 .138-.008.31-.036.627-.19.948-.46.004 0 .003-.002.008-.005.37-.33.683-.72.93-1.148l.003-.01c.225-.432.15-.842-.18-1.12-.004 0-.698-.58-1.037-.83-.36-.255-.73-.492-1.113-.71-.51-.285-1.032-.106-1.248.174l-.447.564c-.23.283-.657.246-.657.246-3.12-.796-3.955-3.955-3.955-3.955s-.037-.426.248-.656l.563-.448c.277-.215.456-.737.17-1.248-.217-.383-.454-.756-.71-1.115-.25-.34-.826-1.033-.83-1.035-.137-.165-.31-.265-.502-.297zm4.49.88c-.158.002-.29.124-.3.282-.01.167.115.312.282.324 1.16.085 2.017.466 2.645 1.15.63.688.93 1.524.906 2.57-.002.168.13.306.3.31.166.003.305-.13.31-.297.025-1.175-.334-2.193-1.067-2.994-.74-.81-1.777-1.253-3.05-1.346h-.024zm.463 1.63c-.16.002-.29.127-.3.287-.008.167.12.31.288.32.523.028.875.175 1.113.422.24.245.388.62.416 1.164.01.167.15.295.318.287.167-.008.295-.15.287-.317-.03-.644-.215-1.178-.58-1.557-.367-.378-.893-.574-1.52-.607h-.018z",
  telegram: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  facebook: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
};
export const brand = name => `<svg class="ic" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${BRANDS[name]}"/></svg>`;

const element = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
document.head.append(element("link", { rel: "stylesheet", href: new URL("share.css?v=2", ROOT).href }));

/** The address that stands for one shade. */
export const shadeLink = (fabric, code) => new URL(`${lang}/share/${fabric}/${code}/`, ROOT).href;
/** The address that stands for a list of samples: [{ id: "monaco:66" }, ...]. */
export const listLink = items => new URL(`${lang}/catalog/?samples=${items.map(item => item.id).join(",")}`, ROOT).href;

let dialog, show;
function build() {
  const picture = element("img", { alt: "" });
  const name = element("b");
  const ways = element("div", { className: "share-ways" });
  const status = element("p", { className: "share-status" });
  status.setAttribute("role", "status");
  const close = element("button", { type: "button", className: "samples-close", textContent: "×" });
  close.setAttribute("aria-label", TEXT.close);
  const heading = element("h2", { textContent: TEXT.title, id: "share-title" });
  dialog = element("dialog", { className: "share-dialog" }, close, heading, element("div", { className: "share-what" }, picture, name), ways, status);
  dialog.setAttribute("aria-labelledby", "share-title");
  document.body.append(dialog);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

  show = ({ label, url, image }) => {
    const text = `${label} — Domenica`;
    const both = encodeURIComponent(`${text}\n${url}`);
    name.textContent = label;
    picture.hidden = !image;
    if (image) picture.src = image;
    status.textContent = "";
    const way = (title, href) => {
      const link = element("a", { href, className: `way-${title.toLowerCase()}`, innerHTML: `${brand(title.toLowerCase())}<span>${title}</span>` });
      if (href.startsWith("https:")) { link.target = "_blank"; link.rel = "noopener"; }
      return link;
    };
    const copy = element("button", { type: "button" });
    copy.innerHTML = `${icon("copy")}<span>${TEXT.copy}</span>`;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); hit("share", "copy"); status.textContent = TEXT.copied; }
      catch { status.textContent = url; }               // no clipboard: the address to copy by hand
    });
    ways.replaceChildren(
      way("WhatsApp", `https://wa.me/?text=${both}`),
      way("Viber", `viber://forward?text=${both}`),
      way("Telegram", `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`),
      way("Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`),
      copy);
    if (navigator.share) {
      const more = element("button", { type: "button" });
      more.innerHTML = `${icon("more")}<span>${TEXT.more}</span>`;
      more.addEventListener("click", () => { hit("share", "more"); navigator.share({ title: text, text, url }).catch(() => {}); });
      ways.append(more);
    }
    dialog.showModal();
  };
}
export function share(what) {
  if (!dialog) build();
  show(what);
}

export function shareButton(className, what) {
  const button = element("button", { type: "button", className });
  button.innerHTML = `${icon("share")}<span>${TEXT.share}</span>`;
  button.addEventListener("click", () => share(what()));
  return button;
}

/** How a shade is called everywhere on the site. */
export const shadeName = (fabric, code, name) =>
  fabric === "meteryard" ? `MeterYard WD24107A-${code}` : fabric.startsWith("leather-") ? `MeterYard ${code}` : `${name} ${code}`;

window.DomenicaShare = { share, brand };

// ---------- the catalogue: the shade picked on a card ----------
for (const card of document.querySelectorAll(".fabric-catalog .card")) {
  const fabric = card.dataset.detail.split("/").filter(Boolean).pop();
  const what = () => {
    const code = card.querySelector(".sample-code").textContent.trim();
    return { label: shadeName(fabric, code, card.querySelector("h3").textContent.trim()), url: shadeLink(fabric, code), image: card.querySelector(".card-photo img").src };
  };
  const detail = card.querySelector(".detail");
  const row = element("div", { className: "card-links" });
  detail.before(row);
  row.append(shareButton("share-link", what), detail);
}

// ---------- a collection page ----------
const product = document.querySelector("section.product");
const selected = document.querySelector(".selected-code");
const page = location.pathname.match(/\/fabric\/([^/]+)\/?$/);
if (product && selected && page) {
  const what = () => {
    const code = selected.textContent.trim();
    return { label: shadeName(page[1], code, product.dataset.name || page[1]), url: shadeLink(page[1], code),
      image: product.querySelector(`button[data-code="${CSS.escape(code)}"] img`)?.src };
  };
  document.querySelector(".selection").after(shareButton("share-link share-product", what));
}

// ---------- a list of samples somebody has shared: /catalog/?samples=monaco:66,yanki:01-06 ----------
const NAMES = { monaco: "Monaco", yanki: "YANKI", meteryard: "", "leather-k66": "", "leather-368": "", "leather-rongyue": "", "leather-tianya": "" };
const shared = (new URLSearchParams(location.search).get("samples") || "").split(",")
  .map(id => id.match(/^([a-z0-9-]+):([A-Za-z0-9-]+)$/)).filter(match => match && match[1] in NAMES).slice(0, 5);
if (shared.length) {
  const list = element("ul", { className: "share-list" }, ...shared.map(([, fabric, code]) =>
    element("li", {}, element("a", { href: new URL(`${lang}/fabric/${fabric}/?color=${code}`, ROOT).href },
      element("img", { src: new URL(`media/${fabric}/${code}-thumb.webp`, ROOT).href, alt: "" }),
      element("span", { textContent: shadeName(fabric, code, NAMES[fabric]) }), element("i", { textContent: "→" })))));
  const close = element("button", { type: "button", className: "samples-close", textContent: "×" });
  close.setAttribute("aria-label", TEXT.close);
  const see = element("button", { type: "button", className: "share-see", textContent: TEXT.see });
  const gift = element("dialog", { className: "share-dialog" }, close, element("h2", { textContent: TEXT.picked }), list, see);
  for (const button of [close, see]) button.addEventListener("click", () => gift.close());
  gift.addEventListener("click", event => { if (event.target === gift) gift.close(); });
  document.body.append(gift);
  gift.showModal();
}
