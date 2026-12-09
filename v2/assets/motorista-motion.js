/* MotoristaOPS Motion System — native-first, local-only, progressive enhancement. */
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector("#inicio.hero");
  const stage = hero?.querySelector(".v04-stage");
  const heading = hero?.querySelector(".hero-copy h1");
  const revealTargets = [
    ...document.querySelectorAll(
      "#servicos .section-heading h2, #veiculos .fleet-intro h2, #avaliacoes .section-heading h2, #duvidas .section-heading h2",
    ),
  ];

  const api = {
    version: "2026.12.09",
    supportsViewTransitions: typeof document.startViewTransition === "function",
    smoothScroll: "native",
    pin: "hero-stage",
    maskRevealCount: revealTargets.length,
  };
  window.MotoristaMotion = Object.freeze(api);

  if (reduced.matches) return;

  document.documentElement.classList.add("mops-motion-ready");

  // 1. Keep native wheel/trackpad/touch physics; smooth only deliberate in-page navigation.
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href^='#']");
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    let target;
    try { target = document.querySelector(decodeURIComponent(hash)); } catch { return; }
    if (!target) return;
    event.preventDefault();

    const current = [...document.querySelectorAll("main > section")].find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= innerHeight * 0.45 && rect.bottom > innerHeight * 0.45;
    });
    const top = target.getBoundingClientRect().top + scrollY - 88;

    // 5. A section-to-section View Transition is progressive; native smooth scroll is fallback.
    if (api.supportsViewTransitions && current && current !== target) {
      current.classList.add("mops-view-active");
      const transition = document.startViewTransition(() => {
        current.classList.remove("mops-view-active");
        target.classList.add("mops-view-active");
        history.pushState(null, "", hash);
        scrollTo({ top, behavior: "instant" });
      });
      transition.finished.finally(() => target.classList.remove("mops-view-active"));
      return;
    }
    history.pushState(null, "", hash);
    scrollTo({ top, behavior: "smooth" });
  });

  // 2. Text reveal by mask. The original text nodes and translation hooks remain untouched.
  if ("IntersectionObserver" in window) {
    const revealTargetsBySentinel = new Map();
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = revealTargetsBySentinel.get(entry.target);
        if (target) target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
        revealTargetsBySentinel.delete(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 8% 0px" });
    revealTargets.forEach((element) => {
      element.classList.add("mops-mask-reveal");
      // Observe the unclipped parent: observing a fully masked heading can report zero intersection.
      const sentinel = element.parentElement || element;
      revealTargetsBySentinel.set(sentinel, element);
      revealObserver.observe(sentinel);
    });
  } else {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
  }

  // Scroll-position fallback also covers browsers with partial IntersectionObserver clipping behavior.
  let revealFrame = 0;
  const revealVisibleHeadings = () => {
    revealFrame = 0;
    revealTargets.forEach((element) => {
      if (element.classList.contains("is-visible")) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < innerHeight * 1.15 && rect.bottom > 0) {
        element.classList.add("is-visible");
      }
    });
  };
  const scheduleRevealCheck = () => {
    if (revealFrame) return;
    revealFrame = requestAnimationFrame(revealVisibleHeadings);
  };
  addEventListener("scroll", scheduleRevealCheck, { passive: true });
  addEventListener("resize", scheduleRevealCheck, { passive: true });
  revealVisibleHeadings();

  // The Hero headline reveals by line, without rebuilding or replacing translated text.
  if (heading) {
    const lines = [...heading.children].filter((element) => element.matches("span"));
    lines.forEach((line, index) => {
      line.classList.add("mops-hero-line");
      requestAnimationFrame(() => {
        window.setTimeout(() => line.classList.add("is-visible"), 120 + index * 180);
      });
    });
  }

  // 3. A restrained pointer parallax adds depth; app.js supplies the scroll-driven photo movement.
  if (stage && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let frame = 0;
    let pointX = 0;
    let pointY = 0;
    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();
      pointX = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      pointY = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        hero.style.setProperty("--mops-hero-pointer-x", pointX.toFixed(2) + "px");
        hero.style.setProperty("--mops-hero-pointer-y", pointY.toFixed(2) + "px");
      });
    }, { passive: true });
    stage.addEventListener("pointerleave", () => {
      hero.style.setProperty("--mops-hero-pointer-x", "0px");
      hero.style.setProperty("--mops-hero-pointer-y", "0px");
    }, { passive: true });
  }

  // 4. The Hero stage stays pinned while the photo and headline progress through one short scene.
  addEventListener("popstate", () => {
    const target = location.hash ? document.querySelector(decodeURIComponent(location.hash)) : null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    else scrollTo({ top: 0, behavior: "smooth" });
  });

  if (hero && matchMedia("(min-width: 901px)").matches) {
    let frame = 0;
    const updatePinState = () => {
      frame = 0;
      const distance = Math.max(1, hero.offsetHeight - innerHeight);
      const progress = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / distance));
      hero.classList.toggle("mops-pin-passed", progress > 0.18);
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(updatePinState);
    };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule, { passive: true });
    updatePinState();
  }
})();
