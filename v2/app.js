/** Progressive V06 behavior. Photography follows scroll; text and native scrolling stay stable. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const { copy, selectCopy } = window.MOPS_CONTENT;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const form = $(".formbox"),
    quick = $("#hero-orcamento"),
    menu = $(".mobile-menu"),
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
    $(".v04-form"),
    $("#orcamento"),
    $(".v2-footer"),
  ].filter(Boolean);
  if (floatingContact && contactExclusionSections.length) {
    let contactLayoutFrame = 0;
    const updateFloatingContact = () => {
      contactLayoutFrame = 0;
      const floatRect = floatingContact.getBoundingClientRect();
      const overlapsContactSection = contactExclusionSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return (
          floatRect.left < rect.right &&
          floatRect.right > rect.left &&
          floatRect.top < rect.bottom &&
          floatRect.bottom > rect.top
        );
      });
      floatingContact.classList.toggle("is-hidden", overlapsContactSection);
      floatingContact.setAttribute("aria-hidden", String(overlapsContactSection));
      floatingContact.tabIndex = overlapsContactSection ? -1 : 0;
    };
    const scheduleFloatingContactUpdate = () => {
      if (contactLayoutFrame) return;
      contactLayoutFrame = requestAnimationFrame(updateFloatingContact);
    };
    window.addEventListener("scroll", scheduleFloatingContactUpdate, { passive: true });
    window.addEventListener("resize", scheduleFloatingContactUpdate);
    updateFloatingContact();
  }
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
    for (const [name, values] of Object.entries(selectCopy))
      [...form.elements[name].options].forEach(
        (option, i) => (option.textContent = values[i][n]),
      );
    [...quick.elements.veiculo.options].forEach(
      (option, i) =>
        (option.textContent = i
          ? selectCopy.veiculo[i][n]
          : ["Selecionar veículo", "Select vehicle", "Seleccionar vehículo"][
              n
            ]),
    );
    quick.elements.origem.placeholder = [
      "Local de partida",
      "Pickup location",
      "Lugar de salida",
    ][n];
    quick.elements.destino.placeholder = [
      "Local de chegada",
      "Destination",
      "Lugar de llegada",
    ][n];
    $$("[data-review]").forEach((b) =>
      b.setAttribute(
        "aria-label",
        Number(b.dataset.review) > 0
          ? ["Próxima avaliação", "Next review", "Siguiente reseña"][n]
          : ["Avaliação anterior", "Previous review", "Reseña anterior"][n],
      ),
    );
    $(".form-status").replaceChildren();
  }
  $$("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => translate(langs.indexOf(b.dataset.lang))),
  );
  $$("[data-svc],[data-veh]").forEach((a) =>
    a.addEventListener("click", () => {
      form.elements[a.dataset.svc ? "servico" : "veiculo"].value =
        a.dataset.svc || a.dataset.veh;
      $(".form-status").replaceChildren();
    }),
  );
  const today = new Date(),
    pad = (n) => String(n).padStart(2, "0"),
    min = [
      today.getFullYear(),
      pad(today.getMonth() + 1),
      pad(today.getDate()),
    ].join("-");
  $$("input[type=date]").forEach((el) => (el.min = min));
  for (const name of ["data", "hora"]) {
    const el = quick.elements[name];
    const refresh = () => el.classList.toggle("v04-empty", !el.value);
    el.addEventListener("input", refresh);
    el.addEventListener("change", refresh);
    refresh();
  }
  quick.addEventListener("submit", (e) => {
    e.preventDefault();
    for (const name of ["origem", "destino"])
      quick.elements[name].setCustomValidity(
        quick.elements[name].value.trim()
          ? ""
          : [
              "Informe o endereço.",
              "Enter an address.",
              "Indique la dirección.",
            ][language],
      );
    if (!quick.reportValidity()) return;
    for (const name of ["origem", "destino", "data", "hora", "veiculo"]) {
      const value = quick.elements[name].value.trim();
      if (value || name === "veiculo") form.elements[name].value = value;
    }
    $(".form-status").replaceChildren();
    $("#orcamento").scrollIntoView({
      behavior: motion() ? "smooth" : "instant",
    });
    form.elements.pax.focus({ preventScroll: true });
  });
  ["origem", "destino"].forEach((name) =>
    quick.elements[name].addEventListener("input", () =>
      quick.elements[name].setCustomValidity(""),
    ),
  );
  $(".v04-primary")?.addEventListener("click", () =>
    quick.elements.origem.focus({ preventScroll: true }),
  );
  form.addEventListener("input", () => {
    $(".form-status").replaceChildren();
    for (const name of ["origem", "destino"])
      form.elements[name].setCustomValidity("");
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = new FormData(form),
      v = (k) => String(values.get(k) || "").trim(),
      n = language;
    for (const name of ["origem", "destino"])
      form.elements[name].setCustomValidity(
        v(name)
          ? ""
          : [
              "Informe o endereço.",
              "Enter an address.",
              "Indique la dirección.",
            ][n],
      );
    if (!form.reportValidity()) return;
    const labels = [
      "Nome|Name|Nombre",
      "E-mail|Email|Correo",
      "Data e horário|Date and time|Fecha y hora",
      "Origem|Pickup|Origen",
      "Destino|Destination|Destino",
      "Passageiros|Passengers|Pasajeros",
      "Malas|Bags|Maletas",
      "Serviço|Service|Servicio",
      "Veículo|Vehicle|Vehículo",
      "Detalhes|Details|Detalles",
    ].map((x) => x.split("|")[n]);
    const date = v("data")
      ? new Intl.DateTimeFormat(langCodes[n]).format(
          new Date(v("data") + "T12:00:00"),
        )
      : "";
    const entries = [
      v("nome"),
      v("email"),
      [date, v("hora")].filter(Boolean).join(" · "),
      v("origem"),
      v("destino"),
      v("pax"),
      v("malas"),
      selectCopy.servico[Number(v("servico"))][n],
      selectCopy.veiculo[Number(v("veiculo"))][n],
      v("detalhes"),
    ];
    const message = [
      [
        "Olá, Henrico! Gostaria de um orçamento.",
        "Hello, Henrico! I would like a quote.",
        "¡Hola, Henrico! Quisiera un presupuesto.",
      ][n],
      "",
      ...entries.map((x, i) => (x ? labels[i] + ": " + x : "")).filter(Boolean),
    ].join("\n");
    const preview = document.createElement("p");
    preview.style.whiteSpace = "pre-line";
    preview.textContent = message;
    const link = document.createElement("a");
    const url = new URL("https://wa.me/5511988329725");
    url.searchParams.set("text", message);
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = [
      "Continuar no WhatsApp",
      "Continue on WhatsApp",
      "Continuar en WhatsApp",
    ][n];
    $(".form-status").replaceChildren(preview, link);
  });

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
  translate(0);
  schedule();
  syncReview();
})();
