/* MotoristaOPS V05 — progressive interactions, no runtime dependencies. */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const { copy, selectCopy } = JSON.parse($("#source-content").textContent);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const form = $("#booking-form");
  const quickForm = $("#quick-booking");
  const menu = $(".mobile-nav");
  const langCodes = ["pt-BR", "en", "es"];
  let language = 0;
  let keyboardInput = false;
  const text = (list) => list[language];
  const canMove = () => !reduced.matches && !keyboardInput;

  // Keyboard navigation never waits for decorative motion.
  addEventListener("keydown", (event) => {
    keyboardInput = true;
    document.documentElement.classList.add("keyboard-input");
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  addEventListener(
    "pointerdown",
    () => {
      keyboardInput = false;
      document.documentElement.classList.remove("keyboard-input");
    },
    { passive: true },
  );

  // Keep all supplied translations; new editorial strings travel with their element.
  function setLanguage(index) {
    language = index;
    document.documentElement.lang = langCodes[index];
    $$("[data-copy]").forEach((node) => {
      node.textContent = copy[Number(node.dataset.copy)][index];
    });
    $$("[data-text]").forEach((node) => {
      const values = JSON.parse(node.dataset.text);
      // Only our authored editorial line-breaks are interpreted, never user input.
      node.replaceChildren(
        ...values[index]
          .split("<br>")
          .flatMap((part, i) =>
            i
              ? [document.createElement("br"), document.createTextNode(part)]
              : [document.createTextNode(part)],
          ),
      );
    });
    $$("[data-lang]").forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.lang) === index),
      ),
    );
    for (const [name, options] of Object.entries(selectCopy)) {
      [...form.elements[name].options].forEach((option, i) => {
        option.textContent = options[i][index];
      });
    }
    quickForm.elements.origem.placeholder = text([
      "Local de partida",
      "Pickup location",
      "Lugar de salida",
    ]);
    quickForm.elements.destino.placeholder = text([
      "Local de chegada",
      "Destination",
      "Lugar de llegada",
    ]);
    $$(".review-controls button").forEach((button) => {
      button.setAttribute(
        "aria-label",
        Number(button.dataset.reviewStep) < 0
          ? text(["Avaliação anterior", "Previous review", "Reseña anterior"])
          : text(["Próxima avaliação", "Next review", "Siguiente reseña"]),
      );
    });
    menu
      .querySelector("summary")
      .setAttribute(
        "aria-label",
        text(["Abrir navegação", "Open navigation", "Abrir navegación"]),
      );
    clearReview();
  }
  $$("[data-lang]").forEach((button) =>
    button.addEventListener("click", () =>
      setLanguage(Number(button.dataset.lang)),
    ),
  );
  menu.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      menu.open = false;
    }),
  );
  matchMedia("(min-width:901px)").addEventListener("change", (event) => {
    if (event.matches) menu.open = false;
  });

  // Tab panels share one interaction contract: pointer fades, immediate keyboard swaps.
  function setupTabs(selector) {
    const list = $(selector);
    const buttons = [...list.querySelectorAll('[role="tab"]')];
    let active = 0;
    function activate(index, focus = false) {
      if (index === active) {
        if (focus) buttons[index].focus();
        return;
      }
      buttons.forEach((button, i) => {
        const selected = i === index;
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(
          button.getAttribute("aria-controls"),
        );
        panel.getAnimations().forEach((animation) => animation.cancel());
        panel.hidden = !selected;
        if (selected && canMove())
          panel.animate(
            [
              { opacity: 0, transform: "translateY(8px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 200, easing: "cubic-bezier(.23,1,.32,1)" },
          );
      });
      active = index;
      if (focus) buttons[index].focus();
    }
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => activate(index));
      button.addEventListener("keydown", (event) => {
        const keys = [
          "ArrowRight",
          "ArrowDown",
          "ArrowLeft",
          "ArrowUp",
          "Home",
          "End",
        ];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? buttons.length - 1
              : (active +
                  (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) +
                  buttons.length) %
                buttons.length;
        activate(next, true);
      });
    });
  }
  setupTabs(".service-selector");
  setupTabs(".vehicle-selector");

  // Request details always move forward; no automatic message transmission.
  const today = new Date();
  const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  $$('input[type="date"]').forEach((input) => {
    input.min = localDate;
  });
  function clearReview() {
    $(".message-review").hidden = true;
    $("#form-status").textContent = "";
  }
  form.addEventListener("input", clearReview);
  quickForm.addEventListener("submit", (event) => {
    event.preventDefault();
    for (const name of ["origem", "destino"]) {
      const input = quickForm.elements[name];
      input.setCustomValidity(
        input.value.trim()
          ? ""
          : text([
              "Informe o endereço.",
              "Enter the address.",
              "Indique la dirección.",
            ]),
      );
    }
    if (!quickForm.reportValidity()) return;
    for (const name of ["origem", "destino", "data", "hora"]) {
      const value = quickForm.elements[name].value.trim();
      if (value) form.elements[name].value = value;
    }
    clearReview();
    $("#orcamento").scrollIntoView({
      behavior: canMove() ? "smooth" : "instant",
    });
    form.elements.pax.focus({ preventScroll: true });
  });
  ["origem", "destino"].forEach((name) =>
    quickForm.elements[name].addEventListener("input", () =>
      quickForm.elements[name].setCustomValidity(""),
    ),
  );
  $$("[data-service], [data-vehicle]").forEach((link) =>
    link.addEventListener("click", () => {
      const name = link.dataset.service ? "servico" : "veiculo";
      form.elements[name].value = link.dataset.service || link.dataset.vehicle;
      clearReview();
    }),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const value = (key) => String(data.get(key) || "").trim();
    for (const key of ["origem", "destino"]) {
      form.elements[key].setCustomValidity(
        value(key)
          ? ""
          : text([
              "Informe o endereço.",
              "Enter the address.",
              "Indique la dirección.",
            ]),
      );
    }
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
    ].map((label) => label.split("|")[language]);
    const date = value("data")
      ? new Intl.DateTimeFormat(langCodes[language]).format(
          new Date(`${value("data")}T12:00:00`),
        )
      : "";
    const values = [
      value("nome"),
      value("email"),
      [date, value("hora")].filter(Boolean).join(" · "),
      value("origem"),
      value("destino"),
      value("pax"),
      value("malas"),
      selectCopy.servico[Number(value("servico"))][language],
      selectCopy.veiculo[Number(value("veiculo"))][language],
      value("detalhes"),
    ];
    const intro = text([
      "Olá, Henrico! Gostaria de um orçamento.",
      "Hello, Henrico! I would like a quote.",
      "¡Hola, Henrico! Quisiera un presupuesto.",
    ]);
    const message = `${intro}\n\n${values
      .map((v, i) => (v ? `${labels[i]}: ${v}` : ""))
      .filter(Boolean)
      .join("\n")}`;
    $(".message-text").textContent = message;
    const url = new URL("https://wa.me/5511988329725");
    url.searchParams.set("text", message);
    $(".whatsapp-send").href = url.href;
    $(".message-review").hidden = false;
    $("#form-status").textContent = text([
      "Mensagem pronta para revisão.",
      "Message ready for review.",
      "Mensaje listo para revisar.",
    ]);
    $(".message-review").focus({ preventScroll: true });
    $(".message-review").scrollIntoView({
      behavior: canMove() ? "smooth" : "instant",
      block: "nearest",
    });
  });
  ["origem", "destino"].forEach((name) =>
    form.elements[name].addEventListener("input", () =>
      form.elements[name].setCustomValidity(""),
    ),
  );

  // Native horizontal scroll: touch, wheel and keys all work without a custom gesture engine.
  const reviews = $(".review-track");
  $$("[data-review-step]").forEach((button) =>
    button.addEventListener("click", () => {
      const card = reviews.querySelector(".quote");
      const step =
        card.getBoundingClientRect().width +
        parseFloat(getComputedStyle(reviews).columnGap);
      const direction = Number(button.dataset.reviewStep);
      const max = reviews.scrollWidth - reviews.clientWidth;
      let next = reviews.scrollLeft + step * direction;
      if (next > max + 5) next = 0;
      else if (next < -5) next = max;
      reviews.scrollTo({
        left: next,
        behavior: canMove() ? "smooth" : "instant",
      });
    }),
  );

  // Read all geometry first, then write transforms. No inherited per-frame custom properties.
  const hero = $(".hero");
  const heroImage = $(".hero-image img");
  const header = $(".site-header");
  const progress = $(".reading-progress");
  let frame = 0;
  let heroVisible = true;
  function paintScroll() {
    frame = 0;
    const y = window.scrollY;
    const range = document.documentElement.scrollHeight - innerHeight;
    const heroHeight = hero.offsetHeight;
    header.classList.toggle("is-scrolled", y > 30 || menu.open);
    progress.style.transform = `scaleX(${range ? Math.min(1, y / range) : 0})`;
    if (reduced.matches) heroImage.style.transform = "none";
    else if (heroVisible)
      heroImage.style.transform = `translate3d(0,${Math.min(36, (y / heroHeight) * 36)}px,0) scale(1.04)`;
  }
  function scheduleScroll() {
    if (!frame) frame = requestAnimationFrame(paintScroll);
  }
  addEventListener("scroll", scheduleScroll, { passive: true });
  addEventListener("resize", scheduleScroll);
  menu.addEventListener("toggle", scheduleScroll);
  reduced.addEventListener("change", () => {
    document.getAnimations().forEach((animation) => animation.cancel());
    scheduleScroll();
  });

  if ("IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver((entries) => {
      heroVisible = entries[0].isIntersecting;
    });
    heroObserver.observe(hero);
    const editorialObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (canMove())
            entry.target.animate(
              [
                { opacity: 0.35, transform: "translateY(18px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 600, easing: "cubic-bezier(.23,1,.32,1)" },
            );
          editorialObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.15 },
    );
    $$(".section-head, .portrait, .about-copy, .process-list").forEach(
      (element) => editorialObserver.observe(element),
    );
    const activeSection = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          $$(".desktop-nav a").forEach((link) =>
            link.hash === `#${entry.target.id}`
              ? link.setAttribute("aria-current", "location")
              : link.removeAttribute("aria-current"),
          );
        }),
      { rootMargin: "-20% 0px -55% 0px" },
    );
    $$("main>section[id]").forEach((section) => activeSection.observe(section));
  }
  setLanguage(0);
  scheduleScroll();
})();
