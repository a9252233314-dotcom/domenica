// "Try it on the sofa": on a collection page, a link to the configurator with the chosen shade on the whole sofa.
// It follows the shade picked on the page, whatever picks it (a tap on a swatch, ?color= in the address).
const product = document.querySelector("section.product");
const code = document.querySelector(".selected-code");
const match = location.pathname.match(/^\/(ru|en|hy)\/fabric\/([^/]+)\/?$/);

if (product && code && match) {
  const [, lang, collection] = match;
  const text = { ru: "Примерить на диване", en: "Try it on the sofa", hy: "Փորձել բազմոցի վրա" }[lang];
  const link = document.createElement("a");
  link.className = "btn try-on";
  link.style.cssText = "width:100%;margin:14px 0 10px;box-sizing:border-box";
  link.textContent = text;
  const update = () => {
    const shade = code.textContent.trim();
    const url = new URL(`/${lang}/simulator/`, location.origin);
    // MeterYard holds several materials: each swatch names its own folder
    url.searchParams.set("fabric", product.querySelector(`button[data-code="${CSS.escape(shade)}"]`)?.dataset.fabric || collection);
    url.searchParams.set("color", shade);
    link.href = url.pathname + url.search;
    link.setAttribute("aria-label", `${text}: ${product.dataset.name || ""} ${shade}`.trim());
  };
  update();
  new MutationObserver(update).observe(code, { childList: true, characterData: true, subtree: true });
  const anchor = document.querySelector(".sample-button") || document.querySelector(".selection");
  anchor.before(link);
}
