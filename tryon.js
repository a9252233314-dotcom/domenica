// Live try-on in the catalogue: a tap on a sample reupholsters the sofa with a seam sweeping across.
// Until the visitor touches it, the block cycles through the samples by itself, only while it is on screen.
const block = document.querySelector("[data-tryon]");

if (block) {
  const photo = block.querySelector(".tryon-photo");
  const seam = block.querySelector(".tryon-seam");
  const tag = block.querySelector(".tryon-tag");
  const button = block.querySelector(".tryon-btn");
  const progress = block.querySelector(".tryon-progress");
  const swatches = [...block.querySelectorAll(".tryon-swatches button")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STEP = 3400;
  const frames = new Map([[swatches[0].dataset.src, photo.querySelector(".tryon-frame")]]);
  let current = 0, timer = 0, auto = !still, visible = false, busy = false;

  const frameFor = src => {
    if (!frames.has(src)) {
      const image = new Image();
      image.className = "tryon-frame";
      image.decoding = "async";
      image.src = src;
      image.width = 1200;
      image.height = 688;
      image.alt = "";
      frames.set(src, image);
    }
    return frames.get(src);
  };

  const link = swatch => {
    const url = new URL(button.href, location.href);
    url.searchParams.set("fabric", swatch.dataset.fabric);
    url.searchParams.set("color", swatch.dataset.color);
    button.href = photo.href = url.pathname + url.search;
  };

  async function choose(index) {
    if (index === current || busy) return;
    busy = true;
    const swatch = swatches[index];
    const next = frameFor(swatch.dataset.src);
    const previous = frames.get(swatches[current].dataset.src);
    try { await next.decode(); } catch { busy = false; return; }
    swatches.forEach((item, i) => item.setAttribute("aria-pressed", String(i === index)));
    next.alt = previous.alt.replace(swatches[current].dataset.name, swatch.dataset.name);
    previous.alt = "";
    photo.insertBefore(next, seam);
    next.classList.remove("is-on", "is-in");
    void next.offsetWidth;                            // start the sweep from the left edge every time
    next.classList.add("is-on", "is-in");
    if (!still) { seam.classList.remove("go"); void seam.offsetWidth; seam.classList.add("go"); }
    tag.classList.add("swap");
    setTimeout(() => {
      tag.querySelector("i").style.backgroundImage = `url('${swatch.querySelector("img").src}')`;
      tag.querySelector("b").textContent = swatch.dataset.name;
      tag.querySelector("small").textContent = swatch.dataset.kind;
      tag.classList.remove("swap");
    }, still ? 0 : 260);
    setTimeout(() => {
      previous.classList.remove("is-on");
      if (previous.isConnected && previous !== next) previous.remove();
      next.classList.remove("is-in");
      busy = false;
    }, still ? 0 : 950);
    current = index;
    link(swatch);
  }

  function tick() {
    clearTimeout(timer);
    progress.classList.remove("run");
    if (!auto || !visible) return;
    void progress.offsetWidth;
    progress.classList.add("run");
    timer = setTimeout(async () => { await choose((current + 1) % swatches.length); tick(); }, STEP);
  }

  function takeOver() {
    if (!auto) return;
    auto = false;
    block.classList.add("manual");
    tick();
  }

  swatches.forEach((swatch, index) => {
    swatch.addEventListener("click", () => { takeOver(); choose(index); });
    swatch.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") frameFor(swatch.dataset.src); });
  });
  block.querySelector(".tryon-swatches").addEventListener("keydown", event => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (current + step + swatches.length) % swatches.length;
    takeOver();
    choose(index);
    swatches[index].focus();
  });

  // the next pictures are small: fetch them once the page is calm
  const warm = () => swatches.slice(1).forEach(swatch => frameFor(swatch.dataset.src));
  if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 2500 });
  else setTimeout(warm, 1200);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) block.classList.add("seen");
    tick();
  }, { threshold: 0.35 }).observe(block);
  if (still) block.classList.add("manual");
}
