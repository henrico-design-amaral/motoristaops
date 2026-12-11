/* MotoristaOPS Motion System V3 — Progressive storytelling, magnetic CTA, cursor spotlight, tilt card & custom cursor. */
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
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

  // 1. Native smooth in-page anchor navigation with progressive View Transition.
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
    const top = target.getBoundingClientRect().top + scrollY - 84;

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

  // 2. Hero headline fast line reveal
  if (heading) {
    const lines = [...heading.children].filter((element) => element.matches("span"));
    lines.forEach((line, index) => {
      line.classList.add("mops-hero-line");
      requestAnimationFrame(() => {
        window.setTimeout(() => line.classList.add("is-visible"), 60 + index * 130);
      });
    });
  }

  // 3. Storytelling Scroll Reveal: sequential section chapter cadence (kicker -> title -> lead -> rail/items)
  const storyNodes = [];
  document.querySelectorAll("main > section:not(.hero)").forEach((section) => {
    const kicker = section.querySelector(".kicker");
    const h2 = section.querySelector(".section-heading h2");
    const lead = section.querySelector(".section-lead");
    const controls = section.querySelector(".mops-carousel-bar");
    const steps = [...section.querySelectorAll(".steps-grid > li")];
    const closingItems = section.id === "agendar" ? [...section.querySelectorAll(".closing-cta-inner > .v04-hero-cta")] : [];
    [kicker, h2, lead, controls, ...steps, ...closingItems].filter(Boolean).forEach((el, idx) => {
      el.setAttribute("data-reveal", "");
      el.style.setProperty("--reveal-delay", `${Math.min(idx, 5) * 80}ms`);
      storyNodes.push(el);
    });
  });

  if ("IntersectionObserver" in window) {
    const storyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        storyObserver.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -24px 0px" });
    storyNodes.forEach((el) => storyObserver.observe(el));

    const maskSentinelMap = new Map();
    const maskObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = maskSentinelMap.get(entry.target);
        if (target) target.classList.add("is-visible");
        maskObserver.unobserve(entry.target);
        maskSentinelMap.delete(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 8% 0px" });
    revealTargets.forEach((element) => {
      element.classList.add("mops-mask-reveal");
      const sentinel = element.parentElement || element;
      maskSentinelMap.set(sentinel, element);
      maskObserver.observe(sentinel);
    });
  } else {
    storyNodes.forEach((el) => el.classList.add("is-revealed"));
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  let revealFrame = 0;
  const checkVisibleOnScroll = () => {
    revealFrame = 0;
    revealTargets.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 1.15) el.classList.add("is-visible");
    });
    storyNodes.forEach((el) => {
      if (el.classList.contains("is-revealed")) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 1.05) el.classList.add("is-revealed");
    });
  };
  const scheduleRevealCheck = () => {
    if (!revealFrame) revealFrame = requestAnimationFrame(checkVisibleOnScroll);
  };
  addEventListener("scroll", scheduleRevealCheck, { passive: true });
  addEventListener("resize", scheduleRevealCheck, { passive: true });
  checkVisibleOnScroll();

  // 4. Desktop Fine-Pointer Craft: Hero Parallax + Magnetic Buttons + Cursor Spotlight + Tilt Card + Subtle Custom Cursor
  if (finePointer.matches) {
    // 4a. Hero Parallax
    if (stage) {
      let frame = 0, pointX = 0, pointY = 0;
      stage.addEventListener("pointermove", (event) => {
        const rect = stage.getBoundingClientRect();
        pointX = ((event.clientX - rect.left) / rect.width - 0.5) * 5;
        pointY = ((event.clientY - rect.top) / rect.height - 0.5) * 3;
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

    // 4b. Magnetic Buttons (restrained <=3.5px pull so targets remain predictable)
    document.querySelectorAll(".v04-hero-cta, .v04-nav-contact").forEach((btn) => {
      let raf = 0;
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const tx = Math.max(-3.5, Math.min(3.5, (e.clientX - rect.left - rect.width / 2) * 0.11));
        const ty = Math.max(-3, Math.min(3, (e.clientY - rect.top - rect.height / 2) * 0.11));
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          btn.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        });
      }, { passive: true });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      }, { passive: true });
    });

    // 4c. Cursor Spotlight & Subdued Tilt Card (<=1.25deg)
    document.querySelectorAll("#srail > .card, #vrail > .fleet-card, #avaliacoes .quote").forEach((card) => {
      let raf = 0;
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const nx = (px / rect.width - 0.5) * 2;
        const ny = (py / rect.height - 0.5) * 2;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          card.style.setProperty("--spot-x", `${px.toFixed(1)}px`);
          card.style.setProperty("--spot-y", `${py.toFixed(1)}px`);
          card.style.transform = `perspective(1200px) rotateX(${(-ny * 1.25).toFixed(2)}deg) rotateY(${(nx * 1.25).toFixed(2)}deg) translateY(-1px)`;
        });
      }, { passive: true });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      }, { passive: true });
    });

    // 4d. Precision Custom Cursor Ring (keeps native system cursor intact)
    const cursor = document.createElement("div");
    cursor.className = "mops-cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursor);
    let cx = -100, cy = -100, tx = -100, ty = -100, active = false, cursorRaf = 0;

    const tickCursor = () => {
      cx += (tx - cx) * 0.13;
      cy += (ty - cy) * 0.13;
      const w = cursor.offsetWidth || 28;
      cursor.style.transform = `translate3d(${(cx - w / 2).toFixed(1)}px, ${(cy - w / 2).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) {
        cursorRaf = requestAnimationFrame(tickCursor);
      } else {
        cursorRaf = 0;
      }
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!active) {
        active = true;
        cx = tx;
        cy = ty;
        cursor.classList.add("is-active");
      }
      const target = e.target instanceof Element ? e.target : null;
      const isInteractive = !!target?.closest("a, button, summary");
      const isDrag = !!target?.closest(".review-track") && !isInteractive;
      cursor.classList.toggle("is-interactive", isInteractive);
      cursor.classList.toggle("is-drag", isDrag);
      if (!cursorRaf) cursorRaf = requestAnimationFrame(tickCursor);
    }, { passive: true });
    document.addEventListener("mouseleave", () => {
      active = false;
      cursor.classList.remove("is-active");
    });
  }

  // 5. Popstate + Hero Pin + Reading Progress bar
  addEventListener("popstate", () => {
    const target = location.hash ? document.querySelector(decodeURIComponent(location.hash)) : null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    else scrollTo({ top: 0, behavior: "smooth" });
  });

  {
    let frame = 0;
    const updateScrollState = () => {
      frame = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const scrollProgress = Math.max(0, Math.min(1, scrollY / maxScroll));
      document.documentElement.style.setProperty("--mops-scroll-progress", scrollProgress.toFixed(4));
      if (hero && matchMedia("(min-width: 901px)").matches) {
        const distance = Math.max(1, hero.offsetHeight - innerHeight);
        const progress = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / distance));
        hero.classList.toggle("mops-pin-passed", progress > 0.18);
      }
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(updateScrollState);
    };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule, { passive: true });
    updateScrollState();
  }
})();
