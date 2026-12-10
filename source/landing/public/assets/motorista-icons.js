/* MotoristaOPS Icon System — Lucide Icons 0.574.0
 * Source: https://github.com/lucide-icons/lucide/tree/0.574.0/icons
 * Static SVG renderer; no CDN, runtime package, or external dependency.
 * Semantic keys are resolved here. Brand marks remain outside Lucide.
 */
(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const SEMANTIC_MAP = Object.freeze({
    menu: "menu",
    next: "arrow-right",
    airport: "plane",
    corporate: "briefcase",
    hourly: "hourglass",
    events: "calendar-days",
    "planned-trip": "route",
    "multi-stop": "route",
    medical: "stethoscope",
    "senior-care": "heart",
    "review-previous": "chevron-left",
    "review-next": "chevron-right",
    "faq-expand": "plus",
    "contact-phone": "phone",
    "fleet-passengers": "users-round",
    "fleet-luggage": "luggage",
  });

  const ICON_PATHS = Object.freeze({
    "users-round": [
      ["path", { d: "M18 21a8 8 0 0 0-16 0" }],
      ["circle", { cx: "10", cy: "8", r: "5" }],
      ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" }],
    ],
    luggage: [
      ["path", { d: "M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2" }],
      ["path", { d: "M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14" }],
      ["path", { d: "M10 20h4" }],
      ["circle", { cx: "16", cy: "20", r: "2" }],
      ["circle", { cx: "8", cy: "20", r: "2" }],
    ],
    plane: [
      ["path", { d: "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" }],
    ],
    briefcase: [
      ["path", { d: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" }],
      ["rect", { width: "20", height: "14", x: "2", y: "6", rx: "2" }],
    ],
    hourglass: [
      ["path", { d: "M5 22h14" }],
      ["path", { d: "M5 2h14" }],
      ["path", { d: "M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" }],
      ["path", { d: "M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" }],
    ],
    "calendar-days": [
      ["path", { d: "M8 2v4" }],
      ["path", { d: "M16 2v4" }],
      ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2" }],
      ["path", { d: "M3 10h18" }],
      ["path", { d: "M8 14h.01" }],
      ["path", { d: "M12 14h.01" }],
      ["path", { d: "M16 14h.01" }],
      ["path", { d: "M8 18h.01" }],
      ["path", { d: "M12 18h.01" }],
      ["path", { d: "M16 18h.01" }],
    ],
    route: [
      ["path", { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" }],
      ["circle", { cx: "18", cy: "5", r: "3" }],
    ],
    stethoscope: [
      ["path", { d: "M11 2v2" }],
      ["path", { d: "M5 2v2" }],
      ["path", { d: "M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" }],
      ["path", { d: "M8 15a6 6 0 0 0 12 0v-3" }],
      ["circle", { cx: "20", cy: "10", r: "2" }],
    ],
    heart: [
      ["path", { d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" }],
    ],
    "arrow-right": [
      ["path", { d: "M5 12h14" }],
      ["path", { d: "m12 5 7 7-7 7" }],
    ],
    menu: [
      ["path", { d: "M4 5h16" }],
      ["path", { d: "M4 12h16" }],
      ["path", { d: "M4 19h16" }],
    ],
    "chevron-left": [
      ["path", { d: "m15 18-6-6 6-6" }],
    ],
    "chevron-right": [
      ["path", { d: "m9 18 6-6-6-6" }],
    ],
    plus: [
      ["path", { d: "M5 12h14" }],
      ["path", { d: "M12 5v14" }],
    ],
    phone: [
      ["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }],
    ],
  });

  function renderIcon(svg) {
    const semantic = svg.getAttribute("data-mo-icon");
    const iconName = SEMANTIC_MAP[semantic];
    const shapes = iconName && ICON_PATHS[iconName];
    if (!shapes) {
      svg.replaceChildren();
      return false;
    }

    svg.setAttribute("xmlns", SVG_NS);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.75");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("aria-hidden", "true");
    svg.replaceChildren();

    for (const [tag, attributes] of shapes) {
      const shape = svg.ownerDocument.createElementNS(SVG_NS, tag);
      for (const [name, value] of Object.entries(attributes)) {
        shape.setAttribute(name, value);
      }
      svg.appendChild(shape);
    }
    return true;
  }

  function render(root = document) {
    let rendered = 0;
    root.querySelectorAll("svg[data-mo-icon]").forEach((svg) => {
      if (renderIcon(svg)) rendered += 1;
    });
    return rendered;
  }

  window.MotoristaIconSystem = Object.freeze({
    version: "0.574.0",
    strokeWidth: 1.75,
    semanticMap: SEMANTIC_MAP,
    lucideNames: Object.freeze(Object.keys(ICON_PATHS)),
    render,
  });

  render(document);
})();
