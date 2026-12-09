/* MotoristaOPS V2 editorial motion — native APIs only. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fineDesktop = matchMedia("(min-width: 1200px) and (hover: hover) and (pointer: fine)");
  const heroMotionQuery = matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)");
  const heroStage = $(".v04-stage");
  const heroImage = $(".hero-bg");
  const reviewSection = $("#avaliacoes");
  const reviewFrame = $(".review-grid", reviewSection || document);
  const reviewWindow = $(".review-window", reviewSection || document);
  const reviewTrack = $(".review-track", reviewSection || document);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const state = {
    smoothScrollEnabled: false,
    maskRevealEnabled: false,
    heroPhotoEnabled: false,
    pinnedScrollytellingEnabled: false,
    viewTransitionsEnabled: "startViewTransition" in document,
    viewTransitionCount: 0,
  };
  window.MOPS_MOTION = state;

  // 1. Inertial wheel scrolling on desktop fine pointers only.
  if (fineDesktop.matches && !reduced.matches) {
    let targetY = window.scrollY;
    let frame = 0;

    const stopInertia = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      targetY = window.scrollY;
    };

    const tick = () => {
      const current = window.scrollY;
      const delta = targetY - current;
      if (Math.abs(delta) < 0.55) {
        window.scrollTo(0, targetY);
        frame = 0;
        return;
      }
      window.scrollTo(0, current + delta * 0.115);
      frame = requestAnimationFrame(tick);
    };

    const onWheel = (event) => {
      if (
        reduced.matches ||
        !fineDesktop.matches ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        event.deltaY === 0 ||
        event.target.closest("input, textarea, select, [contenteditable='true'], [data-native-wheel]")
      ) return;

      const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = event.deltaY * multiplier;
      if (!Number.isFinite(delta) || Math.abs(delta) < 1) return;

      event.preventDefault();
      targetY = clamp(targetY + delta, 0, document.documentElement.scrollHeight - innerHeight);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("scroll", () => { if (!frame) targetY = window.scrollY; }, { passive: true });
    addEventListener("pointerdown", stopInertia, { passive: true });
    addEventListener("keydown", stopInertia);
    reduced.addEventListener("change", (event) => {
      if (event.matches) stopInertia();
    });
    state.smoothScrollEnabled = true;
    document.documentElement.classList.add("v2-inertial-scroll");
    fineDesktop.addEventListener("change", (event) => {
      if (!event.matches) stopInertia();
      state.smoothScrollEnabled = event.matches && !reduced.matches;
      document.documentElement.classList.toggle("v2-inertial-scroll", state.smoothScrollEnabled);
    });
    reduced.addEventListener("change", (event) => {
      if (event.matches) stopInertia();
      state.smoothScrollEnabled = fineDesktop.matches && !event.matches;
      document.documentElement.classList.toggle("v2-inertial-scroll", state.smoothScrollEnabled);
    });
  }

  // 2. The app.js observer performs mask reveals for editorial headings.
  state.maskRevealEnabled = Boolean("IntersectionObserver" in window && !reduced.matches && matchMedia("(min-width: 901px)").matches);

  // 3. Living Hero photography: slow scroll depth plus restrained pointer parallax.
  if (heroStage && heroImage && heroMotionQuery.matches && !reduced.matches) {
    let pointerX = 0;
    let pointerY = 0;
    let heroFrame = 0;

    const paintHero = () => {
      heroFrame = 0;
      if (reduced.matches) {
        heroImage.style.transform = "none";
        return;
      }
      const rect = heroStage.getBoundingClientRect();
      const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
      const scrollOffset = (progress - 0.5) * -42;
      const x = pointerX * 8;
      const y = scrollOffset + pointerY * 5;
      heroImage.style.transform =
        `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(1.085)`;
    };

    const scheduleHero = () => {
      if (!heroFrame) heroFrame = requestAnimationFrame(paintHero);
    };

    heroStage.addEventListener("pointermove", (event) => {
      const rect = heroStage.getBoundingClientRect();
      pointerX = clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
      pointerY = clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
      scheduleHero();
    }, { passive: true });
    heroStage.addEventListener("pointerleave", () => {
      pointerX = 0;
      pointerY = 0;
      scheduleHero();
    }, { passive: true });
    addEventListener("scroll", scheduleHero, { passive: true });
    addEventListener("resize", scheduleHero, { passive: true });
    reduced.addEventListener("change", scheduleHero);
    state.heroPhotoEnabled = true;
    heroMotionQuery.addEventListener("change", (event) => {
      state.heroPhotoEnabled = event.matches && !reduced.matches;
      if (!state.heroPhotoEnabled) heroImage.style.transform = "none";
      else scheduleHero();
    });
    reduced.addEventListener("change", (event) => {
      state.heroPhotoEnabled = heroMotionQuery.matches && !event.matches;
      if (!state.heroPhotoEnabled) heroImage.style.transform = "none";
      else scheduleHero();
    });
    scheduleHero();
  }

  // 4. Pinned scrollytelling: vertical progress drives the existing review rail.
  if (reviewSection && reviewFrame && reviewWindow && reviewTrack) {
    const pinQuery = matchMedia("(min-width: 1200px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let pinDistance = 0;
    let pinFrame = 0;
    let measureFrame = 0;

    const resetPin = () => {
      reviewSection.style.removeProperty("height");
      reviewSection.style.removeProperty("min-height");
      reviewSection.style.removeProperty("padding-block");
      reviewSection.style.removeProperty("--review-pin-distance");
      reviewSection.style.removeProperty("--review-progress");
      reviewTrack.style.removeProperty("--review-pin-x");
      reviewTrack.style.removeProperty("transform");
      reviewTrack.style.removeProperty("width");
      reviewFrame.style.removeProperty("position");
      reviewFrame.style.removeProperty("top");
      reviewFrame.style.removeProperty("height");
      reviewWindow.style.removeProperty("overflow");
      reviewTrack.style.removeProperty("overflow");
    };

    const measurePin = () => {
      measureFrame = 0;
      if (!pinQuery.matches || reduced.matches) {
        resetPin();
        state.pinnedScrollytellingEnabled = false;
        return;
      }

      reviewTrack.style.width = "max-content";
      reviewTrack.style.overflow = "visible";
      reviewWindow.style.overflow = "hidden";

      const distance = Math.max(0, reviewTrack.scrollWidth - reviewWindow.clientWidth);
      pinDistance = distance;
      reviewSection.style.minHeight = "0";
      reviewSection.style.paddingBlock = "0";
      reviewSection.style.setProperty("--review-pin-distance", `${distance}px`);
      reviewSection.style.height = `${innerHeight + distance}px`;
      reviewFrame.style.position = "sticky";
      reviewFrame.style.top = "var(--header)";
      reviewFrame.style.height = "calc(100svh - var(--header))";
      reviewTrack.style.overflow = "visible";
      state.pinnedScrollytellingEnabled = distance > 0;
      schedulePin();
    };

    const paintPin = () => {
      pinFrame = 0;
      if (!pinQuery.matches || reduced.matches || !pinDistance) return;
      const sectionTop = reviewSection.getBoundingClientRect().top + scrollY;
      const scrollRange = Math.max(1, reviewSection.offsetHeight - innerHeight);
      const progress = clamp((scrollY - sectionTop) / scrollRange, 0, 1);
      reviewTrack.style.setProperty("--review-pin-x", `${(-pinDistance * progress).toFixed(2)}px`);
      reviewSection.style.setProperty("--review-progress", progress.toFixed(4));
    };

    function schedulePin() {
      if (!pinFrame) pinFrame = requestAnimationFrame(paintPin);
    }
    function scheduleMeasure() {
      if (!measureFrame) measureFrame = requestAnimationFrame(measurePin);
    }

    addEventListener("scroll", schedulePin, { passive: true });
    addEventListener("resize", scheduleMeasure, { passive: true });
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(scheduleMeasure);
      observer.observe(reviewWindow);
      observer.observe(reviewTrack);
    }
    pinQuery.addEventListener("change", measurePin);
    reduced.addEventListener("change", measurePin);
    measurePin();
  }

  // 5. View Transitions for in-page section changes; native anchors remain the fallback.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.defaultPrevented || reduced.matches || !document.startViewTransition) return;
    const id = decodeURIComponent(link.getAttribute("href").slice(1));
    const destination = id ? document.getElementById(id) : null;
    if (!destination || destination === document.documentElement) return;

    const headings = [...document.querySelectorAll("main > section h1, main > section h2")];
    const sourceHeading = headings
      .filter((heading) => {
        const rect = heading.getBoundingClientRect();
        return rect.top < innerHeight * 0.72 && rect.bottom > 0;
      })
      .sort((a, b) => Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top))[0];
    const destinationHeading = $("h1, h2", destination);
    if (sourceHeading) sourceHeading.style.viewTransitionName = "v2-editorial-heading";

    event.preventDefault();
    const transition = document.startViewTransition(() => {
      if (sourceHeading) sourceHeading.style.viewTransitionName = "none";
      if (destinationHeading) destinationHeading.style.viewTransitionName = "v2-editorial-heading";
      history.pushState(null, "", `#${id}`);
      destination.scrollIntoView({ behavior: "instant", block: "start" });
    });
    state.viewTransitionCount += 1;
    const cleanup = () => {
      if (destinationHeading) destinationHeading.style.viewTransitionName = "none";
    };
    transition.finished.then(cleanup, cleanup);
  });

  // Reset custom motion immediately when reduced motion is enabled at runtime.
  reduced.addEventListener("change", (event) => {
    if (!event.matches) return;
    if (heroImage) heroImage.style.transform = "none";
    state.viewTransitionsEnabled = "startViewTransition" in document && !event.matches;
    state.maskRevealEnabled = !event.matches && Boolean("IntersectionObserver" in window && matchMedia("(min-width: 901px)").matches);
    resetPinIfNeeded();
  });

  function resetPinIfNeeded() {
    if (!reviewSection) return;
    reviewSection.style.removeProperty("height");
    reviewSection.style.removeProperty("min-height");
    reviewSection.style.removeProperty("padding-block");
    reviewSection.style.removeProperty("--review-pin-distance");
    reviewSection.style.removeProperty("--review-progress");
    reviewTrack?.style.removeProperty("--review-pin-x");
    reviewTrack?.style.removeProperty("transform");
    reviewTrack?.style.removeProperty("width");
    reviewTrack?.style.removeProperty("overflow");
    reviewFrame?.style.removeProperty("position");
    reviewFrame?.style.removeProperty("top");
    reviewFrame?.style.removeProperty("height");
    reviewWindow?.style.removeProperty("overflow");
    state.pinnedScrollytellingEnabled = false;
  }
})();
