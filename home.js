/* Domenica home: hero swatches (tap, drag onto the sofa, automatic tour), ribbon that
   speeds up with scrolling, tilting collection cards, fabric/leather slider, texture loupe,
   counters and reveals. Everything works without motion when the visitor asks for less. */
(() => {
  window.__home = true;
  const root = document.documentElement;
  root.classList.add("h-js");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lang = root.lang || "ru";

  /* ---------- scroll progress thread ---------- */
  const progress = document.querySelector(".h-progress");
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    progress?.style.setProperty("--progress", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      reveal.unobserve(entry.target);
      entry.target.querySelectorAll?.("[data-count]").forEach(count);
      if (entry.target.matches("[data-count]")) count(entry.target);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("[data-reveal]").forEach(el => reveal.observe(el));

  function count(el) {
    const end = Number(el.dataset.count);
    if (calm || !end) return;
    const start = performance.now(), time = 1400;
    const step = now => {
      const k = Math.min(1, (now - start) / time);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !calm) {
    document.querySelectorAll("[data-magnet]").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5) * 10 + "px");
        btn.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5) * 8 + "px");
      });
      btn.addEventListener("pointerleave", () => { btn.style.setProperty("--mx", "0px"); btn.style.setProperty("--my", "0px"); });
    });
  }

  /* ---------- hero: swatches dress the sofa ---------- */
  const stage = document.querySelector("[data-stage]");
  if (stage) {
    const sofa = stage.querySelector(".h-sofa");
    const sofaLink = stage.querySelector("[data-sofa-link]");
    const fabricLink = stage.querySelector("[data-fabric-link]");
    const chips = [...stage.querySelectorAll(".h-chip")];
    let current = chips.find(c => c.getAttribute("aria-pressed") === "true") || chips[0];
    let busy = null;
    const cache = new Map();
    const load = url => {
      if (!cache.has(url)) {
        const img = new Image();
        img.decoding = "async";
        img.src = url;
        cache.set(url, img.decode().catch(() => {}).then(() => img));
      }
      return cache.get(url);
    };

    const dress = async (chip, x, y) => {
      if (chip === current && !busy) return;
      current = chip;
      chips.forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
      const url = chip.dataset.sofa;
      const title = chip.dataset.name + (chip.dataset.name.startsWith("MeterYard") ? "-" : " ") + chip.dataset.label;
      sofaLink.href = `/${lang}/simulator/?fabric=${chip.dataset.slug}&color=${encodeURIComponent(chip.dataset.code)}`;
      fabricLink.href = `/${lang}/fabric/${chip.dataset.slug}/?color=${encodeURIComponent(chip.dataset.code)}`;
      const name = fabricLink.querySelector("b"), kind = fabricLink.querySelector("span");
      if (!calm) {
        name.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-60%)", opacity: 0 }], { duration: 180, easing: "ease-in" })
          .finished.then(() => {
            name.textContent = title; kind.textContent = chip.dataset.kind;
            name.animate([{ transform: "translateY(60%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
          });
      } else { name.textContent = title; kind.textContent = chip.dataset.kind; }
      const token = {};
      busy = token;
      await load(url);
      if (busy !== token) return;
      if (calm) { sofa.src = url; sofa.alt = title; busy = null; return; }
      // the new fabric spreads from the swatch like a drop of dye
      const r = stage.getBoundingClientRect();
      const cr = chip.getBoundingClientRect();
      const ox = x ?? cr.left + cr.width / 2, oy = y ?? cr.top + cr.height / 2;
      const px = ((ox - r.left) / r.width * 100).toFixed(1), py = ((oy - r.top) / r.height * 100).toFixed(1);
      const next = sofa.cloneNode();
      next.className = "h-sofa-next";
      next.removeAttribute("fetchpriority");
      next.src = url;
      sofa.parentNode.append(next);
      const anim = next.animate(
        [{ clipPath: `circle(0% at ${px}% ${py}%)` }, { clipPath: `circle(150% at ${px}% ${py}%)` }],
        { duration: 1100, easing: "cubic-bezier(.7,0,.2,1)" });
      await anim.finished.catch(() => {});
      sofa.src = url; sofa.alt = title;
      await sofa.decode().catch(() => {});
      next.remove();
      if (busy === token) busy = null;
    };

    // automatic tour until the visitor touches a swatch
    const TOUR = 5000;
    stage.style.setProperty("--tour", TOUR + "ms");
    let timer = null, visible = true;
    const stopTour = () => { clearTimeout(timer); timer = null; stage.removeAttribute("data-touring"); };
    const tick = () => {
      if (!visible || document.hidden) { timer = setTimeout(tick, TOUR); return; }
      const next = chips[(chips.indexOf(current) + 1) % chips.length];
      load(next.dataset.sofa);
      dress(next);
      // restart the thread under the new swatch
      stage.removeAttribute("data-touring"); void stage.offsetWidth; stage.setAttribute("data-touring", "");
      timer = setTimeout(tick, TOUR);
    };
    if (!calm) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .3 }).observe(stage);
      stage.setAttribute("data-touring", "");
      timer = setTimeout(tick, TOUR);
      // warm the next frames once the page has settled
      const warm = () => chips.forEach((c, i) => setTimeout(() => load(c.dataset.sofa), i * 400));
      "requestIdleCallback" in window ? requestIdleCallback(warm, { timeout: 2500 }) : setTimeout(warm, 1500);
    }

    // tap or drag a swatch onto the sofa
    chips.forEach(chip => {
      chip.addEventListener("pointerenter", () => load(chip.dataset.sofa));
      chip.addEventListener("pointerdown", down => {
        if (down.button) return;
        stopTour();
        load(chip.dataset.sofa);
        try { chip.setPointerCapture(down.pointerId); } catch {}
        let ghost = null, lastX = down.clientX;
        const move = e => {
          if (!ghost && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 6) return;
          if (!ghost) {
            ghost = document.createElement("div");
            ghost.className = "h-ghost";
            ghost.append(chip.querySelector("img").cloneNode());
            document.body.append(ghost);
            stage.classList.add("h-drop-ready");
          }
          const tilt = Math.max(-18, Math.min(18, (e.clientX - lastX) * 1.5));
          lastX = e.clientX;
          ghost.style.setProperty("--x", e.clientX + "px");
          ghost.style.setProperty("--y", e.clientY + "px");
          ghost.style.setProperty("--r", tilt - 6 + "deg");
        };
        const up = e => {
          chip.removeEventListener("pointermove", move);
          chip.removeEventListener("pointerup", up);
          chip.removeEventListener("pointercancel", up);
          stage.classList.remove("h-drop-ready");
          if (!ghost) { if (e.type === "pointerup") dress(chip); return; }
          const r = stage.getBoundingClientRect();
          const inside = e.type === "pointerup" && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
          const g = ghost;
          if (inside) {
            dress(chip, e.clientX, e.clientY);
            g.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .2 }], { duration: 260, easing: "ease-in" }).finished.then(() => g.remove());
          } else {
            const cr = chip.getBoundingClientRect();
            g.animate([{}, { transform: `translate(${cr.left + cr.width / 2}px, ${cr.top + cr.height / 2}px) rotate(0) scale(.6)`, opacity: .4 }],
              { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }).finished.then(() => g.remove());
          }
        };
        chip.addEventListener("pointermove", move);
        chip.addEventListener("pointerup", up);
        chip.addEventListener("pointercancel", up);
      });
      chip.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stopTour(); dress(chip); }
      });
    });
  }

  /* ---------- ribbon: runs faster while the page scrolls ---------- */
  const track = document.querySelector(".h-ribbon-track");
  if (track && !calm) {
    const run = track.getAnimations()[0];
    let last = scrollY, speed = 1;
    const loop = () => {
      const v = Math.abs(scrollY - last);
      last = scrollY;
      speed += (1 + Math.min(v / 6, 5) - speed) * .08;
      if (run) run.playbackRate = speed;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- collection cards: tilt, sheen, sofa peek ---------- */
  document.querySelectorAll("[data-tilt]").forEach(card => {
    const peek = card.querySelector(".h-card-sofa");
    const wake = () => { if (peek && !peek.getAttribute("src")) peek.src = peek.dataset.src; };
    card.addEventListener("pointerenter", wake);
    card.addEventListener("focus", wake);
    if (!fine || calm) return;
    const media = card.querySelector(".h-card-media");
    card.addEventListener("pointermove", e => {
      const r = media.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", (x - .5) * 10 + "deg");
      card.style.setProperty("--rx", (.5 - y) * 8 + "deg");
      card.style.setProperty("--mx", x * 100 + "%");
      card.style.setProperty("--my", y * 100 + "%");
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  /* ---------- MeterYard panels: the one under the pointer opens ---------- */
  const panels = document.querySelectorAll(".h-my-panel");
  const openPanel = panel => panels.forEach(p => p.classList.toggle("is-open", p === panel));
  panels.forEach(panel => {
    panel.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") openPanel(panel); });
    panel.addEventListener("focus", () => { if (panel.matches(":focus-visible")) openPanel(panel); });
    // by finger the first tap opens the panel, the second follows the link
    panel.addEventListener("click", e => {
      if (panel.classList.contains("is-open") || matchMedia("(max-width: 1100px)").matches) return;
      e.preventDefault();
      openPanel(panel);
    });
  });

  /* ---------- fabric or leather ---------- */
  const compare = document.querySelector("[data-compare]");
  if (compare) {
    const input = compare.querySelector("input");
    const set = v => compare.style.setProperty("--pos", v + "%");
    input.addEventListener("input", () => set(input.value));
    let shown = false;
    if (!calm) new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting || shown) return;
      shown = true; o.disconnect();
      // a short sway shows that the line moves
      const t0 = performance.now();
      const sway = now => {
        const k = (now - t0) / 1800;
        if (k >= 1 || input.dataset.touched) { if (!input.dataset.touched) set(input.value = 50); return; }
        set((50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k)).toFixed(2));
        requestAnimationFrame(sway);
      };
      setTimeout(() => requestAnimationFrame(sway), 700);
    }, { threshold: .5 }).observe(compare);
    input.addEventListener("pointerdown", () => { input.dataset.touched = "1"; });
    // the range follows the finger or cursor, not only the knob
    input.addEventListener("pointermove", e => {
      if (!e.buttons) return;
      const r = compare.getBoundingClientRect();
      const v = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
      input.value = v; set(v.toFixed(2));
    });
  }

  /* ---------- texture loupe ---------- */
  const loupe = document.querySelector("[data-loupe]");
  if (loupe) {
    const img = loupe.querySelector("img");
    const lens = loupe.querySelector(".h-loupe-lens");
    const caption = loupe.querySelector("figcaption");
    const ZOOM = 2.6;
    const look = (cx, cy) => {
      const r = loupe.getBoundingClientRect();
      const x = cx - r.left, y = cy - r.top;
      const size = lens.offsetWidth;
      lens.style.setProperty("--x", x + "px");
      lens.style.setProperty("--y", y + "px");
      lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      lens.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
      lens.style.backgroundPosition = `${-(x * ZOOM - size / 2)}px ${-(y * ZOOM - size / 2)}px`;
    };
    loupe.addEventListener("pointermove", e => { if (e.pointerType === "mouse") { look(e.clientX, e.clientY); loupe.classList.add("is-looking"); } });
    loupe.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") loupe.classList.remove("is-looking"); });
    let hide;
    loupe.addEventListener("click", e => {
      if (fine) return;
      look(e.clientX, e.clientY);
      loupe.classList.add("is-looking");
      clearTimeout(hide);
      hide = setTimeout(() => loupe.classList.remove("is-looking"), 2600);
    });
    document.querySelectorAll(".h-tex-tab").forEach(tab => tab.addEventListener("click", () => {
      document.querySelectorAll(".h-tex-tab").forEach(t => t.setAttribute("aria-pressed", String(t === tab)));
      const swap = () => { img.src = tab.dataset.image; img.alt = caption.textContent = tab.dataset.name; };
      if (calm) return swap();
      img.style.opacity = .2;
      const pre = new Image();
      pre.src = tab.dataset.image;
      pre.decode().catch(() => {}).then(() => { swap(); img.style.opacity = 1; });
    }));
  }
})();
