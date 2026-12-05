/** Progressive V07 behavior. Direct WhatsApp contact; form logic removed. */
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
  let language = 0,
    keyboard = false;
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
  const floatingContact = $(".wa-float");
  const contactExclusionSections = [
    $(".v04-stage"),
    $("#orcamento"),
    $(".v2-footer"),
  ].filter(Boolean);
  if (
    floatingContact &&
    contactExclusionSections.length &&
    "IntersectionObserver" in window
  ) {
    const activeExclusionSections = new Set();
    const contactObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activeExclusionSections.add(entry.target);
        else activeExclusionSections.delete(entry.target);
      });
      const hidden = activeExclusionSections.size > 0;
      floatingContact.classList.toggle("is-hidden", hidden);
      floatingContact.setAttribute("aria-hidden", String(hidden));
      floatingContact.tabIndex = hidden ? -1 : 0;
    });
    contactExclusionSections.forEach((section) => contactObserver.observe(section));
  }
  const MotoristaIconSystem = {
    names: {
      airport: "plane",
      "bus-terminal": "bus-front",
      coast: "tree-palm",
      inland: "map-pin",
      event: "ticket",
      meeting: "users"
    },
    render() {
      $$("[data-mo-icon]").forEach((node) => {
        const name = this.names[node.dataset.moIcon];
        if (name) node.setAttribute("data-lucide", name);
      });
      if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons({
          attrs: {
            class: ["mo-icon", "mo-icon-svg"],
            fill: "none",
            "stroke-width": "1.75",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          }
        });
        $$(".services-band-grid svg").forEach((svg) => svg.setAttribute("aria-hidden", "true"));
      }
    }
  };
  function translate(n) {
    language = n;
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
  MotoristaIconSystem.render();
  translate(0);
  schedule();
  syncReview();
})();
