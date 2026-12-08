/** Progressive V06 behavior. Photography follows scroll; text and native scrolling stay stable. */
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
    menu.hidden = true;
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    burger.setAttribute("aria-expanded", String(!menu.hidden));
  });
  menu
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", closeMenu));
  addEventListener("keydown", (e) => {
    keyboard = true;
    document.documentElement.classList.add("v06-keyboard");
    if (e.key === "Escape" && !menu.hidden) {
      closeMenu();
      burger.focus();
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
      el.textContent = copy[Number(el.dataset.l)][n];
    });
    $$("[data-lang]").forEach((el) =>
      el.setAttribute(
        "aria-pressed",
        String(langs.indexOf(el.dataset.lang) === n),
      ),
    );
    $$("[data-fleet-pt]").forEach((el) => { el.textContent = el.dataset[["fleetPt","fleetEn","fleetEs"][n]]; });
    const fleetAriaKey = ["fleetAriaPt","fleetAriaEn","fleetAriaEs"][n];
    $$("[data-fleet-aria-pt]").forEach((el) => {
      const label = el.dataset[fleetAriaKey];
      if (label) el.setAttribute("aria-label", label);
    });
    $$("[data-review]").forEach((b) =>
      b.setAttribute(
        "aria-label",
        Number(b.dataset.review) > 0
          ? ["Próxima avaliação", "Next review", "Siguiente reseña"][n]
          : ["Avaliação anterior", "Previous review", "Reseña anterior"][n],
      ),
    );
  }
  $$("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => translate(langs.indexOf(b.dataset.lang))),
  );
  // Carousel: horizontal native scroll, without hiding reviews or requiring a timer.
  const rail = $(".review-track"),
    quotes = [...rail.querySelectorAll(".quote")],
    output = $(".ctrls output");
  function syncReview() {
    const box = rail.getBoundingClientRect();
    const index = quotes.reduce(
      (best, q, i) =>
        Math.abs(q.getBoundingClientRect().left - box.left) <
        Math.abs(quotes[best].getBoundingClientRect().left - box.left)
          ? i
          : best,
      0,
    );
    output.textContent = `${index + 1} / ${quotes.length}`;
  }
  $$("[data-review]").forEach((button) =>
    button.addEventListener("click", () => {
      const step =
        quotes[0].getBoundingClientRect().width +
        parseFloat(getComputedStyle(rail).gap);
      const max = rail.scrollWidth - rail.clientWidth;
      let next = rail.scrollLeft + Number(button.dataset.review) * step;
      if (next > max + 4) next = 0;
      if (next < -4) next = max;
      rail.scrollTo({ left: next, behavior: motion() ? "smooth" : "instant" });
    }),
  );
  rail.addEventListener("scroll", syncReview, { passive: true });


  // Fleet rail: native momentum scrolling, interruptible navigation and rAF feedback.
  const fleet = $("#vrail");
  if (fleet) {
    const items = [...fleet.querySelectorAll("[data-fleet-card]")];
    const display = $("[data-fleet-position]");
    const previous = $("[data-fleet-prev]");
    const next = $("[data-fleet-next]");
    let targetIndex = 0;
    let programmaticScroll = false;
    let scheduled = false;
    let settleTimer = 0;

    const nearestIndex = () => {
      const style = getComputedStyle(fleet);
      const inset = parseFloat(style.scrollPaddingInlineStart) || 0;
      const left = fleet.getBoundingClientRect().left + inset;
      return items.reduce((best, item, index) =>
        Math.abs(item.getBoundingClientRect().left - left) <
        Math.abs(items[best].getBoundingClientRect().left - left) ? index : best, 0);
    };
    const render = () => {
      display.textContent = String(targetIndex + 1).padStart(2, "0") + " / " + items.length;
      previous.disabled = targetIndex === 0;
      next.disabled = targetIndex === items.length - 1;
    };
    const finishScroll = () => {
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = 0;
      targetIndex = nearestIndex();
      programmaticScroll = false;
      render();
    };
    const scheduleSettleFallback = () => {
      if ("onscrollend" in fleet) return;
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(finishScroll, 180);
    };
    const goTo = (index) => {
      targetIndex = Math.max(0, Math.min(items.length - 1, index));
      programmaticScroll = true;
      render();
      const trackRect = fleet.getBoundingClientRect();
      const itemRect = items[targetIndex].getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(fleet).scrollPaddingInlineStart) || 0;
      const delta = itemRect.left - (trackRect.left + inset);
      const maxScroll = fleet.scrollWidth - fleet.clientWidth;
      const left = Math.max(0, Math.min(maxScroll, fleet.scrollLeft + delta));
      fleet.scrollTo({ left, behavior: motion() ? "smooth" : "auto" });
      scheduleSettleFallback();
    };
    const scheduleUpdate = () => {
      if (programmaticScroll || scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        targetIndex = nearestIndex();
        render();
      });
    };

    previous.addEventListener("click", () => goTo(targetIndex - 1));
    next.addEventListener("click", () => goTo(targetIndex + 1));
    fleet.addEventListener("scroll", () => {
      scheduleUpdate();
      scheduleSettleFallback();
    }, { passive: true });
    fleet.addEventListener("scrollend", finishScroll);
    fleet.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      goTo(targetIndex + (event.key === "ArrowRight" ? 1 : -1));
    });
    addEventListener("resize", scheduleUpdate, { passive: true });
    targetIndex = nearestIndex();
    render();
  }

  // Smooth transitions belong to section entry; the reader never loses content on exit.
  const animated = new Set();
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          if (!motion()) return;
          const animation = el.animate(
            [
              { opacity: 0.62, transform: "translateY(24px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 700, easing: "cubic-bezier(.23,1,.32,1)" },
          );
          animated.add(animation);
          animation.onfinish = () => animated.delete(animation);
        }),
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" },
    );
    $$("main>section:not(.hero)>.wrap").forEach((el) => observer.observe(el));
  }
  const hero = $(".v04-stage"),
    heroImage = $(".hero-bg"),
    reviews = $(".reviews"),
    reviewImage = $(".v06-scene img"),
    head = $(".v04-head");
  let pending = 0;
  function paint() {
    pending = 0;
    const h = hero.getBoundingClientRect(),
      r = reviews.getBoundingClientRect(),
      height = innerHeight;
    head.classList.toggle("v04-scrolled", scrollY > 40);
    if (reduced.matches) {
      heroImage.style.transform = "none";
      reviewImage.style.transform = "none";
      return;
    }
    const changes = [];
    if (h.bottom >= 0 && h.top <= height)
      changes.push([
        heroImage,
        Math.max(-72, Math.min(72, (-h.top / h.height) * 72)),
      ]);
    if (r.bottom >= 0 && r.top <= height)
      changes.push([
        reviewImage,
        Math.max(
          -32,
          Math.min(
            32,
            ((height / 2 - r.top - r.height / 2) / (height + r.height)) * 64,
          ),
        ),
      ]);
    for (const [el, offset] of changes)
      el.style.transform = el === heroImage ? `translate3d(0,${offset.toFixed(2)}px,0) scale(1.08)` : `translate3d(0,${offset.toFixed(2)}px,0)`;
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(paint);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", () => {
    schedule();
    syncReview();
  });
  reduced.addEventListener("change", () => {
    animated.forEach((a) => a.cancel());
    animated.clear();
    schedule();
  });
  translate(0);
  schedule();
  syncReview();
})();
