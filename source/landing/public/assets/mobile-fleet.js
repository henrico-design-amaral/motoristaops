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

  let target = 0;
  let programmaticScroll = false;
  let scheduled = false;
  let settleTimer = 0;

  function nearestIndex() {
    const style = getComputedStyle(track);
    const inset = parseFloat(style.scrollPaddingInlineStart) || 0;
    const left = track.getBoundingClientRect().left + inset;
    return cards.reduce((best, card, index) =>
      Math.abs(card.getBoundingClientRect().left - left) <
      Math.abs(cards[best].getBoundingClientRect().left - left) ? index : best, 0);
  }

  function render() {
    output.textContent = String(target + 1).padStart(2, "0") + " / " + cards.length;
    previous.disabled = target === 0;
    next.disabled = target === cards.length - 1;
  }

  function finishScroll() {
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = 0;
    target = nearestIndex();
    programmaticScroll = false;
    render();
  }

  function scheduleSettleFallback() {
    if ("onscrollend" in track) return;
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(finishScroll, 180);
  }

  function goTo(index) {
    target = Math.max(0, Math.min(cards.length - 1, index));
    programmaticScroll = true;
    render();
    const trackRect = track.getBoundingClientRect();
    const cardRect = cards[target].getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    const delta = cardRect.left - (trackRect.left + inset);
    const maxScroll = track.scrollWidth - track.clientWidth;
    const left = Math.max(0, Math.min(maxScroll, track.scrollLeft + delta));
    track.scrollTo({ left, behavior: reduced.matches ? "auto" : "smooth" });
    scheduleSettleFallback();
  }

  function scheduleUpdate() {
    if (programmaticScroll || scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      target = nearestIndex();
      render();
    });
  }

  previous.addEventListener("click", () => goTo(target - 1));
  next.addEventListener("click", () => goTo(target + 1));

  track.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(target + (event.key === "ArrowRight" ? 1 : -1));
  });

  track.addEventListener("scroll", () => {
    scheduleUpdate();
    scheduleSettleFallback();
  }, { passive: true });
  track.addEventListener("scrollend", finishScroll);
  window.addEventListener("resize", scheduleUpdate, { passive: true });

  target = nearestIndex();
  render();
})();
