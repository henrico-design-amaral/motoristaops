/* MotoristaOPS Mobile Motion System — Progressive storytelling reveal, sticky header & hero scroll glide. */
(() => {
  "use strict";

  window.MotoristaMobileMotion = Object.freeze({ version: "2026.12.11" });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".top");
  let scrollFrame = 0;

  const syncHeader = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    document.documentElement.style.setProperty("--mops-mobile-progress", progress.toFixed(4));
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  if (header) {
    const scheduleHeader = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        syncHeader();
      });
    };
    window.addEventListener("scroll", scheduleHeader, { passive: true });
    syncHeader();
  }

  if (reduced.matches) return;

  document.documentElement.classList.add("mops-mobile-motion");

  const heroContentItems = [...document.querySelectorAll(".hero-content > *")];
  heroContentItems.forEach((el, idx) => {
    el.setAttribute("data-reveal", "");
    el.style.setProperty("--reveal-delay", `${idx * 70}ms`);
  });

  const groups = [
    ["#servicos .compact-header", "#servicos .services-carousel-controls"],
    ["#veiculos .compact-header", "#veiculos .compact-intro", "#veiculos .fleet-mobile-controls"],
    [".fleet-mobile-amenities"],
    ["#como-funciona .compact-header", "#como-funciona .mobile-steps-list > li"],
    ["#avaliacoes .compact-header", "#avaliacoes .reviews-mobile-controls"],
    ["#agendar > *"],
    [".foot > *"],
  ];

  const revealNodes = [...heroContentItems];
  groups.forEach((selectors) => {
    let idx = 0;
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el) => {
        el.setAttribute("data-reveal", "");
        el.style.setProperty("--reveal-delay", `${Math.min(idx, 2) * 70}ms`);
        revealNodes.push(el);
        idx += 1;
      });
    });
  });

  window.requestAnimationFrame(() => {
    heroContentItems.forEach((el) => el.classList.add("is-revealed"));
  });

  if ("IntersectionObserver" in window) {
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -16px 0px" },
    );
    revealNodes.forEach((el) => {
      if (!heroContentItems.includes(el)) observer.observe(el);
    });
  } else {
    revealNodes.forEach((el) => el.classList.add("is-revealed"));
  }

  const heroSection = document.querySelector(".hero");
  const sweepVisibleAndParallax = () => {
    const vh = window.innerHeight || 844;
    revealNodes.forEach((el) => {
      if (el.classList.contains("is-revealed")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) {
        el.classList.add("is-revealed");
      }
    });
    if (heroSection) {
      const y = Math.max(0, Math.min(14, window.scrollY * 0.06));
      heroSection.style.setProperty("--mops-mobile-hero-y", `${y.toFixed(2)}px`);
    }
  };

  let motionFrame = 0;
  const scheduleSweep = () => {
    if (motionFrame) return;
    motionFrame = window.requestAnimationFrame(() => {
      motionFrame = 0;
      sweepVisibleAndParallax();
    });
  };

  window.addEventListener("scroll", scheduleSweep, { passive: true });
  window.addEventListener("resize", scheduleSweep, { passive: true });
  sweepVisibleAndParallax();
})();
