import { t as catalogState } from "./_astro/catalog-state.jSP8GL7Y.js";

const catalog = document.querySelector(".fabric-catalog");
const filters = catalog.querySelector(".filters");
const { color, stock } = filters.elements;
const params = new URLSearchParams(location.search);
const empty = catalog.querySelector(".empty");
let shadeUpdates = {};

function showPhotoOrPlaceholder(photo, placeholder) {
  if (!photo || !placeholder) return;
  function update() {
    const missing = photo.complete && !photo.naturalWidth;
    photo.hidden = missing;
    placeholder.hidden = !missing;
  }
  photo.addEventListener("load", update);
  photo.addEventListener("error", update);
  update();
}

showPhotoOrPlaceholder(catalog.querySelector(".studio-link img"), catalog.querySelector(".studio-missing"));

function collectionCard(card) {
  const shades = JSON.parse(card.dataset.shades);
  const previewCodes = (card.dataset.previewCodes || "").split(" ");
  const name = card.querySelector("h3").textContent;
  const photoLink = card.querySelector(".card-photo");
  const photo = photoLink.querySelector("img");
  const missing = card.querySelector(".missing-photo");
  const codeLabel = card.querySelector(".sample-code");
  const palette = card.querySelector(".sample-palette");
  const detail = card.querySelector(".detail");
  const savedShade = code => shadeUpdates[code];
  let selectedCode = card.dataset.cover;
  let explicitChoice = false;

  showPhotoOrPlaceholder(photo, missing);

  function selectShade(shade) {
    selectedCode = shade.code;
    const src = savedShade(shade.code)?.image || shade.image;
    if (photo.getAttribute("src") !== src) photo.src = src;
    photo.alt = name + " " + shade.code;
    missing.querySelector("span").textContent = photo.alt;
    codeLabel.textContent = shade.code;
    const url = new URL(card.dataset.detail, location.href);
    if (color.value || stock.checked || explicitChoice) url.searchParams.set("color", shade.code);
    detail.href = photoLink.href = url.href;
    for (const button of palette.children) {
      button.setAttribute("aria-pressed", String(button.dataset.code === shade.code));
    }
  }

  function previewButton(shade) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.code = shade.code;
    button.title = name + " " + shade.code;
    button.setAttribute("aria-label", button.title);
    const image = new Image();
    image.alt = "";
    image.addEventListener("error", () => { button.textContent = shade.code; });
    image.src = savedShade(shade.code)?.image || shade.image.replace(/\.webp$/, "-thumb.webp");
    button.append(image);
    button.addEventListener("click", () => {
      explicitChoice = true;
      selectShade(shade);
    });
    return button;
  }

  return function render(resetSelection) {
    const matches = shades.filter(shade =>
      (!color.value || shade.family === color.value) &&
      (!stock.checked || savedShade(shade.code)?.stock === "in")
    );
    card.hidden = !matches.length;
    if (card.hidden) return false;
    const filtered = Boolean(color.value || stock.checked);
    const curated = previewCodes.map(code => matches.find(shade => shade.code === code)).filter(Boolean);
    const preview = filtered ? matches : (curated.length ? curated : matches.slice(0, 5));
    if (resetSelection) explicitChoice = false;
    const defaultCode = filtered ? matches[0].code : card.dataset.cover;
    const selected = matches.find(shade => shade.code === (explicitChoice ? selectedCode : defaultCode)) || matches[0];
    if (!preview.includes(selected)) preview.unshift(selected);
    palette.replaceChildren(...preview.map(previewButton));
    selectShade(selected);
    return true;
  };
}

const cards = [...catalog.querySelectorAll(".card")].map(collectionCard);
function render(resetSelection = false) {
  const visible = cards.map(renderCard => renderCard(resetSelection));
  empty.hidden = visible.some(Boolean);
  // a shelf heading goes when the colour filter leaves nothing under it
  for (const heading of catalog.querySelectorAll(".card-group")) {
    let next = heading.nextElementSibling, shown = false;
    while (next && next.classList.contains("card")) { shown ||= !next.hidden; next = next.nextElementSibling; }
    heading.hidden = !shown;
  }
}

color.value = [...color.options].some(option => option.value === params.get("color")) ? params.get("color") : "";
filters.addEventListener("submit", event => event.preventDefault());
filters.addEventListener("change", () => {
  const url = new URL(location.href);
  if (color.value) url.searchParams.set("color", color.value);
  else url.searchParams.delete("color");
  if (stock.checked) url.searchParams.set("stock", "1");
  else url.searchParams.delete("stock");
  history.replaceState(null, "", url);
  render(true);
});

render();
catalogState.then(state => {
  shadeUpdates = state.shades || {};
  if (state.sampleEndpoint || Object.keys(shadeUpdates).length) {
    stock.closest("label").hidden = false;
    stock.checked = params.get("stock") === "1";
  }
  render();
});
