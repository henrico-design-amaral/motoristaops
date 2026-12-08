(() => {
  "use strict";

  const track = document.querySelector("#mobile-fleet-track");
  if (!track) return;

  const cards = [...track.querySelectorAll("[data-fleet-card]")];
  const previous = document.querySelector("[data-fleet-prev]");
  const next = document.querySelector("[data-fleet-next]");
  const output = document.querySelector("[data-fleet-position]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!cards.length || !previous || !next || !output) return;

  let current = 0;

  function render() {
    output.textContent = String(current + 1).padStart(2, "0") + " / " + cards.length;
    previous.disabled = current === 0;
    next.disabled = current === cards.length - 1;
  }

  function goTo(index) {
    current = Math.max(0, Math.min(cards.length - 1, index));
    cards[current].scrollIntoView({
      behavior: reduced.matches ? "auto" : "smooth",
      inline: "start",
      block: "nearest",
    });
    render();
  }

  previous.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));

  track.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(current + (event.key === "ArrowRight" ? 1 : -1));
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      const index = cards.indexOf(visible[0].target);
      if (index >= 0 && index !== current) {
        current = index;
        render();
      }
    }, { root: track, threshold: [0.45, 0.65, 0.85] });
    cards.forEach((card) => observer.observe(card));
  } else {
    let pending = false;
    track.addEventListener("scroll", () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const start = track.getBoundingClientRect().left;
        current = cards.reduce((best, card, index) =>
          Math.abs(card.getBoundingClientRect().left - start) <
          Math.abs(cards[best].getBoundingClientRect().left - start) ? index : best, 0);
        render();
      });
    }, { passive: true });
  }

  render();
})();
