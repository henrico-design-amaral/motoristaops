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
    "nav-dropdown": "chevron-down",
    "back-to-top": "arrow-up",
    "carousel-prev": "chevron-left",
    "carousel-next": "chevron-right",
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
    "fleet-safety": "shield-check",
    "fleet-executive": "award",
    "fleet-categories": "layers",
    "amenity-water": "droplets",
    "amenity-chargers": "zap",
    "amenity-wifi": "wifi",
    "amenity-climate": "snowflake",
    "amenity-comfort": "armchair",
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
    "chevron-down": [
      ["path", { d: "m6 9 6 6 6-6" }],
    ],
    "arrow-up": [
      ["path", { d: "m5 12 7-7 7 7" }],
      ["path", { d: "M12 19V5" }],
    ],
    plus: [
      ["path", { d: "M5 12h14" }],
      ["path", { d: "M12 5v14" }],
    ],
    phone: [
      ["path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" }],
    ],
    "shield-check": [
      ["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }],
      ["path", { d: "m9 12 2 2 4-4" }],
    ],
    award: [
      ["path", { d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" }],
      ["circle", { cx: "12", cy: "8", r: "6" }],
    ],
    layers: [
      ["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }],
      ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
      ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }],
    ],
    droplets: [
      ["path", { d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z" }],
      ["path", { d: "M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" }],
    ],
    zap: [
      ["path", { d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" }],
    ],
    wifi: [
      ["path", { d: "M12 20h.01" }],
      ["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
      ["path", { d: "M5 12.859a10 10 0 0 1 14 0" }],
      ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }],
    ],
    snowflake: [
      ["path", { d: "m10 20-1.25-2.5L6 18" }],
      ["path", { d: "M10 4 8.75 6.5 6 6" }],
      ["path", { d: "m14 20 1.25-2.5L18 18" }],
      ["path", { d: "m14 4 1.25 2.5L18 6" }],
      ["path", { d: "m17 21-3-6h-4" }],
      ["path", { d: "m17 3-3 6 1.5 3" }],
      ["path", { d: "M2 12h6.5L10 9" }],
      ["path", { d: "m20 10-1.5 2 1.5 2" }],
      ["path", { d: "M22 12h-6.5L14 15" }],
      ["path", { d: "m4 10 1.5 2L4 14" }],
      ["path", { d: "m7 21 3-6-1.5-3" }],
      ["path", { d: "m7 3 3 6h4" }],
    ],
    armchair: [
      ["path", { d: "M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" }],
      ["path", { d: "M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z" }],
      ["path", { d: "M5 18v2" }],
      ["path", { d: "M19 18v2" }],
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
