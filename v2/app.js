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


  // Fleet carousel: one long, keyboard-accessible rail for the ten categories.
  const fleet = $("#vrail");
  if (fleet) {
    const items = [...fleet.querySelectorAll("[data-fleet-card]")];
    const display = $("[data-fleet-position]");
    const currentIndex = () => {
      const left = fleet.getBoundingClientRect().left;
      return items.reduce((best, item, i) =>
        Math.abs(item.getBoundingClientRect().left - left) <
        Math.abs(items[best].getBoundingClientRect().left - left) ? i : best, 0);
    };
    const update = () => { display.textContent = String(currentIndex()+1).padStart(2,"0")+" / "+items.length; };
    $("[data-fleet-prev]").addEventListener("click", () => {
      items[Math.max(0,currentIndex()-1)].scrollIntoView({ behavior: reduced.matches?"instant":"smooth", inline:"start", block:"nearest" });
    });
    $("[data-fleet-next]").addEventListener("click", () => {
      items[Math.min(items.length-1,currentIndex()+1)].scrollIntoView({ behavior: reduced.matches?"instant":"smooth", inline:"start", block:"nearest" });
    });
    fleet.addEventListener("scroll", update, {passive:true});
    fleet.addEventListener("keydown", event => {
      if(event.key!=="ArrowLeft" && event.key!=="ArrowRight")return;
      event.preventDefault();
      items[Math.max(0,Math.min(items.length-1,currentIndex()+(event.key==="ArrowRight"?1:-1)))].scrollIntoView({behavior:reduced.matches?"instant":"smooth",inline:"start",block:"nearest"});
    });
    update();
  }

  // Keep the floating WhatsApp action out of the way of primary contact controls.
  const floatingContact = $(".wa-float");
  const contactExclusions = [
    $(".v04-hero-cta"),
    $(".v04-nav-contact"),
    $(".v2-footer"),
    ...document.querySelectorAll(
      "main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary",
    ),
  ].filter(Boolean);
  if (floatingContact && contactExclusions.length) {
    let contactLayoutFrame = 0;
    const updateFloatingContact = () => {
      contactLayoutFrame = 0;
      const floatRect = floatingContact.getBoundingClientRect();
      const overlapsContact = contactExclusions.some((element) => {
        const rect = element.getBoundingClientRect();
        return (
          floatRect.left < rect.right &&
          floatRect.right > rect.left &&
          floatRect.top < rect.bottom &&
          floatRect.bottom > rect.top
        );
      });
      floatingContact.classList.toggle("is-hidden", overlapsContact);
      floatingContact.setAttribute("aria-hidden", String(overlapsContact));
      floatingContact.tabIndex = overlapsContact ? -1 : 0;
      if (overlapsContact && document.activeElement === floatingContact) {
        floatingContact.blur();
      }
    };
    const scheduleFloatingContactUpdate = () => {
      if (contactLayoutFrame) return;
      contactLayoutFrame = requestAnimationFrame(updateFloatingContact);
    };
    window.addEventListener("scroll", scheduleFloatingContactUpdate, { passive: true });
    window.addEventListener("resize", scheduleFloatingContactUpdate, { passive: true });
    if ("ResizeObserver" in window) {
      const contactResizeObserver = new ResizeObserver(scheduleFloatingContactUpdate);
      contactExclusions.forEach((element) => contactResizeObserver.observe(element));
      contactResizeObserver.observe(floatingContact);
    }
    updateFloatingContact();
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
