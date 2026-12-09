/** Progressive V06 behavior: inertial scroll, masked text, living photography and pinned reviews. */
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
  const finePointer = matchMedia("(pointer: fine) and (hover: hover)");
  let revealTargets = [];
  function revealAllMasks() {
    revealTargets.forEach((element) => element.classList.add("is-revealed"));
  }
  function runViewTransition(update) {
    if (!motion() || typeof document.startViewTransition !== "function") {
      update();
      return;
    }
    const root = document.documentElement;
    root.classList.add("mops-vt-content");
    try {
      const transition = document.startViewTransition(update);
      transition.finished.then(
        () => root.classList.remove("mops-vt-content"),
        () => root.classList.remove("mops-vt-content"),
      );
    } catch {
      root.classList.remove("mops-vt-content");
      update();
    }
  }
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
    cancelWheelInertia();
    revealAllMasks();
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
      cancelWheelInertia();
      document.documentElement.classList.remove("v06-keyboard");
    },
    { passive: true },
  );
  // Desktop wheel inertia: touch, horizontal rails and reduced-motion remain native.
  let wheelTarget = window.scrollY;
  let wheelFrame = 0;
  let wheelTime = 0;
  let previousScrollBehavior = null;
  function beginWheelInertia() {
    if (previousScrollBehavior !== null) return;
    previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
  }
  function endWheelInertia() {
    if (previousScrollBehavior === null) return;
    if (previousScrollBehavior) {
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    } else {
      document.documentElement.style.removeProperty("scroll-behavior");
    }
    previousScrollBehavior = null;
  }
  function cancelWheelInertia() {
    if (wheelFrame) cancelAnimationFrame(wheelFrame);
    wheelFrame = 0;
    wheelTarget = window.scrollY;
    endWheelInertia();
  }
  function wheelInertiaFrame(now) {
    const elapsed = Math.min(32, now - wheelTime || 16.667);
    wheelTime = now;
    const current = window.scrollY;
    const blend = 1 - Math.pow(0.82, elapsed / 16.667);
    const next = current + (wheelTarget - current) * blend;
    window.scrollTo(0, next);
    if (Math.abs(wheelTarget - next) < 0.65) {
      window.scrollTo(0, wheelTarget);
      wheelFrame = 0;
      endWheelInertia();
      return;
    }
    wheelFrame = requestAnimationFrame(wheelInertiaFrame);
  }
  function handleWheelInertia(event) {
    if (
      !motion() ||
      !finePointer.matches ||
      innerWidth < 1200 ||
      event.ctrlKey ||
      event.shiftKey ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) * 0.35
    ) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest("input, textarea, select, [contenteditable='true'], .mobile-menu")) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = event.deltaY * unit;
    if (Math.abs(delta) < 0.1) return;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    if (!wheelFrame) wheelTarget = window.scrollY;
    const desired = wheelTarget + delta * 0.9;
    if ((desired < 0 && delta < 0) || (desired > max && delta > 0)) {
      cancelWheelInertia();
      return;
    }
    event.preventDefault();
    wheelTarget = Math.max(0, Math.min(max, desired));
    if (!wheelFrame) {
      beginWheelInertia();
      wheelTime = performance.now();
      wheelFrame = requestAnimationFrame(wheelInertiaFrame);
    }
  }
  window.addEventListener("wheel", handleWheelInertia, { passive: false });
  window.addEventListener("pointerdown", cancelWheelInertia, { passive: true });

  matchMedia("(min-width:1061px)").addEventListener("change", (e) => {
    if (e.matches) closeMenu();
  });
  let activeLanguage = 0;
  function applyTranslation(n) {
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
    $$("[data-fleet-pt]").forEach((el) => {
      el.textContent = el.dataset[["fleetPt", "fleetEn", "fleetEs"][n]];
    });
    $$("[data-review]").forEach((button) =>
      button.setAttribute(
        "aria-label",
        Number(button.dataset.review) > 0
          ? ["Próxima avaliação", "Next review", "Siguiente reseña"][n]
          : ["Avaliação anterior", "Previous review", "Reseña anterior"][n],
      ),
    );
  }
  function translate(n) {
    const next = Math.max(0, Math.min(langs.length - 1, n));
    if (next === activeLanguage) {
      applyTranslation(next);
      return;
    }
    activeLanguage = next;
    runViewTransition(() => applyTranslation(next));
  }
  $$("[data-lang]").forEach((button) =>
    button.addEventListener("click", () => translate(langs.indexOf(button.dataset.lang))),
  );
  // Reviews remain a native horizontal rail; on wide desktop, vertical scroll drives the pinned story.
  const reviewSection = $("#avaliacoes");
  const reviewStage = $(".reviews-pin-stage");
  const rail = $(".review-track");
  const quotes = [...rail.querySelectorAll(".quote")];
  const output = $(".ctrls output");
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function currentReviewIndex() {
    const box = rail.getBoundingClientRect();
    return quotes.reduce(
      (best, quote, index) =>
        Math.abs(quote.getBoundingClientRect().left - box.left) <
        Math.abs(quotes[best].getBoundingClientRect().left - box.left)
          ? index
          : best,
      0,
    );
  }
  function syncReview() {
    output.textContent = (currentReviewIndex() + 1) + " / " + quotes.length;
  }
  function updateReviewStory() {
    if (!reviewSection.classList.contains("is-pinned") || !reviewStage) return 0;
    const distance = Math.max(1, reviewSection.offsetHeight - reviewStage.offsetHeight);
    const progress = clamp(-reviewSection.getBoundingClientRect().top / distance, 0, 1);
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    rail.scrollLeft = max * progress;
    syncReview();
    return progress;
  }
  function setupReviewStory() {
    if (!reviewSection || !reviewStage) return;
    const enabled = innerWidth >= 1200 && !reduced.matches;
    if (!enabled) {
      reviewSection.classList.remove("is-pinned");
      reviewSection.style.removeProperty("--mops-review-story-height");
      rail.style.scrollBehavior = "";
      rail.scrollLeft = 0;
      syncReview();
      return;
    }
    reviewSection.classList.add("is-pinned");
    rail.style.scrollBehavior = "auto";
    requestAnimationFrame(() => {
      const stageHeight = reviewStage.getBoundingClientRect().height || innerHeight;
      const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const distance = Math.max(innerHeight * 0.9, max * 1.18);
      reviewSection.style.setProperty(
        "--mops-review-story-height",
        Math.ceil(stageHeight + distance) + "px",
      );
      updateReviewStory();
    });
  }
  function goToReview(direction) {
    const step = quotes[0].getBoundingClientRect().width +
      (parseFloat(getComputedStyle(rail).gap) || 0);
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    let targetLeft = rail.scrollLeft + direction * step;
    if (targetLeft > max + 4) targetLeft = 0;
    if (targetLeft < -4) targetLeft = max;
    targetLeft = clamp(targetLeft, 0, max);
    if (reviewSection.classList.contains("is-pinned") && max > 1 && reviewStage) {
      const distance = Math.max(1, reviewSection.offsetHeight - reviewStage.offsetHeight);
      const progress = targetLeft / max;
      const sectionTop = window.scrollY + reviewSection.getBoundingClientRect().top;
      window.scrollTo({
        top: sectionTop + progress * distance,
        behavior: motion() ? "smooth" : "instant",
      });
      return;
    }
    rail.scrollTo({
      left: targetLeft,
      behavior: motion() ? "smooth" : "instant",
    });
  }
  $("[data-review]").forEach((button) =>
    button.addEventListener("click", () => {
      goToReview(Number(button.dataset.review));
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

  // Text is revealed by a bottom-up mask; content stays in the accessibility tree.
  function setupMaskReveals() {
    if (maskObserver) maskObserver.disconnect();
    revealTargets = [
      $(".v04-eyebrow"),
      $(".hero-copy h1"),
      $(".hero-copy > p"),
      ...$$("main section:not(#veiculos) .section-heading h2"),
      ...$$("#srail .card-body h3"),
    ].filter(Boolean);
    revealTargets.forEach((element) => {
      element.setAttribute("data-motion-mask", "true");
      element.classList.remove("is-revealed");
    });
    if (reduced.matches || !("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("mops-motion-ready");
      revealAllMasks();
      return;
    }
    document.documentElement.classList.add("mops-motion-ready");
    maskObserver = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        maskObserver.unobserve(entry.target);
      }),
      { threshold: 0.01, rootMargin: "0px" },
    );
    const heroTargets = revealTargets.filter((element) => element.closest("#inicio"));
    const sectionTargets = revealTargets.filter((element) => !element.closest("#inicio"));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      heroTargets.forEach((element) => element.classList.add("is-revealed"));
    }));
    sectionTargets.forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) {
        element.classList.add("is-revealed");
      } else {
        maskObserver.observe(element);
      }
    });
  }
  let maskObserver = null;

  const hero = $(".v04-stage");
  const heroImage = $(".hero-bg");
  const reviewImage = $(".v06-scene img");
  const head = $(".v04-head");
  let pending = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerTargetX = 0;
  let pointerTargetY = 0;

  function paint() {
    pending = 0;
    const height = innerHeight;
    const heroRect = hero.getBoundingClientRect();
    head.classList.toggle("v04-scrolled", scrollY > 40);
    if (reduced.matches) {
      heroImage.style.removeProperty("transform");
      if (reviewImage) reviewImage.style.removeProperty("transform");
      updateReviewStory();
      return;
    }
    heroImage.style.removeProperty("transform");
    if (reviewImage) reviewImage.style.removeProperty("transform");

    const scrollOffset = heroRect.bottom >= 0 && heroRect.top <= height
      ? clamp((-heroRect.top / Math.max(1, heroRect.height)) * 72, -72, 72)
      : 0;
    pointerX += (pointerTargetX - pointerX) * 0.18;
    pointerY += (pointerTargetY - pointerY) * 0.18;
    const scale = 1.08 + Math.min(0.025, Math.abs(scrollOffset) / 4000);
    heroImage.style.setProperty("--mops-hero-x", pointerX.toFixed(2) + "px");
    heroImage.style.setProperty("--mops-hero-y", (scrollOffset + pointerY).toFixed(2) + "px");
    heroImage.style.setProperty("--mops-hero-scale", scale.toFixed(4));

    const storyProgress = updateReviewStory();
    if (reviewImage) {
      const reviewOffset = reviewSection.classList.contains("is-pinned")
        ? (storyProgress - 0.5) * 28
        : 0;
      reviewImage.style.setProperty("--mops-review-y", reviewOffset.toFixed(2) + "px");
    }
    if (Math.abs(pointerTargetX - pointerX) > 0.1 || Math.abs(pointerTargetY - pointerY) > 0.1) {
      schedule();
    }
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(paint);
  }
  if (hero && heroImage && finePointer.matches) {
    hero.addEventListener("pointermove", (event) => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      pointerTargetX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * -10;
      pointerTargetY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * -8;
      schedule();
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
      schedule();
    }, { passive: true });
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => {
    cancelWheelInertia();
    setupReviewStory();
    schedule();
    syncReview();
  });
  reduced.addEventListener("change", () => {
    cancelWheelInertia();
    setupReviewStory();
    setupMaskReveals();
    if (reduced.matches) {
      pointerTargetX = 0;
      pointerTargetY = 0;
      document.documentElement.classList.remove("mops-vt-content");
    }
    schedule();
  });
  finePointer.addEventListener("change", () => {
    pointerTargetX = 0;
    pointerTargetY = 0;
    schedule();
  });

  applyTranslation(0);
  setupMaskReveals();
  setupReviewStory();
  schedule();
  syncReview();
})();
