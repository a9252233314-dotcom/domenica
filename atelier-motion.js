const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Contents stay visible if scripts or intersection observers are unavailable.
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("entered-view");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".palette-head, .sample, .facts dl, .fabric-catalog .card, .details > div")
    .forEach(element => observer.observe(element));
}

// Animate the actual loaded shade; rapid selections can skip intermediate files.
for (const photo of document.querySelectorAll(".card-photo img, .viewer img")) {
  let previous = photo.src;
  let fade;
  photo.addEventListener("load", () => {
    const source = photo.currentSrc;
    if (!source || source === previous) return;
    previous = source;
    fade?.cancel();
    if (!reducedMotion.matches) {
      fade = photo.animate([{ opacity: 0.68 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
    }
  });
  reducedMotion.addEventListener("change", () => fade?.cancel());
}

function enableWeaveZoom(photo) {
  const labels = {
    hy: "Մեծացնել գործվածքի հյուսվածքը",
    ru: "Увеличение фактуры ткани",
    en: "Magnify fabric texture"
  };
  const button = document.createElement("button");
  button.type = "button";
  button.className = "weave-zoom";
  button.setAttribute("aria-label", labels[document.documentElement.lang] || labels.en);
  button.setAttribute("aria-pressed", "false");
  photo.before(button);
  button.append(photo);

  function centerOn(clientX, clientY) {
    const rect = button.getBoundingClientRect();
    button.style.setProperty("--zoom-x", (clientX - rect.left) / rect.width * 100 + "%");
    button.style.setProperty("--zoom-y", (clientY - rect.top) / rect.height * 100 + "%");
  }
  button.addEventListener("click", event => {
    const zoomIn = button.getAttribute("aria-pressed") !== "true";
    if (zoomIn && event.detail) centerOn(event.clientX, event.clientY);
    if (zoomIn && !event.detail) {
      button.style.removeProperty("--zoom-x");
      button.style.removeProperty("--zoom-y");
    }
    button.setAttribute("aria-pressed", String(zoomIn));
  });
  button.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse" && button.getAttribute("aria-pressed") === "true") {
      centerOn(event.clientX, event.clientY);
    }
  });
  button.addEventListener("keydown", event => {
    if (event.key === "Escape") button.setAttribute("aria-pressed", "false");
  });
}

const productPhoto = document.querySelector(".product .viewer img");
if (productPhoto && !productPhoto.closest('[data-collection="yanki"]')) enableWeaveZoom(productPhoto);
