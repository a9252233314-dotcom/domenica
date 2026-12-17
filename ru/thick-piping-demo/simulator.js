"use strict";

const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
const zoneOptions = document.querySelector("#zone-options");
const form = document.querySelector("form");
const shadeVersion = "?v=3";

// Each family: its folder of rendered layers, its shade list and button label.
const families = [
  { folder: "yanki", label: "Yanki ", shades: window.yankiShades || [] },
  { folder: "monaco", label: "Monaco ", shades: window.monacoShades || [] },
];

function fabricForShade(code, folder = "yanki") {
  if (folder === "yanki") return code === "55-19" ? "yanki" : "yanki-" + code;
  return folder + "-" + code;
}

function initialize({ width, height, zones }) {
  const shadeFiles = new Map();
  const fullImages = new Map([...preview.querySelectorAll("[data-full-fabric]")]
    .map(img => [img.dataset.fullFabric, img]));
  const overlays = new Map();
  const pending = new WeakMap();
  const zoneButtons = new Map();
  let visible = [];
  let revision = 0;
  let selected = "all";

  function makeImage(className, src) {
    const img = document.createElement("img");
    img.className = className;
    img.alt = "";
    img.hidden = true;
    img.dataset.src = src;
    preview.append(img);
    return img;
  }

  for (const { folder, label, shades } of families) {
    const grid = document.querySelector("#" + folder + "-options .shade-grid");
    if (!grid) continue;
    for (const code of shades) {
      const fabric = fabricForShade(code, folder);
      const base = folder + "/" + code + "/";
      shadeFiles.set(fabric, base);
      const img = makeImage("base full-fabric", base + "sofa.webp" + shadeVersion);
      img.dataset.fullFabric = fabric;
      img.width = width;
      img.height = height;
      fullImages.set(fabric, img);

      const button = document.createElement("button");
      button.type = "button";
      button.dataset.fabric = fabric;
      button.setAttribute("aria-label", label + code);
      const swatch = document.createElement("img");
      swatch.alt = "";
      swatch.width = 72;
      swatch.height = 30;
      swatch.src = base + "swatch.webp";
      button.append(swatch, code);
      grid.append(button);
    }
  }

  const fabricButtons = [...form.querySelectorAll("[data-fabric]")];
  const parameters = new URLSearchParams(location.search);
  const requested = parameters.get("fabric");
  const color = parameters.get("color");
  const family = families.find(item => item.folder === requested);
  const initial = family && family.shades.includes(color) ? fabricForShade(color, family.folder)
    : requested === "yanki-55-19" ? "yanki" : requested;
  const fabricByZone = new Map(zones.map(zone => [
    zone.id, fullImages.has(initial) ? initial : "linen"
  ]));

  function overlayFor(zone, fabric) {
    const key = fabric + "/" + zone.id;
    if (overlays.has(key)) return overlays.get(key);

    let path;
    if (fabric === "check") {
      const version = new URL(fullImages.get(fabric).dataset.src, location.href).search;
      path = zone.id + ".png" + version;
    } else {
      path = shadeFiles.get(fabric) + zone.id + ".webp" + shadeVersion;
    }
    const img = makeImage("overlay", path);
    img.style.left = (100 * zone.x / width) + "%";
    img.style.top = (100 * zone.y / height) + "%";
    img.style.width = (100 * zone.width / width) + "%";
    img.style.height = (100 * zone.height / height) + "%";
    overlays.set(key, img);
    return img;
  }

  function loadImage(img) {
    if (pending.has(img)) return pending.get(img);
    img.src = img.dataset.src;
    const loading = img.decode().catch(error => {
      img.removeAttribute("src");
      throw error;
    }).finally(() => pending.delete(img));
    pending.set(img, loading);
    return loading;
  }

  function setStatus(message, isLoading = false) {
    status.textContent = message;
    status.toggleAttribute("data-loading", isLoading);
    preview.setAttribute("aria-busy", String(isLoading));
  }

  function showImages(images) {
    for (const img of visible) img.hidden = true;
    for (const img of images) img.hidden = false;
    visible = images;
    setStatus("");
  }

  function updateControls() {
    for (const [id, button] of zoneButtons) {
      button.setAttribute("aria-pressed", String(id === selected));
    }
    for (const button of fabricButtons) {
      const fabric = button.dataset.fabric;
      const pressed = selected === "all"
        ? [...fabricByZone.values()].every(value => value === fabric)
        : fabricByZone.get(selected) === fabric;
      button.setAttribute("aria-pressed", String(pressed));
    }
  }

  function update() {
    updateControls();
    const current = ++revision;
    const [first, ...rest] = fabricByZone.values();
    const uniform = rest.every(value => value === first);
    const images = uniform
      ? (first === "linen" ? [] : [fullImages.get(first)])
      : zones.filter(zone => fabricByZone.get(zone.id) !== "linen")
        .map(zone => overlayFor(zone, fabricByZone.get(zone.id)));
    const missing = images.filter(img => !img.complete || !img.naturalWidth);

    if (!missing.length) {
      showImages(images);
      return;
    }
    setStatus("Ткань загружается…", true);
    Promise.all(missing.map(loadImage)).then(() => {
      if (current === revision) showImages(images);
    }).catch(() => {
      if (current === revision) setStatus("Не удалось загрузить ткань. Нажми на этот оттенок ещё раз.");
    });
  }

  for (const zone of [{ id: "all", label: "Весь диван" }, ...zones]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = zone.label;
    button.addEventListener("click", () => {
      selected = zone.id;
      updateControls();
    });
    zoneOptions.append(button);
    zoneButtons.set(zone.id, button);
  }

  for (const button of fabricButtons) {
    button.addEventListener("click", () => {
      const fabric = button.dataset.fabric;
      const ids = selected === "all" ? fabricByZone.keys() : [selected];
      for (const id of ids) fabricByZone.set(id, fabric);
      update();
    });
  }

  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const id of fabricByZone.keys()) fabricByZone.set(id, "linen");
    selected = "all";
    update();
  });

  document.querySelector("#linen").addEventListener("error", () => {
    setStatus("Не загрузился базовый кадр дивана.");
  });
  update();
}

if (window.sceneData && window.yankiShades) {
  initialize(window.sceneData);
} else {
  for (const button of form.querySelectorAll("button")) button.disabled = true;
  status.textContent = "Не удалось загрузить зоны обивки или палитру.";
}
