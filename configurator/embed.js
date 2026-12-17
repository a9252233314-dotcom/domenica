// Domenica sofa configurator on any site, with one line:
//   <script src="https://domenica.am/configurator/embed.js" data-lang="ru" async></script>
// Optional attributes:
//   data-lang      ru, en or hy (ru when left out)
//   data-target    a CSS selector of the element to put it in (right after the script when left out)
//   data-whatsapp, data-telegram, data-email, data-endpoint
//                  where this site's requests go, instead of Domenica's own channels
//   data-set       a starting choice of fabrics, as in a shared link's ?set=
//   data-height    the height before the configurator reports its own, in pixels (760)
(() => {
  const script = document.currentScript;
  if (!script) return;
  const origin = new URL(script.src, location.href).origin;
  const data = script.dataset;
  const lang = ["ru", "en", "hy"].includes(data.lang) ? data.lang : "ru";
  const url = new URL(`/${lang}/simulator/`, origin);
  url.searchParams.set("embed", "1");
  for (const key of ["whatsapp", "telegram", "email", "endpoint"]) if (data[key]) url.searchParams.set(key, data[key]);
  if (data.set) url.searchParams.set("set", data.set);

  const frame = document.createElement("iframe");
  frame.src = url.href;
  frame.title = { ru: "Конфигуратор дивана", en: "Sofa configurator", hy: "Բազմոցի կոնֆիգուրատոր" }[lang];
  frame.loading = "lazy";
  frame.allow = "clipboard-write; web-share";
  frame.style.cssText = `display:block;width:100%;border:0;height:${parseInt(data.height, 10) || 760}px`;

  const target = data.target && document.querySelector(data.target);
  if (target) target.append(frame);
  else script.after(frame);

  // the configurator reports its height, so the page scrolls as one, with no inner scroll bar
  addEventListener("message", event => {
    if (event.source !== frame.contentWindow || event.origin !== origin) return;
    const message = event.data;
    if (message && message.domenica === "height" && message.value > 200) frame.style.height = `${Math.ceil(message.value)}px`;
  });
})();
