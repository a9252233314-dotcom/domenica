// Where the configurator's requests go. Fill in one channel or several.
//   endpoint  a URL that takes a JSON POST: Formspree, Google Apps Script, your own server
//   whatsapp  the number in international form, digits only: "37491000000"
//   telegram  the username without @
//   email     an address
// With no channel filled in and demo on, a request stays in the visitor's own browser
// and shows in /admin-demo/. Turn demo off before the site goes live.
window.DOMENICA_ORDER = {
  endpoint: "",
  whatsapp: "37491388728",
  telegram: "",
  email: "",
  demo: false,
};

// Inside another site's page (embed.js) the configurator shows without the site's header and footer.
if (new URLSearchParams(location.search).get("embed") === "1") document.documentElement.classList.add("embed");
