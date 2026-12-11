/** Progressive V3 Apple-Grade Behavior: unified carousels, WhatsApp guard, i18n. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const { copy } = window.MOPS_CONTENT;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const menu = $(".mobile-menu"),
    burger = $(".burger");
  const langs = ["pt", "en", "es"],
    langCodes = ["pt-BR", "en", "es"];
  let keyboard = false;
  const motion = () => !reduced.matches && !keyboard;

  function closeMenu() {
    if (!menu || !burger) return;
    menu.hidden = true;
    burger.setAttribute("aria-expanded", "false");
  }
  if (burger && menu) {
    burger.addEventListener("click", () => {
      menu.hidden = !menu.hidden;
      burger.setAttribute("aria-expanded", String(!menu.hidden));
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  }

  addEventListener("keydown", (e) => {
    keyboard = true;
    document.documentElement.classList.add("v06-keyboard");
    if (e.key === "Escape") {
      if (menu && !menu.hidden) {
        closeMenu();
        burger?.focus();
      }
    }
  });
  addEventListener(
    "pointerdown",
    () => {
      keyboard = false;
      document.documentElement.classList.remove("v06-keyboard");
    },
    { passive: true },
  );
  matchMedia("(min-width:1061px)").addEventListener("change", (e) => {
    if (e.matches) closeMenu();
  });

  function translate(n) {
    document.documentElement.lang = langCodes[n];
    $$("[data-l]").forEach((el) => {
      const entry = copy[Number(el.dataset.l)];
      if (entry) el.textContent = entry[n];
    });
    $$("[data-lang]").forEach((el) =>
      el.setAttribute(
        "aria-pressed",
        String(langs.indexOf(el.dataset.lang) === n),
      ),
    );
    $$("[data-fleet-pt]").forEach((el) => {
      el.textContent = el.dataset[["fleetPt", "fleetEn", "fleetEs"][n]];
    });
    $$("[data-review]").forEach((b) =>
      b.setAttribute(
        "aria-label",
        Number(b.dataset.review) > 0
          ? ["Próxima avaliação", "Next review", "Siguiente reseña"][n]
          : ["Avaliação anterior", "Previous review", "Reseña anterior"][n],
      ),
    );
    const fleetPrev = $("[data-fleet-prev]"),
      fleetNext = $("[data-fleet-next]");
    if (fleetPrev) fleetPrev.setAttribute("aria-label", ["Categoria anterior", "Previous category", "Categoría anterior"][n]);
    if (fleetNext) fleetNext.setAttribute("aria-label", ["Próxima categoria", "Next category", "Siguiente categoría"][n]);
  }
  $$("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => translate(langs.indexOf(b.dataset.lang))),
  );

  // Unified Carousel Engine: shared horizontal scroll-snap, progress fill, keyboard and pointer-drag for Services, Fleet and Reviews.
  function initUnifiedCarousel({ rail, cards, prev, next, output, progressFill }) {
    if (!rail || !cards.length) return { sync: () => {} };
    const fmt = (v) => String(v).padStart(2, "0");
    let frame = 0;

    const max = () => Math.max(0, rail.scrollWidth - rail.clientWidth);
    const offset = (card) =>
      card.getBoundingClientRect().left -
      rail.getBoundingClientRect().left +
      rail.scrollLeft -
      rail.clientLeft -
      parseFloat(getComputedStyle(rail).paddingLeft || "0");

    const currentIndex = () => {
      if (max() <= 2) return 0;
      if (rail.scrollLeft >= max() - 2) return cards.length - 1;
      return cards.reduce(
        (best, card, i) =>
          Math.abs(offset(card) - rail.scrollLeft) <
          Math.abs(offset(cards[best]) - rail.scrollLeft)
            ? i
            : best,
        0,
      );
    };

    const sync = () => {
      frame = 0;
      const idx = currentIndex();
      if (output) output.textContent = `${fmt(idx + 1)} / ${fmt(cards.length)}`;
      if (progressFill) {
        const ratio = cards.length > 0 ? (idx + 1) / cards.length : 1;
        progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = rail.scrollLeft >= max() - 2;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    const go = (i, forceInstant = false) => {
      const target = Math.max(0, Math.min(cards.length - 1, i));
      rail.scrollTo({
        left: Math.max(0, Math.min(max(), offset(cards[target]))),
        behavior: !motion() || forceInstant ? "instant" : "smooth",
      });
    };

    if (prev) {
      prev.addEventListener("click", () => {
        const target = cards.findLastIndex((card) => offset(card) < rail.scrollLeft - 2);
        go(target < 0 ? 0 : target, prev.matches(":focus-visible"));
      });
    }
    if (next) {
      next.addEventListener("click", () => {
        const target = cards.findIndex((card) => offset(card) > rail.scrollLeft + 2);
        go(target < 0 ? cards.length - 1 : target, next.matches(":focus-visible"));
      });
    }

    rail.addEventListener("scroll", schedule, { passive: true });
    rail.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Home" || event.key === "End") {
        go(event.key === "Home" ? 0 : cards.length - 1, true);
        return;
      }
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const idx =
        delta > 0
          ? cards.findIndex((card) => offset(card) > rail.scrollLeft + 2)
          : cards.findLastIndex((card) => offset(card) < rail.scrollLeft - 2);
      go(idx < 0 ? (delta > 0 ? cards.length - 1 : 0) : idx, true);
    });

    // Pointer-drag on mouse with 8px hysteresis (never eats normal card clicks).
    let dragging = false,
      dragMoved = false,
      startX = 0,
      startScroll = 0;
    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
    });
    addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!dragMoved && Math.abs(dx) > 8) {
        dragMoved = true;
        rail.classList.add("mops-is-dragging");
      }
      if (dragMoved) rail.scrollLeft = startScroll - dx;
    }, { passive: true });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove("mops-is-dragging");
      if (dragMoved) setTimeout(() => { dragMoved = false; }, 60);
    };
    addEventListener("pointerup", endDrag);
    addEventListener("pointercancel", endDrag);
    rail.addEventListener("click", (e) => {
      if (dragMoved) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(rail);
    sync();
    return { sync };
  }

  // 1. Services Carousel (#servicos)
  initUnifiedCarousel({
    rail: $("#srail"),
    cards: $$("#srail > [data-service-slide]"),
    prev: $("[data-services-prev]"),
    next: $("[data-services-next]"),
    output: $("[data-services-position]"),
    progressFill: $("[data-services-progress]"),
  });
  const svcControls = $("[data-services-controls]");
  if (svcControls) svcControls.hidden = false;

  // Keep WhatsApp service links & labels synced with active language
  const serviceLanguage = () => {
    const lang = document.documentElement.lang.slice(0, 2);
    const labels =
      {
        pt: ["Serviço anterior", "Próximo serviço", "Carrossel de serviços"],
        en: ["Previous service", "Next service", "Services carousel"],
        es: ["Servicio anterior", "Siguiente servicio", "Carrusel de servicios"],
      }[lang] || ["Serviço anterior", "Próximo serviço", "Carrossel de serviços"];
    const section = $("#servicos");
    if (!section?.querySelector("[data-services-rail]")) return;
    ["[data-services-prev]", "[data-services-next]", "[data-services-rail]"].forEach((s, i) =>
      section.querySelector(s)?.setAttribute("aria-label", labels[i])
    );
    const intro =
      {
        pt: "Olá, MotoristaOPS! Gostaria de consultar o serviço: ",
        en: "Hello, MotoristaOPS! I would like to enquire about: ",
        es: "¡Hola, MotoristaOPS! Me gustaría consultar el servicio: ",
      }[lang] || "Olá, MotoristaOPS! Gostaria de consultar o serviço: ";
    section.querySelectorAll("[data-service-slide]").forEach((card) => {
      const title = card.querySelector("h3")?.textContent.trim();
      if (title) {
        card.href = `https://wa.me/5511988329725?text=${encodeURIComponent(intro + title + ".")}`;
      }
    });
  };
  new MutationObserver(serviceLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  serviceLanguage();

  // 2. Fleet Carousel (#veiculos)
  initUnifiedCarousel({
    rail: $("#vrail"),
    cards: $$("#vrail > [data-fleet-card]"),
    prev: $("[data-fleet-prev]"),
    next: $("[data-fleet-next]"),
    output: $("[data-fleet-position]"),
    progressFill: $("[data-fleet-progress]"),
  });
  const fleetControls = $(".fleet-carousel-controls");
  if (fleetControls) fleetControls.hidden = false;

  // 3. Reviews Carousel (#avaliacoes)
  const reviewsApi = initUnifiedCarousel({
    rail: $(".review-track"),
    cards: $$(".review-track .quote"),
    prev: $('[data-review="-1"]'),
    next: $('[data-review="1"]'),
    output: $("[data-review-position]"),
    progressFill: $("[data-review-progress]"),
  });

  // Operator explicit decision (RC-20261211-005): floating WhatsApp stays permanently visible at bottom-right and never hides.
  const floatingContact = $(".wa-float");
  if (floatingContact) {
    floatingContact.classList.remove("is-hidden");
    floatingContact.removeAttribute("aria-hidden");
    floatingContact.tabIndex = 0;
  }

  // Hero & Reviews subtle scroll parallax + sticky nav state
  const hero = $(".v04-stage"),
    heroImage = $(".hero-bg"),
    reviews = $(".reviews"),
    reviewImage = $(".v06-scene img"),
    head = $(".v04-head");
  let pending = 0;
  function paint() {
    pending = 0;
    const h = hero.getBoundingClientRect(),
      pin = $(".hero.v04-hero").getBoundingClientRect(),
      r = reviews.getBoundingClientRect(),
      height = innerHeight;
    head.classList.toggle("v04-scrolled", scrollY > 40);
    if (reduced.matches) {
      heroImage.style.removeProperty("--mops-hero-y");
      heroImage.style.removeProperty("--mops-hero-scale");
      reviewImage.style.transform = "none";
      hero.style.setProperty("--mops-pin-progress", "0");
      return;
    }
    const pinDistance = Math.max(1, pin.height - height);
    const pinProgress = Math.max(0, Math.min(1, -pin.top / pinDistance));
    hero.style.setProperty("--mops-pin-progress", pinProgress.toFixed(4));
    const heroOffset = -24 + pinProgress * 48;
    const heroScale = 1.075 + pinProgress * 0.055;
    if (h.bottom >= 0 && h.top <= height) {
      heroImage.style.setProperty("--mops-hero-y", `${heroOffset.toFixed(2)}px`);
      heroImage.style.setProperty("--mops-hero-scale", heroScale.toFixed(4));
    }
    if (r.bottom >= 0 && r.top <= height) {
      const reviewOffset = Math.max(
        -32,
        Math.min(
          32,
          ((height / 2 - r.top - r.height / 2) / (height + r.height)) * 64,
        ),
      );
      reviewImage.style.transform = `translate3d(0,${reviewOffset.toFixed(2)}px,0)`;
    }
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(paint);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", () => {
    schedule();
    reviewsApi.sync();
  });
  reduced.addEventListener("change", schedule);
  translate(0);
  schedule();
  reviewsApi.sync();
})();
